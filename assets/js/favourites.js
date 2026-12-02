/* Favourites and saved searches (UC6) */
(function () {
  const { t, icon, esc, $, $$ } = RM;
  const main = $("#main");
  let tab = RM.param("tab") === "searches" ? "searches" : "items";

  function searchCount(s) {
    // Count with the same rules as the results page: active and reserved items in the saved filters
    const p = new URLSearchParams(s.query);
    const q = RM.norm(p.get("q") || "");
    const list = RM.allListings().filter(l => l.status !== "sold").filter(l => {
      if (p.get("cat") && l.cat !== p.get("cat")) return false;
      if (p.get("sub") && l.sub !== p.get("sub")) return false;
      if (q && !p.get("sub") && !q.split(/\s+/).every(w => RM.norm([l.title.en, l.title.cs, l.desc.en, l.desc.cs].join(" ")).includes(w))) return false;
      if (p.get("place") && p.get("km") && RM.km(p.get("place"), l.place) > +p.get("km")) return false;
      if (p.get("max") && l.price > +p.get("max")) return false;
      if (p.get("min") && l.price < +p.get("min")) return false;
      if (p.get("cond") && !p.get("cond").split(",").includes(l.cond)) return false;
      if (p.get("verified") === "1") { const sl = RM.seller(l.seller); if (!sl || !sl.verified) return false; }
      if (p.get("reserved") === "0" && l.status === "reserved") return false;
      return true;
    });
    return { total: list.length, fresh: list.filter(l => !(s.seen || []).includes(l.id)).length };
  }

  function render() {
    document.title = t("fav.title") + " · ReMarket";
    const favs = RM.state.favs.map(RM.listing).filter(l => l && !l.deleted);
    const origin = RM.originPlace();
    let body = "";
    if (tab === "items") {
      body = favs.length ? '<div>' + favs.map(l => {
        const changed = RM.state.favSnap[l.id] && RM.state.favSnap[l.id] !== l.status;
        return (changed ? '<div class="notice notice-warn small" style="margin-bottom:-6px;border-bottom-left-radius:0;border-bottom-right-radius:0">' + icon("bell", "icon-s") + t("fav.statusChanged") + ": " + t("status." + l.status) + "</div>" : "") +
          (l.status === "sold" ? RM.rowHTML(l, origin).replace('class="result"', 'class="result" style="opacity:.65"') : RM.rowHTML(l, origin));
      }).join("") + "</div>" +
        (!RM.me() ? '<p class="help" style="margin-top:8px">' + icon("info", "icon-s") + " " + t("fav.browserNote") + "</p>" : "")
        : '<div class="card empty"><div class="ic">' + icon("heart", "icon-l") + "</div><h2>" + t("fav.empty") + '</h2><p class="muted" style="margin:8px 0 18px">' + t("fav.emptyText") + '</p><a class="btn btn-dark" href="search.html">' + t("search.title") + "</a></div>";
    } else {
      const ss = RM.state.searches;
      body = ss.length ? '<div class="card">' + ss.map(s => {
        const c = searchCount(s);
        return '<div class="row" style="padding:16px 20px;border-bottom:1px solid var(--line)"><span class="ic" style="color:var(--green)">' + icon("bookmark") + '</span><div style="flex:1"><strong>' + esc(s.label) + '</strong><div class="small muted">' + t("search.results", { n: c.total }) + (c.fresh ? ' · <span class="tag tag-coral">' + t("fav.newMatches", { n: c.fresh }) + "</span>" : "") + "</div></div>" +
          '<a class="btn btn-dark btn-s" href="search.html?' + esc(s.query) + '" data-open="' + s.id + '">' + t("fav.open") + '</a><button type="button" class="btn btn-ghost btn-s" data-del="' + s.id + '">' + icon("trash", "icon-s") + t("fav.remove") + "</button></div>";
      }).join("") + "</div>"
        : '<div class="card empty"><div class="ic">' + icon("bookmark", "icon-l") + "</div><h2>" + t("fav.emptySearch") + '</h2><p class="muted" style="margin:8px 0 18px">' + t("fav.emptySearchText") + '</p><a class="btn btn-dark" href="search.html">' + t("search.title") + "</a></div>";
    }
    main.innerHTML = '<div class="container" style="max-width:1000px"><div class="page-head"><h1>' + t("fav.title") + "</h1></div>" +
      '<div class="tabs" role="tablist"><button role="tab" data-tab="items" aria-selected="' + (tab === "items") + '">' + icon("heart", "icon-s") + t("fav.items") + ' <span class="muted">' + favs.length + '</span></button><button role="tab" data-tab="searches" aria-selected="' + (tab === "searches") + '">' + icon("bookmark", "icon-s") + t("fav.searches") + ' <span class="muted">' + RM.state.searches.length + "</span></button></div>" +
      body + "</div>";
    $$("[data-tab]").forEach(b => b.addEventListener("click", () => { tab = b.dataset.tab; history.replaceState(null, "", "favourites.html" + (tab === "searches" ? "?tab=searches" : "")); render(); }));
    $$("[data-del]").forEach(b => b.addEventListener("click", () => {
      const removed = RM.state.searches.find(s => s.id === b.dataset.del);
      RM.state.searches = RM.state.searches.filter(s => s.id !== b.dataset.del); RM.save(); render();
      RM.toast(t("fav.remove"), { undo: () => { RM.state.searches.unshift(removed); RM.save(); render(); } });
    }));
    $$("[data-open]").forEach(a => a.addEventListener("click", () => {
      const s = RM.state.searches.find(x => x.id === a.dataset.open);
      if (s) { s.seen = RM.allListings().map(l => l.id); RM.save(); }
    }));
  }
  // Removing a heart on this page should also remove the row
  document.addEventListener("click", e => { if (e.target.closest("[data-fav]")) setTimeout(render, 0); });
  render();
  RM.onRender(render);
})();
