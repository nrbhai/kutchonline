import redirects from "./redirects.json";

// City subdomains served from /<city>/ subdirectories of the same static build.
const CITY_SUBDOMAINS = ["bhuj", "mundra"];

export default {
	async fetch(request, env) {
		const host = request.headers.get("host") || "";
		const url = new URL(request.url);

		const city = CITY_SUBDOMAINS.find((c) => host.startsWith(`${c}.`));
		if (city) {
			// In production, assets are looked up using the primary domain.
			// In local dev, they are looked up using the local hostname (localhost) and port.
			const isLocal = url.port !== "" || host.includes(":");
			url.hostname = isLocal ? "localhost" : "kutchonline.com";

			// For production, force HTTPS and strip port
			if (!isLocal) {
				url.protocol = "https:";
				url.port = "";
			}

			// Rewrite page requests to the /<city>/ subdirectory
			// Assets (like styles, images, JS, or internal _astro builds) should NOT be rewritten.
			const isAsset = url.pathname.startsWith("/_astro/") ||
			                url.pathname.startsWith("/assets/") ||
			                url.pathname.startsWith("/public/") ||
			                url.pathname === "/favicon.ico" ||
			                url.pathname === "/favicon.svg" ||
			                url.pathname === "/robots.txt";

			if (!isAsset) {
				// Avoid doubling /<city>/ if it's already present in the request path
				if (!url.pathname.startsWith(`/${city}/`)) {
					url.pathname = `/${city}` + (url.pathname === "/" ? "/" : url.pathname);
				}
			}

			return env.ASSETS.fetch(url.toString());
		}

		// Permanent redirects for retired pages on the main site (see redirects.json)
		const target = redirects[url.pathname];
		if (target) return Response.redirect(new URL(target, url).toString(), 301);

		return env.ASSETS.fetch(request);
	},
};
