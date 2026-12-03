/* Home page */
(function () {
  const { t, icon, esc, $, D } = RM;
  const main = $("#main");

  function render() {
    document.title = t("home.title") + " · ReMarket";
    const origin = RM.originPlace();
    const active = RM.allListings().filter(l => l.status !== "sold");
    const counts = {};
    active.forEach(l => { counts[l.cat] = (counts[l.cat] || 0) + 1; });
    const fresh = active.slice().sort((a, b) => {
      if (origin) return RM.km(origin, a.place) - RM.km(origin, b.place) || RM.daysOf(a) - RM.daysOf(b);
      return RM.daysOf(a) - RM.daysOf(b);
    }).filter(l => l.status === "active").slice(0, 8);

    main.innerHTML =
      '<section class="hero"><div class="container">' +
      "<h1>" + t("home.title") + '</h1><p class="lead">' + t("home.lead") + "</p>" +
      '<form class="hero-search" action="search.html" autocomplete="off">' +
      '<div class="field"><label for="hs-q">' + t("home.what") + '</label><input id="hs-q" name="q" placeholder="' + esc(t("home.whatPh")) + '"></div>' +
      '<div class="field"><label for="hs-place">' + t("home.where") + '</label><input id="hs-place" placeholder="' + esc(t("home.wherePh")) + '"></div>' +
      '<div class="field"><label for="hs-km">' + t("home.distance") + '</label><select id="hs-km">' +
      [2, 5, 10, 20, 50].map(k => '<option value="' + k + '"' + (k === 10 ? " selected" : "") + ">" + t("search.chip.km", { km: k }) + "</option>").join("") +
      '<option value="">' + t("search.distanceAny") + "</option></select></div>" +
      '<button class="btn btn-primary" type="submit">' + icon("search") + t("home.go") + "</button></form>" +
      '<div class="hero-points"><span>' + icon("message") + t("home.p1") + "</span><span>" + icon("mail") + t("home.p2") + "</span><span>" + icon("shield") + t("home.p3") + "</span></div>" +
      "</div></section>" +

      '<div class="container">' +
      '<section class="section"><div class="section-head"><h2>' + t("home.categories") + '</h2></div><div class="cat-grid">' +
      D.categories.map(c => '<a class="cat-tile" href="search.html?cat=' + c.id + '"><span class="ic">' + icon(c.icon) + "</span><span><strong>" + esc(c[RM.state.lang]) + '</strong><span class="muted">' + (counts[c.id] || 0) + " " + RM.tn("home.listings", counts[c.id] || 0) + "</span></span></a>").join("") +
      "</div></section>" +

      '<section class="section"><div class="section-head"><h2>' + t(origin ? "home.new" : "home.newAll") + '</h2><span class="spacer"></span><a class="link-btn" href="search.html' + (origin ? "?place=" + origin + "&sort=nearest" : "?sort=newest") + '">' + t("home.seeAll") + '</a></div><div class="tile-grid">' +
      fresh.map(l => RM.tileHTML(l, origin)).join("") + "</div></section>" +

      '<section class="section"><div class="section-head"><h2>' + t("home.why") + '</h2></div><div class="why">' +
      [["tag", "w1"], ["shield", "w2"], ["translate", "w3"]].map(([ic, k]) => '<div class="card"><div class="ic">' + icon(ic) + "</div><h3>" + t("home." + k + "t") + '</h3><p class="muted" style="margin-top:6px">' + t("home." + k) + "</p></div>").join("") +
      "</div></section>" +

      '<section class="section"><div class="card card-pad row" style="background:var(--peach);border-color:var(--peach);justify-content:space-between"><h2 style="font-size:19px">' + t("home.sellCta") + '</h2><a class="btn btn-primary" href="post.html">' + icon("plus") + t("nav.post") + "</a></div></section>" +
      "</div>";

    const placeIn = $("#hs-place");
    const pc = RM.placeInput(placeIn);
    if (origin) pc.set(origin);
    $(".hero-search").addEventListener("submit", e => {
      e.preventDefault();
      if (!pc.check()) { placeIn.focus(); return; }
      const p = new URLSearchParams();
      const q = $("#hs-q").value.trim();
      if (q) {
        p.set("q", q);
        // If the keyword clearly means one category, filter by it straight away (UC2)
        const s = RM.suggestSubs(q)[0];
        if (s && s.score >= 3) { p.set("cat", s.cat); if (s.sub) p.set("sub", s.sub); }
      }
      if (placeIn.dataset.place) { p.set("place", placeIn.dataset.place); if ($("#hs-km").value) p.set("km", $("#hs-km").value); p.set("sort", "nearest"); }
      location.href = "search.html" + (p.toString() ? "?" + p : "");
    });
  }
  render();
  RM.onRender(render);
})();
