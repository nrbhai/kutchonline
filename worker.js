import redirects from "./redirects.json";

// City subdomains served from /<city>/ subdirectories of the same static build.
const CITY_SUBDOMAINS = ["bhuj", "mundra"];
const MAIN_HOST = "kutchonline.com";

// Paths on a city subdomain that are shared with the main site and must not be moved under /<city>/
const isSharedAsset = (pathname) =>
	pathname.startsWith("/_astro/") ||
	pathname.startsWith("/assets/") ||
	pathname.startsWith("/public/") ||
	pathname === "/favicon.ico" ||
	pathname === "/favicon.svg" ||
	pathname === "/robots.txt";

// One canonical public path per page on a city subdomain:
//   /electrician-in-bhuj.html  ->  /electrician-in-bhuj/   (category pages moved to folder-style URLs)
//   /about                     ->  /about/                 (always a trailing slash on pages)
function canonicalCityPath(city, pathname) {
	let path = pathname.replace(/\/{2,}/g, "/");
	const category = new RegExp(`^(/.+-in-${city})\\.html/?$`).exec(path);
	if (category) return `${category[1]}/`;
	const last = path.split("/").pop();
	if (last !== "" && !last.includes(".")) path += "/";
	return path;
}

const redirect = (location) => new Response(null, { status: 301, headers: { location } });

// Where a path under /<city>/ lives on the city's own subdomain
function cityUrl(city, pathname, search) {
	const rest = pathname.slice(`/${city}`.length) || "/";
	return `https://${city}.${MAIN_HOST}${canonicalCityPath(city, rest)}${search}`;
}

export default {
	async fetch(request, env) {
		const host = request.headers.get("host") || "";
		const url = new URL(request.url);

		const city = CITY_SUBDOMAINS.find((c) => host.startsWith(`${c}.`));
		if (city) {
			// In production, assets are looked up using the primary domain.
			// In local dev, they are looked up using the local hostname (localhost) and port.
			const isLocal = url.port !== "" || host.includes(":");

			if (!isLocal && !isSharedAsset(url.pathname)) {
				// /bhuj/about on bhuj.kutchonline.com is the same page as /about/: send it there
				if (url.pathname === `/${city}` || url.pathname.startsWith(`/${city}/`)) {
					return redirect(cityUrl(city, url.pathname, url.search));
				}
				const wanted = canonicalCityPath(city, url.pathname);
				if (wanted !== url.pathname) return redirect(`https://${host}${wanted}${url.search}`);
			}

			url.hostname = isLocal ? "localhost" : MAIN_HOST;

			// For production, force HTTPS and strip port
			if (!isLocal) {
				url.protocol = "https:";
				url.port = "";
			}

			// Rewrite page requests to the /<city>/ subdirectory
			// Assets (like styles, images, JS, or internal _astro builds) should NOT be rewritten.
			if (!isSharedAsset(url.pathname)) {
				// Avoid doubling /<city>/ if it's already present in the request path (local dev)
				if (!url.pathname.startsWith(`/${city}/`)) {
					url.pathname = `/${city}` + (url.pathname === "/" ? "/" : url.pathname);
				}
			}

			const response = await env.ASSETS.fetch(url.toString());

			// Never leak the internal main-domain /<city>/ address through a redirect
			const location = response.headers.get("location");
			if (!isLocal && response.status >= 300 && response.status < 400 && location) {
				const target = new URL(location, url);
				if (target.hostname === MAIN_HOST && target.pathname.startsWith(`/${city}/`)) {
					return redirect(cityUrl(city, target.pathname, target.search));
				}
			}
			return response;
		}

		// The directories live on their own subdomains; the old kutchonline.com/bhuj/ copies move there for good
		// (Not when running locally, where /bhuj/ is how the city sites are browsed.)
		const isLocalMain = url.port !== "" || host.includes(":");
		const cityFolder = CITY_SUBDOMAINS.find((c) => url.pathname === `/${c}` || url.pathname.startsWith(`/${c}/`));
		if (cityFolder && !isLocalMain && !isSharedAsset(url.pathname)) {
			return redirect(cityUrl(cityFolder, url.pathname, url.search));
		}

		// Permanent redirects for retired pages on the main site (see redirects.json).
		// Retired static pages are matched with or without .html and a trailing slash.
		// The extensionless form is only tried for paths without a trailing slash: /about/ is a live page,
		// while /about (the old /about.html with its extension dropped) is not.
		const hasSlash = url.pathname.length > 1 && url.pathname.endsWith("/");
		const bare = url.pathname.replace(/\/+$/, "");
		const target = redirects[url.pathname] ?? (hasSlash ? undefined : redirects[`${bare}.html`]);
		if (target && new URL(target, url).pathname !== url.pathname) {
			return Response.redirect(new URL(target, url).toString(), 301);
		}

		return env.ASSETS.fetch(request);
	},
};
