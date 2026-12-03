/* Sign in and sign up with e-mail only, phone optional */
(function () {
  const { t, icon, esc, $, $$ } = RM;
  const main = $("#main");
  const next = RM.param("next") || "home.html";
  const msgKey = RM.param("msg");
  let mode = RM.param("mode") === "signup" ? "signup" : "signin";
  let errors = {};
  let values = { email: "", password: "", name: "", phone: "", place: "" };

  function safeNext() { return /^[a-z-]+\.html(\?.*)?$/i.test(next) ? next : "home.html"; }
  if (RM.me() && !msgKey) { location.href = safeNext(); return; }

  function field(key, label, input, opts) {
    opts = opts || {};
    return '<div class="field' + (errors[key] ? " has-error" : "") + '" data-field="' + key + '" style="margin-bottom:16px"><label for="a-' + key + '">' + label + (opts.opt ? ' <span class="opt">(' + t("post.optional") + ")</span>" : "") + "</label>" + input +
      (opts.help ? '<span class="help">' + opts.help + "</span>" : "") + '<span class="error-msg" role="alert">' + icon("alert", "icon-s") + esc(errors[key] || "") + "</span></div>";
  }
  function inp(key, type, ph, extra) {
    return '<input class="input' + (values[key] ? " filled" : "") + '" id="a-' + key + '" name="' + key + '" type="' + type + '" value="' + esc(values[key]) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + (extra || "") + ">";
  }

  function render() {
    const up = mode === "signup";
    document.title = t(up ? "auth.signupTitle" : "auth.signinTitle") + " · ReMarket";
    main.innerHTML = '<div class="container"><div class="auth">' +
      (msgKey ? '<div class="notice" style="margin-bottom:16px">' + icon("info") + "<span>" + esc(t(msgKey)) + "</span></div>" : "") +
      '<div class="card"><h1 style="font-size:24px;margin-bottom:18px">' + t(up ? "auth.signupTitle" : "auth.signinTitle") + "</h1>" +
      (errors.form ? '<div class="notice notice-coral" role="alert" style="margin-bottom:16px">' + icon("alert") + "<span>" + esc(errors.form) + "</span></div>" : "") +
      '<form id="auth-form" novalidate>' +
      (up ? field("name", t("auth.name"), inp("name", "text", t("auth.namePh"), ' autocomplete="name"'), { help: t("auth.namePublic") }) : "") +
      field("email", t("auth.email"), inp("email", "email", t("auth.emailPh"), ' autocomplete="email"')) +
      field("password", t("auth.password"), inp("password", "password", "", up ? ' autocomplete="new-password"' : ' autocomplete="current-password"'), { help: up ? t("auth.passwordHelp") : "" }) +
      (up ? field("place", t("auth.place"), '<div class="input-wrap">' + icon("pin") + inp("place", "text", t("search.placePh"), ' autocomplete="off"') + "</div>", { opt: true, help: t("auth.placeHelp") }) +
        field("phone", t("auth.phone"), inp("phone", "tel", "+420 / +55 / …", ' autocomplete="tel"'), { opt: true, help: t("auth.phoneHelp") }) : "") +
      '<button class="btn btn-primary btn-block" type="submit">' + t(up ? "auth.signupBtn" : "auth.signinBtn") + "</button></form>" +
      '<p class="small" style="margin-top:16px;text-align:center">' + t(up ? "auth.toSignin" : "auth.toSignup") + ' <button type="button" class="link-btn" id="a-switch">' + t(up ? "auth.toSigninLink" : "auth.toSignupLink") + "</button></p>" +
      '<div class="divider">' + t("auth.why") + '</div><p class="small muted">' + t("auth.whyText") + "</p></div>" +
      '<div class="demo-box"><strong class="small">' + icon("info", "icon-s") + " " + t("auth.demo") + '</strong><p class="small muted" style="margin:4px 0 10px">' + t("auth.demoText") + '</p><div class="row"><button type="button" class="btn btn-ghost btn-s" data-demo="lucas">' + t("auth.demoLucas") + '</button><button type="button" class="btn btn-ghost btn-s" data-demo="jan">' + t("auth.demoJan") + "</button></div></div>" +
      "</div></div>";

    $$("#auth-form input").forEach(el => el.addEventListener("input", () => { values[el.name] = el.value; el.classList.toggle("filled", !!el.value); const f = el.closest(".field"); if (f && errors[el.name]) { f.classList.remove("has-error"); delete errors[el.name]; } }));
    const placeEl = $("#a-place");
    if (placeEl) { const pc = RM.placeInput(placeEl, id => { values.placeId = id; }); if (values.placeId) pc.set(values.placeId); }
    $("#a-switch").addEventListener("click", () => { mode = up ? "signin" : "signup"; errors = {}; render(); });
    $$("[data-demo]").forEach(b => b.addEventListener("click", () => {
      const a = RM.D.demoUsers[b.dataset.demo];
      mode = "signin"; errors = {}; values.email = a.email; values.password = "remarket"; render();
      $("#a-password").focus();
    }));
    $("#auth-form").addEventListener("submit", e => { e.preventDefault(); submit(up); });
    const firstErr = $(".has-error input"); if (firstErr) firstErr.focus();
  }

  function submit(up) {
    errors = {};
    const email = values.email.trim().toLowerCase();
    if (up && !values.name.trim()) errors.name = t("auth.err.name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = t("auth.err.email");
    if (values.password.length < 6) errors.password = t("auth.err.password");
    if (Object.keys(errors).length) { render(); return; }
    let acc = RM.state.accounts.find(a => a.email.toLowerCase() === email);
    if (up) {
      if (acc) { errors.email = t("auth.err.exists"); errors.form = t("auth.toSignin") + " " + t("auth.toSigninLink"); render(); return; }
      acc = { id: "u" + Date.now(), name: values.name.trim(), email, password: values.password, phone: values.phone.trim(), place: values.placeId || "", verified: false, since: new Date().toISOString().slice(0, 7), sellerId: null };
      RM.state.accounts.push(acc);
    } else if (!acc || acc.password !== values.password) {
      errors.form = t("auth.err.wrong"); render(); return;
    }
    RM.signIn(acc.id);
    RM.state.flash = t("auth.welcome", { name: acc.name.split(" ")[0] });
    RM.save();
    location.href = safeNext();
  }

  render();
  RM.onRender(render);
})();
