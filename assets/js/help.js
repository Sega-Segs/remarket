/* Help and safety (H10) */
(function () {
  const { t, icon, $ } = RM;
  const main = $("#main");
  function render() {
    document.title = t("help.title") + " · ReMarket";
    main.innerHTML = '<div class="container" style="max-width:860px"><h1>' + t("help.title") + '</h1><p class="muted" style="margin-top:6px">' + t("help.lead") + "</p>" +
      '<section class="section" id="safety"><h2 style="margin-bottom:14px">' + t("help.safety") + '</h2><div class="card card-pad stack">' +
      ["s1", "s2", "s3", "s4"].map(k => '<div class="row" style="align-items:flex-start"><span style="color:var(--green)">' + icon("shield") + "</span><p>" + t("help." + k) + "</p></div>").join("") + "</div></section>" +
      '<section class="section" id="posting"><h2 style="margin-bottom:14px">' + t("help.faq") + "</h2>" +
      [1, 2, 3, 4, 5, 6].map(n => '<details class="faq"' + (location.hash === "#posting" && n === 5 ? " open" : "") + "><summary>" + t("help.q" + n) + "</summary><p>" + t("help.a" + n) + "</p></details>").join("") + "</section>" +
      '<section class="section"><div class="notice">' + icon("mail") + "<span><strong>" + t("help.contact") + "</strong> " + t("help.contactText") + "</span></div></section></div>";
  }
  render();
  RM.onRender(render);
})();
