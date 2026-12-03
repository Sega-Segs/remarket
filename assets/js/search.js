/* Search results with live filters (UC1, UC2, UC6) */
(function () {
  const { t, icon, esc, $, $$, D } = RM;
  const main = $("#main");
  const KM_STEPS = [1, 2, 5, 10, 15, 20, 30, 50, 0]; // 0 = any distance
  const CONDS = ["new", "likenew", "good", "repair"];
  const FRAMES = ["S", "M", "L"];
  const CSIZES = ["XS", "S", "M", "L", "XL"];

  function readParams() {
    const p = new URLSearchParams(location.search);
    return {
      q: p.get("q") || "", cat: p.get("cat") || "", sub: p.get("sub") || "",
      place: p.get("place") || "", km: p.get("km") ? +p.get("km") : 0,
      min: p.get("min") || "", max: p.get("max") || "",
      cond: (p.get("cond") || "").split(",").filter(Boolean),
      verified: p.get("verified") === "1", reserved: p.get("reserved") !== "0",
      width: p.get("width") || "", frame: p.get("frame") || "", csize: p.get("csize") || "",
      sort: p.get("sort") || ""
    };
  }
  let f = readParams();
  // On phones the filters open from a button, so the results come first (heuristic finding #2)
  let filtersOpen = false;
  if (!f.place && RM.originPlace() && !new URLSearchParams(location.search).has("place")) f.place = RM.originPlace();

  function toQuery(x) {
    const p = new URLSearchParams();
    if (x.q) p.set("q", x.q);
    if (x.cat) p.set("cat", x.cat);
    if (x.sub) p.set("sub", x.sub);
    if (x.place) p.set("place", x.place);
    if (x.place && x.km) p.set("km", x.km);
    if (x.min) p.set("min", x.min);
    if (x.max) p.set("max", x.max);
    if (x.cond.length) p.set("cond", x.cond.join(","));
    if (x.verified) p.set("verified", "1");
    if (!x.reserved) p.set("reserved", "0");
    if (x.width) p.set("width", x.width);
    if (x.frame) p.set("frame", x.frame);
    if (x.csize) p.set("csize", x.csize);
    if (x.sort) p.set("sort", x.sort);
    return p.toString();
  }
  function syncUrl() { const q = toQuery(f); history.replaceState(null, "", "search.html" + (q ? "?" + q : "")); }

  function textMatch(l, q) {
    const words = RM.norm(q).split(/\s+/).filter(Boolean);
    const hay = RM.norm([l.title.en, l.title.cs, l.desc.en, l.desc.cs].join(" "));
    return words.every(w => hay.includes(w));
  }
  function results() {
    const origin = f.place || null;
    const subWords = f.sub ? (RM.KEYWORDS[f.sub] || []) : [];
    const qMeansSub = f.q && f.sub && RM.suggestSubs(f.q).some(s => s.sub === f.sub);
    // If "From" is higher than "To", use them the other way round (finding #16)
    const swap = f.min !== "" && f.max !== "" && +f.min > +f.max;
    const lo = swap ? f.max : f.min, hi = swap ? f.min : f.max;
    let list = RM.allListings().filter(l => l.status !== "sold");
    list = list.filter(l => {
      if (f.cat && l.cat !== f.cat) return false;
      if (f.sub && l.sub !== f.sub) return false;
      if (f.q && !qMeansSub && !textMatch(l, f.q)) return false;
      if (origin && f.km && RM.km(origin, l.place) > f.km) return false;
      if (lo !== "" && l.price < +lo) return false;
      if (hi !== "" && l.price > +hi) return false;
      if (f.cond.length && !f.cond.includes(l.cond)) return false;
      if (f.verified) { const s = RM.seller(l.seller); if (!s || !s.verified) return false; }
      if (!f.reserved && l.status === "reserved") return false;
      if (f.width && (l.width == null || l.width > +f.width)) return false;
      if (f.frame && l.frame !== f.frame) return false;
      if (f.csize && l.csize !== f.csize) return false;
      return true;
    });
    void subWords;
    const sort = f.sort || (origin ? "nearest" : "newest");
    const by = {
      newest: (a, b) => RM.daysOf(a) - RM.daysOf(b),
      nearest: (a, b) => (origin ? RM.km(origin, a.place) - RM.km(origin, b.place) : 0) || RM.daysOf(a) - RM.daysOf(b),
      cheap: (a, b) => a.price - b.price,
      expensive: (a, b) => b.price - a.price
    }[sort] || ((a, b) => 0);
    return list.sort(by);
  }

  function chips() {
    const c = [];
    const add = (label, clear) => c.push({ label, clear });
    if (f.q) add(t("search.chip.q", { q: f.q }), () => { f.q = ""; });
    if (f.sub) add(RM.subName(f.cat, f.sub), () => { f.sub = ""; });
    else if (f.cat) add(RM.catName(f.cat), () => { f.cat = ""; f.width = f.frame = f.csize = ""; });
    if (f.place) add(RM.placeShort(f.place), () => { f.place = ""; f.km = 0; });
    if (f.place && f.km) add(t("search.chip.km", { km: f.km }), () => { f.km = 0; });
    if (f.min !== "" && f.max !== "") add(t("search.chip.price", { from: RM.fmtNum(f.min), to: RM.fmtNum(f.max) }), () => { f.min = f.max = ""; });
    else if (f.max !== "") add(t("search.chip.priceTo", { to: RM.fmtNum(f.max) }), () => { f.max = ""; });
    else if (f.min !== "") add(t("search.chip.priceFrom", { from: RM.fmtNum(f.min) }), () => { f.min = ""; });
    f.cond.forEach(k => add(t("cond." + k), () => { f.cond = f.cond.filter(x => x !== k); }));
    if (f.verified) add(t("search.chip.verified"), () => { f.verified = false; });
    if (f.width) add(t("search.width") + ": " + f.width, () => { f.width = ""; });
    if (f.frame) add(t("search.frame") + ": " + f.frame, () => { f.frame = ""; });
    if (f.csize) add(t("search.csize") + ": " + f.csize, () => { f.csize = ""; });
    return c;
  }

  function filtersHTML() {
    const c = RM.cat(f.cat);
    const kmIdx = f.km ? Math.max(0, KM_STEPS.indexOf(f.km)) : KM_STEPS.length - 1;
    const extra = c && c.extra;
    return '<aside class="card filters' + (filtersOpen ? " open" : "") + '" id="filters" tabindex="-1" aria-label="' + t("search.filters") + '"><div class="row" style="margin-bottom:14px"><h2 style="margin:0">' + t("search.filters") + '</h2><span class="spacer"></span><button type="button" class="link-btn small" id="f-clear">' + t("search.clear") + "</button></div>" +
      '<div class="filter-group"><label for="f-cat">' + t("search.category") + '</label><select class="select" id="f-cat"><option value="">' + t("search.allCats") + "</option>" +
      D.categories.map(x => '<option value="' + x.id + '"' + (x.id === f.cat ? " selected" : "") + ">" + esc(x[RM.state.lang]) + "</option>").join("") + "</select>" +
      (c ? '<select class="select" id="f-sub" style="margin-top:8px" aria-label="' + t("post.subLabel") + '"><option value="">' + esc(t("search.allSubs", { cat: c[RM.state.lang] })) + "</option>" + c.subs.map(s => '<option value="' + s[0] + '"' + (s[0] === f.sub ? " selected" : "") + ">" + esc(RM.state.lang === "cs" ? s[2] : s[1]) + "</option>").join("") + "</select>" : "") + "</div>" +
      '<div class="filter-group"><label for="f-place">' + t("search.place") + '</label><div class="input-wrap">' + icon("pin") + '<input class="input" id="f-place" autocomplete="off" placeholder="' + esc(t("search.placePh")) + '"></div></div>' +
      '<div class="filter-group"><label for="f-km" id="f-km-label">' + (f.km ? t("search.distance", { km: f.km }) : t("search.distanceAny")) + '</label><input type="range" id="f-km" min="0" max="' + (KM_STEPS.length - 1) + '" step="1" value="' + kmIdx + '"' + (f.place ? "" : " disabled") + ' aria-describedby="f-km-help"><p class="help" id="f-km-help"' + (f.place ? " hidden" : "") + ">" + t("search.distanceNeedsPlace") + "</p></div>" +
      '<div class="filter-group"><span class="label">' + t("search.price") + '</span><div class="range-row"><input class="input" id="f-min" inputmode="numeric" placeholder="' + t("search.from") + '" aria-label="' + t("search.price") + " " + t("search.from") + '" value="' + esc(f.min) + '"><input class="input" id="f-max" inputmode="numeric" placeholder="' + t("search.to") + '" aria-label="' + t("search.price") + " " + t("search.to") + '" value="' + esc(f.max) + '"></div></div>' +
      '<div class="filter-group"><span class="label">' + t("search.condition") + "</span>" + CONDS.map(k => '<label class="check"><input type="checkbox" data-cond="' + k + '"' + (f.cond.includes(k) ? " checked" : "") + ">" + t("cond." + k) + "</label>").join("") + "</div>" +
      (extra === "width" ? '<div class="filter-group"><label for="f-width">' + t("search.width") + '</label><div class="input-wrap"><input class="input" id="f-width" inputmode="numeric" style="padding-left:12px" value="' + esc(f.width) + '"><span class="suffix">cm</span></div></div>' : "") +
      (extra === "frame" ? '<div class="filter-group"><span class="label">' + t("search.frame") + '</span><div class="seg">' + ["", ...FRAMES].map(v => '<label><input type="radio" name="f-frame" value="' + v + '"' + (f.frame === v ? " checked" : "") + "><span>" + (v || t("my.all")) + "</span></label>").join("") + "</div></div>" : "") +
      (extra === "csize" ? '<div class="filter-group"><span class="label">' + t("search.csize") + '</span><div class="seg">' + ["", ...CSIZES].map(v => '<label><input type="radio" name="f-csize" value="' + v + '"' + (f.csize === v ? " checked" : "") + "><span>" + (v || t("my.all")) + "</span></label>").join("") + "</div></div>" : "") +
      '<div class="filter-group"><span class="label">' + t("search.seller") + '</span><label class="check"><input type="checkbox" id="f-verified"' + (f.verified ? " checked" : "") + ">" + icon("shield", "icon-s") + t("search.verifiedOnly") + '</label><label class="check"><input type="checkbox" id="f-reserved"' + (f.reserved ? " checked" : "") + ">" + t("search.showReserved") + "</label></div>" +
      '<button type="button" class="btn btn-primary filters-done" id="f-done">' + t("search.showResults") + "</button></aside>";
  }

  function headingText() {
    if (f.sub) return RM.subName(f.cat, f.sub);
    if (f.cat) return RM.catName(f.cat);
    if (f.q) return t("search.chip.q", { q: f.q });
    return t("search.title");
  }

  function drawResults() {
    const list = results();
    const origin = f.place || null;
    $("#r-title").textContent = headingText();
    $("#r-count").textContent = list.length === 1 ? t("search.result1") : RM.tn("search.results", list.length);
    const sortSel = $("#r-sort");
    sortSel.value = f.sort || (origin ? "nearest" : "newest");
    sortSel.querySelector('option[value="nearest"]').disabled = !origin;
    const ch = chips();
    $("#r-chips").innerHTML = ch.map((c, i) => '<span class="chip">' + esc(c.label) + '<button type="button" data-chip="' + i + '" aria-label="' + t("a11y.remove") + ' ' + esc(c.label) + '">' + icon("x", "icon-s") + "</button></span>").join("");
    $$("[data-chip]").forEach(b => b.addEventListener("click", () => { ch[+b.dataset.chip].clear(); changed(true); }));
    // Category suggestion when the keyword matches a category (UC2)
    const s = f.q && !f.cat ? RM.suggestSubs(f.q)[0] : null;
    $("#r-suggest").innerHTML = s && s.score >= 2 ? '<div class="notice" style="margin-bottom:14px;align-items:center">' + icon("bulb") + "<span>" + esc(t("search.didYouMean", { cat: (s.sub ? RM.catName(s.cat) + " › " + RM.subName(s.cat, s.sub) : RM.catName(s.cat)) })) + '</span><span class="spacer"></span><button type="button" class="btn btn-dark btn-s" id="r-suggest-go">' + esc(s.sub ? RM.subName(s.cat, s.sub) : RM.catName(s.cat)) + "</button></div>" : "";
    if (s && s.score >= 2) $("#r-suggest-go").addEventListener("click", () => { f.cat = s.cat; f.sub = s.sub || ""; changed(true); });
    $("#r-list").innerHTML = list.length ? list.map(l => RM.rowHTML(l, origin)).join("") :
      '<div class="card empty"><div class="ic">' + icon("search", "icon-l") + "</div><h2>" + t("search.emptyTitle") + '</h2><p class="muted" style="margin:8px 0 18px">' + t("search.emptyText") + '</p><button type="button" class="btn btn-ghost" id="r-clear2">' + t("search.clear") + "</button></div>";
    const c2 = $("#r-clear2"); if (c2) c2.addEventListener("click", clearAll);
    document.title = headingText() + " · ReMarket";
  }

  function clearAll() { f = { q: "", cat: "", sub: "", place: "", km: 0, min: "", max: "", cond: [], verified: false, reserved: true, width: "", frame: "", csize: "", sort: "" }; changed(true); }

  function changed(rebuildFilters) {
    syncUrl();
    if (rebuildFilters) render(); else drawResults();
  }

  function render() {
    main.innerHTML = '<div class="container"><div class="search-layout">' + filtersHTML() +
      '<section aria-live="polite"><div class="results-head"><div><h1 id="r-title"></h1><span class="muted" id="r-count"></span></div><span class="spacer"></span>' +
      '<button type="button" class="btn btn-ghost btn-s filters-toggle" id="f-toggle" aria-controls="filters" aria-expanded="' + filtersOpen + '">' + icon("sliders", "icon-s") + t("search.filters") + (chips().length ? " (" + chips().length + ")" : "") + "</button>" +
      '<button type="button" class="btn btn-ghost btn-s" id="r-save">' + icon("bookmark", "icon-s") + t("search.save") + "</button>" +
      '<label class="small muted" for="r-sort">' + t("search.sort") + '</label><select class="select" id="r-sort" style="width:auto;height:36px">' +
      ["nearest", "newest", "cheap", "expensive"].map(k => '<option value="' + k + '">' + t("search.sort." + k) + "</option>").join("") + "</select></div>" +
      '<div class="chips" id="r-chips"></div><div id="r-suggest"></div><div id="r-list"></div></section></div></div>';

    const pc = RM.placeInput($("#f-place"), id => { f.place = id; if (!id) f.km = 0; else if (!f.km) f.km = 10; changed(true); });
    pc.set(f.place);
    $("#f-cat").addEventListener("change", e => { f.cat = e.target.value; f.sub = ""; f.width = f.frame = f.csize = ""; changed(true); });
    const sub = $("#f-sub"); if (sub) sub.addEventListener("change", e => { f.sub = e.target.value; changed(false); });
    const range = $("#f-km");
    range.addEventListener("input", () => { f.km = KM_STEPS[+range.value]; $("#f-km-label").textContent = f.km ? t("search.distance", { km: f.km }) : t("search.distanceAny"); changed(false); });
    let tm;
    const num = (el, key) => el.addEventListener("input", () => { el.value = el.value.replace(/[^\d]/g, ""); clearTimeout(tm); tm = setTimeout(() => { f[key] = el.value; changed(false); }, 250); });
    num($("#f-min"), "min"); num($("#f-max"), "max");
    const w = $("#f-width"); if (w) num(w, "width");
    $$("[data-cond]").forEach(cb => cb.addEventListener("change", () => { f.cond = $$("[data-cond]").filter(x => x.checked).map(x => x.dataset.cond); changed(false); }));
    $$('input[name="f-frame"]').forEach(r => r.addEventListener("change", () => { f.frame = r.value; changed(false); }));
    $$('input[name="f-csize"]').forEach(r => r.addEventListener("change", () => { f.csize = r.value; changed(false); }));
    $("#f-verified").addEventListener("change", e => { f.verified = e.target.checked; changed(false); });
    $("#f-reserved").addEventListener("change", e => { f.reserved = e.target.checked; changed(false); });
    $("#f-clear").addEventListener("click", clearAll);
    const setOpen = open => {
      filtersOpen = open;
      $("#filters").classList.toggle("open", open);
      $("#f-toggle").setAttribute("aria-expanded", open);
      document.body.classList.toggle("sheet-open", open);
      (open ? $("#filters") : $("#f-toggle")).focus();
    };
    $("#f-toggle").addEventListener("click", () => setOpen(!filtersOpen));
    $("#f-done").addEventListener("click", () => setOpen(false));
    $("#filters").addEventListener("keydown", e => { if (e.key === "Escape" && filtersOpen) setOpen(false); });
    $("#r-sort").addEventListener("change", e => { f.sort = e.target.value; changed(false); });
    $("#r-save").addEventListener("click", () => {
      const q = toQuery(f);
      if (RM.state.searches.some(s => s.query === q)) { RM.toast(t("search.saved")); return; }
      RM.state.searches.unshift({ id: "s" + Date.now(), query: q, label: chips().map(c => c.label).join(" · ") || t("search.title"), created: Date.now(), seen: results().map(l => l.id) });
      RM.save();
      RM.toast(t("search.saved"), { link: { href: "favourites.html?tab=searches", label: t("fav.searches") } });
    });
    drawResults();
  }

  render();
  RM.onRender(render);
})();
