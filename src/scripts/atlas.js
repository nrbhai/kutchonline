// Homepage atlas: keeps the sticky map in step with the scroll.
// The area whose chapter crosses the reading line sets the map's zoom; the
// place crossing it gets the highlighted pin and the caption.

const stage = document.getElementById("mapStage");
const areaEl = document.getElementById("mapArea");
const placeEl = document.getElementById("mapPlace");
const label = document.getElementById("mapLabel");

if (stage && areaEl && placeEl && label) {
  const chapters = [...document.querySelectorAll(".chapter")];
  const pins = new Map([...stage.querySelectorAll(".pin")].map((p) => [p.dataset.slug, p]));
  const legend = [...document.querySelectorAll(".map-legend a")];
  const defaultPlace = placeEl.textContent;

  let area = undefined;
  let slug = undefined;
  let current = null;

  const placeSummary = () =>
    area ? `${area.querySelectorAll("[data-slug]").length} places in this area` : defaultPlace;

  function view(z, tx, ty) {
    stage.style.setProperty("--z", z);
    stage.style.setProperty("--tx", tx);
    stage.style.setProperty("--ty", ty);
  }

  const towns = [...stage.querySelectorAll(".map-town")];

  function showLabel(pin) {
    // A town's own label would sit under the place label, so hide it
    towns.forEach((t) => (t.hidden = !!pin && t.textContent === pin.dataset.name));
    if (!pin) {
      label.hidden = true;
      return;
    }
    label.textContent = pin.dataset.name;
    label.style.setProperty("--x", pin.style.getPropertyValue("--x"));
    label.style.setProperty("--y", pin.style.getPropertyValue("--y"));
    label.hidden = false;
  }

  function setArea(next) {
    if (next === area) return;
    area = next;
    stage.dataset.area = next ? next.dataset.area : "";
    legend.forEach((a) => a.toggleAttribute("aria-current", !!next && a.dataset.area === next.dataset.area));
    if (next) {
      view(next.dataset.z, next.dataset.tx, next.dataset.ty);
      areaEl.textContent = next.dataset.name;
    } else {
      view(stage.dataset.z, stage.dataset.tx, stage.dataset.ty);
      areaEl.textContent = "All of Kutch";
    }
    if (!slug) placeEl.textContent = placeSummary();
  }

  function setPlace(entry) {
    const next = entry ? entry.dataset.slug : null;
    if (next === slug) return;
    if (slug && pins.get(slug)) pins.get(slug).classList.remove("is-active");
    if (current) current.classList.remove("is-current");
    current = entry;
    if (entry) entry.classList.add("is-current");
    slug = next;
    const pin = next && pins.get(next);
    if (pin) pin.classList.add("is-active");
    showLabel(pin);
    if (entry) {
      const where = entry.dataset.distance || "No map position yet";
      placeEl.textContent = `${entry.dataset.name}, ${where.charAt(0).toLowerCase()}${where.slice(1)}`;
    } else {
      placeEl.textContent = placeSummary();
    }
  }

  // The reading line sits 40% down the viewport
  function update() {
    const line = window.innerHeight * 0.4;
    let inArea = null;
    let inEntry = null;
    for (const chapter of chapters) {
      const r = chapter.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) {
        inArea = chapter;
        for (const entry of chapter.querySelectorAll("[data-slug]")) {
          const er = entry.getBoundingClientRect();
          if (er.top <= line && er.bottom > line) {
            inEntry = entry;
            break;
          }
        }
        break;
      }
    }
    setArea(inArea);
    setPlace(inEntry);
  }

  let queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

  // Hovering a pin names it; leaving restores the place being read
  stage.addEventListener("pointerover", (e) => {
    const pin = e.target.closest(".pin");
    if (pin) showLabel(pin);
  });
  stage.addEventListener("pointerout", (e) => {
    if (e.target.closest(".pin")) showLabel(slug && pins.get(slug));
  });

  // Clicking a pin navigates directly to that place's travel guide
  stage.addEventListener("click", (e) => {
    const pin = e.target.closest(".pin");
    if (pin && pin.getAttribute("href")) {
      window.location.href = pin.getAttribute("href");
    }
  });
}
