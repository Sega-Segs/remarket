/* My listings: seller tools only for the owner (UC8) */
(function () {
  const { t, icon, esc, $, $$ } = RM;
  const main = $("#main");
  if (!RM.requireAuth("auth.needed")) return;
  let tab = "all";

  function chatCount(id) { return Object.values(RM.state.chats).filter(c => c.listingId === id && c.msgs.length).length; }

  function render() {
    document.title = t("my.title") + " · ReMarket";
    const sid = RM.mySellerId();
    const mine = RM.allListings().filter(l => l.seller === sid);
    const groups = { all: mine, active: mine.filter(l => l.status === "active"), reserved: mine.filter(l => l.status === "reserved"), sold: mine.filter(l => l.status === "sold") };
    const list = groups[tab];
    const rows = list.map(l =>
      "<tr><td><a href=\"listing.html?id=" + l.id + '" class="row" style="text-decoration:none">' + RM.photoHTML(l) + "<span><strong>" + esc(RM.title(l)) + '</strong><span class="small muted" style="display:block">' + esc(RM.subName(l.cat, l.sub)) + " · " + RM.timeAgo(RM.daysOf(l)) + "</span></span></a></td>" +
      "<td><strong>" + RM.fmtPrice(l.price) + "</strong></td>" +
      '<td><span class="tag tag-' + l.status + '">' + t("status." + l.status) + "</span></td>" +
      '<td class="muted">' + icon("eye", "icon-s") + " " + (l.views || 0) + " · " + icon("message", "icon-s") + " " + chatCount(l.id) + "</td>" +
      '<td><div class="row" style="gap:6px;justify-content:flex-end"><a class="btn btn-ghost btn-s" href="post.html?edit=' + l.id + '">' + icon("edit", "icon-s") + t("owner.edit") + "</a>" +
      (l.status === "sold" ? '<button class="btn btn-soft btn-s" data-act="relist" data-id="' + l.id + '">' + t("owner.relist") + "</button>" :
        (l.status === "reserved" ? '<button class="btn btn-ghost btn-s" data-act="active" data-id="' + l.id + '">' + t("owner.unreserve") + "</button>" : '<button class="btn btn-ghost btn-s" data-act="reserved" data-id="' + l.id + '">' + t("owner.reserve") + "</button>") +
        '<button class="btn btn-soft btn-s" data-act="sold" data-id="' + l.id + '">' + icon("check", "icon-s") + t("owner.sold") + "</button>") +
      '<button class="btn btn-ghost btn-s" data-act="delete" data-id="' + l.id + '" aria-label="' + t("owner.delete") + '" title="' + t("owner.delete") + '">' + icon("trash", "icon-s") + "</button></div></td></tr>").join("");

    main.innerHTML = '<div class="container"><div class="page-head"><h1>' + t("my.title") + '</h1><span class="spacer"></span><a class="btn btn-primary" href="post.html">' + icon("plus") + t("nav.post") + "</a></div>" +
      (mine.length ? '<div class="tabs" role="tablist">' + ["all", "active", "reserved", "sold"].map(k => '<button role="tab" data-tab="' + k + '" aria-selected="' + (tab === k) + '">' + t("my." + k) + ' <span class="muted">' + groups[k].length + "</span></button>").join("") + "</div>" +
        (list.length ? '<div class="card" style="overflow:hidden"><table class="table"><thead><tr><th>' + t("my.item") + "</th><th>" + t("my.price") + "</th><th>" + t("my.status") + "</th><th>" + t("my.stats") + '</th><th style="text-align:right">' + t("my.actions") + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>" : '<div class="card empty"><p class="muted">' + t("my.emptyTab") + "</p></div>")
        : '<div class="card empty"><div class="ic">' + icon("tag", "icon-l") + "</div><h2>" + t("my.empty") + '</h2><p class="muted" style="margin:8px 0 18px">' + t("my.emptyText") + '</p><a class="btn btn-primary" href="post.html">' + icon("plus") + t("nav.post") + "</a></div>") +
      "</div>";
    $$("[data-tab]").forEach(b => b.addEventListener("click", () => { tab = b.dataset.tab; render(); }));
    $$("[data-act]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.id, a = b.dataset.act;
      if (a === "sold") RM.markSold(id, render);
      else if (a === "delete") RM.deleteListing(id, render);
      else RM.setStatus(id, a === "relist" ? "active" : a, { after: render });
    }));
  }
  render();
  RM.onRender(render);
})();
