(() => {
  "use strict";

  // ---------- state: one saved plan per city ----------
  // v2: { current, county, plans: { [locationId]: { saved: [ids], checks: {} } } }
  // Plans saved in the earlier version (acrossWA.trip.v1, one plan at a time) are moved into
  // plans[thatLocation] the first time this version loads. The old copy is left untouched.
  const STORE_KEY = "acrossWA.trip.v2";
  const OLD_KEY = "acrossWA.trip.v1";
  let state = load();

  function load() {
    const fresh = { current: "", county: "", plans: {} };
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const s = Object.assign(fresh, JSON.parse(raw));
        if (!s.plans || typeof s.plans !== "object") s.plans = {};
        return s;
      }
      const old = JSON.parse(localStorage.getItem(OLD_KEY) || "null");
      if (old && old.location && LOCATIONS.some((l) => l.id === old.location)) {
        fresh.current = old.location;
        fresh.county = old.county || "";
        fresh.plans[old.location] = { saved: Array.isArray(old.saved) ? old.saved.slice() : [], checks: Object.assign({}, old.checks) };
        localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
      }
    } catch (e) { /* storage unavailable: start fresh */ }
    return fresh;
  }
  // If the site is open in two tabs, pick up the other tab's changes instead of overwriting them later.
  window.addEventListener("storage", (e) => {
    if (e.key !== STORE_KEY) return;
    state = load();
    route();
  });
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    updatePlanCount();
  }
  function planFor(id) {
    if (!state.plans[id]) state.plans[id] = { saved: [], checks: {} };
    const p = state.plans[id];
    p.saved = p.saved || []; p.checks = p.checks || {};
    return p;
  }
  const savedCount = (id) => (state.plans[id] && state.plans[id].saved ? state.plans[id].saved.length : 0);
  const hasPlan = (id) => !!state.plans[id] && (savedCount(id) > 0 || Object.values(state.plans[id].checks || {}).some(Boolean) || Object.values(state.plans[id].flow || {}).some(Boolean));

  // ---------- helpers ----------
  const $ = (sel) => document.querySelector(sel);
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid);
    return n;
  }
  const loc = (id) => LOCATIONS.find((l) => l.id === id);
  const res = (id) => RESOURCES.find((r) => r.id === id);
  const telHref = (phone) => "tel:" + phone.replace(/[^\d+]/g, "").replace(/^(\d{10})$/, "+1$1").replace(/^1(\d{10})$/, "+1$1");
  const firstPhone = (s) => (s.match(/1?-?\(?\d{3}\)?-?\d{3}-\d{4}/) || [s])[0];
  const fmtDate = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  // Directions: the maps app picks the starting point (current location).
  const appleMapsUrl = (address) => "https://maps.apple.com/?daddr=" + encodeURIComponent(address);
  const googleMapsUrl = (address) => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(address);
  // Destination = place name + verified street address, so the map opens the place itself
  // (address alone sent Sacred Heart to a parking lot in Google Maps). Lodging uses its exact
  // verified street address only (Apple Maps matched a different Ronald McDonald House address by name).
  function directions(name, street, mapName) {
    const address = mapName ? mapName + ", " + street : street;
    return el("details", { class: "directions no-print" },
      el("summary", { class: "btn secondary" }, "Get directions"),
      el("div", { class: "dir-choices", role: "group", "aria-label": "Directions to " + name },
        el("a", { class: "btn secondary", href: appleMapsUrl(address), target: "_blank", rel: "noopener", "data-map": "apple", "aria-label": "Apple Maps directions to " + name }, "Apple Maps"),
        el("a", { class: "btn secondary", href: googleMapsUrl(address), target: "_blank", rel: "noopener", "data-map": "google", "aria-label": "Google Maps directions to " + name }, "Google Maps")
      )
    );
  }

  const brokerFor = (county) => {
    const key = COUNTY_BROKER[county];
    return key ? { name: key.replace(/\s*\(.*\)$/, ""), phone: BROKERS[key] } : null;
  };

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function updatePlanCount() {
    const n = state.current ? savedCount(state.current) : 0;
    const c = $("#planCount");
    c.hidden = n === 0;
    c.textContent = n;
    const l = loc(state.current);
    $("#planLink").href = l ? "#plan/" + l.id : "#plan";
    $("#planLink").setAttribute("aria-label", l ? `My Trip Plan for ${l.city}${n ? `, ${n} saved` : ""}` : "My Trip Plan");
  }

  // Smooth scroll unless the parent asked for reduced motion; then move focus to the heading.
  function jumpTo(target, focusEl) {
    target.scrollIntoView({ behavior: mqReduce.matches ? "auto" : "smooth", block: "start" });
    (focusEl || target).focus({ preventScroll: true });
  }

  // ---------- city cards ("Choose a city" strip) ----------
  const mqPhone = matchMedia("(max-width: 699px)");
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  const strip = { mode: "static", offset: 0, last: 0, loopWidth: 0, userPaused: false, hover: false, focus: false, press: false, visible: true, raf: 0 };

  function cityCard(l, clone) {
    const h = LOCATION_HIGHLIGHTS[l.id];
    const n = savedCount(l.id);
    const attrs = { type: "button", class: "city-card", "data-loc": l.id };
    if (clone) attrs.tabindex = "-1";
    else attrs["aria-label"] = l.city + ": " + l.name + ". " + h.text + "." + (n ? " Your plan here has " + n + " saved." : "") + " See local help.";
    return el("li", clone ? { "aria-hidden": "true", class: "clone" } : {},
      el("button", Object.assign(attrs, { onclick: () => openCity(l.id) }),
        el("span", { class: "city", text: l.city }),
        el("span", { class: "place", text: l.name }),
        el("span", { class: "example" }, el("span", { class: "dot", "aria-hidden": "true" }), h.text),
        el("span", { class: "go", "aria-hidden": "true" }, "See local help →", n ? el("span", { class: "saved-tag", text: "✓ " + n + " saved" }) : null)
      ));
  }

  function openCity(id) { go("trip/" + id + "/ride"); }

  function fillStrip() { $("#locTrack").replaceChildren(...LOCATIONS.map((l) => cityCard(l, false))); }
  function buildStrip() {
    fillStrip();
    const box = $("#locStrip");
    box.addEventListener("mouseenter", () => { strip.hover = true; syncStrip(); });
    box.addEventListener("mouseleave", () => { strip.hover = false; strip.press = false; syncStrip(); });
    box.addEventListener("pointerdown", () => { strip.press = true; syncStrip(); });   // hold still while choosing
    box.addEventListener("focusin", (e) => { strip.focus = true; revealCard(e.target); syncStrip(); });
    box.addEventListener("focusout", (e) => { if (!box.contains(e.relatedTarget)) { strip.focus = false; syncStrip(); } });
    box.addEventListener("scroll", () => { if (strip.mode === "glide") box.scrollLeft = 0; });
    $("#stripToggle").addEventListener("click", () => { strip.userPaused = !strip.userPaused; syncStrip(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { strip.visible = e.isIntersecting; syncStrip(); }).observe(box);
    }
    let t;
    window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(layoutStrip, 150); });
    mqReduce.addEventListener("change", layoutStrip);
    mqPhone.addEventListener("change", layoutStrip);
    document.addEventListener("visibilitychange", syncStrip);
    // Re-measure once fonts and images have loaded (card widths can change).
    window.addEventListener("load", () => currentView() === "home" && layoutStrip());
    if (document.fonts) document.fonts.ready.then(() => currentView() === "home" && layoutStrip());
  }

  function layoutStrip() {
    const box = $("#locStrip"), track = $("#locTrack");
    track.querySelectorAll(".clone").forEach((n) => n.remove());
    box.classList.remove("gliding", "scrollable");
    track.style.transform = "";
    strip.offset = 0;
    if (currentView() !== "home") { strip.mode = "static"; syncStrip(); return; }
    const overflow = track.scrollWidth > box.clientWidth + 2;
    if (overflow && !mqPhone.matches && !mqReduce.matches) {
      // Glide: copies of the five cards follow the originals so the row wraps continuously.
      // Copies are hidden from screen readers and skipped by the Tab key.
      const first = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      strip.loopWidth = track.lastElementChild.offsetLeft + track.lastElementChild.offsetWidth + gap - first.offsetLeft;
      for (const l of LOCATIONS) { const c = cityCard(l, true); c.inert = true; track.append(c); }
      box.classList.add("gliding");
      strip.mode = "glide";
    } else {
      // Phones, reduced motion, or when everything fits: a still row (swipe / scroll if it overflows).
      strip.mode = "static";
      if (overflow) box.classList.add("scrollable");
    }
    syncStrip();
  }

  function stripMoving() {
    return strip.mode === "glide" && !strip.userPaused && !strip.hover && !strip.focus && !strip.press && strip.visible && !document.hidden && currentView() === "home";
  }

  function syncStrip() {
    const btn = $("#stripToggle");
    btn.hidden = strip.mode !== "glide";
    btn.setAttribute("aria-pressed", String(strip.userPaused));
    btn.querySelector(".tlabel").textContent = strip.userPaused ? "Play" : "Pause";
    btn.setAttribute("aria-label", strip.userPaused ? "Play the moving list of locations" : "Pause the moving list of locations");
    btn.classList.toggle("is-paused", strip.userPaused);
    if (stripMoving()) {
      if (!strip.raf) { strip.last = performance.now(); strip.raf = requestAnimationFrame(stepStrip); }
    } else if (strip.raf) { cancelAnimationFrame(strip.raf); strip.raf = 0; }
    syncFerry();
  }

  function stepStrip(now) {
    const dt = Math.min(now - strip.last, 64);
    strip.last = now;
    strip.offset = (strip.offset + dt * 0.028) % strip.loopWidth;   // about 28 px per second: a slow glide
    $("#locTrack").style.transform = `translateX(${-strip.offset}px)`;
    strip.raf = requestAnimationFrame(stepStrip);
  }

  // Keyboard focus on a card that is partly out of view: slide the row so the whole card shows.
  function revealCard(target) {
    if (strip.mode !== "glide") return;
    const box = $("#locStrip"), card = target.closest(".city-card");
    if (!card) return;
    box.scrollLeft = 0;
    // Work in track coordinates (originals only ever get focus; copies are inert), so no wrap-around jump.
    const pad = 32, left = card.parentElement.offsetLeft, right = left + card.offsetWidth;
    if (left < strip.offset + pad) strip.offset = Math.max(0, left - pad);
    else if (right > strip.offset + box.clientWidth - pad) strip.offset = right - box.clientWidth + pad;
    $("#locTrack").style.transform = `translateX(${-strip.offset}px)`;
  }

  // ---------- ferry: slow camera move on desktop ----------
  const ferry = { userPaused: false };
  const mqFerry = matchMedia("(min-width: 1200px) and (prefers-reduced-motion: no-preference)");
  function syncFerry() {
    const fig = $(".hero-media");
    // Only one thing moves at a time: while the location strip is gliding on screen, the ferry holds still.
    const still = ferry.userPaused || stripMoving() || currentView() !== "home";
    fig.classList.toggle("paused", still);
    const btn = $("#ferryToggle");
    btn.hidden = !mqFerry.matches || stripMoving();
    btn.setAttribute("aria-pressed", String(ferry.userPaused));
    btn.classList.toggle("is-paused", ferry.userPaused);
    btn.querySelector(".tlabel").textContent = ferry.userPaused ? "Play motion" : "Pause motion";
    btn.setAttribute("aria-label", ferry.userPaused ? "Play the slow ferry image motion" : "Pause the slow ferry image motion");
  }
  $("#ferryToggle").addEventListener("click", () => { ferry.userPaused = !ferry.userPaused; syncFerry(); });
  mqFerry.addEventListener("change", syncFerry);

  // ---------- fade new sections in once (200–250 ms) ----------
  const canAnimate = "IntersectionObserver" in window && !mqReduce.matches;
  const revealIO = canAnimate ? new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); }
  }, { threshold: 0.12 }) : null;
  const revealed = new Set();
  function reveal(node, key) {
    if (!revealIO || revealed.has(key)) { node.classList.add("in"); return; }
    revealed.add(key);
    revealIO.observe(node);
    // Safety net: if the browser delays the observer (e.g. a background tab), show anything on screen anyway.
    setTimeout(() => {
      const r = node.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) node.classList.add("in");
    }, 900);
  }
  if (canAnimate) document.documentElement.classList.add("anim");
  // The city cards are the main way to choose a location, so they never wait on a fade.

  // ---------- one city's page ----------
  const typeWord = (l) => (l ? l.type : "hospital");

  function citySwitch(node, current, hrefFor, ids) {
    node.replaceChildren(
      el("span", { class: "switch-label", text: node.id === "planSwitch" ? "My plans:" : "Change city:" }),
      ...ids.map((id) => {
        const l = loc(id), n = savedCount(id);
        return el("a", { href: hrefFor(id), class: "switch-link", "aria-current": id === current ? "page" : null,
          "aria-label": l.city + (n ? ", " + n + " saved in your plan" : "") },
          l.city, n ? el("span", { class: "n", "aria-hidden": "true", text: n }) : null);
      }));
  }

  function renderOptions() {
    const l = loc(state.current);
    citySwitch($("#citySwitch"), l.id, (id) => "#trip/" + id + "/ride", LOCATIONS.map((x) => x.id));
    $("#optionsEyebrow").textContent = l.city + " · Appointment " + (l.type === "clinic" ? "clinic" : "hospital");
    $("#optionsTitle").textContent = l.name;
    renderLocCard($("#locCard"), l, false);
    ["#sidePlanLink", "#mainPlanLink"].forEach((s) => { $(s).href = "#plan/" + l.id; $(s).textContent = "View my " + l.city + " trip plan"; });

    const list = $("#optionsList");
    list.replaceChildren();
    const sections = [];
    const here = (cat) => RESOURCES.filter((r) => r.category === cat && r.locations.includes(l.id));

    // Rides: grouped by the part of the trip they help with.
    const rides = here("travel");
    if (rides.length) {
      const sec = el("section", { class: "page-section", id: "sec-rides", "aria-labelledby": "ridesTitle" },
        el("h2", { class: "section-title", id: "ridesTitle", tabindex: "-1", text: "Rides" }),
        el("p", { class: "section-hint", text: "Find the part of the trip you need help with. Saving a ride to your plan is optional." }));
      const groups = [
        ["to", "Getting to my appointment", rides.some((r) => /free ride/i.test(r.name)) ? "From home, or from where you arrive in Seattle, to the " + typeWord(l) + "." : "From home to the " + typeWord(l) + " and back."],
        ["near", "Getting around near the " + typeWord(l), "Local buses and shuttles near " + l.name + "."],
      ];
      for (const [trip, title, hint] of groups) {
        const items = rides.filter((r) => (r.trip || "near") === trip);
        if (!items.length) continue;
        sec.append(el("div", { class: "ride-group ride-" + trip },
          el("h3", { class: "group-title", text: title }),
          el("p", { class: "section-hint", text: hint }),
          el("div", { class: "cards" }, items.map((r) => resourceCard(r, "h4")))));
      }
      list.append(sec);
      sections.push(["sec-rides", "ridesTitle", "Rides"]);
    }

    const stays = here("stay");
    if (stays.length) {
      list.append(el("section", { class: "page-section", id: "sec-stay", "aria-labelledby": "stayTitle" },
        el("h2", { class: "section-title", id: "stayTitle", tabindex: "-1", text: "Places to stay" }),
        el("p", { class: "section-hint", text: "Lodging that serves families visiting this " + typeWord(l) + "." }),
        el("div", { class: "cards" }, stays.map((r) => resourceCard(r, "h3")))));
      sections.push(["sec-stay", "stayTitle", "Places to stay"]);
    }

    const visit = visitSection(l);
    if (visit) { list.append(visit); sections.push(["sec-visit", "visitTitle", "Before and during your visit"]); }

    $("#jumpLinks").replaceChildren(el("span", { class: "switch-label", text: "Jump to:" }),
      ...sections.map(([id, headId, label]) => el("a", { href: "#" + id, class: "jump-link",
        onclick: (e) => { e.preventDefault(); jumpTo($("#" + id), $("#" + headId)); } }, label)));
  }

  // "Before and during your visit": optional; only verified resources.
  const VISIT_KINDS = [
    ["quiet", "Take a quiet break", "images/illus-garden.svg", "Illustration: an empty bench under a tree in a quiet garden"],
    ["child", "Something for your child", "images/illus-art-kit.svg", "Illustration: an art kit with crayons, paints and paper, ready to bring to a child’s room"],
  ];
  function visitSection(l) {
    const all = RESOURCES.filter((r) => r.category === "visit" && r.locations.includes(l.id));
    if (!all.length) return null;
    const sec = el("section", { class: "page-section visit-section reveal", id: "sec-visit", "aria-labelledby": "visitTitle" },
      el("div", { class: "visit-head" },
        el("h2", { class: "section-title", id: "visitTitle", tabindex: "-1" }, "Before and during your visit ", el("span", { class: "optional", text: "Optional" })),
        el("p", { class: "section-hint", text: "Help to get your child ready, and for the hours you spend at the " + typeWord(l) + ". Checked with official " + (l.type === "clinic" ? "clinic" : "hospital") + " and provider pages." })
      ));
    for (const [kind, title, img, alt] of VISIT_KINDS) {
      const items = all.filter((r) => r.kind === kind);
      if (!items.length) continue;
      const online = items.every((r) => r.place === "online");
      const pic = online ? ["images/illus-reading.svg", "Illustration: a cozy reading corner with a lamp, a floor cushion and a stack of picture books"] : [img, alt];
      sec.append(el("div", { class: "visit-group visit-" + kind },
        el("div", { class: "visit-banner" },
          el("img", { src: pic[0], alt: pic[1], width: "240", height: "150", loading: "lazy" }),
          el("h3", { class: "visit-title", text: title })),
        el("div", { class: "cards" }, items.map((r) => resourceCard(r, "h4")))));
    }
    reveal(sec, "visit-" + l.id);
    return sec;
  }

  function placeLabel(r) {
    const l = loc(state.current);
    if (r.place === "inside") return "Inside the " + typeWord(l);
    if (r.place === "outside") return "Leave the building";
    if (r.place === "online") return "Online, before your visit";
    return null;
  }

  // The appointment card. The phone number is plain text so it shows on screen and in print.
  function renderLocCard(node, l, onPlan) {
    node.replaceChildren(...[
      el("span", { class: "eyebrow", text: "Appointment location" }),
      el("span", { class: "name", text: l.name }),
      el("p", { text: l.address }),
      l.phone ? el("p", { class: "loc-phone" }, "Phone: ", el("strong", { text: l.phone })) : null,
      l.entrance ? el("p", { text: l.entrance }) : null,
      l.parking ? el("p", { text: "Parking: " + l.parking }) : null,
      l.phone ? el("a", { class: "btn secondary no-print", href: telHref(l.phone) }, "Call the " + l.type + " · ", el("span", { class: "ph", text: l.phone })) : null,
      directions(l.name, l.address, l.mapName),
    ].filter(Boolean));
  }

  function linkBtn(href, label, primary) {
    return el("a", { class: "btn " + (primary ? "primary" : "secondary"), href, target: "_blank", rel: "noopener" }, label + " ↗");
  }

  function resourceCard(r, h) {
    if (r.countyBased) return appleHealthCard(r, h);
    const p = planFor(state.current);
    const saved = p.saved.includes(r.id);
    const place = placeLabel(r);
    const requests = r.requests || (r.request ? [r.request] : []);
    const schedules = r.schedules || [];
    const badges = el("div", { class: "badges" },
      place ? el("span", { class: "badge place place-" + r.place, text: place }) : null,
      el("span", { class: "badge", text: r.cost }), r.minimum ? el("span", { class: "badge", text: r.minimum }) : null);
    const facts = el("dl", { class: "facts" },
      r.offers ? el("div", {}, el("dt", { text: "What it offers" }), el("dd", { text: r.offers })) : null,
      r.where ? el("div", {}, el("dt", { text: "Where" }), el("dd", { text: r.where })) : null,
      r.pickup ? el("div", {}, el("dt", { text: "Pickup" }), el("dd", { text: r.pickup })) : null,
      r.address ? el("div", {}, el("dt", { text: "Address" }), el("dd", { text: r.address })) : null,
      el("div", {}, el("dt", { text: "Who can use it" }), el("dd", { text: r.who })),
      el("div", { class: "next-step" }, el("dt", { text: r.category === "visit" ? "Next step" : r.pickup ? "How to request it" : r.schedules ? "How to ride" : "How to request it" }), el("dd", { text: r.how }))
    );
    const firstIsLink = requests.length || schedules.length === 1;
    return el("article", { class: "card", "aria-label": r.name },
      el(h, { class: "card-title", text: r.name }),
      badges,
      r.covers ? el("p", { class: "covers" }, el("strong", { text: "Part of the trip: " }), r.covers) : null,
      r.distance ? el("p", { class: "distance", text: r.distance }) : null,
      facts,
      r.note ? el("p", { class: "note", text: r.note }) : null,
      r.arrival ? el("p", { class: "arrival", text: r.arrival }) : null,
      schedules.length > 1 ? el("div", { class: "schedules", role: "group", "aria-label": "Official route schedules" },
        el("span", { class: "sched-label", text: "Route schedules:" }),
        schedules.map((s) => el("a", { class: "btn secondary small", href: s.href, target: "_blank", rel: "noopener", "aria-label": "Route " + s.label + " schedule (opens King County Metro)" }, "Route " + s.label + " ↗"))) : null,
      el("div", { class: "actions" },
        requests.map((q, i) => linkBtn(q.href, q.label, i === 0)),
        schedules.length === 1 ? linkBtn(schedules[0].href, schedules[0].label, true) : null,
        r.phone ? el("a", { class: "btn " + (firstIsLink ? "secondary" : "primary"), href: telHref(r.phone) }, callText(r, r.phone)) : null,
        saveButton(r.id, saved)
      ),
      r.address ? directions(r.name, r.address, r.mapName) : null,
      el("div", { class: "meta" },
        el("a", { href: r.link, target: "_blank", rel: "noopener" }, "Official source ↗"),
        el("span", { text: "Checked " + fmtDate(r.checked) }))
    );
  }

  function saveButton(id, saved) {
    return el("button", { type: "button", class: "btn " + (saved ? "saved" : "secondary"), "aria-pressed": saved ? "true" : "false", "data-save": id, onclick: () => toggleSave(id) },
      saved ? "✓ Saved to my plan · not booked" : "Save to my plan");
  }

  // Apple Health rides: the home-county picker lives inside the card. Choosing a county shows the
  // broker, who can get a ride, the phone number and "Call to request a ride" right away.
  function appleHealthCard(r, h) {
    const p = planFor(state.current);
    const select = el("select", { id: "ahCounty", "aria-describedby": "ahCountyHint ahError" },
      el("option", { value: "", text: "Choose your home county" }),
      Object.keys(COUNTY_BROKER).map((c) => el("option", { value: c, text: c })));
    select.value = state.county || "";
    const error = el("p", { class: "error", id: "ahError", role: "alert", hidden: true });
    const result = el("div", { class: "broker-result", id: "ahResult", "aria-live": "polite" });
    const callSlot = el("div", { class: "actions" });

    function showError(msg) {
      error.textContent = msg; error.hidden = !msg;
      if (msg) select.setAttribute("aria-invalid", "true"); else select.removeAttribute("aria-invalid");
    }
    function draw() {
      const b = brokerFor(state.county);
      if (b) {
        const phone = firstPhone(b.phone);
        result.replaceChildren(
          el("p", { class: "broker-name" }, "For ", el("strong", { text: state.county + " County" }), ", your ride broker is ", el("strong", { text: b.name }), "."),
          el("p", { class: "broker-phone" }, "Phone: ", el("strong", { text: b.phone })),
          el("p", { class: "mini-title", text: "Who can get a ride" }),
          el("ul", { class: "elig" }, r.eligibility.map((t) => el("li", { text: t }))),
          el("p", { class: "mini-title", text: "When you call" }),
          el("p", { text: r.how }));
        callSlot.replaceChildren(
          el("a", { class: "btn primary", href: telHref(phone), "data-call": "broker" }, "Call to request a ride · ", el("span", { class: "ph", text: phone })),
          saveButton(r.id, p.saved.includes(r.id)));
      } else {
        result.replaceChildren(el("p", { class: "muted", text: "Choose your county to see your ride broker, who can get a ride, and the number to call." }));
        callSlot.replaceChildren(
          el("button", { type: "button", class: "btn primary", "data-call": "broker", onclick: () => { showError("Choose your home county first, so we can show the right number to call."); select.focus(); } }, "Call to request a ride"),
          saveButton(r.id, p.saved.includes(r.id)));
      }
    }
    select.addEventListener("change", () => {
      state.county = select.value;
      save();
      showError("");   // clear the message as soon as the county is fixed
      draw();
    });
    draw();

    return el("article", { class: "card ah-card", "aria-label": r.name },
      el(h, { class: "card-title", text: r.name }),
      el("div", { class: "badges" }, el("span", { class: "badge", text: r.cost })),
      el("p", { class: "covers" }, el("strong", { text: "Part of the trip: " }), r.covers),
      el("div", { class: "county-pick" },
        el("label", { for: "ahCounty", class: "pick-label", text: "Your home county" }),
        el("p", { class: "hint", id: "ahCountyHint", text: "Apple Health rides are booked through a broker for the county you live in." }),
        el("div", { class: "select" }, select),
        error),
      result,
      callSlot,
      el("div", { class: "meta" },
        el("a", { href: HCA_BROKER_DIRECTORY, target: "_blank", rel: "noopener" }, "Official broker directory (Health Care Authority) ↗"),
        el("span", { text: "Checked " + fmtDate(r.checked) }))
    );
  }

  function callText(r, phone) {
    return [(r.callLabel || "Call") + " · ", el("span", { class: "ph", text: phone })];
  }

  function toggleSave(id) {
    const r = res(id);
    const p = planFor(state.current);
    const city = loc(state.current).city;
    if (p.saved.includes(id)) {
      p.saved = p.saved.filter((x) => x !== id);
      toast("Removed from your " + city + " plan");
    } else {
      p.saved.push(id);
      toast("Saved to your " + city + " plan. This doesn’t book it.");
    }
    save();
    if (currentView() === "flow") { const y = window.scrollY; renderFlow(currentStep(), "save:" + id); window.scrollTo(0, y); return; }   // keep keyboard focus on the Save button
    if (currentView() === "options") {
      const y = window.scrollY;
      renderOptions();
      window.scrollTo(0, y);
      const btn = [...document.querySelectorAll(".card")].find((c) => c.getAttribute("aria-label") === r.name)?.querySelector("button[aria-pressed]");
      btn && btn.focus({ preventScroll: true });
    } else renderPlan();
  }

  // ---------- plan ----------
  function checklistItems(p) {
    const items = [{ id: "appt", text: "Confirm my child’s appointment date and time" }];
    for (const id of p.saved) {
      const r = res(id);
      if (!r) continue;
      let text;
      if (r.checkText) text = r.checkText;
      else if (r.category === "visit") text = r.place === "online" ? "Read " + r.name.replace(/“|”/g, "") + " with my child before the visit" : "Ask about the " + r.name.replace(/^the /i, "") + " when we arrive";
      else if (r.countyBased) text = "Call my Apple Health ride broker 7–14 days before the appointment";
      else if (r.category === "stay") text = "Call " + r.name + " to confirm the price and my room";
      else if (r.pickup) text = "Call at least one business day ahead to schedule the " + r.name.replace(/^Seattle Children’s /, "");
      else text = "Check the schedule and fare for " + r.name;
      items.push({ id: "call-" + id, text });
    }
    return items;
  }

  function renderPlan() {
    const body = $("#planMain"), side = $("#planSide");
    body.replaceChildren(); side.replaceChildren();
    const l = loc(state.current);
    side.hidden = !l;
    const others = LOCATIONS.map((x) => x.id).filter((id) => id === state.current || hasPlan(id));
    const sw = $("#planSwitch");
    sw.hidden = others.length < 2;
    if (others.length > 1) citySwitch(sw, state.current, (id) => "#plan/" + id, others);
    if (!l) {
      $("#planTitle").textContent = "My Trip Plan";
      body.append(el("div", { class: "plan-card" },
        el("p", { class: "empty", text: "You haven’t started a plan yet. Choose the city where your child’s appointment is." }),
        el("a", { href: "#home", class: "btn primary" }, "Choose a city")));
      return;
    }
    $("#planTitle").textContent = "My " + l.city + " Trip Plan";
    const p = planFor(l.id);
    if (CITY_FLOW[l.id]) { $("#planTitle").textContent = "My " + l.city + " trip plan"; renderTripPlan(body, side, l, p); return; }
    body.append(el("a", { href: "#city/" + l.id, class: "back-link no-print" }, "← Back to " + l.city + " rides, stays and visit help"));

    const locCard = el("div", { class: "plan-card" });
    renderLocCard(locCard, l, true);
    body.append(locCard);

    for (const [cat, title] of [["stay", "Saved place to stay"], ["travel", "Saved rides"], ["visit", "Saved for before and during your visit"]]) {
      const items = p.saved.map(res).filter((r) => r && r.category === cat);
      if (!items.length) continue;
      const card = el("div", { class: "plan-card" }, el("span", { class: "eyebrow", text: title }));
      for (const r of items) {
        let phone = r.phone, phoneLabel = r.phone, label = r.callLabel || "Call";
        let brokerLine = null;
        if (r.countyBased) {
          const b = brokerFor(state.county);
          phone = b ? firstPhone(b.phone) : null;
          phoneLabel = phone;
          brokerLine = b
            ? el("span", { class: "detail" }, "Your broker (" + state.county + " County): ", el("strong", { text: b.name + ", " + b.phone }))
            : el("span", { class: "detail" }, "Choose your home county on the ", el("a", { href: "#city/" + l.id, text: "Rides card" }), " to add your broker’s phone number.");
        }
        const requests = r.requests || (r.request ? [r.request] : []);
        card.append(el("div", { class: "plan-item" },
          el("span", { class: "name", text: r.name }),
          el("span", { class: "detail", text: [placeLabel(r), r.cost].filter(Boolean).join(" · ") }),
          r.covers ? el("span", { class: "detail" }, el("strong", { text: "Part of the trip: " }), r.covers) : null,
          r.offers ? el("span", { class: "detail", text: r.offers }) : null,
          r.where ? el("span", { class: "detail", text: r.where }) : null,
          r.pickup ? el("span", { class: "detail", text: "Pickup: " + r.pickup }) : null,
          r.distance ? el("span", { class: "detail", text: r.distance }) : null,
          r.address ? el("span", { class: "detail", text: r.address }) : null,
          brokerLine,
          el("span", { class: "detail", text: r.how }),
          r.phone && !r.countyBased ? el("span", { class: "detail print-only", text: "Phone: " + r.phone }) : null,
          r.arrival ? el("span", { class: "arrival", text: r.arrival }) : null,
          requests.map((q) => el("a", { class: "btn secondary no-print", href: q.href, target: "_blank", rel: "noopener" }, q.label + " ↗")),
          (r.schedules || []).map((s) => el("a", { class: "btn secondary no-print", href: s.href, target: "_blank", rel: "noopener" }, (r.schedules.length > 1 ? "Route " + s.label + " schedule" : s.label) + " ↗")),
          phone ? el("a", { class: "btn primary no-print", href: telHref(phone) }, label + " · ", el("span", { class: "ph", text: phoneLabel })) : null,
          r.address ? directions(r.name, r.address, r.mapName) : null,
          // Printed links: every photo book or route schedule, else the official source.
          (requests.length ? requests : r.schedules || [{ href: r.link }]).map((q) =>
            el("span", { class: "print-url" }, q.label ? q.label + ": " : "", q.href)),
          el("button", { type: "button", class: "btn link no-print", onclick: () => toggleSave(r.id) }, "Remove from plan")
        ));
      }
      body.append(card);
    }

    if (!p.saved.length) {
      body.append(el("div", { class: "plan-card" },
        el("p", { class: "empty", text: "You haven’t saved anything for " + l.city + " yet." }),
        el("a", { href: "#city/" + l.id, class: "btn secondary" }, "See " + l.city + " options")));
    }

    side.append(el("h2", { class: "section-title", text: "Before I go" }));
    const list = el("div", { class: "checklist" });
    for (const item of checklistItems(p)) {
      const input = el("input", { type: "checkbox", onchange: (e) => { p.checks[item.id] = e.target.checked; save(); } });
      input.checked = !!p.checks[item.id];
      list.append(el("label", { class: "option" }, input, el("span", { class: "box", "aria-hidden": "true" }), el("span", { class: "text", text: item.text })));
    }
    side.append(list);
    side.append(el("button", { type: "button", class: "btn secondary block no-print", onclick: () => window.print() }, "Print my plan"));
  }

  // ---------- Step by step for every city: Ride → Stay → Visit ----------
  // One question per screen. Choices are remembered in that city's plan (plans[id].flow), so Back,
  // refresh and visiting other cities keep them. Saving never means booking.
  const STEPS = [["ride", "Ride"], ["stay", "Stay"], ["visit", "Visit"]];
  const ICONS = {
    car: '<path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11m-14 0h14m-14 0a2 2 0 0 0-2 2v3h2v1.5a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V16h8v1.5a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V16h2v-3a2 2 0 0 0-2-2M7 13.6h.01M17 13.6h.01"/>',
    bus: '<rect x="5" y="3" width="14" height="15" rx="2.5"/><path d="M5 11h14M8 18v2.5M16 18v2.5M8.5 14.5h.01M15.5 14.5h.01M8 6.5h8"/>',
    home: '<path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
    plane: '<path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5v5l-2 1.5V21l3.5-1 3.5 1v-1.5l-2-1.5v-5Z"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    bed: '<path d="M2.5 6v13M2.5 15h19v4M21.5 15v-3a3 3 0 0 0-3-3h-8v6M6.5 12.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z"/>',
    check: '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M7.5 12.3l3 3 6-6.3" stroke="#fff" stroke-width="2.4"/>',
    bookmark: '<path d="M6.5 3.5h11v17L12 16.5l-5.5 4Z"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    phone: '<path d="M5 3.5h3.5l1.5 4-2 1.5a11 11 0 0 0 7 7l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.5 1.5C10.5 20.5 3.5 13.5 3.5 5A1.5 1.5 0 0 1 5 3.5Z"/>',
    apple: '<path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.8-3-.8C6.9 7.4 5 8.8 5 11.9c0 1.9.7 3.9 1.6 5.2.8 1.1 1.5 2 2.5 2s1.4-.7 2.6-.7 1.5.7 2.6.6 1.7-1.1 2.4-2.1c.8-1.1 1.1-2.2 1.1-2.3 0 0-2.4-.9-2.4-3.6ZM14.2 5.8c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2Z" fill="currentColor" stroke="none"/>',
    map: '<path d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11Z" fill="#EA4335" stroke="none"/><circle cx="12" cy="10" r="2.4" fill="#fff" stroke="none"/>',
  };
  function icon(name, size) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", size || 24); s.setAttribute("height", size || 24);
    s.setAttribute("aria-hidden", "true"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    s.innerHTML = ICONS[name];
    s.classList.add("ico");
    return s;
  }
  let FLOW_LOC = state.current || "seattle-childrens";
  const cfg = () => CITY_FLOW[FLOW_LOC];
  const stepHref = (step, id) => "#trip/" + (id || FLOW_LOC) + "/" + step;
  const flowOf = () => { const p = planFor(FLOW_LOC); p.flow = p.flow || {}; return p.flow; };
  function setFlow(key, value, focusKey) {
    flowOf()[key] = value;
    save();
    renderFlow(currentStep(), focusKey);
  }
  const currentStep = () => parseHash().step || "ride";
  const placeWord = (l) => (l.type === "hospital" ? "hospital" : "clinic");
  // Links to provider websites open in a new tab, so the family stays on the same step here.
  const extLink = (href, label, cls, aria) => el("a", { class: "btn " + (cls || "secondary"), href, target: "_blank", rel: "noopener", "aria-label": aria || label + " (opens in a new tab)" }, el("span", { text: label }), icon("ext", 16));
  const callLink = (phone, label, cls) => el("a", { class: "btn " + (cls || "secondary"), href: telHref(phone) }, icon("phone", 18), el("span", {}, label + " · ", el("span", { class: "ph", text: phone })));

  // A big answer button. Pressed = chosen. Only the chosen answer's details are shown.
  function choice(key, value, label, ico, opts) {
    const on = flowOf()[key] === value;
    return el("button", { type: "button", class: "choice" + (on ? " on" : "") + (opts && opts.pic ? " pic" : ""), "aria-pressed": on ? "true" : "false", "data-choice": key + ":" + value,
      onclick: () => (opts && opts.go) ? (flowOf()[key] = value, save(), go(opts.go)) : setFlow(key, value, key + ":" + value) },
      opts && opts.pic ? el("img", { src: opts.pic, alt: "", width: "120", height: "75" }) : icon(ico, 26),
      el("span", { class: "choice-label", text: label }),
      on ? el("span", { class: "choice-check" }, icon("check", 26)) : null);
  }

  function saveToggle(id) {
    const p = planFor(FLOW_LOC), r = res(id), saved = p.saved.includes(id);
    return el("button", { type: "button", class: "save-btn" + (saved ? " saved" : ""), "aria-pressed": saved ? "true" : "false", "data-save": id,
      "aria-label": (saved ? "Saved to my plan, not booked: " : "Save to my plan: ") + r.name,
      onclick: () => {
        // Check the plan as it is now (not when the screen was drawn), so one tap can never undo another save.
        const city = loc(FLOW_LOC).city, plan = planFor(FLOW_LOC);
        if (plan.saved.includes(id)) { plan.saved = plan.saved.filter((x) => x !== id); toast("Removed from your " + city + " plan"); }
        else { plan.saved.push(id); toast("Saved to your " + city + " plan. This doesn’t book it."); }
        save(); renderFlow(currentStep(), "save:" + id);
      } }, icon("bookmark", 20), el("span", { text: saved ? "Saved · not booked" : "Save" }));
  }

  // A short resource row: picture, name, one line, the next action, Save, and "More details" when wanted.
  function row(id, pic, actions, more) {
    const r = res(id);
    return el("div", { class: "row-card", "data-id": id },
      el("img", { class: "row-pic", src: pic, alt: "", width: "96", height: "58" }),
      el("div", { class: "row-text" },
        el("h3", { class: "row-name", text: r.name }),
        el("p", { class: "row-short", text: r.short || r.cost })),
      el("div", { class: "row-actions" }, actions, saveToggle(id)),
      more ? el("details", { class: "more" }, el("summary", { text: more.label || "More details" }), more.body) : null);
  }
  const factList = (pairs) => el("dl", { class: "facts" }, pairs.filter((x) => x && x[1]).map(([t, d]) => el("div", {}, el("dt", { text: t }), el("dd", {}, d))));
  const sourceLine = (r) => el("p", { class: "meta" }, el("a", { href: r.link, target: "_blank", rel: "noopener" }, "Official source ↗"), el("span", { text: " · Checked " + fmtDate(r.checked) }));

  // The next action for a place to stay or a visit resource: apply/check rooms online, open a guide, or call.
  function primaryAction(r) {
    if (r.request) return extLink(r.request.href, r.request.label, "primary", r.request.label + ": " + r.name + " (opens in a new tab)");
    if (r.requests && r.requests.length) return extLink(r.requests[0].href, r.requests[0].label, "primary", r.requests[0].label + ": " + r.name + " (opens in a new tab)");
    if (r.phone) return callLink(r.phone, r.callLabel || "Call", "primary");
    return null;
  }
  function detailsFor(r) {
    const body = [factList([["Cost", r.cost], ["What it offers", r.offers], ["Where", r.where], ["Address", r.address], ["Distance", r.distance], ["Stay length", r.minimum], ["Who can use it", r.who], ["How to get it", r.how]])];
    const more = [];
    if (r.requests && r.requests.length > 1) more.push(...r.requests.slice(1).map((q) => extLink(q.href, q.label)));
    if ((r.request || (r.requests && r.requests.length)) && r.phone) more.push(callLink(r.phone, r.callLabel || "Call"));
    if (more.length) body.push(el("div", { class: "btn-row" }, more));
    body.push(sourceLine(r));
    return body;
  }
  const resRow = ([id, pic]) => {
    const r = res(id);
    const label = r.minimum || /eligib|who can/i.test(r.who || "") ? "Who can use it, cost and details" : "More details";
    return row(id, pic, primaryAction(r), { label: r.category === "stay" && /Ronald/.test(r.name) ? "Who can stay, waitlist and cost" : label, body: detailsFor(r) });
  };

  function renderFlow(step, focusKey) {
    const l = loc(FLOW_LOC), f = flowOf(), c = cfg();
    const box = $("#flowContent");
    const foot = $("#flowFoot");
    // Keep "More details" sections open when the screen redraws (for example after Save).
    const openDetails = new Set([...box.querySelectorAll("details[open] > summary")].map((s) => s.textContent + "|" + (s.closest("[data-id]")?.dataset.id || "")));
    $("#flowDest").textContent = l.name;
    $("#flowArt").src = c.art;
    $("#flowSteps").replaceChildren(...STEPS.map(([k, label], i) => el("li", { class: k === step ? "on" : "" },
      el("a", { href: stepHref(k), "aria-current": k === step ? "step" : null }, el("span", { class: "num", text: i + 1 }), label))));
    let title, back, next;

    if (step === "ride") {
      title = "Do you already have a ride?";
      back = ["#home", "Back"];
      next = [stepHref("stay"), "Next: Places to stay"];
      const parts = [el("div", { class: "choices two", role: "group", "aria-label": title },
        choice("ride", "have", "Yes, show directions", "car"),
        choice("ride", "need", "I need a ride", "bus"))];
      if (f.ride === "have") {
        const dest = l.mapName + ", " + l.address;
        parts.push(el("div", { class: "reveal-panel" },
          el("h2", { class: "panel-title", text: "Directions to " + l.name }),
          el("div", { class: "btn-row" },
            el("a", { class: "btn secondary map-btn", href: appleMapsUrl(dest), target: "_blank", rel: "noopener", "data-map": "apple", "aria-label": "Apple Maps directions to " + l.name + " (opens in a new tab)" }, icon("apple", 22), el("span", { text: "Apple Maps" }), icon("ext", 16)),
            el("a", { class: "btn secondary map-btn", href: googleMapsUrl(dest), target: "_blank", rel: "noopener", "data-map": "google", "aria-label": "Google Maps directions to " + l.name + " (opens in a new tab)" }, icon("map", 22), el("span", { text: "Google Maps" }), icon("ext", 16))),
          (l.entrance || l.parking) ? el("details", { class: "more" }, el("summary", { text: "Parking and where to go" }),
            l.entrance ? el("p", { text: l.entrance }) : null, l.parking ? el("p", { text: "Parking: " + l.parking }) : null) : null));
      }
      if (f.ride === "need") {
        parts.push(el("div", { class: "reveal-panel" },
          el("h2", { class: "panel-title", text: "Where are you starting from?" }),
          el("div", { class: "choices three", role: "group", "aria-label": "Where are you starting from?" },
            choice("from", "home", "Traveling from home", "home"),
            choice("from", "station", "Arriving at an airport or station", "plane"),
            choice("from", "near", "Already near the " + placeWord(l), "pin")),
          rideDetail(f.from)));
      }
      box.replaceChildren(...parts);
    }

    if (step === "stay") {
      title = "Do you need a place to stay?";
      back = [stepHref("ride"), "Back"];
      next = [stepHref("visit"), "Next: Before and during your visit"];
      const parts = [el("div", { class: "choices two", role: "group", "aria-label": title },
        choice("stay", "day", "No, it’s a day trip", "sun", { go: stepHref("visit").slice(1) }),
        choice("stay", "yes", "Yes, show places", "bed"))];
      if (f.stay === "yes") {
        const kids = c.stays.map(resRow);
        if (c.help) {
          const h = res(c.help.id);
          kids.push(el("div", { class: "help-line" },
            el("p", {}, el("strong", { text: "Not sure which to choose? " }), c.help.text),
            callLink(h.phone, c.help.label)));
        }
        kids.push(el("p", { class: "fine", text: "Saving a place adds it to your plan so you remember to call. It does not book a room." }));
        parts.push(el("div", { class: "reveal-panel rows" }, kids));
      }
      box.replaceChildren(...parts);
    }

    if (step === "visit") {
      title = "What would help with your visit?";
      back = [stepHref("stay"), "Back"];
      next = ["#plan/" + FLOW_LOC, "View my trip plan"];
      const opts = [["ready", "Get ready for the appointment", "images/illus-get-ready.svg"], ["child", "Find something for my child", "images/illus-child-kit.svg"], ["quiet", "Find a quiet place for me", "images/illus-quiet-chair.svg"]]
        .filter(([k]) => c.visit[k] && c.visit[k].length);
      const parts = [el("div", { class: "choices pics " + (opts.length === 3 ? "three" : opts.length === 2 ? "two" : "one"), role: "group", "aria-label": title },
        opts.map(([k, label, pic]) => choice("visit", k, label, null, { pic })))];
      if (f.visit && c.visit[f.visit]) {
        const kids = c.visit[f.visit].map(resRow);
        if (f.visit === "child" && c.childNote) kids.push(el("p", { class: "fine", text: c.childNote }));
        parts.push(el("div", { class: "reveal-panel rows" }, kids));
      }
      // Items saved under another answer stay listed here, so choosing a new answer never hides them.
      const shown = new Set(f.visit && c.visit[f.visit] ? c.visit[f.visit].map(([id]) => id) : []);
      const alsoSaved = planFor(FLOW_LOC).saved.map(res).filter((r) => r && r.category === "visit" && !shown.has(r.id));
      if (alsoSaved.length) parts.push(el("p", { class: "also-saved" }, icon("bookmark", 18),
        el("span", {}, el("strong", { text: "Also saved for this visit: " }), alsoSaved.map((r) => r.name).join("; ") + ".")));
      if (opts.length < 3) parts.push(el("p", { class: "fine", text: "We only list help that " + l.name + " or its partners publish. " + (opts.length === 1 ? "This location doesn’t list activities or a quiet space for families, so ask staff when you arrive." : "Ask staff when you arrive about other family spaces.") }));
      box.replaceChildren(...parts);
    }

    for (const s of box.querySelectorAll("details > summary"))
      if (openDetails.has(s.textContent + "|" + (s.closest("[data-id]")?.dataset.id || ""))) s.parentElement.open = true;
    $("#flowTitle").textContent = title;
    foot.replaceChildren(
      el("a", { href: back[0], class: "btn ghost" }, "← " + back[1]),
      el("a", { href: next[0], class: "btn primary next" }, next[1] + " →"));
    if (focusKey) {
      const t = document.querySelector(`[data-choice="${focusKey}"]`) ||
        (focusKey.startsWith("save:") && document.querySelector(`[data-save="${focusKey.slice(5)}"]`));
      t && t.focus({ preventScroll: true });
      // Bring newly revealed details into view without jumping past the question.
      const panel = box.querySelector(".reveal-panel:last-of-type") || box.lastElementChild;
      if (panel && panel.classList.contains("reveal-panel") && !focusKey.startsWith("save:")) panel.classList.add("anim");
      if (!focusKey.startsWith("save:") && panel && panel.classList.contains("reveal-panel") && panel.getBoundingClientRect().bottom > innerHeight - 80)
        panel.scrollIntoView({ behavior: mqReduce.matches ? "auto" : "smooth", block: "nearest" });
    }
  }

  // "I need a ride": details for the place the family starts from.
  function rideDetail(from) {
    const l = loc(FLOW_LOC), c = cfg(), f = flowOf();
    const plannerBtn = () => extLink(c.planner.href, "Plan a bus or train trip", "primary", "Plan a bus or train trip with " + c.planner.name + ", " + l.name + " filled in (opens in a new tab)");
    const uberBtn = () => extLink(c.uber, "See price in Uber", "secondary", "See the price in Uber, with " + l.name + " as drop-off (opens in a new tab)");
    const plannerNote = el("p", { class: "fine", text: "“Plan a bus or train trip” opens " + c.planner.name + " with the " + placeWord(l) + " as your destination; add where you’re starting." });
    if (from === "home") {
      const ah = res("apple-health-rides");
      const kids = [
        el("p", { class: "lead-line", text: "Plan the trip on public transit, or get help through Apple Health (Medicaid) if your child is covered." }),
        el("div", { class: "btn-row" }, plannerBtn(),
          el("button", { type: "button", class: "btn secondary", "aria-expanded": f.ah ? "true" : "false", "data-choice": "ah:toggle",
            onclick: () => setFlow("ah", !f.ah, "ah:toggle") }, "Apple Health ride assistance")),
        plannerNote,
      ];
      if (f.ah) { const card = appleHealthCard(ah, "h3"); card.classList.add("ah-inline"); kids.push(card); }
      return el("div", { class: "ride-detail" }, kids);
    }
    if (from === "station") {
      if (c.arrival) {
        const r = res(c.arrival);
        return el("div", { class: "ride-detail" },
          el("div", { class: "info-card" },
            el("h3", { class: "row-name", text: "Seattle Children’s free ride to the " + placeWord(l) }),
            factList([["Cost", "Free. Wheelchair accessible."],
              ["Who can use it", "Seattle Children’s patients and families arriving at Sea-Tac Airport, the Amtrak station, a ferry terminal, Boeing Field, the Greyhound station or the Bolt Bus stop."],
              ["Goes to", "The Seattle hospital campus or the Bellevue Clinic and Surgery Center."],
              ["Call ahead", "At least 24 hours before you need the ride."],
              ["Pickup", "At the place you arrive. Tell Guest Services where and when."]]),
            el("div", { class: "btn-row" }, callLink(r.phone, "Call Guest Services to book", "primary"), saveToggle(r.id)),
            el("p", { class: "fine" }, "You can also email ", el("a", { href: "mailto:" + SEATTLE_FLOW.guestServices.email, text: SEATTLE_FLOW.guestServices.email }), ". Saving it doesn’t book the ride."),
            sourceLine(r)));
      }
      return el("div", { class: "ride-detail" },
        el("div", { class: "info-card" },
          el("p", {}, el("strong", { text: l.name + " doesn’t list a pickup service from airports or stations. " }), "From where you arrive, plan a bus or train trip, or check an Uber price."),
          el("div", { class: "btn-row" }, plannerBtn(), uberBtn()),
          el("p", { class: "fine", text: "Uber is a paid ride; Uber shows the price after you add your pickup spot. If your child has Apple Health, choose “Traveling from home” to see ride assistance." })));
    }
    if (from === "near") {
      const near = c.near.map(res);
      return el("div", { class: "ride-detail" },
        el("div", { class: "btn-row" }, plannerBtn(), uberBtn()),
        el("p", { class: "fine", text: "Both open with the " + placeWord(l) + " filled in. Uber is a paid ride; Uber shows the price after you add your pickup spot." + (c.youthFree ? " " + c.youthFree : "") }),
        el("details", { class: "more" }, el("summary", { text: "Buses and trains near the " + placeWord(l) }),
          near.map((r) => el("div", { class: "near-item" },
            el("p", {}, el("strong", { text: r.name }), r.covers ? " — " + r.covers.replace(/^[^:]*:\s*/, "") : ""),
            el("div", { class: "btn-row" }, (r.schedules || []).map((s) => extLink(s.href, /^\d|^Route/.test(s.label) && r.id === "metro-seattle" ? "Route " + s.label : s.label, "secondary small", s.label + " (opens in a new tab)")))))));
    }
    return null;
  }

  // My trip plan: one line each for Destination, Ride, Stay and Visit, with Edit links back to the step.
  // Saved items are reminders to call; the plan says plainly that nothing is booked.
  function renderTripPlan(body, side, l, p) {
    const f = p.flow || {}, c = CITY_FLOW[l.id];
    const savedOf = (cat) => p.saved.map(res).filter((r) => r && r.category === cat);
    const notBooked = () => el("span", { class: "tag-nb", text: "Not booked yet" });
    const line = (ico, label, value, actions, edit) => el("div", { class: "sum-row", role: "listitem" },
      el("span", { class: "sum-ico" }, icon(ico, 24)),
      el("div", { class: "sum-main" }, el("span", { class: "sum-label", text: label }), el("div", { class: "sum-value" }, value)),
      el("div", { class: "sum-actions no-print" }, actions),
      edit ? el("a", { class: "sum-edit no-print", href: edit, "aria-label": "Edit " + label.toLowerCase() }, "Edit") : null);
    const dest = l.mapName + ", " + l.address;
    const dirLinks = [el("a", { href: googleMapsUrl(dest), target: "_blank", rel: "noopener" }, "Google Maps ↗"), el("a", { href: appleMapsUrl(dest), target: "_blank", rel: "noopener" }, "Apple Maps ↗")];
    const word = placeWord(l);

    // Ride
    const rideValue = [], rideActions = [];
    if (f.ride === "have") { rideValue.push(el("p", { text: "I have a ride" })); rideActions.push(...dirLinks); }
    else if (f.ride === "need") {
      rideValue.push(el("p", { text: { home: "Traveling from home", station: "Arriving at an airport or station", near: "Already near the " + word }[f.from] || "I need a ride" }));
      if (f.from) rideActions.push(el("a", { href: c.planner.href, target: "_blank", rel: "noopener" }, "Plan a bus or train trip ↗"));
      if (f.from === "near" || (f.from === "station" && !c.arrival)) rideActions.push(el("a", { href: c.uber, target: "_blank", rel: "noopener" }, "See price in Uber ↗"));
    } else rideValue.push(el("p", { class: "muted", text: "Not chosen yet" }));
    for (const r of savedOf("travel")) {
      if (r.countyBased) {
        const b = brokerFor(state.county);
        rideValue.push(el("p", {}, el("strong", { text: "Apple Health ride: " }),
          b ? ["call " + b.name + " at ", el("span", { class: "nowrap", text: b.phone }), " (" + state.county + " County), 7–14 days before. "] : "choose your home county on the Ride step to see who to call. ", notBooked()));
        if (b) rideActions.push(el("a", { href: telHref(firstPhone(b.phone)) }, "Call " + firstPhone(b.phone)));
      } else if (r.id.startsWith("sc-free-ride")) {
        rideValue.push(el("p", {}, el("strong", { text: "Free ride: " }), "call Guest Services at ", el("span", { class: "nowrap", text: r.phone }), " at least 24 hours before. ", notBooked()));
        rideActions.push(el("a", { href: telHref(r.phone) }, "Call Guest Services"));
      } else {
        rideValue.push(el("p", {}, el("strong", { text: r.name })));
        const s = (r.schedules || [])[0]; if (s) rideActions.push(el("a", { href: s.href, target: "_blank", rel: "noopener" }, s.label + " ↗"));
      }
    }

    // Stay
    const stays = savedOf("stay"), stayValue = [], stayActions = [];
    if (stays.length) for (const r of stays) {
      stayValue.push(el("p", {}, el("strong", { text: r.name }), r.phone ? [" · Phone: ", el("span", { class: "nowrap", text: r.phone })] : "", " ", notBooked()));
      if (r.phone) stayActions.push(el("a", { href: telHref(r.phone) }, r.callLabel || "Call"));
      if (r.request) stayActions.push(el("a", { href: r.request.href, target: "_blank", rel: "noopener" }, r.request.label + " ↗"));
    }
    else if (f.stay === "day") stayValue.push(el("p", { text: "Day trip — no place needed" }));
    else if (f.stay === "yes") stayValue.push(el("p", { class: "muted", text: "Looking — nothing saved yet" }));
    else stayValue.push(el("p", { class: "muted", text: "Not chosen yet" }));

    // Visit
    const visits = savedOf("visit"), visitValue = [], visitActions = [];
    if (visits.length) for (const r of visits) {
      visitValue.push(el("p", {}, el("strong", { text: r.name }), r.phone ? [" · Phone: ", el("span", { class: "nowrap", text: r.phone })] : ""));
      const first = (r.requests || [])[0];
      if (first) visitActions.push(el("a", { href: first.href, target: "_blank", rel: "noopener" }, first.label + " ↗"));
      else if (r.phone) visitActions.push(el("a", { href: telHref(r.phone) }, "Call " + r.phone));
    }
    else visitValue.push(el("p", { class: "muted", text: "Nothing saved yet" }));

    body.append(
      el("div", { class: "plan-tools no-print" },
        el("a", { href: stepHref("visit", l.id), class: "back-link" }, "← Back to the " + l.city + " steps"),
        el("button", { type: "button", class: "btn secondary", onclick: () => window.print() }, "Print my plan")),
      el("div", { class: "summary", role: "list" },
        line("pin", "Destination", [el("p", {}, el("strong", { text: l.name })), el("p", { text: l.address }), l.phone ? el("p", { class: "loc-phone" }, "Phone: ", el("strong", { text: l.phone })) : null], dirLinks, "#home"),
        line("car", "Ride", rideValue, rideActions, stepHref("ride", l.id)),
        line("bed", "Stay", stayValue, stayActions, stepHref("stay", l.id)),
        line("bookmark", "Visit", visitValue, visitActions, stepHref("visit", l.id))),
      el("p", { class: "fine", text: "Saved items are reminders. Nothing here is booked until you call or apply with the provider." }));

    side.append(el("h2", { class: "section-title", text: "Before I go" }));
    const list = el("div", { class: "checklist" });
    for (const item of checklistItems(p)) {
      const input = el("input", { type: "checkbox", onchange: (e) => { p.checks[item.id] = e.target.checked; save(); } });
      input.checked = !!p.checks[item.id];
      list.append(el("label", { class: "option" }, input, el("span", { class: "box", "aria-hidden": "true" }), el("span", { class: "text", text: item.text })));
    }
    side.append(list);
  }

  // ---------- routing ----------
  // #home · #trip/<id>/<ride|stay|visit> · #plan/<id>. The address keeps the city and step, so refresh returns to the same screen.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  function parseHash() {
    const [view, id, step] = location.hash.slice(1).split("/");
    const okStep = (x) => (["ride", "stay", "visit"].includes(x) ? x : "ride");
    if (view === "trip") return { view: "flow", id, step: okStep(step) };
    // Links from earlier versions: #seattle/<step>, #city/<id>, #options
    if (view === "seattle") return { view: "flow", id: "seattle-childrens", step: okStep(id), legacy: true };
    if (view === "city") return { view: "flow", id, step: "ride", legacy: true };
    if (view === "options") return { view: "flow", id: state.current, step: "ride", legacy: true };
    if (view === "plan") return { view: "plan", id: id || state.current };
    return { view: "home" };
  }
  const currentView = () => parseHash().view;
  function go(h) { if (location.hash !== "#" + h) location.hash = h; else route(); }

  function route() {
    let { view: v, id, step, legacy } = parseHash();
    if (v === "flow" && !(loc(id) && CITY_FLOW[id])) { history.replaceState(null, "", "#home"); v = "home"; }
    else if (legacy) history.replaceState(null, "", "#trip/" + id + "/" + step);
    if (v === "plan" && id && !loc(id)) { history.replaceState(null, "", "#plan"); id = ""; }
    if ((v === "options" || v === "plan" || v === "flow") && id && id !== state.current) {
      const prev = loc(state.current);
      if (prev && hasPlan(prev.id)) toast("Your " + prev.city + " plan is kept. Open it anytime from My Trip Plan.");
      state.current = id;
      save();
    }
    $("#view-home").hidden = v !== "home";
    $("#view-options").hidden = v !== "options";
    $("#view-flow").hidden = v !== "flow";
    $("#view-plan").hidden = v !== "plan";
    document.body.dataset.view = v;
    if (v === "home") { fillStrip(); requestAnimationFrame(layoutStrip); } else syncStrip();
    if (v === "options") renderOptions();
    if (v === "flow") { FLOW_LOC = id; renderFlow(step); }
    if (v === "plan") renderPlan();
    updatePlanCount();
    window.scrollTo(0, 0);
    (v === "flow" ? $("#flowTitle") : $("#main")).focus({ preventScroll: true });
    const l = loc(state.current);
    document.title = v === "home" ? "Across WA – Plan your child’s hospital trip"
      : v === "options" ? l.city + ": rides, places to stay and visit help – Across WA"
      : v === "flow" ? { ride: "Ride", stay: "Places to stay", visit: "Visit help" }[step] + " – " + l.city + " – Across WA"
      : l ? "My " + l.city + " Trip Plan – Across WA" : "My Trip Plan – Across WA";
  }

  // "Skip to main content": move keyboard focus past the top bar without changing the address,
  // so it never sends a family back to Home from a step or their plan.
  document.querySelector(".skip").addEventListener("click", (e) => {
    e.preventDefault();
    const target = currentView() === "flow" ? $("#flowTitle") : $("#main");
    target.focus();
  });

  // "Choose a city ↓": move to the city cards and put keyboard focus on the heading above them.
  $("#chooseCity").addEventListener("click", (e) => {
    e.preventDefault();
    jumpTo($(".locations"), $("#locationsTitle"));
  });

  buildStrip();
  updatePlanCount();
  window.addEventListener("hashchange", route);
  route();
})();
