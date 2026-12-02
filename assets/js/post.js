/* Post or edit a listing in four steps (UC7, UC8) */
(function () {
  const { t, icon, esc, $, $$, D } = RM;
  const main = $("#main");
  if (!RM.requireAuth("post.signin")) return;
  const editId = RM.param("edit");
  const editing = editId ? RM.listing(editId) : null;
  if (editId && (!editing || !RM.isOwner(editing))) { location.href = "my-listings.html"; return; }

  const STEPS = ["step1", "step2", "step3", "step4"];
  const FRAMES = ["S", "M", "L"];
  const CSIZES = ["XS", "S", "M", "L", "XL"];
  const u = RM.me();
  let step = 0;
  let errors = {};

  function blankDraft() {
    return { title: "", cat: "", sub: "", images: [], cond: "", size: "", width: "", frame: "", csize: "", place: u.place || "", desc: "", price: "", negotiable: false };
  }
  let d;
  if (editing) {
    d = {
      title: editing.title[editing.lang] || RM.title(editing), cat: editing.cat, sub: editing.sub, images: (editing.images || []).slice(),
      cond: editing.cond, size: editing.size, width: editing.width != null ? String(editing.width) : "", frame: editing.frame || "", csize: editing.csize || "",
      place: editing.place, desc: editing.desc[editing.lang] || "", price: String(editing.price), negotiable: !!editing.negotiable
    };
  } else {
    d = Object.assign(blankDraft(), RM.state.draft || {});
  }
  function keep() { if (!editing) { RM.state.draft = d; RM.save(); } }

  /* ---------- validation ---------- */
  function validate(i) {
    const e = {};
    if (i === 0) {
      if (d.title.trim().length < 5) e.title = t("post.err.title");
      if (!d.cat) e.cat = t("post.err.cat");
      else if (!d.sub) e.sub = t("post.err.sub");
    }
    if (i === 2) {
      if (!d.cond) e.cond = t("post.err.cond");
      if (!d.size.trim()) e.size = t("post.err.size");
      if (!d.place) e.place = t("post.err.place");
      if (d.width && !/^\d+$/.test(d.width)) e.width = t("post.err.width");
    }
    if (i === 3) {
      if (d.price === "" || !/^\d+$/.test(String(d.price))) e.price = t("post.err.price");
    }
    return e;
  }

  /* ---------- pieces ---------- */
  function field(key, label, inner, opts) {
    opts = opts || {};
    return '<div class="field' + (errors[key] ? " has-error" : "") + (opts.full ? " full" : "") + '" data-field="' + key + '"><label for="p-' + key + '">' + label +
      (opts.req ? ' <span class="opt">(' + t("post.required") + ")</span>" : opts.opt ? ' <span class="opt">(' + t("post.optional") + ")</span>" : "") + "</label>" + inner +
      (opts.help ? '<span class="help" id="p-' + key + '-help">' + opts.help + "</span>" : "") +
      '<span class="error-msg" id="p-' + key + '-err" role="alert">' + icon("alert", "icon-s") + esc(errors[key] || "") + "</span></div>";
  }
  function stepsHTML() {
    return '<ol class="steps" aria-label="' + t("post.stepOf", { n: step + 1 }) + '" style="list-style:none;padding:0">' + STEPS.map((s, i) =>
      '<li class="step ' + (i < step ? "done" : i === step ? "current" : "") + '"' + (i === step ? ' aria-current="step"' : "") + '><span class="num">' + (i < step ? icon("check", "icon-s") : i + 1) + "</span>" + t("post." + s) + "</li>").join("") + "</ol>";
  }
  function stepBody() {
    const c = RM.cat(d.cat);
    if (step === 0) {
      return '<div class="form-grid">' +
        field("title", t("post.titleLabel"), '<input class="input' + (d.title ? " filled" : "") + '" id="p-title" maxlength="80" value="' + esc(d.title) + '" placeholder="' + esc(t("post.titlePh")) + '" aria-describedby="p-title-help p-title-err">', { req: true, full: true, help: t("post.titleHelp") }) +
        field("cat", t("post.catLabel"), '<select class="select' + (d.cat ? " filled" : "") + '" id="p-cat"><option value="">' + t("post.choose") + "</option>" + D.categories.map(x => '<option value="' + x.id + '"' + (x.id === d.cat ? " selected" : "") + ">" + esc(x[RM.state.lang]) + "</option>").join("") + "</select>", { req: true }) +
        field("sub", t("post.subLabel"), '<select class="select' + (d.sub ? " filled" : "") + '" id="p-sub"' + (c ? "" : " disabled") + '><option value="">' + t("post.choose") + "</option>" + (c ? c.subs.map(s => '<option value="' + s[0] + '"' + (s[0] === d.sub ? " selected" : "") + ">" + esc(RM.state.lang === "cs" ? s[2] : s[1]) + "</option>").join("") : "") + "</select>", { req: true }) +
        "</div>";
    }
    if (step === 1) {
      return '<div class="field"><span style="font-weight:600;font-size:14px">' + t("post.photosLabel") + ' <span class="opt" style="font-weight:400;color:var(--muted)">(' + t("post.optional") + ')</span></span>' +
        '<label class="upload" id="drop" for="p-files">' + icon("camera", "icon-l") + '<strong style="display:block;margin-top:8px">' + t("post.photosDrop") + '</strong><span class="help">' + t("post.photosHelp") + '</span></label><input type="file" id="p-files" accept="image/*" multiple class="sr-only">' +
        '<div class="photo-grid">' + d.images.map((src, i) => '<div class="item"><div class="photo"><img src="' + src + '" alt=""></div>' + (i === 0 ? '<span class="tag cover">' + t("post.cover") + "</span>" : "") + '<button type="button" class="remove" data-rm="' + i + '" aria-label="' + t("fav.remove") + '">' + icon("x", "icon-s") + "</button></div>").join("") + "</div>" +
        (!d.images.length ? '<p class="help" style="margin-top:10px">' + icon("info", "icon-s") + " " + t("post.noPhotos") + "</p>" : "") + "</div>";
    }
    if (step === 2) {
      const extra = c && c.extra;
      return '<div class="form-grid">' +
        '<div class="field full' + (errors.cond ? " has-error" : "") + '" data-field="cond"><span style="font-weight:600;font-size:14px" id="cond-label">' + t("post.condLabel") + ' <span class="opt" style="font-weight:400;color:var(--muted)">(' + t("post.required") + ')</span></span><div class="seg" role="radiogroup" aria-labelledby="cond-label">' +
        ["new", "likenew", "good", "repair"].map(k => '<label title="' + esc(t("cond." + k + ".help")) + '"><input type="radio" name="p-cond" value="' + k + '"' + (d.cond === k ? " checked" : "") + "><span>" + t("cond." + k) + "</span></label>").join("") + "</div>" +
        '<span class="help" id="cond-help">' + (d.cond ? t("cond." + d.cond + ".help") : "") + '</span><span class="error-msg" role="alert">' + icon("alert", "icon-s") + esc(errors.cond || "") + "</span></div>" +
        field("size", t("post.sizeLabel"), '<input class="input' + (d.size ? " filled" : "") + '" id="p-size" value="' + esc(d.size) + '" placeholder="' + esc(t("post.sizePh")) + '" aria-describedby="p-size-help p-size-err">', { req: true, help: t("post.sizeHelp") }) +
        (extra === "width" ? field("width", t("post.widthLabel"), '<div class="input-wrap"><input class="input' + (d.width ? " filled" : "") + '" id="p-width" inputmode="numeric" style="padding-left:12px" value="' + esc(d.width) + '"><span class="suffix">cm</span></div>', { opt: true }) :
          extra === "frame" ? '<div class="field"><span style="font-weight:600;font-size:14px">' + t("post.frameLabel") + '</span><div class="seg">' + FRAMES.map(v => '<label><input type="radio" name="p-frame" value="' + v + '"' + (d.frame === v ? " checked" : "") + "><span>" + v + "</span></label>").join("") + "</div></div>" :
            extra === "csize" ? '<div class="field"><span style="font-weight:600;font-size:14px">' + t("post.csizeLabel") + '</span><div class="seg">' + CSIZES.map(v => '<label><input type="radio" name="p-csize" value="' + v + '"' + (d.csize === v ? " checked" : "") + "><span>" + v + "</span></label>").join("") + "</div></div>" : "<div></div>") +
        field("place", t("post.placeLabel"), '<div class="input-wrap">' + icon("pin") + '<input class="input' + (d.place ? " filled" : "") + '" id="p-place" autocomplete="off" placeholder="' + esc(t("search.placePh")) + '"></div>', { req: true, full: true, help: t("post.placeHelp") }) +
        field("desc", t("post.descLabel"), '<textarea class="textarea' + (d.desc ? " filled" : "") + '" id="p-desc" maxlength="1500" placeholder="' + esc(t("post.descPh")) + '">' + esc(d.desc) + "</textarea>", { opt: true, full: true }) +
        "</div>";
    }
    // step 3: price
    return '<div class="form-grid">' +
      field("price", t("post.priceLabel"), '<div class="input-wrap"><input class="input' + (d.price !== "" ? " filled" : "") + '" id="p-price" inputmode="numeric" style="padding-left:12px;font-size:18px;font-weight:600" value="' + esc(d.price) + '"><span class="suffix">Kč</span></div>', { req: true, help: t("post.priceHelp") }) +
      '<div class="field" style="justify-content:center"><label class="check"><input type="checkbox" id="p-neg"' + (d.negotiable ? " checked" : "") + ">" + t("post.negotiable") + "</label></div>" +
      '<div class="full" id="hint">' + hintHTML() + "</div></div>";
  }

  function hintHTML() {
    let sim = RM.allListings().filter(l => l.sub === d.sub && l.id !== editId).map(l => l.price).sort((a, b) => a - b);
    if (sim.length < 3) sim = RM.allListings().filter(l => l.cat === d.cat && l.id !== editId).map(l => l.price).sort((a, b) => a - b);
    if (sim.length < 2) return '<div class="price-hint">' + icon("bulb", "icon-s") + " " + t("post.hintNone") + "</div>";
    const min = sim[0], max = sim[sim.length - 1], mid = sim[Math.floor(sim.length / 2)];
    const p = d.price !== "" ? +d.price : null;
    const pos = p == null ? null : Math.max(0, Math.min(100, (p - min) / Math.max(1, max - min) * 100));
    const verdict = p == null ? "" : p < min + (mid - min) * 0.5 ? t("post.hintLow") : p > mid + (max - mid) * 0.5 ? t("post.hintHigh") : t("post.hintOk");
    return '<div class="price-hint"><strong>' + icon("bulb", "icon-s") + " " + t("post.hintTitle") + '</strong><p style="margin-top:4px">' + t("post.hintText", { n: sim.length, min: RM.fmtNum(min), max: RM.fmtNum(max), mid: RM.fmtNum(mid) }) + "</p>" +
      '<div class="bar">' + (pos != null ? '<span class="mark" style="left:' + pos + '%"></span>' : "") + '</div><div class="row small"><span>' + RM.fmtNum(min) + ' Kč</span><span class="spacer"></span><span>' + RM.fmtNum(max) + " Kč</span></div>" +
      (verdict ? '<p style="margin-top:6px;font-weight:600">' + verdict + "</p>" : "") + "</div>";
  }

  function previewListing() {
    const c = RM.cat(d.cat);
    return {
      id: editId || "preview", seller: RM.mySellerId(), cat: d.cat || "other", sub: d.sub, lang: RM.state.lang,
      title: { [RM.state.lang]: d.title || "…" }, desc: { [RM.state.lang]: d.desc }, price: d.price === "" ? 0 : +d.price,
      cond: d.cond || "good", size: d.size || "–", place: d.place || u.place || "prague1", days: 0, status: "active",
      images: d.images, ph: "#DCE1D8", icon: c ? c.icon : "package"
    };
  }
  function previewHTML() {
    const l = previewListing();
    const s = RM.seller(l.seller);
    return '<div class="card card-pad preview-card"><span class="small muted" style="text-transform:uppercase;letter-spacing:.5px;font-weight:600">' + t("post.preview") + '</span>' +
      '<div style="margin-top:10px">' + RM.photoHTML(l, "pv", 0) + "</div>" +
      '<h3 style="margin-top:12px;font-size:17px">' + esc(d.title || "…") + "</h3>" +
      '<div class="row" style="gap:6px;margin-top:6px">' + (d.cond ? '<span class="tag">' + t("cond." + d.cond) + "</span>" : "") + (d.size ? '<span class="tag tag-outline">' + esc(d.size) + "</span>" : "") + "</div>" +
      (d.place ? '<div class="row small muted" style="gap:5px;margin-top:8px">' + icon("pin", "icon-s") + esc(RM.placeShort(d.place)) + "</div>" : "") +
      '<div class="row small" style="margin-top:6px">' + RM.sellerLine(s) + "</div>" +
      '<div class="tile-price" style="margin-top:8px">' + (d.price !== "" ? RM.fmtPrice(+d.price) : "– Kč") + "</div>" +
      '<p class="help" style="margin-top:10px">' + t("post.previewHelp") + "</p>" +
      '<div class="notice" style="margin-top:14px"><span>' + icon("info") + '</span><span><strong style="display:block">' + t("post.why") + "</strong>" + t("post.why" + (step + 1)) + "</span></div></div>";
  }

  function render() {
    document.title = (editing ? t("post.editTitle") : t("post.title")) + " · ReMarket";
    main.innerHTML = '<div class="container"><div class="page-head"><div><h1>' + (editing ? t("post.editTitle") : t("post.title")) + '</h1><span class="muted">' + t("post.stepOf", { n: step + 1 }) + (editing ? "" : " · " + t("post.draftKept")) + "</span></div></div>" +
      stepsHTML() +
      '<div class="post-layout"><form class="card card-pad" id="post-form" novalidate><h2 style="margin-bottom:18px">' + t("post." + STEPS[step]) + "</h2>" + stepBody() +
      '<div class="form-actions">' + (step > 0 ? '<button type="button" class="btn btn-ghost" id="p-back">' + icon("chevL", "icon-s") + t("post.back") + "</button>" : '<a class="btn btn-ghost" href="' + (editing ? "listing.html?id=" + editId : "home.html") + '">' + t("post.cancel") + "</a>") +
      '<span class="spacer"></span>' +
      (step < 3 ? '<button type="submit" class="btn btn-dark">' + t("post.next", { step: t("post." + STEPS[step + 1]) }) + icon("chevR", "icon-s") + "</button>" : '<button type="submit" class="btn btn-primary">' + icon("check", "icon-s") + (editing ? t("post.saveChanges") : t("post.publish")) + "</button>") +
      "</div></form><div id=\"preview\">" + previewHTML() + "</div></div></div>";
    bind();
    const firstErr = $(".has-error input, .has-error select, .has-error textarea");
    if (firstErr) firstErr.focus();
  }
  function refreshPreview() { $("#preview").innerHTML = previewHTML(); }
  function clearErr(key) {
    if (!errors[key]) return;
    delete errors[key];
    const f = $('[data-field="' + key + '"]'); if (f) f.classList.remove("has-error");
  }

  function bind() {
    const on = (sel, ev, fn) => { const el = $(sel); if (el) el.addEventListener(ev, fn); };
    const text = (key) => on("#p-" + key, "input", e => { d[key] = e.target.value; e.target.classList.toggle("filled", !!e.target.value); clearErr(key); keep(); refreshPreview(); });
    ["title", "size", "desc"].forEach(text);
    on("#p-width", "input", e => { e.target.value = e.target.value.replace(/[^\d]/g, ""); d.width = e.target.value; clearErr("width"); keep(); });
    on("#p-price", "input", e => { e.target.value = e.target.value.replace(/[^\d]/g, ""); d.price = e.target.value; clearErr("price"); keep(); refreshPreview(); $("#hint").innerHTML = hintHTML(); });
    on("#p-neg", "change", e => { d.negotiable = e.target.checked; keep(); });
    on("#p-cat", "change", e => { d.cat = e.target.value; d.sub = ""; d.width = d.frame = d.csize = ""; clearErr("cat"); keep(); render(); });
    on("#p-sub", "change", e => { d.sub = e.target.value; clearErr("sub"); keep(); render(); });
    $$('input[name="p-cond"]').forEach(r => r.addEventListener("change", () => { d.cond = r.value; clearErr("cond"); $("#cond-help").textContent = t("cond." + d.cond + ".help"); keep(); refreshPreview(); }));
    $$('input[name="p-frame"]').forEach(r => r.addEventListener("change", () => { d.frame = r.value; keep(); }));
    $$('input[name="p-csize"]').forEach(r => r.addEventListener("change", () => { d.csize = r.value; keep(); }));
    const placeEl = $("#p-place");
    if (placeEl) { const pc = RM.placeInput(placeEl, id => { d.place = id; clearErr("place"); placeEl.classList.toggle("filled", !!id); keep(); refreshPreview(); }); pc.set(d.place); }
    const files = $("#p-files");
    if (files) {
      files.addEventListener("change", () => addFiles(files.files));
      const drop = $("#drop");
      ["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("drag"); }));
      ["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("drag"); }));
      drop.addEventListener("drop", e => addFiles(e.dataTransfer.files));
      $$("[data-rm]").forEach(b => b.addEventListener("click", () => { d.images.splice(+b.dataset.rm, 1); keep(); render(); }));
    }
    on("#p-back", "click", () => { errors = {}; step--; render(); window.scrollTo(0, 0); });
    $("#post-form").addEventListener("submit", e => {
      e.preventDefault();
      errors = validate(step);
      if (Object.keys(errors).length) { render(); return; }
      if (step < 3) { step++; render(); window.scrollTo(0, 0); return; }
      publish();
    });
  }

  function addFiles(list) {
    const room = 8 - d.images.length;
    const arr = Array.from(list).filter(f => f.type.startsWith("image/")).slice(0, room);
    Promise.all(arr.map(shrink)).then(urls => { d.images = d.images.concat(urls.filter(Boolean)); keep(); render(); });
  }
  function shrink(file) {
    // Make photos small, so they fit in the browser storage
    return new Promise(resolve => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const k = Math.min(1, 640 / Math.max(img.width, img.height));
          const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.72));
        };
        img.onerror = () => resolve(null);
        img.src = r.result;
      };
      r.onerror = () => resolve(null);
      r.readAsDataURL(file);
    });
  }

  function publish() {
    const lang = RM.state.lang;
    const c = RM.cat(d.cat);
    const common = {
      cat: d.cat, sub: d.sub, price: +d.price, cond: d.cond, size: d.size.trim(), place: d.place, negotiable: d.negotiable,
      width: d.width ? +d.width : undefined, frame: d.frame || undefined, csize: d.csize || undefined, images: d.images.slice(), photos: Math.max(1, d.images.length)
    };
    if (editing) {
      const patch = Object.assign({}, common, {
        title: { cs: d.title.trim(), en: d.title.trim() }, desc: { cs: d.desc.trim(), en: d.desc.trim() }
      });
      // keep the seller's own language as the original
      patch.title[editing.lang] = d.title.trim(); patch.desc[editing.lang] = d.desc.trim();
      if (!d.images.length) delete patch.images;
      RM.updateListing(editId, patch);
      RM.state.flash = t("post.saved");
      RM.save();
      location.href = "listing.html?id=" + editId;
      return;
    }
    const acc = RM.account(u.id); acc.postLang = lang;
    const l = Object.assign({
      id: "m" + Date.now(), seller: RM.mySellerId(), lang,
      title: { [lang]: d.title.trim() }, desc: { [lang]: d.desc.trim() },
      created: Date.now(), days: 0, status: "active", views: 0, ph: "#DCE1D8", icon: c ? c.icon : "package"
    }, common);
    RM.state.mine.push(l);
    RM.state.draft = null;
    RM.state.flash = t("post.done");
    RM.save();
    location.href = "listing.html?id=" + l.id;
  }

  render();
  RM.onRender(render);
})();
