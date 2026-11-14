import { defineConfig } from "astro/config";
import redirects from "./redirects.json" with { type: "json" };

export default defineConfig({
	site: "https://kutchonline.com",
	output: "static",
	// Retired pages; the worker serves these as 301s in production
	redirects,
});
