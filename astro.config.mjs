import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import redirects from "./redirects.json" with { type: "json" };

const CITIES = ["bhuj", "mundra"];

// The city sites are built under /bhuj/ and /mundra/ but are served from the root of
// bhuj.kutchonline.com and mundra.kutchonline.com (see worker.js). Strip the folder from
// internal links in the built pages so visitors and crawlers only ever see one URL per page.
// Source files keep the folder prefix so `astro dev` keeps working.
function cityRootLinks() {
	return {
		name: "city-root-links",
		hooks: {
			"astro:build:done": ({ dir }) => {
				const root = fileURLToPath(dir);
				const walk = (folder) =>
					fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
						const full = path.join(folder, entry.name);
						return entry.isDirectory() ? walk(full) : entry.name.endsWith(".html") ? [full] : [];
					});
				for (const city of CITIES) {
					const cityDir = path.join(root, city);
					if (!fs.existsSync(cityDir)) continue;
					const prefixed = new RegExp(`(["'(=])/${city}/`, "g");
					for (const file of walk(cityDir)) {
						const html = fs.readFileSync(file, "utf8");
						const rewritten = html.replace(prefixed, "$1/");
						if (rewritten !== html) fs.writeFileSync(file, rewritten);
					}
				}
			},
		},
	};
}

export default defineConfig({
	site: "https://kutchonline.com",
	output: "static",
	integrations: [cityRootLinks()],
	// Retired pages; the worker serves these as 301s in production
	redirects,
});
