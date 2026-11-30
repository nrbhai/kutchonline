// Places switched off while their information is being checked.
//
// A place listed here gets no page at /explore/<slug>/, and is left off the
// homepage, the "nearby" suggestions on other guides, the craft pages and the
// sitemap. Links to it inside other guides' text show as plain text.
//
// To bring a place back, delete its line. Nothing else needs changing.
export const disabledPlaces = new Set([
  "abjibapa-chatardi", // Abjibapa ni Chatardi
  "matang-matiya-dev", // Mamaidev (Matang Matiya Dev)
  "kutch-fossil-park", // Kutch Fossil Park
  "india-bridge", // India Bridge
  "naliya-grasslands", // Naliya Grasslands
  "gadhuli-border-point", // Gadhuli Border Point
  "pingleshwar-mahadev", // Pingleshwar Mahadev
  "tera-fort", // Tera Fort
  "maska-village", // Maska Village
  "trambau-beach", // Trambau Beach
  "kanthkot-fort", // Kanthkot Fort
  "rapar-stepwells", // Rapar Stepwells
  "vrajvani", // Vrajvani
  "vrajvani-caves" // Vrajvani Caves
]);
