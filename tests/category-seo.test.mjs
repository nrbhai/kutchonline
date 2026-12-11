import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CITIES,
  MIN_INDEXABLE_LISTINGS,
  cleanName,
  isVerified,
  categoryStats,
  isIndexable,
  categoryTitle,
  categoryDescription,
  categoryAbout,
  categoryFaq,
  categorySchema
} from "../src/lib/category-seo.js";

const stats = (over = {}) => ({ total: 27, verified: 2, withAddress: 20, withPhone: 27, ...over });

test("a category needs at least one listing to be indexed", () => {
  assert.equal(MIN_INDEXABLE_LISTINGS, 1);
  assert.equal(isIndexable([]), false);
  assert.equal(isIndexable([{ name: "x" }]), true);
});

test("cities know their host, brand and Gujarati name", () => {
  assert.equal(CITIES.bhuj.host, "bhuj.kutchonline.com");
  assert.equal(CITIES.mundra.name, "Mundra");
  assert.equal(CITIES.bhuj.gu, "ભુજ");
});

test("cleanName collapses whitespace and spaces inside brackets", () => {
  assert.equal(cleanName("Hair Stylist ( M / F )"), "Hair Stylist (M / F)");
  assert.equal(cleanName("  Tyre/Puncture   Shop "), "Tyre/Puncture Shop");
});

test("isVerified accepts yes, true and 1 only", () => {
  assert.equal(isVerified({ verified: "Yes" }), true);
  assert.equal(isVerified({ verified: 1 }), true);
  assert.equal(isVerified({ verified: "" }), false);
  assert.equal(isVerified({}), false);
});

test("categoryStats counts listings, verified, addresses and phones", () => {
  const providers = [
    { verified: "Yes", address: "a", phone: "1" },
    { verified: "", address: "", phone: "" }
  ];
  assert.deepEqual(categoryStats(providers), { total: 2, verified: 1, withAddress: 1, withPhone: 1 });
});

test("title states the real count and keeps the brand when it fits", () => {
  assert.equal(
    categoryTitle("Electrician", "bhuj", stats()),
    "Electrician in Bhuj: 27 Listings with Phone Numbers | Bhuj Online"
  );
});

test("title uses the singular for one listing", () => {
  assert.equal(
    categoryTitle("Tattoo Shop", "bhuj", stats({ total: 1, verified: 0, withAddress: 1, withPhone: 1 })),
    "Tattoo Shop in Bhuj: 1 Listing with Phone Number | Bhuj Online"
  );
});

test("title says Contact Details when not every listing has a phone", () => {
  const t = categoryTitle("Cafe", "bhuj", stats({ total: 5, withPhone: 3 }));
  assert.match(t, /with Contact Details/);
  assert.doesNotMatch(t, /Phone/);
});

test("a long category name drops the brand and stays within 65 characters", () => {
  const t = categoryTitle("Doctors MD Physician Specialist Consultants", "mundra", stats({ total: 12, verified: 0 }));
  assert.ok(t.length <= 65, `title is ${t.length} characters: ${t}`);
  assert.doesNotMatch(t, /\|/);
});

test("title cleans odd spacing in the category name", () => {
  assert.match(categoryTitle("Hair Stylist ( M / F )", "bhuj", stats()), /^Hair Stylist \(M \/ F\) in Bhuj:/);
});

test("description states the real counts and never mentions ratings", () => {
  const d = categoryDescription("Electrician", "bhuj", stats());
  assert.match(d, /Browse 27 Electrician listings in Bhuj/);
  assert.match(d, /2 listings are verified/);
  assert.match(d, /Call or WhatsApp a business directly\.$/);
  assert.doesNotMatch(d, /rating/i);
});

test("description with no verified listings never says verified", () => {
  assert.doesNotMatch(categoryDescription("Bakery", "bhuj", stats({ verified: 0 })), /verified/i);
});

test("description uses the singular for one verified listing", () => {
  assert.match(categoryDescription("Lawyer", "bhuj", stats({ verified: 1 })), /1 listing is verified/);
});

test("a long name makes the description drop its closing sentence to stay within 160", () => {
  const d = categoryDescription("Astrologer Vaastu Numerology Gemstone Consultants", "bhuj", stats());
  assert.ok(d.length <= 160, `description is ${d.length} characters`);
  assert.doesNotMatch(d, /Call or WhatsApp a business directly\.$/);
});

test("About text states real counts and makes no verified claim when there are none", () => {
  const [en, gu] = categoryAbout("Bakery", "bhuj", { total: 5, verified: 0, withAddress: 4, withPhone: 5 });
  assert.match(en, /5 Bakery listings/);
  assert.doesNotMatch(en, /verified/i);
  assert.match(gu, /ભુજ/);
  assert.doesNotMatch(gu, /Verified/);
});

test("FAQ has four questions and is honest when nothing is verified", () => {
  const faq = categoryFaq("Bakery", "bhuj", stats({ verified: 0 }));
  assert.equal(faq.length, 4);
  assert.equal(faq[0].q, "How many Bakery listings are there in Bhuj?");
  assert.equal(faq[1].q, "How do I contact Bakery listings in Bhuj?");
  assert.ok(faq.some((f) => /none of these listings/i.test(f.a)));
  assert.ok(faq.every((f) => !/Madhapar|Sanskar Nagar/.test(f.a)));
});

test("FAQ states the real verified count when there is one", () => {
  const faq = categoryFaq("Lawyer", "bhuj", stats({ verified: 3 }));
  assert.ok(faq.some((f) => f.a.includes("3 of these listings")));
});

test("FAQ uses the singular for a single listing", () => {
  const faq = categoryFaq("Tattoo Shop", "bhuj", stats({ total: 1, verified: 0, withAddress: 1 }));
  assert.match(faq[0].a, /1 listing\b/);
  assert.doesNotMatch(faq[0].a, /1 listings/);
});

test("FAQ says carries for exactly one verified listing and carry for several", () => {
  const one = categoryFaq("Lawyer", "bhuj", stats({ verified: 1 })).map((f) => f.a).join(" ");
  assert.match(one, /1 of these listings carries the Verified badge/);
  const many = categoryFaq("Lawyer", "bhuj", stats({ verified: 3 })).map((f) => f.a).join(" ");
  assert.match(many, /3 of these listings carry the Verified badge/);
});

test("an empty category never mentions verified and says nothing is listed yet", () => {
  const empty = { total: 0, verified: 0, withAddress: 0, withPhone: 0 };
  const title = categoryTitle("Babysitter", "bhuj", empty);
  const description = categoryDescription("Babysitter", "bhuj", empty);
  const [about] = categoryAbout("Babysitter", "bhuj", empty);
  const faq = categoryFaq("Babysitter", "bhuj", empty);
  assert.equal(title, "Babysitter in Bhuj: Listings Coming Soon");
  assert.doesNotMatch(title, /0/);
  assert.doesNotMatch(description, /0|Browse/);
  assert.doesNotMatch(about, /0/);
  assert.match(faq[0].a, /No listings/);
  for (const text of [title, description, about, ...faq.map((f) => f.a)]) assert.doesNotMatch(text, /verified listing|are verified|marked verified/i);
});

const faqFor = (name) => categoryFaq(name, "bhuj", stats());

test("schema is a graph of a collection page, breadcrumbs, a list and the FAQ, with no business record", () => {
  const providers = [{ name: 'A "Quoted" Name', phone: "98250 34580", area: "Bhuj", address: "Road 1", webpage: "" }];
  const schema = categorySchema({
    name: "Astrologer & Vaastu",
    cityKey: "bhuj",
    url: "https://bhuj.kutchonline.com/astrologer-vaastu-in-bhuj/",
    providers,
    faq: faqFor("Astrologer & Vaastu")
  });
  const parsed = JSON.parse(JSON.stringify(schema));
  assert.deepEqual(parsed["@graph"].map((n) => n["@type"]), ["CollectionPage", "BreadcrumbList", "ItemList", "FAQPage"]);
  const item = parsed["@graph"][2].itemListElement[0].item;
  assert.equal(item["@type"], "LocalBusiness");
  assert.equal(item.name, 'A "Quoted" Name');
  assert.equal(item.telephone, "+919825034580");
  assert.equal(item.address.addressLocality, "Bhuj");
  assert.ok(!JSON.stringify(parsed).includes("370001"), "no fixed postal code");
  assert.ok(!JSON.stringify(parsed).includes("23.2420"), "no fixed coordinates");
});

test("schema has no ItemList when the category is empty", () => {
  const schema = categorySchema({ name: "Bakery", cityKey: "bhuj", url: "u", providers: [], faq: faqFor("Bakery") });
  assert.ok(!schema["@graph"].some((n) => n["@type"] === "ItemList"));
});

test("schema FAQ questions are exactly the visible FAQ questions", () => {
  const faq = faqFor("Bakery");
  const schema = categorySchema({ name: "Bakery", cityKey: "bhuj", url: "u", providers: [], faq });
  const faqNode = schema["@graph"].find((n) => n["@type"] === "FAQPage");
  assert.deepEqual(faqNode.mainEntity.map((e) => e.name), faq.map((f) => f.q));
});
