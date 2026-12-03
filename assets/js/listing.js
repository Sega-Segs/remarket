/* Listing detail (UC3, UC4, UC5, UC6, UC8, UC9) */
(function () {
  const { t, icon, esc, $, $$ } = RM;
  const main = $("#main");
  const id = RM.param("id");
  let photo = 0;
  let translated = true; // title and description are both shown translated, with "Show original" (finding #8)
  let chatOpen = RM.param("chat") === "1";

  function factRows(l, origin) {
    const d = RM.isOwner(l) ? null : RM.distanceFrom(l, origin);
    return '<dl class="facts">' +
      "<dt>" + t("listing.condition") + '</dt><dd><span class="tag">' + t("cond." + l.cond) + '</span> <span class="muted small">' + t("cond." + l.cond + ".help") + "</span></dd>" +
      "<dt>" + t("listing.size") + "</dt><dd>" + esc(l.size) + "</dd>" +
      "<dt>" + t("listing.pickup") + "</dt><dd>" + esc(RM.placeName(l.place)) + (d != null ? ' <span class="muted">· ' + t("search.fromYou", { km: String(d).replace(".", RM.state.lang === "cs" ? "," : ".") }) + "</span>" : "") + "</dd>" +
      "<dt>" + t("listing.posted") + "</dt><dd>" + RM.dateText(RM.daysOf(l)) + "</dd>" +
      "<dt>" + t("listing.views") + "</dt><dd>" + t("listing.viewsN", { n: l.views || 0 }) + "</dd></dl>";
  }

  function sellerCard(s) {
    if (!s) return "";
    const ratingRow = s.ratings ? '<span class="stars">' + icon("star", "icon-s") + "</span> " + t("seller.ratingN", { r: s.rating.toFixed(1), n: s.ratings }) : '<span class="muted">' + t("seller.noRatings") + "</span>";
    return '<div class="card card-pad seller-card"><div class="row"><span class="avatar avatar-l">' + esc(RM.initials(s.name)) + '</span><div><h2 style="font-size:18px">' + esc(s.short) + "</h2>" +
      (s.verified ? '<span class="verified">' + icon("shield", "icon-s") + t("seller.verified") + "</span>" : '<span class="small muted">' + t("seller.notVerified") + "</span>") +
      '</div><span class="spacer"></span><a class="btn btn-ghost btn-s" href="seller.html?id=' + encodeURIComponent(s.id) + '">' + t("seller.profile") + "</a></div>" +
      '<dl class="facts" style="margin-top:14px"><dt>' + t("seller.rating") + "</dt><dd>" + ratingRow + "</dd><dt>" + t("seller.since") + "</dt><dd>" + RM.monthName(s.since) + "</dd><dt>" + t("seller.replies") + "</dt><dd>" + t("seller.reply." + s.reply) + "</dd><dt>" + t("seller.speaks") + "</dt><dd>" + t("seller.lang." + s.lang) + "</dd></dl></div>";
  }

  function ownerBar(l) {
    if (!RM.isOwner(l)) return "";
    const st = l.status;
    return '<div class="owner-bar" role="region" aria-label="' + t("owner.bar") + '"><strong style="margin-right:auto">' + icon("user", "icon-s") + " " + t("owner.bar") + " · " + t("status." + st) + "</strong>" +
      '<a class="btn btn-ghost btn-s" href="post.html?edit=' + l.id + '">' + icon("edit", "icon-s") + t("owner.edit") + "</a>" +
      (st === "sold" ? '<button class="btn btn-soft btn-s" data-act="relist">' + t("owner.relist") + "</button>" :
        (st === "reserved" ? '<button class="btn btn-ghost btn-s" data-act="active">' + t("owner.unreserve") + "</button>" : '<button class="btn btn-ghost btn-s" data-act="reserved">' + t("owner.reserve") + "</button>") +
        '<button class="btn btn-soft btn-s" data-act="sold">' + icon("check", "icon-s") + t("owner.sold") + "</button>") +
      '<button class="btn btn-ghost btn-s" data-act="delete" aria-label="' + t("owner.delete") + '">' + icon("trash", "icon-s") + "</button></div>";
  }

  function render() {
    const l = RM.listing(id);
    if (!l || l.deleted) {
      main.innerHTML = '<div class="container"><div class="card empty"><div class="ic">' + icon("alert", "icon-l") + "</div><h1>" + t("common.notFoundTitle") + '</h1><p class="muted" style="margin:8px 0 18px">' + t("listing.notFound") + '</p><a class="btn btn-dark" href="search.html">' + t("listing.backToSearch") + "</a></div></div>";
      return;
    }
    const s = RM.seller(l.seller);
    const origin = RM.originPlace();
    const owner = RM.isOwner(l);
    const c = RM.cat(l.cat);
    const total = l.images && l.images.length ? l.images.length : (l.photos || 4);
    if (photo >= total) photo = 0;
    document.title = RM.title(l) + " · ReMarket";

    const canTranslate = l.lang !== RM.state.lang && l.desc[RM.state.lang];
    const descText = canTranslate && translated ? l.desc[RM.state.lang] : (l.desc[l.lang] || Object.values(l.desc)[0]);
    const trLabel = RM.state.lang === "cs" ? t("listing.translateCs") : t("listing.translate");

    const notice = owner ? "" : l.status === "reserved" ? '<div class="notice notice-warn" style="margin-bottom:16px">' + icon("clock") + "<span>" + t("listing.reservedNotice") + "</span></div>" :
      l.status === "sold" ? '<div class="notice notice-coral" style="margin-bottom:16px">' + icon("info") + "<span>" + t("listing.soldNotice") + "</span></div>" : "";

    const similar = RM.allListings().filter(x => x.id !== l.id && x.sub === l.sub && x.status !== "sold").slice(0, 4);
    const more = RM.allListings().filter(x => x.id !== l.id && x.seller === l.seller && x.status !== "sold").slice(0, 4);

    main.innerHTML = '<div class="container">' +
      '<nav class="breadcrumb" aria-label="' + t("a11y.breadcrumb") + '"><a href="home.html">ReMarket</a>›<a href="search.html?cat=' + l.cat + '">' + esc(RM.catName(l.cat)) + '</a>›<a href="search.html?cat=' + l.cat + "&sub=" + l.sub + '">' + esc(RM.subName(l.cat, l.sub)) + "</a>›<span>" + esc(RM.title(l)) + "</span></nav>" +
      ownerBar(l) + notice +
      '<div class="detail"><div class="detail-main">' +
      '<div class="gallery"><div style="position:relative">' + RM.photoHTML(l, "main", photo, t("listing.photo", { n: photo + 1, total })) + (l.status === "sold" ? '<div class="sold-overlay">' + t("status.sold") + "</div>" : "") +
      (total > 1 ? '<button class="fav-btn" style="position:absolute;left:12px;top:50%;transform:translateY(-50%)" data-photo="prev" aria-label="' + t("a11y.prev") + '">' + icon("chevL") + '</button><button class="fav-btn" style="position:absolute;right:12px;top:50%;transform:translateY(-50%)" data-photo="next" aria-label="' + t("a11y.next") + '">' + icon("chevR") + "</button>" : "") +
      '</div>' + (total < 2 ? "" : '<div class="thumbs">' + Array.from({ length: Math.min(total, 5) }, (_, i) => '<button type="button" data-thumb="' + i + '" aria-current="' + (i === photo) + '" aria-label="' + t("listing.photo", { n: i + 1, total }) + '">' + RM.photoHTML(l, "", i) + "</button>").join("") + "</div>") + "</div>" +
      '<div class="card card-pad desc-card" style="margin-top:16px"><div class="desc-head"><h2 style="font-size:18px">' + t("listing.description") + '</h2><span class="spacer"></span>' +
      (canTranslate ? '<button type="button" class="chip" id="tr-btn" style="cursor:pointer">' + icon("translate", "icon-s") + (translated ? t("listing.showOriginal") : trLabel) + "</button>" : "") + "</div>" +
      '<p id="desc" style="white-space:pre-line">' + esc(descText) + "</p>" +
      (canTranslate && translated ? '<p class="translated-note">' + icon("translate", "icon-s") + t(l.lang === "cs" ? "listing.translatedFrom" : "listing.translatedFromEn") + "</p>" : "") +
      '<p class="translated-note" style="margin-top:14px">' + icon("pin", "icon-s") + t("listing.exactPlace") + "</p></div>" +
      "</div>" +

      '<div class="stack detail-side" style="margin-top:0">' +
      '<div class="card card-pad"><h1 style="font-size:26px">' + esc(RM.title(l)) + "</h1>" +
      (RM.titleTranslated(l) ? '<p class="translated-note">' + icon("translate", "icon-s") + t("listing.titleTranslated") + ' · <span lang="' + l.lang + '">' + esc(l.title[l.lang]) + "</span></p>" : "") +
      '<div class="price-big">' + RM.fmtPrice(l.price) + "</div>" + (l.negotiable ? '<span class="small muted">' + t("listing.negotiable") + "</span>" : "") +
      factRows(l, origin) +
      '<div class="row">' + (owner ? '<a class="btn btn-dark" style="flex:1" href="messages.html">' + icon("message") + t("nav.messages") + "</a>" :
        '<button type="button" class="btn btn-primary" style="flex:1" id="msg-btn"' + (l.status === "sold" ? " disabled" : "") + ">" + icon("message") + t("listing.message") + "</button>") +
      (owner ? "" : '<button type="button" class="btn btn-ghost" data-fav="' + l.id + '" aria-pressed="' + RM.isFav(l.id) + '">' + icon("heart") + '<span data-fav-label>' + (RM.isFav(l.id) ? t("listing.saved") : t("listing.save")) + "</span></button>") +
      '<button type="button" class="btn btn-ghost" id="share-btn" aria-label="' + t("listing.share") + '" title="' + t("listing.share") + '">' + icon("copy") + "</button></div></div>" +
      '<div id="chat-slot"></div>' +
      sellerCard(s) +
      '<div class="notice">' + icon("shield") + "<span>" + t("listing.safety") + ' <a href="help.html#safety" style="font-weight:600">' + t("listing.safetyMore") + "</a></span></div>" +
      '<p style="text-align:right"><button type="button" class="link-btn small" id="report-btn" style="color:var(--muted)">' + icon("flag", "icon-s") + " " + t("listing.report") + "</button></p>" +
      "</div></div>" +

      (more.length ? '<section class="section"><div class="section-head"><h2>' + esc(t("listing.otherFromSeller", { name: s ? s.short : "" })) + '</h2></div><div class="tile-grid">' + more.map(x => RM.tileHTML(x, origin)).join("") + "</div></section>" : "") +
      (similar.length ? '<section class="section"><div class="section-head"><h2>' + t("listing.similar") + '</h2><span class="spacer"></span><a class="link-btn" href="search.html?cat=' + l.cat + "&sub=" + l.sub + '">' + t("home.seeAll") + '</a></div><div class="tile-grid">' + similar.map(x => RM.tileHTML(x, origin)).join("") + "</div></section>" : "") +
      "</div>";

    // style fix for the fav button with label
    const fb = $('.btn[data-fav]'); if (fb) fb.classList.toggle("fav-on", RM.isFav(l.id));

    $$("[data-thumb]").forEach(b => b.addEventListener("click", () => { photo = +b.dataset.thumb; render(); }));
    $$("[data-photo]").forEach(b => b.addEventListener("click", () => { photo = (photo + (b.dataset.photo === "next" ? 1 : -1) + total) % total; render(); }));
    const tr = $("#tr-btn"); if (tr) tr.addEventListener("click", () => { translated = !translated; render(); });
    $("#share-btn").addEventListener("click", () => {
      const url = location.href.split("&chat")[0];
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => RM.toast(t("listing.copied")), () => RM.toast(url));
    });
    $("#report-btn").addEventListener("click", async () => {
      const ok = await RM.confirmBox({ title: t("listing.report"), text: t("listing.reportAsk"), confirm: t("listing.reportSend") });
      if (ok) { RM.state.reported.push(l.id); RM.save(); RM.toast(t("listing.reported")); }
    });
    const mb = $("#msg-btn");
    if (mb) mb.addEventListener("click", () => {
      if (!RM.me()) { location.href = "signin.html?next=" + encodeURIComponent("listing.html?id=" + l.id + "&chat=1") + "&msg=chat.signin"; return; }
      chatOpen = true; openChat(true);
    });
    $$("[data-act]").forEach(b => b.addEventListener("click", () => {
      const a = b.dataset.act;
      if (a === "sold") RM.markSold(l.id, render);
      else if (a === "delete") RM.deleteListing(l.id, () => { location.href = "my-listings.html"; });
      else RM.setStatus(l.id, a === "relist" ? "active" : a, { after: render });
    }));
    if (chatOpen && !owner && RM.me()) openChat(false);
  }

  function openChat(scroll) {
    const l = RM.listing(id);
    const slot = $("#chat-slot");
    const c = RM.chatFor(l.id);
    RM.save();
    slot.innerHTML = '<div class="card chat" id="chat-box"></div>';
    RM.renderChat($("#chat-box"), c, { focus: true });
    if (scroll) slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  render();
  RM.onRender(render);
})();
