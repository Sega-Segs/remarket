/* Seller profile (UC4) */
(function () {
  const { t, icon, esc, $ } = RM;
  const main = $("#main");
  const id = RM.param("id");

  function render() {
    const s = RM.seller(id);
    if (!s) {
      main.innerHTML = '<div class="container"><div class="card empty"><h1>' + t("common.notFoundTitle") + '</h1><p style="margin-top:16px"><a class="btn btn-dark" href="search.html">' + t("listing.backToSearch") + "</a></p></div></div>";
      return;
    }
    document.title = s.short + " · ReMarket";
    const all = RM.allListings().filter(l => l.seller === s.id);
    const active = all.filter(l => l.status !== "sold");
    const sold = all.filter(l => l.status === "sold").length + (s.ratings || 0);
    const reviews = (RM.D.reviews[s.id] || []);
    const origin = RM.originPlace();
    main.innerHTML = '<div class="container">' +
      '<div class="card card-pad"><div class="profile-head"><span class="avatar avatar-xl">' + esc(RM.initials(s.name)) + "</span><div><h1>" + esc(s.short) + "</h1>" +
      (s.verified ? '<span class="verified" style="margin-top:4px">' + icon("shield", "icon-s") + t("seller.verified") + "</span>" : '<span class="small muted">' + t("seller.notVerified") + "</span>") +
      '<p class="muted" style="margin-top:4px">' + icon("pin", "icon-s") + " " + esc(RM.placeName(s.place)) + "</p></div></div>" +
      '<div class="stat-row"><div class="stat"><span class="small muted">' + t("seller.rating") + "</span><strong>" + (s.ratings ? "★ " + s.rating.toFixed(1) + ' <span class="small muted">(' + s.ratings + ")</span>" : '<span style="font-size:14px;font-weight:500">' + t("seller.noRatings") + "</span>") + '</strong></div>' +
      '<div class="stat"><span class="small muted">' + t("seller.since") + "</span><strong>" + RM.monthName(s.since) + '</strong></div><div class="stat"><span class="small muted">' + t("seller.replies") + "</span><strong>" + t("seller.reply." + s.reply) + '</strong></div><div class="stat"><span class="small muted">' + t("seller.speaks") + "</span><strong>" + t("seller.lang." + s.lang) + "</strong></div></div></div>" +
      '<section class="section"><div class="section-head"><h2>' + t("seller.active") + '</h2><span class="muted">' + active.length + '</span></div><div class="tile-grid">' + (active.length ? active.map(l => RM.tileHTML(l, origin)).join("") : '<p class="muted">' + t("my.emptyTab") + "</p>") + "</div></section>" +
      '<section class="section"><div class="section-head"><h2>' + t("seller.reviews") + '</h2><span class="muted">' + reviews.length + '</span></div><div class="card card-pad">' +
      (reviews.length ? reviews.map(r => '<div class="review"><div class="row"><strong>' + esc(r.by) + '</strong><span class="stars">' + "★".repeat(r.stars) + '</span><span class="spacer"></span><span class="small muted">' + RM.timeAgo(r.days) + "</span></div><p style=\"margin-top:4px\">" + esc(r[RM.state.lang] || r.en) + "</p></div>").join("") : '<p class="muted">' + t("seller.noReviews") + "</p>") +
      "</div></section></div>";
    void sold;
  }
  render();
  RM.onRender(render);
})();
