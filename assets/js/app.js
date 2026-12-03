/* ReMarket prototype: shared logic for all pages.
   State is kept in localStorage so the prototype works without a server. */
(function () {
  const D = window.RM_DATA;
  const I = window.RM_I18N;
  const KEY = "remarket-state-v1";

  /* ---------------- State ---------------- */
  function freshState() {
    return {
      lang: "en",
      user: null,
      accounts: [
        Object.assign({ password: "remarket" }, D.demoUsers.lucas),
        Object.assign({ password: "remarket" }, D.demoUsers.jan)
      ],
      favs: [],
      favSnap: {},
      searches: [],
      chats: {},
      mine: [],
      overrides: {},
      reported: [],
      seeded: false
    };
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(freshState(), JSON.parse(raw));
    } catch (e) { /* storage blocked: run in memory */ }
    return freshState();
  }
  const state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* quota or private mode */ }
  }
  function seed() {
    if (state.seeded) return;
    // A buyer already wrote to Jan about his drill, so the seller side of the chat can be tested.
    state.chats["c_l34_b1"] = {
      id: "c_l34_b1", listingId: "l34", buyerId: "b1", buyerName: "Martin K.",
      msgs: [
        { by: "buyer", text: { cs: "Dobrý den, funguje vrtačka i s příklepem? Mohl bych přijet v sobotu.", en: "Hello, does the drill also work in hammer mode? I could come on Saturday." }, lang: "cs", t: Date.now() - 3600e3 * 5 }
      ],
      unread: { u_jan: 1 }
    };
    state.seeded = true;
    save();
  }
  seed();

  /* ---------------- i18n ---------------- */
  function t(key, vars) {
    const lang = state.lang;
    let s = (I[lang] && I[lang][key]) || I.en[key] || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  // Plural forms: Czech has three (1 inzerát, 2-4 inzeráty, 5+ inzerátů), finding #14
  function tn(key, n, vars) {
    const form = new Intl.PluralRules(state.lang === "cs" ? "cs" : "en").select(n);
    const k = key + "." + form;
    return t(I[state.lang] && I[state.lang][k] ? k : key, Object.assign({ n }, vars || {}));
  }
  function applyI18n(root) {
    (root || document).querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    (root || document).querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    (root || document).querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    document.documentElement.lang = state.lang;
  }
  const renderHooks = [];
  function onRender(fn) { renderHooks.push(fn); }
  function setLang(lang) {
    if (lang === state.lang) return;
    state.lang = lang; save();
    rerender();
  }
  function rerender() {
    renderHeader(); renderFooter(); applyI18n();
    renderHooks.forEach(fn => fn());
  }

  /* ---------------- Icons (simple line icons, 24px grid) ---------------- */
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8Z"/><circle cx="7" cy="7" r="1.5"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"/><circle cx="12" cy="13" r="3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    translate: '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/>',
    arrowL: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    sofa: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0Z"/><path d="M4 18v2M20 18v2"/>',
    bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
    laptop: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 20h20"/>',
    lamp: '<path d="M8 2h8l4 10H4Z"/><path d="M12 12v8M8 22h8"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    shirt: '<path d="M20.4 6.6 16 4a4 4 0 0 1-8 0L3.6 6.6a1 1 0 0 0-.4 1.3l1.4 2.7a1 1 0 0 0 1.2.5L8 10.5V20a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-9.5l2.2.6a1 1 0 0 0 1.2-.5l1.4-2.7a1 1 0 0 0-.4-1.3Z"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9Z"/>',
    baby: '<path d="M3 10h14a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M3 10a7 7 0 0 1 7-7v7M17 10l2-5h2"/><circle cx="7" cy="19" r="2"/><circle cx="15" cy="19" r="2"/>',
    package: '<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    desk: '<path d="M3 8h18M5 8v12M19 8v12M13 8v6h6"/>',
    chair: '<path d="M7 3h10v9H7zM5 12h14M7 12v9M17 12v9"/>',
    bed: '<path d="M2 18V6M2 12h20v6M22 18v2M2 18v2M6 12V9h6v3"/>',
    shelf: '<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M4 9h16M4 15h16"/>',
    table: '<path d="M3 9h18M6 9l-2 11M18 9l2 11M12 9v4"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    speaker: '<rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="14" r="4"/><path d="M12 6h.01"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    pot: '<path d="M4 10h16v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/><path d="M2 10h20M9 6h6"/>',
    appliance: '<rect x="2" y="4" width="20" height="15" rx="2"/><rect x="5" y="7" width="10" height="9" rx="1"/><path d="M18 8v.01M18 12v.01"/>',
    plant: '<path d="M12 22v-9M12 13C12 8 8 5 4 5c0 5 4 8 8 8ZM12 11c0-4 3-7 8-7 0 4-3 7-8 7Z"/><path d="M8 22h8"/>',
    boot: '<path d="M6 2h6v8l7 3a3 3 0 0 1 2 3v3H4V2Z"/><path d="M4 19v3h17v-3"/>',
    ski: '<path d="m3 21 18-18M7 21l14-14"/>',
    tent: '<path d="M3 20 12 4l9 16ZM12 4v16M9 20l3-6 3 6"/>',
    drill: '<path d="M3 6h12v6H3zM15 8h4l2 1-2 1h-4M7 12l-1 8h4l1-8"/>',
    mower: '<path d="M3 15h14v3H3zM17 15l4-11"/><circle cx="6" cy="19" r="2"/><circle cx="14" cy="19" r="2"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || P.package) + "</svg>";
  }

  /* ---------------- Helpers ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function param(name) { return new URLSearchParams(location.search).get(name); }
  function fmtNum(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fmtPrice(n) { return n === 0 ? t("common.free") : fmtNum(n) + " Kč"; }
  function timeAgo(days) {
    if (days <= 0) return t("time.today");
    if (days === 1) return t("time.yesterday");
    if (days < 14) return t("time.daysAgo", { n: days });
    return t("time.weeksAgo", { n: Math.floor(days / 7) });
  }
  function daysOf(l) { return l.created ? Math.floor((Date.now() - l.created) / 864e5) : l.days; }
  function monthName(ym) {
    const [y, m] = ym.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString(state.lang === "cs" ? "cs-CZ" : "en-GB", { month: "long", year: "numeric" });
  }
  function dateText(days) {
    const d = new Date(Date.now() - days * 864e5);
    return d.toLocaleDateString(state.lang === "cs" ? "cs-CZ" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  }

  /* ---------------- Places, categories ---------------- */
  function place(id) { return D.places.find(p => p.id === id); }
  function placeName(id) { const p = place(id); return p ? p[state.lang] : ""; }
  function placeShort(id) { const p = place(id); return p ? p[state.lang].replace(/ \(.*\)$/, "") : ""; }
  function km(a, b) {
    const p1 = place(a), p2 = place(b);
    if (!p1 || !p2) return null;
    const R = 6371, r = Math.PI / 180;
    const dLat = (p2.lat - p1.lat) * r, dLon = (p2.lon - p1.lon) * r;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(p1.lat * r) * Math.cos(p2.lat * r) * Math.sin(dLon / 2) ** 2;
    // road distance is longer than a straight line
    return Math.max(0.5, Math.round(2 * R * Math.asin(Math.sqrt(x)) * 1.25 * 10) / 10);
  }
  function placeMatches(q) {
    const n = norm(q);
    if (!n) return D.places.slice(0, 8);
    return D.places.filter(p => norm(p.en).includes(n) || norm(p.cs).includes(n) || norm(p.id).includes(n)).slice(0, 8);
  }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); }
  function cat(id) { return D.categories.find(c => c.id === id); }
  function catName(id) { const c = cat(id); return c ? c[state.lang] : ""; }
  function subName(catId, subId) {
    const c = cat(catId); if (!c) return "";
    const s = c.subs.find(x => x[0] === subId);
    return s ? (state.lang === "cs" ? s[2] : s[1]) : "";
  }

  /* keyword → subcategory, used for search suggestions (UC2) */
  const KEYWORDS = {
    desks: ["desk", "writing desk", "computer desk", "psaci stul", "pracovni stul"],
    chairs: ["chair", "office chair", "zidle", "kreslo"],
    sofas: ["sofa", "couch", "gauc", "pohovka", "sedacka"],
    beds: ["bed", "mattress", "postel", "matrace"],
    storage: ["shelf", "bookshelf", "shoe rack", "wardrobe", "police", "knihovna", "botnik", "skrin"],
    tables: ["table", "dining table", "stul", "jidelni stul"],
    city: ["bike", "bicycle", "city bike", "kolo", "mestske kolo"],
    road: ["road bike", "gravel", "silnicni kolo"],
    kids: ["kids bike", "detske kolo"],
    bikeacc: ["bike lock", "helmet", "lock", "zamek", "helma"],
    laptops: ["laptop", "notebook", "thinkpad", "macbook"],
    phones: ["phone", "iphone", "mobile", "telefon", "mobil"],
    monitors: ["monitor", "screen", "display"],
    audio: ["speaker", "headphones", "reproduktor", "sluchatka"],
    kitchen: ["pot", "pan", "pots", "kitchen", "hrnec", "panev", "kuchyn"],
    lamps: ["lamp", "light", "lampa", "svetlo"],
    appliances: ["microwave", "kettle", "fridge", "mikrovlnka", "lednice", "varic"],
    decor: ["plant", "monstera", "mirror", "rostlina", "zrcadlo"],
    textbooks: ["textbook", "statistics", "ucebnice", "skripta"],
    novels: ["novel", "books", "roman", "knihy"],
    jackets: ["jacket", "coat", "bunda", "kabat"],
    shoes: ["shoes", "boots", "sneakers", "boty"],
    winter: ["ski", "skis", "snowboard", "lyze"],
    fitness: ["dumbbell", "weights", "cinky", "posilovani"],
    camping: ["tent", "sleeping bag", "stan", "spacak"],
    handtools: ["wrench", "tools", "hammer", "naradi", "klice"],
    powertools: ["drill", "vrtacka", "saw", "pila"],
    garden: ["mower", "lawn mower", "sekacka", "zahrada"],
    prams: ["pram", "stroller", "car seat", "kocarek", "autosedacka"],
    toys: ["lego", "toy", "toys", "hracky"],
    misc: ["boxes", "moving boxes", "krabice"]
  };
  function suggestSubs(q) {
    const n = norm(q);
    if (n.length < 2) return [];
    const out = [];
    D.categories.forEach(c => {
      if (norm(c.en).startsWith(n) || norm(c.cs).startsWith(n)) out.push({ cat: c.id, sub: null, score: 2 });
      c.subs.forEach(s => {
        const words = (KEYWORDS[s[0]] || []).concat([norm(s[1]), norm(s[2])]);
        let score = 0;
        words.forEach(w => { if (w === n) score = Math.max(score, 3); else if (w.startsWith(n)) score = Math.max(score, 2); else if (n.startsWith(w) && w.length > 3) score = Math.max(score, 1); });
        if (score) out.push({ cat: c.id, sub: s[0], score });
      });
    });
    return out.sort((a, b) => b.score - a.score).slice(0, 4);
  }

  /* ---------------- Users and sellers ---------------- */
  function account(id) { return state.accounts.find(a => a.id === id); }
  function seller(id) {
    if (!id) return null;
    if (id.startsWith("u:")) {
      const a = account(id.slice(2));
      if (!a) return null;
      return { id, name: a.name, short: shortName(a.name), verified: !!a.verified, since: a.since, rating: 0, ratings: 0, reply: "1h", lang: a.postLang || "en", place: a.place, own: true };
    }
    return D.sellers.find(s => s.id === id) || null;
  }
  function shortName(name) {
    const parts = String(name).trim().split(/\s+/);
    return parts.length > 1 ? parts[0] + " " + parts[parts.length - 1][0] + "." : parts[0];
  }
  function initials(name) { return String(name).trim().split(/\s+/).map(p => p[0]).slice(0, 2).join("").toUpperCase(); }
  function me() { return state.user ? account(state.user) : null; }
  function mySellerId() { const u = me(); return u ? (u.sellerId || "u:" + u.id) : null; }
  function requireAuth(msgKey) {
    if (me()) return true;
    location.href = "signin.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search) + "&msg=" + encodeURIComponent(msgKey || "auth.needed");
    return false;
  }
  function signIn(id) { state.user = id; save(); }
  function signOut() { state.user = null; save(); toast(t("auth.signedOut")); setTimeout(() => { location.href = "home.html"; }, 600); }

  /* ---------------- Listings ---------------- */
  function allListings(includeHidden) {
    const list = D.listings.map(l => Object.assign({}, l, state.overrides[l.id] || {}))
      .concat(state.mine.map(l => Object.assign({}, l)));
    return list.filter(l => includeHidden || !l.deleted);
  }
  function listing(id) { return allListings(true).find(l => l.id === id) || null; }
  function isOwner(l) { const sid = mySellerId(); return !!(sid && l && l.seller === sid); }
  function title(l) { return l.title[state.lang] || l.title[l.lang] || l.title.en || l.title.cs; }
  function titleTranslated(l) { return l.lang !== state.lang && !!l.title[state.lang] && l.title[state.lang] !== l.title[l.lang]; }
  function updateListing(id, patch) {
    const own = state.mine.find(l => l.id === id);
    if (own) Object.assign(own, patch);
    else state.overrides[id] = Object.assign({}, state.overrides[id] || {}, patch);
    save();
  }
  function setStatus(id, status, opts) {
    const before = listing(id).status;
    updateListing(id, { status });
    const msg = status === "reserved" ? t("owner.toast.reserved") : status === "sold" ? t("owner.toast.sold") : t("owner.toast.active");
    toast(msg, { undo: () => { updateListing(id, { status: before }); if (opts && opts.after) opts.after(); } });
    if (opts && opts.after) opts.after();
  }
  async function markSold(id, after) {
    const ok = await confirmBox({ title: t("owner.confirmSoldTitle"), text: t("owner.confirmSoldText"), confirm: t("owner.sold") });
    if (ok) setStatus(id, "sold", { after });
  }
  async function deleteListing(id, after) {
    const ok = await confirmBox({ title: t("owner.confirmDeleteTitle"), text: t("owner.confirmDeleteText"), confirm: t("owner.delete"), danger: true });
    if (!ok) return;
    updateListing(id, { deleted: true });
    toast(t("owner.toast.deleted"), { undo: () => { updateListing(id, { deleted: false }); if (after) after(); } });
    if (after) after();
  }

  /* ---------------- Favourites ---------------- */
  function isFav(id) { return state.favs.includes(id); }
  function toggleFav(id) {
    if (isFav(id)) {
      state.favs = state.favs.filter(x => x !== id); delete state.favSnap[id]; save();
      toast(t("fav.removed"), { undo: () => { state.favs.push(id); state.favSnap[id] = listing(id).status; save(); refreshFavButtons(); renderHeader(); } });
    } else {
      state.favs.push(id); state.favSnap[id] = listing(id).status; save();
      toast(t("fav.added"));
    }
    refreshFavButtons(); renderHeader();
  }
  function favButton(id, cls) {
    const on = isFav(id);
    return '<button type="button" class="fav-btn ' + (cls || "") + '" data-fav="' + id + '" aria-pressed="' + on + '" aria-label="' + esc(on ? t("listing.saved") : t("listing.save")) + '" title="' + esc(on ? t("listing.saved") : t("listing.save")) + '">' + icon("heart") + "</button>";
  }
  function refreshFavButtons() {
    $$("[data-fav]").forEach(b => {
      const on = isFav(b.dataset.fav);
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", on ? t("listing.saved") : t("listing.save"));
      const lbl = b.querySelector("[data-fav-label]");
      if (lbl) lbl.textContent = on ? t("listing.saved") : t("listing.save");
    });
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-fav]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    toggleFav(b.dataset.fav);
  });

  /* ---------------- Rendering pieces ---------------- */
  function shade(hex, i) {
    if (!hex || !i) return hex || "#DCE1D8";
    const n = parseInt(hex.slice(1), 16);
    const f = [0, -10, 8, -18, 14, -6, 4, -14][i % 8];
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, v + f)));
    return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
  }
  function photoHTML(l, cls, idx, label) {
    idx = idx || 0;
    if (l.images && l.images[idx]) return '<div class="photo ' + (cls || "") + '"><img src="' + l.images[idx] + '" alt=""></div>';
    return '<div class="photo ' + (cls || "") + '" style="--ph:' + shade(l.ph, idx) + '">' + icon(l.icon || (cat(l.cat) || {}).icon) + (label ? '<span class="ph-label">' + esc(label) + "</span>" : "") + "</div>";
  }
  function statusTag(status, cls) {
    if (!status || status === "active") return "";
    return '<span class="tag tag-' + status + " " + (cls || "") + '">' + t("status." + status) + "</span>";
  }
  function sellerLine(s) {
    if (!s) return "";
    const v = s.verified ? icon("shield", "icon-s") : "";
    const r = s.ratings ? '<span class="stars">' + icon("star", "icon-s") + "</span><span>" + s.rating.toFixed(1) + " (" + s.ratings + ")</span>" : '<span class="muted">' + t("search.newSeller") + "</span>";
    return '<span class="row" style="gap:6px;color:var(--ink)">' + v + "<span>" + esc(s.short) + "</span> " + r + "</span>";
  }
  function distanceFrom(l, origin) { return origin ? km(origin, l.place) : null; }
  function placeLine(l, origin) {
    const d = distanceFrom(l, origin);
    return icon("pin", "icon-s") + "<span>" + esc(placeShort(l.place)) + (d != null ? " · " + d.toString().replace(".", state.lang === "cs" ? "," : ".") + " km" : "") + "</span>";
  }
  function rowHTML(l, origin) {
    const s = seller(l.seller);
    const tr = titleTranslated(l) ? ' <span class="muted" title="' + esc(t("listing.titleTranslated")) + '">' + icon("translate", "icon-s") + "</span>" : "";
    return '<a class="result" href="listing.html?id=' + l.id + '">' +
      photoHTML(l) +
      '<div><div class="result-title">' + esc(title(l)) + tr + statusTag(l.status) + "</div>" +
      '<div class="row" style="gap:8px;margin-top:8px"><span class="tag">' + t("cond." + l.cond) + '</span><span class="tag tag-outline">' + esc(l.size) + "</span></div>" +
      '<div class="result-meta"><span class="row">' + placeLine(l, origin) + '</span><span class="row">' + sellerLine(s) + '<span class="muted">· ' + timeAgo(daysOf(l)) + "</span></span></div></div>" +
      '<div class="result-side"><div class="result-price">' + fmtPrice(l.price) + "</div>" + favButton(l.id) + "</div></a>";
  }
  function tileHTML(l, origin) {
    return '<a class="tile" href="listing.html?id=' + l.id + '">' + photoHTML(l) + statusTag(l.status, "status-tag") + favButton(l.id) +
      '<div class="tile-body"><div class="tile-title">' + esc(title(l)) + '</div><div class="row" style="gap:6px"><span class="tag">' + t("cond." + l.cond) + "</span></div>" +
      '<div class="row small muted" style="gap:5px">' + placeLine(l, origin) + '</div><div class="tile-price">' + fmtPrice(l.price) + "</div></div></a>";
  }
  function originPlace() { const u = me(); return u ? u.place : null; }

  /* ---------------- Toast and modal ---------------- */
  function toast(msg, opts) {
    let wrap = $(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; wrap.setAttribute("role", "status"); wrap.setAttribute("aria-live", "polite"); document.body.appendChild(wrap); }
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = "<span>" + esc(msg) + "</span>";
    if (opts && opts.undo) {
      const b = document.createElement("button"); b.textContent = t("my.undo");
      b.onclick = () => { opts.undo(); el.remove(); };
      el.appendChild(b);
    }
    if (opts && opts.link) {
      const a = document.createElement("a"); a.href = opts.link.href; a.textContent = opts.link.label; a.style.color = "var(--amber)"; a.style.fontWeight = "700";
      el.appendChild(a);
    }
    wrap.appendChild(el);
    setTimeout(() => el.remove(), opts && opts.undo ? 12000 : opts && opts.link ? 8000 : 3200);
  }
  function confirmBox(o) {
    return new Promise(resolve => {
      const back = document.createElement("div");
      back.className = "modal-back";
      back.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mtitle"><h2 id="mtitle">' + esc(o.title) + '</h2><p class="muted">' + esc(o.text) + '</p><div class="actions"><button class="btn btn-ghost" data-r="0">' + t("common.cancel") + '</button><button class="btn ' + (o.danger ? "btn-danger" : "btn-dark") + '" data-r="1">' + esc(o.confirm || t("common.confirm")) + "</button></div></div>";
      const done = v => { back.remove(); document.removeEventListener("keydown", key); resolve(v); };
      const key = e => { if (e.key === "Escape") done(false); };
      back.addEventListener("click", e => { if (e.target === back) done(false); const b = e.target.closest("[data-r]"); if (b) done(b.dataset.r === "1"); });
      document.addEventListener("keydown", key);
      document.body.appendChild(back);
      back.querySelector('[data-r="1"]').focus();
    });
  }

  /* ---------------- Place autocomplete ---------------- */
  function placeInput(input, onPick) {
    const wrap = input.parentElement;
    wrap.style.position = "relative";
    const list = document.createElement("div");
    list.className = "place-list"; list.setAttribute("role", "listbox");
    wrap.appendChild(list);
    let items = [], active = -1;
    function show() {
      items = placeMatches(input.value);
      active = -1;
      list.innerHTML = items.map((p, i) => '<button type="button" role="option" data-i="' + i + '">' + icon("pin", "icon-s") + esc(p[state.lang]) + "</button>").join("");
      list.classList.toggle("open", items.length > 0);
    }
    // A typed place that is not in the list must not be dropped silently (heuristic finding #1)
    const err = document.createElement("span");
    err.className = "error-msg place-err"; err.setAttribute("role", "alert");
    err.id = input.id + "-err";
    (wrap.classList.contains("input-wrap") ? wrap.parentElement : wrap).appendChild(err);
    input.setAttribute("aria-describedby", ((input.getAttribute("aria-describedby") || "") + " " + err.id).trim());
    function showErr(on) {
      err.innerHTML = on ? icon("alert", "icon-s") + esc(t("place.unknown", { place: input.value.trim() })) : "";
      err.style.display = on ? "flex" : "none";
      input.setAttribute("aria-invalid", on ? "true" : "false");
    }
    // Returns true when the field is empty or holds a known place
    function check() {
      if (!input.value.trim() || input.dataset.place) { showErr(false); return true; }
      const m = placeMatches(input.value);
      const exact = m.find(p => norm(p.en) === norm(input.value) || norm(p.cs) === norm(input.value));
      if (exact || m.length === 1) { pick(exact || m[0]); showErr(false); return true; }
      showErr(true); return false;
    }
    function pick(p) { input.value = p[state.lang]; input.dataset.place = p.id; list.classList.remove("open"); showErr(false); onPick && onPick(p.id); }
    input.addEventListener("focus", show);
    input.addEventListener("input", () => { input.dataset.place = ""; showErr(false); show(); if (!input.value) onPick && onPick(""); });
    input.addEventListener("keydown", e => {
      if (!list.classList.contains("open")) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        $$("button", list).forEach((b, i) => b.classList.toggle("active", i === active));
      } else if (e.key === "Enter") {
        if (active >= 0 || items.length === 1) { e.preventDefault(); pick(items[Math.max(active, 0)]); }
      } else if (e.key === "Escape") list.classList.remove("open");
    });
    list.addEventListener("mousedown", e => { const b = e.target.closest("button"); if (b) { e.preventDefault(); pick(items[+b.dataset.i]); } });
    input.addEventListener("blur", () => setTimeout(() => {
      list.classList.remove("open");
      check();
    }, 120));
    return { set(id) { input.dataset.place = id || ""; input.value = id ? placeName(id) : ""; showErr(false); }, check };
  }

  /* ---------------- Chat ---------------- */
  function chatsForMe() {
    const u = me(); if (!u) return [];
    const sid = mySellerId();
    return Object.values(state.chats).filter(c => {
      const l = listing(c.listingId);
      return c.buyerId === u.id || (l && l.seller === sid);
    }).sort((a, b) => lastT(b) - lastT(a));
  }
  function lastT(c) { return c.msgs.length ? c.msgs[c.msgs.length - 1].t : 0; }
  function unreadCount() { const u = me(); if (!u) return 0; return chatsForMe().reduce((n, c) => n + ((c.unread || {})[u.id] || 0), 0); }
  function chatFor(listingId) {
    const u = me(); if (!u) return null;
    const id = "c_" + listingId + "_" + u.id;
    if (!state.chats[id]) state.chats[id] = { id, listingId, buyerId: u.id, buyerName: shortName(u.name), msgs: [], unread: {} };
    return state.chats[id];
  }
  function myRole(c) { const l = listing(c.listingId); return l && isOwner(l) ? "seller" : "buyer"; }
  function otherName(c) {
    if (myRole(c) === "seller") return c.buyerName;
    const s = seller((listing(c.listingId) || {}).seller); return s ? s.short : "";
  }
  function otherLang(c) {
    if (myRole(c) === "seller") return "cs";
    const s = seller((listing(c.listingId) || {}).seller); return s ? s.lang : "cs";
  }
  function markRead(c) { const u = me(); if (u && c.unread) { c.unread[u.id] = 0; save(); renderHeader(); } }
  function pickReply(text, l) {
    const n = norm(text);
    if (l && l.status === "reserved") return D.replies.reserved;
    if (/(available|still|k dispozici|jeste|free)/.test(n)) return D.replies.available;
    if (/(pick|when|time|address|kdy|vyzved|adres|come)/.test(n)) return D.replies.pickup;
    if (/(price|negotia|discount|cheaper|sleva|cena|lower)/.test(n)) return D.replies.price;
    if (/(photo|picture|foto|image)/.test(n)) return D.replies.photo;
    return D.replies.generic;
  }
  function sendMessage(c, text, onUpdate) {
    const role = myRole(c);
    c.msgs.push({ by: role, text: { [state.lang]: text }, lang: state.lang, t: Date.now() });
    save();
    onUpdate && onUpdate();
    const l = listing(c.listingId);
    const replyFrom = role === "buyer" ? "seller" : "buyer";
    // A real person answers. The demo sellers of the seed data answer automatically.
    const sellerIsDemo = role === "buyer" && l && !String(l.seller).startsWith("u:") && l.seller !== "s6_live";
    const buyerIsDemo = role === "seller" && c.buyerId === "b1";
    if (!sellerIsDemo && !buyerIsDemo) return;
    const first = c.msgs.filter(m => m.by === replyFrom).length === 0 || role === "buyer";
    if (!first) return;
    const who = otherName(c);
    c.typing = true; onUpdate && onUpdate();
    setTimeout(() => {
      const r = role === "buyer" ? pickReply(text, l) : { cs: "Děkuji, tak v sobotu kolem desáté. Napíšete mi adresu?", en: "Thank you, Saturday around ten then. Will you send me the address?" };
      const lang = role === "buyer" ? otherLang(c) : "cs";
      c.typing = false;
      c.msgs.push({ by: replyFrom, text: { cs: r.cs, en: r.en }, lang, t: Date.now() });
      const u = me();
      const onThisChat = document.body.dataset.openChat === c.id;
      if (!onThisChat) { c.unread = c.unread || {}; c.unread[u.id] = (c.unread[u.id] || 0) + 1; toast(t("chat.newReply", { name: who }), { link: { href: "messages.html?c=" + c.id, label: t("nav.messages") } }); }
      save(); renderHeader(); onUpdate && onUpdate();
    }, 1600 + Math.random() * 900);
  }
  function msgHTML(c, m, idx) {
    const role = myRole(c);
    if (m.by === "system") return '<div class="msg system">' + esc(m.text[state.lang] || m.text.en) + "</div>";
    const mine = m.by === role;
    const orig = m.text[m.lang];
    const canTr = !mine && m.lang !== state.lang && m.text[state.lang];
    const showOrig = !!m.showOrig;
    const body = canTr && !showOrig ? m.text[state.lang] : orig || Object.values(m.text)[0];
    const time = new Date(m.t).toLocaleTimeString(state.lang === "cs" ? "cs-CZ" : "en-GB", { hour: "2-digit", minute: "2-digit" });
    let meta = time;
    if (canTr) meta += " · " + (showOrig ? "" : t(m.lang === "cs" ? "chat.translatedFrom" : "chat.translatedFromEn") + " · ") + '<button type="button" data-toggle-msg="' + idx + '">' + (showOrig ? t("chat.showTranslation") : t("chat.showOriginal")) + "</button>";
    return '<div class="msg ' + (mine ? "me" : "them") + '">' + esc(body) + '<span class="meta">' + meta + "</span></div>";
  }
  function renderChat(box, c, opts) {
    opts = opts || {};
    const l = listing(c.listingId);
    const name = otherName(c);
    const role = myRole(c);
    document.body.dataset.openChat = c.id;
    markRead(c);
    const head = '<div class="chat-head">' + icon("message") + '<strong>' + esc(t("chat.with", { name })) + "</strong><span class=\"spacer\"></span>" +
      (role === "buyer" ? '<span class="small muted">' + t("seller.replies") + " " + t("seller.reply." + (seller(l.seller) || {}).reply) + "</span>" : "") + "</div>";
    const att = opts.showListing && l ? '<a class="chat-listing" href="listing.html?id=' + l.id + '">' + photoHTML(l) + '<span><strong style="display:block">' + esc(title(l)) + "</strong>" + fmtPrice(l.price) + " " + statusTag(l.status) + "</span></a>" : "";
    const note = otherLang(c) !== state.lang && role === "buyer" ? '<div class="msg system">' + icon("translate", "icon-s") + " " + esc(t("chat.translateNote", { name })) + "</div>" : "";
    const msgs = c.msgs.map((m, i) => msgHTML(c, m, i)).join("");
    const empty = !c.msgs.length ? '<div class="msg system">' + esc(t("chat.start")) + "</div>" : "";
    const typing = c.typing ? '<div class="typing">' + esc(t("chat.typing", { name })) + "</div>" : "";
    const quick = role === "buyer" && !c.msgs.some(m => m.by === "buyer") ? '<div class="quick">' + ["available", "pickup", "price", "photo"].map(k => '<button type="button" data-quick="' + k + '">' + t("chat.q." + k) + "</button>").join("") + "</div>" : "";
    box.innerHTML = head + att + '<div class="chat-body" aria-live="polite">' + note + empty + msgs + typing + "</div>" + quick +
      '<form class="chat-form"><label class="sr-only" for="chat-input-' + c.id + '">' + t("chat.ph") + '</label><input class="input" id="chat-input-' + c.id + '" autocomplete="off" placeholder="' + esc(t("chat.ph")) + '"><button class="btn btn-primary" type="submit" aria-label="' + esc(t("chat.send")) + '">' + icon("send") + "</button></form>";
    const body = $(".chat-body", box); body.scrollTop = body.scrollHeight;
    const input = $("input", box);
    const rerenderChat = () => { const keep = input.value; const focus = document.activeElement === input; renderChat(box, c, opts); const ni = $("input", box); ni.value = keep; if (focus) ni.focus(); };
    $(".chat-form", box).addEventListener("submit", e => {
      e.preventDefault();
      const v = input.value.trim(); if (!v) return;
      input.value = "";
      sendMessage(c, v, rerenderChat);
      setTimeout(() => $("input", box) && $("input", box).focus(), 0);
    });
    $$("[data-quick]", box).forEach(b => b.addEventListener("click", () => sendMessage(c, t("chat.q." + b.dataset.quick), rerenderChat)));
    $$("[data-toggle-msg]", box).forEach(b => b.addEventListener("click", () => { const m = c.msgs[+b.dataset.toggleMsg]; m.showOrig = !m.showOrig; save(); rerenderChat(); }));
    if (opts.focus) setTimeout(() => input.focus(), 0);
  }

  /* ---------------- Header and footer ---------------- */
  function renderHeader() {
    const h = $("#site-header"); if (!h) return;
    const u = me();
    const unread = unreadCount();
    const q = param("q") || "";
    h.className = "site-header";
    h.innerHTML = '<div class="container">' +
      '<a class="logo" href="home.html" aria-label="' + t("a11y.home") + '"><span class="dot"></span>ReMarket</a>' +
      '<form class="header-search" role="search" action="search.html" autocomplete="off">' + icon("search") +
      '<label class="sr-only" for="hq">' + t("nav.search") + '</label><input id="hq" name="q" type="search" value="' + esc(q) + '" placeholder="' + esc(t("nav.search")) + '"><div class="suggest" id="suggest"></div></form>' +
      '<div class="lang-switch" role="group" aria-label="' + t("nav.langLabel") + '"><button type="button" data-lang="en" aria-pressed="' + (state.lang === "en") + '">EN</button><button type="button" data-lang="cs" aria-pressed="' + (state.lang === "cs") + '">CZ</button></div>' +
      '<a class="icon-btn" href="favourites.html" aria-label="' + t("nav.favourites") + '" title="' + t("nav.favourites") + '">' + icon("heart") + "<span>" + state.favs.filter(id => { const l = listing(id); return l && !l.deleted; }).length + "</span></a>" +
      '<a class="icon-btn" href="messages.html" aria-label="' + t("nav.messages") + '" title="' + t("nav.messages") + '">' + icon("message") + (unread ? '<span class="badge">' + unread + "</span>" : "") + "</a>" +
      (u ? '<div class="account"><button type="button" class="icon-btn" id="acct" aria-label="' + esc(u.name) + '" aria-haspopup="true" aria-expanded="false"><span class="avatar">' + esc(initials(u.name)) + "</span>" + icon("chevD", "icon-s") + '</button><div class="menu" id="acct-menu"><div class="who">' + t("nav.signedInAs") + "<strong>" + esc(u.name) + "</strong>" + esc(u.email) + '</div><a href="my-listings.html">' + icon("list") + t("nav.myListings") + '</a><a href="messages.html">' + icon("message") + t("nav.messages") + '</a><a href="favourites.html">' + icon("heart") + t("nav.favourites") + '</a><a href="seller.html?id=' + encodeURIComponent(mySellerId()) + '">' + icon("user") + t("nav.profile") + '</a><a href="help.html">' + icon("info") + t("nav.help") + '</a><hr><button type="button" id="signout">' + icon("logout") + t("nav.signout") + "</button></div></div>"
        : '<a class="icon-btn" href="signin.html">' + icon("user") + "<span>" + t("nav.signin") + "</span></a>") +
      '<a class="btn btn-primary" href="post.html">' + icon("plus") + t("nav.post") + "</a></div>";
    $$("[data-lang]", h).forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
    const acct = $("#acct", h);
    if (acct) {
      const menu = $("#acct-menu", h);
      acct.addEventListener("click", e => { e.stopPropagation(); const open = !menu.classList.contains("open"); menu.classList.toggle("open", open); acct.setAttribute("aria-expanded", open); });
      document.addEventListener("click", () => { menu.classList.remove("open"); acct.setAttribute("aria-expanded", "false"); });
      $("#signout", h).addEventListener("click", signOut);
    }
    headerSuggest($("#hq", h), $("#suggest", h));
  }
  function headerSuggest(input, box) {
    let items = [], active = -1;
    function draw() {
      const q = input.value.trim();
      const subs = suggestSubs(q);
      items = subs.map(s => ({ href: "search.html?q=" + encodeURIComponent(q) + "&cat=" + s.cat + (s.sub ? "&sub=" + s.sub : ""), html: icon((cat(s.cat) || {}).icon) + "<span><strong>" + esc(s.sub ? subName(s.cat, s.sub) : catName(s.cat)) + '</strong> <span class="muted">' + esc(s.sub ? t("suggest.in", { cat: catName(s.cat) }) : "") + "</span></span>" }));
      if (q) items.push({ href: "search.html?q=" + encodeURIComponent(q), html: icon("search") + "<span>" + esc(t("suggest.searchFor", { q })) + "</span>" });
      active = -1;
      box.innerHTML = (subs.length ? '<div class="hint">' + t("suggest.categories") + "</div>" : "") + items.map((it, i) => '<button type="button" data-i="' + i + '">' + it.html + "</button>").join("");
      box.classList.toggle("open", !!q && items.length > 0);
    }
    input.addEventListener("input", draw);
    input.addEventListener("focus", () => { if (input.value) draw(); });
    input.addEventListener("blur", () => setTimeout(() => box.classList.remove("open"), 150));
    input.addEventListener("keydown", e => {
      if (!box.classList.contains("open")) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        $$("button", box).forEach((b, i) => b.classList.toggle("active", i === active));
      } else if (e.key === "Enter" && active >= 0) { e.preventDefault(); location.href = items[active].href; }
      else if (e.key === "Escape") box.classList.remove("open");
    });
    box.addEventListener("mousedown", e => { const b = e.target.closest("button"); if (b) { e.preventDefault(); location.href = items[+b.dataset.i].href; } });
  }
  function renderFooter() {
    const f = $("#site-footer"); if (!f) return;
    f.className = "site-footer";
    f.innerHTML = '<div class="container"><div class="cols"><div><a class="logo" href="home.html"><span class="dot"></span>ReMarket</a><p style="margin-top:12px;max-width:380px">' + t("footer.about") + '</p></div>' +
      "<div><h2>" + t("footer.buy") + '</h2><a href="search.html">' + t("footer.allListings") + '</a><a href="favourites.html">' + t("nav.favourites") + '</a><a href="messages.html">' + t("nav.messages") + "</a></div>" +
      "<div><h2>" + t("footer.sell") + '</h2><a href="post.html">' + t("nav.post") + '</a><a href="my-listings.html">' + t("nav.myListings") + '</a><a href="help.html#posting">' + t("footer.howPost") + "</a></div>" +
      "<div><h2>" + t("footer.company") + '</h2><a href="help.html">' + t("footer.help") + '</a><a href="signin.html">' + t("nav.signin") + "</a></div></div>" +
      '<div class="bottom"><span>' + t("footer.team") + '</span><span class="spacer"></span><button type="button" id="reset-data">' + t("footer.reset") + "</button></div></div>";
    $("#reset-data", f).addEventListener("click", async () => {
      const ok = await confirmBox({ title: t("footer.resetConfirmTitle"), text: t("footer.resetConfirmText"), confirm: t("footer.reset"), danger: true });
      if (!ok) return;
      const lang = state.lang;
      try { localStorage.removeItem(KEY); localStorage.setItem(KEY, JSON.stringify(Object.assign(freshState(), { lang }))); } catch (e) { }
      location.href = "home.html";
    });
  }

  /* Expose */
  window.RM = {
    D, state, save, t, applyI18n, onRender, setLang, rerender, icon, $, $$, esc, param, fmtNum, fmtPrice, timeAgo, daysOf, dateText, monthName,
    tn, place, placeName, placeShort, km, placeMatches, norm, cat, catName, subName, suggestSubs, KEYWORDS,
    account, seller, shortName, initials, me, mySellerId, requireAuth, signIn, signOut,
    allListings, listing, isOwner, title, titleTranslated, updateListing, setStatus, markSold, deleteListing,
    isFav, toggleFav, favButton, refreshFavButtons,
    photoHTML, statusTag, sellerLine, placeLine, rowHTML, tileHTML, originPlace, distanceFrom,
    toast, confirmBox, placeInput,
    chatsForMe, chatFor, renderChat, myRole, otherName, unreadCount, lastT, markRead,
    renderHeader, renderFooter
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader(); renderFooter(); applyI18n();
    if (state.flash) { toast(state.flash); state.flash = null; save(); }
    // Keep the header in sync when another tab changes the data
    window.addEventListener("storage", e => { if (e.key === KEY) location.reload(); });
  });
})();
