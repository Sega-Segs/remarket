/* Messages: inbox and chat threads (UC5) */
(function () {
  const { t, icon, esc, $, $$ } = RM;
  const main = $("#main");
  if (!RM.requireAuth("chat.signin")) return;
  let current = RM.param("c");

  function render() {
    document.title = t("nav.messages") + " · ReMarket";
    const chats = RM.chatsForMe().filter(c => c.msgs.length);
    if (!current && chats.length) current = chats[0].id;
    const u = RM.me();
    main.innerHTML = '<div class="container"><div class="page-head"><h1>' + t("nav.messages") + "</h1></div>" +
      (chats.length ? '<div class="card inbox"><div class="inbox-list" role="list">' +
        chats.map(c => {
          const l = RM.listing(c.listingId);
          const last = c.msgs[c.msgs.length - 1];
          const txt = last ? (last.text[RM.state.lang] || last.text[last.lang]) : "";
          const unread = (c.unread || {})[u.id] || 0;
          return '<button type="button" class="inbox-item" role="listitem" data-c="' + c.id + '" aria-current="' + (c.id === current) + '">' + (l ? RM.photoHTML(l) : "") +
            '<span style="flex:1;min-width:0"><span class="row" style="gap:6px"><strong>' + esc(RM.otherName(c)) + '</strong><span class="spacer"></span>' + (unread ? '<span class="badge">' + unread + "</span>" : "") + "</span>" +
            '<span class="small" style="display:block">' + esc(l ? RM.title(l) : "") + " " + (l ? RM.statusTag(l.status) : "") + '</span><span class="preview" style="display:block">' + esc(txt) + "</span></span></button>";
        }).join("") + '</div><div class="chat" id="thread"></div></div>'
        : '<div class="card empty"><div class="ic">' + icon("message", "icon-l") + "</div><h2>" + t("chat.empty") + '</h2><p class="muted" style="margin:8px 0 18px">' + t("chat.emptyText") + '</p><a class="btn btn-dark" href="search.html">' + t("search.title") + "</a></div>") +
      "</div>";
    $$("[data-c]").forEach(b => b.addEventListener("click", () => {
      current = b.dataset.c; history.replaceState(null, "", "messages.html?c=" + current); render();
    }));
    const box = $("#thread");
    if (box) {
      const c = RM.state.chats[current];
      if (c) RM.renderChat(box, c, { showListing: true });
      else box.innerHTML = '<div class="empty muted">' + t("chat.pick") + "</div>";
      // badges in the list update after reading
      const btn = $('[data-c="' + current + '"] .badge'); if (btn) btn.remove();
    }
  }
  render();
  RM.onRender(render);
})();
