/* ReMarket prototype: sample data. Everything here is made up for the usability test. */
window.RM_DATA = (function () {
  const categories = [
    { id: "furniture", icon: "sofa", en: "Furniture", cs: "Nábytek", extra: "width",
      subs: [["desks", "Desks", "Psací stoly"], ["chairs", "Chairs", "Židle"], ["sofas", "Sofas", "Pohovky"], ["beds", "Beds", "Postele"], ["storage", "Shelves and storage", "Police a úložné prostory"], ["tables", "Tables", "Stoly"]] },
    { id: "bikes", icon: "bike", en: "Bikes", cs: "Kola", extra: "frame",
      subs: [["city", "City bikes", "Městská kola"], ["road", "Road and gravel", "Silniční a gravel"], ["kids", "Kids bikes", "Dětská kola"], ["bikeacc", "Accessories", "Doplňky"]] },
    { id: "electronics", icon: "laptop", en: "Electronics", cs: "Elektronika",
      subs: [["laptops", "Laptops", "Notebooky"], ["phones", "Phones", "Telefony"], ["monitors", "Monitors", "Monitory"], ["audio", "Audio", "Audio"]] },
    { id: "home", icon: "lamp", en: "Home and kitchen", cs: "Domácnost a kuchyň",
      subs: [["kitchen", "Kitchen", "Kuchyň"], ["lamps", "Lamps", "Lampy"], ["appliances", "Appliances", "Spotřebiče"], ["decor", "Decor", "Dekorace"]] },
    { id: "books", icon: "book", en: "Books and study", cs: "Knihy a studium",
      subs: [["textbooks", "Textbooks", "Učebnice"], ["novels", "Novels", "Romány"]] },
    { id: "clothing", icon: "shirt", en: "Clothing", cs: "Oblečení", extra: "csize",
      subs: [["jackets", "Jackets and coats", "Bundy a kabáty"], ["shoes", "Shoes", "Boty"], ["clothother", "Other clothing", "Ostatní oblečení"]] },
    { id: "sport", icon: "dumbbell", en: "Sport", cs: "Sport",
      subs: [["winter", "Winter sports", "Zimní sporty"], ["fitness", "Fitness", "Fitness"], ["camping", "Camping", "Kempování"]] },
    { id: "tools", icon: "wrench", en: "Tools and garden", cs: "Nářadí a zahrada",
      subs: [["handtools", "Hand tools", "Ruční nářadí"], ["powertools", "Power tools", "Elektrické nářadí"], ["garden", "Garden", "Zahrada"]] },
    { id: "kids", icon: "baby", en: "Kids", cs: "Děti",
      subs: [["toys", "Toys", "Hračky"], ["prams", "Prams and car seats", "Kočárky a autosedačky"]] },
    { id: "other", icon: "package", en: "Other", cs: "Ostatní",
      subs: [["misc", "Everything else", "Vše ostatní"]] }
  ];

  /* lat/lon are approximate, used only to show distances */
  const places = [
    { id: "prague1", en: "Prague 1", cs: "Praha 1", lat: 50.087, lon: 14.421 },
    { id: "prague2", en: "Prague 2", cs: "Praha 2", lat: 50.075, lon: 14.437 },
    { id: "prague3", en: "Prague 3", cs: "Praha 3", lat: 50.083, lon: 14.459 },
    { id: "prague4", en: "Prague 4", cs: "Praha 4", lat: 50.041, lon: 14.447 },
    { id: "prague5", en: "Prague 5", cs: "Praha 5", lat: 50.068, lon: 14.404 },
    { id: "prague6", en: "Prague 6", cs: "Praha 6", lat: 50.100, lon: 14.390 },
    { id: "prague7", en: "Prague 7", cs: "Praha 7", lat: 50.103, lon: 14.437 },
    { id: "prague8", en: "Prague 8", cs: "Praha 8", lat: 50.111, lon: 14.474 },
    { id: "prague9", en: "Prague 9", cs: "Praha 9", lat: 50.110, lon: 14.503 },
    { id: "prague10", en: "Prague 10", cs: "Praha 10", lat: 50.068, lon: 14.490 },
    { id: "suchdol", en: "Suchdol, Prague 6 (CZU campus)", cs: "Suchdol, Praha 6 (kampus ČZU)", lat: 50.131, lon: 14.376 },
    { id: "dejvice", en: "Dejvice, Prague 6", cs: "Dejvice, Praha 6", lat: 50.103, lon: 14.393 },
    { id: "holesovice", en: "Holešovice, Prague 7", cs: "Holešovice, Praha 7", lat: 50.106, lon: 14.441 },
    { id: "karlin", en: "Karlín, Prague 8", cs: "Karlín, Praha 8", lat: 50.093, lon: 14.450 },
    { id: "zizkov", en: "Žižkov, Prague 3", cs: "Žižkov, Praha 3", lat: 50.084, lon: 14.452 },
    { id: "vinohrady", en: "Vinohrady, Prague 2", cs: "Vinohrady, Praha 2", lat: 50.075, lon: 14.445 },
    { id: "smichov", en: "Smíchov, Prague 5", cs: "Smíchov, Praha 5", lat: 50.071, lon: 14.403 },
    { id: "stodulky", en: "Stodůlky, Prague 13", cs: "Stodůlky, Praha 13", lat: 50.047, lon: 14.307 },
    { id: "cernymost", en: "Černý Most, Prague 14", cs: "Černý Most, Praha 14", lat: 50.106, lon: 14.575 },
    { id: "roztoky", en: "Roztoky", cs: "Roztoky", lat: 50.158, lon: 14.397 },
    { id: "kladno", en: "Kladno", cs: "Kladno", lat: 50.147, lon: 14.103 },
    { id: "beroun", en: "Beroun", cs: "Beroun", lat: 49.964, lon: 14.072 }
  ];

  const sellers = [
    { id: "s1", name: "Marek Novák", short: "Marek N.", verified: true, since: "2024-03", rating: 4.9, ratings: 31, reply: "2h", lang: "cs", place: "prague3" },
    { id: "s2", name: "Hana Kučerová", short: "Hana K.", verified: true, since: "2023-09", rating: 4.7, ratings: 12, reply: "day", lang: "cs", place: "prague5" },
    { id: "s3", name: "Tomáš Veselý", short: "Tomáš V.", verified: false, since: "2026-10", rating: 0, ratings: 0, reply: "day", lang: "cs", place: "dejvice" },
    { id: "s4", name: "Eva Svobodová", short: "Eva S.", verified: true, since: "2022-05", rating: 5.0, ratings: 8, reply: "1h", lang: "cs", place: "prague8" },
    { id: "s5", name: "Petra Dvořáková", short: "Petra D.", verified: true, since: "2021-11", rating: 4.8, ratings: 19, reply: "3h", lang: "cs", place: "karlin" },
    { id: "s6", name: "Jan Dvořák", short: "Jan D.", verified: true, since: "2019-04", rating: 4.6, ratings: 23, reply: "evening", lang: "cs", place: "kladno" },
    { id: "s7", name: "Sofia Rossi", short: "Sofia R.", verified: true, since: "2025-09", rating: 4.9, ratings: 6, reply: "30m", lang: "en", place: "suchdol" },
    { id: "s8", name: "Lukáš Procházka", short: "Lukáš P.", verified: false, since: "2025-02", rating: 4.2, ratings: 9, reply: "day", lang: "cs", place: "prague10" },
    { id: "s9", name: "Kateřina Malá", short: "Kateřina M.", verified: true, since: "2024-06", rating: 4.8, ratings: 15, reply: "2h", lang: "cs", place: "smichov" },
    { id: "s10", name: "Daniel Weber", short: "Daniel W.", verified: true, since: "2023-01", rating: 4.5, ratings: 4, reply: "3h", lang: "en", place: "holesovice" },
    { id: "s11", name: "Ondřej Černý", short: "Ondřej Č.", verified: true, since: "2026-11", rating: 0, ratings: 0, reply: "1h", lang: "cs", place: "zizkov" }
  ];

  const reviews = {
    s1: [
      { by: "Anna", stars: 5, days: 12, en: "Desk was exactly as in the photos. Marek helped me carry it to the tram.", cs: "Stůl byl přesně jako na fotkách. Marek mi ho pomohl odnést k tramvaji." },
      { by: "Felix", stars: 5, days: 40, en: "Fast replies, easy pickup.", cs: "Rychlé odpovědi, snadné vyzvednutí." },
      { by: "Jana", stars: 4, days: 75, en: "Small scratch he did not mention, otherwise fine.", cs: "Malý škrábanec, který nezmínil, jinak v pořádku." }
    ],
    s2: [{ by: "Petr", stars: 5, days: 20, en: "Friendly and on time.", cs: "Milá a dochvilná." }, { by: "Lina", stars: 4, days: 90, en: "Good price, the chair wobbles a bit.", cs: "Dobrá cena, židle se trochu viklá." }],
    s4: [{ by: "Martin", stars: 5, days: 8, en: "Everything as described.", cs: "Vše dle popisu." }],
    s5: [{ by: "Ahmed", stars: 5, days: 30, en: "Very helpful, wrote in English.", cs: "Velmi ochotná, psala anglicky." }, { by: "Klára", stars: 5, days: 60, en: "Recommended.", cs: "Doporučuji." }],
    s6: [{ by: "Pavel", stars: 5, days: 15, en: "Tools in good shape, fair price.", cs: "Nářadí v dobrém stavu, férová cena." }, { by: "Zdeněk", stars: 4, days: 50, en: "Replies only in the evening, but reliable.", cs: "Odpovídá až večer, ale spolehlivý." }],
    s7: [{ by: "Lucie", stars: 5, days: 10, en: "Super nice, met on campus.", cs: "Moc milá, sešly jsme se na kampusu." }],
    s8: [{ by: "Roman", stars: 4, days: 22, en: "OK, slow to answer.", cs: "OK, pomalejší odpovědi." }],
    s9: [{ by: "Diego", stars: 5, days: 18, en: "Great lamp, thanks!", cs: "Skvělá lampa, díky!" }],
    s10: [{ by: "Mia", stars: 4, days: 33, en: "Monitor works well.", cs: "Monitor funguje dobře." }]
  };

  /* L(id, seller, cat, sub, [title en, title cs], [desc en, desc cs], price, cond, size, place, daysAgo, extra) */
  function L(id, seller, cat, sub, t, d, price, cond, size, place, days, extra) {
    const s = sellers.find(x => x.id === seller);
    return Object.assign({
      id, seller, cat, sub, lang: s ? s.lang : "cs",
      title: { en: t[0], cs: t[1] }, desc: { en: d[0], cs: d[1] },
      price, cond, size, place, days, status: "active", views: 20 + ((id.charCodeAt(1) * 37 + days * 11) % 340), photos: 1, negotiable: false,
      // sample photos, generated with AI for the prototype (see Figma 4.1)
      images: ["assets/img/listings/" + id + ".jpg"]
    }, extra || {});
  }

  const listings = [
    L("l1", "s1", "furniture", "desks", ["IKEA Lagkapten desk, adjustable legs", "Psací stůl IKEA Lagkapten, nastavitelné nohy"],
      ["Selling an IKEA desk. Used for a few months, no damage. Legs can be set to two heights. Pickup in Prague 3, I can help carry it to the tram.", "Prodám psací stůl IKEA. Používaný několik měsíců, bez poškození. Nohy jdou nastavit na dvě výšky. Vyzvednutí v Praze 3, pomůžu odnést k tramvaji."],
      990, "likenew", "140 × 60 × 73 cm", "prague3", 2, { width: 140, ph: "#E4DDD2", icon: "desk" }),
    L("l2", "s2", "furniture", "desks", ["Solid pine writing desk", "Masivní borovicový psací stůl"],
      ["Solid pine desk with one drawer. Some marks on the top, very stable. Must be picked up, it is heavy.", "Psací stůl z masivní borovice se šuplíkem. Na desce pár stop, velmi stabilní. Nutné vyzvednout, je těžký."],
      1500, "good", "135 × 58 × 75 cm", "prague5", 4, { width: 135, ph: "#E8D9C4", icon: "desk" }),
    L("l3", "s3", "furniture", "desks", ["White corner desk with drawers", "Bílý rohový stůl se šuplíky"],
      ["Corner desk, white, three drawers on the right side. Fits well in a small room.", "Rohový stůl, bílý, tři šuplíky vpravo. Hodí se do malého pokoje."],
      1200, "good", "150 × 120 × 75 cm", "dejvice", 1, { width: 150, ph: "#E6E8E4", icon: "desk", status: "reserved" }),
    L("l4", "s4", "furniture", "desks", ["Small desk with shelf unit", "Malý psací stůl s policí"],
      ["Compact desk with a shelf on top, good for a dorm room. Light wear on the edges.", "Kompaktní stůl s policí nahoře, ideální na kolej. Lehce opotřebené hrany."],
      800, "good", "105 × 50 × 140 cm", "prague8", 6, { width: 105, ph: "#DCE3D6", icon: "desk" }),
    L("l5", "s5", "furniture", "desks", ["Bamboo desk, metal legs", "Bambusový stůl, kovové nohy"],
      ["Bamboo top and black metal legs. Bought last year, moving abroad.", "Bambusová deska a černé kovové nohy. Koupeno loni, stěhuji se do zahraničí."],
      1500, "likenew", "140 × 65 × 75 cm", "karlin", 3, { width: 140, ph: "#EADFC9", icon: "desk" }),
    L("l6", "s7", "furniture", "desks", ["Foldable desk, perfect for dorms", "Skládací stůl, ideální na kolej"],
      ["Foldable desk I used in the Suchdol dorm. Leaving Prague in January, pickup on campus.", "Skládací stůl, který jsem používala na koleji v Suchdole. V lednu odjíždím, vyzvednutí na kampusu."],
      450, "good", "100 × 50 × 74 cm", "suchdol", 1, { width: 100, ph: "#E1E6DF", icon: "desk" }),
    L("l7", "s8", "furniture", "desks", ["Gaming desk with cable tray", "Herní stůl s držákem kabelů"],
      ["Large gaming desk with carbon look top. One leg cap missing.", "Velký herní stůl s karbonovým vzhledem desky. Chybí jedna krytka nohy."],
      1900, "repair", "160 × 70 × 75 cm", "prague10", 9, { width: 160, ph: "#D6D9DB", icon: "desk" }),
    L("l8", "s9", "furniture", "chairs", ["Office chair, mesh back", "Kancelářská židle, síťované opěradlo"],
      ["Comfortable office chair, height and armrests adjustable. Works perfectly.", "Pohodlná kancelářská židle, nastavitelná výška i područky. Plně funkční."],
      1100, "good", "Seat height 44–54 cm", "smichov", 2, { ph: "#DCDFE3", icon: "chair" }),
    L("l9", "s4", "furniture", "chairs", ["Two wooden kitchen chairs", "Dvě dřevěné kuchyňské židle"],
      ["Pair of beech chairs. Sold together only.", "Pár bukových židlí. Prodávám pouze společně."],
      600, "good", "45 × 50 × 85 cm each", "prague8", 12, { ph: "#E8DCCB", icon: "chair" }),
    L("l10", "s5", "furniture", "sofas", ["Grey two-seat sofa", "Šedá dvoumístná pohovka"],
      ["Grey fabric sofa, no stains, from a non-smoking home. Covers can be washed.", "Šedá látková pohovka, bez skvrn, nekuřácká domácnost. Potahy jdou prát."],
      3500, "good", "160 × 85 × 80 cm", "karlin", 5, { width: 160, ph: "#D9DCDA", icon: "sofa" }),
    L("l11", "s3", "furniture", "beds", ["Single bed frame with slats", "Rám jednolůžka s roštem"],
      ["Single bed 90 × 200 with slatted base. Mattress not included.", "Jednolůžko 90 × 200 s lamelovým roštem. Bez matrace."],
      900, "good", "90 × 200 cm", "dejvice", 7, { width: 90, ph: "#E7DED3", icon: "bed" }),
    L("l12", "s2", "furniture", "storage", ["Bookshelf, 5 shelves", "Knihovna, 5 polic"],
      ["Tall white bookshelf, a bit wobbly, needs a wall fix.", "Vysoká bílá knihovna, trochu se kývá, je potřeba připevnit ke zdi."],
      500, "repair", "80 × 28 × 190 cm", "prague5", 10, { width: 80, ph: "#ECEDEA", icon: "shelf" }),
    L("l13", "s11", "furniture", "tables", ["Round dining table for four", "Kulatý jídelní stůl pro čtyři"],
      ["Round oak-look table, diameter 100 cm. Picked up in Žižkov, 3rd floor without lift.", "Kulatý stůl v dekoru dub, průměr 100 cm. Vyzvednutí na Žižkově, 3. patro bez výtahu."],
      1300, "likenew", "Ø 100 × 75 cm", "zizkov", 0, { width: 100, ph: "#E9DFCF", icon: "table" }),

    L("l14", "s10", "bikes", "city", ["City bike, 7 gears, with basket", "Městské kolo, 7 převodů, s košíkem"],
      ["Comfortable city bike with front basket, lights and lock. Serviced in October.", "Pohodlné městské kolo s košíkem, světly a zámkem. V říjnu po servisu."],
      4200, "good", "Frame M, 28\" wheels", "holesovice", 3, { frame: "M", ph: "#DDE6E8", icon: "bike" }),
    L("l15", "s8", "bikes", "road", ["Gravel bike, aluminium frame", "Gravel kolo, hliníkový rám"],
      ["Gravel bike, 2 × 10 gears. Small scratches on the frame.", "Gravel kolo, 2 × 10 převodů. Drobné škrábance na rámu."],
      11500, "good", "Frame L, 28\"", "prague10", 8, { frame: "L", ph: "#D9DEE3", icon: "bike" }),
    L("l16", "s9", "bikes", "kids", ["Kids bike 20\"", "Dětské kolo 20\""],
      ["For children around 6–9 years. New tyres.", "Pro děti cca 6–9 let. Nové pláště."],
      1600, "good", "Frame S, 20\"", "smichov", 14, { frame: "S", ph: "#F0DCD3", icon: "bike" }),
    L("l17", "s7", "bikes", "bikeacc", ["U-lock with two keys", "Zámek typu U se dvěma klíči"],
      ["Strong U-lock, used for one semester.", "Pevný zámek typu U, používaný jeden semestr."],
      350, "likenew", "23 cm", "suchdol", 2, { ph: "#E2E4E1", icon: "lock" }),

    L("l18", "s10", "electronics", "monitors", ["Dell 24\" monitor, HDMI", "Monitor Dell 24\", HDMI"],
      ["Full HD monitor, no dead pixels. Cable included.", "Full HD monitor bez vadných pixelů. Kabel součástí."],
      1800, "good", "24 inch, 54 × 32 cm", "holesovice", 1, { ph: "#DADDE2", icon: "monitor" }),
    L("l19", "s1", "electronics", "laptops", ["Lenovo ThinkPad T480, 16 GB RAM", "Lenovo ThinkPad T480, 16 GB RAM"],
      ["Reliable laptop for studying. Battery holds about 4 hours. New keyboard.", "Spolehlivý notebook na studium. Baterie vydrží cca 4 hodiny. Nová klávesnice."],
      6500, "good", "14 inch, 1.6 kg", "prague3", 5, { ph: "#D5D8DC", icon: "laptop" }),
    L("l20", "s11", "electronics", "audio", ["Bluetooth speaker", "Bluetooth reproduktor"],
      ["Small speaker, loud enough for a party. Charger included.", "Malý reproduktor, na párty stačí. Nabíječka součástí."],
      700, "likenew", "20 × 8 cm", "zizkov", 3, { ph: "#E0E3E6", icon: "speaker" }),
    L("l21", "s3", "electronics", "phones", ["iPhone 12, 128 GB", "iPhone 12, 128 GB"],
      ["Screen without scratches, battery 84 %. Without box.", "Displej bez škrábanců, baterie 84 %. Bez krabice."],
      5900, "good", "128 GB", "dejvice", 4, { ph: "#DFE1E4", icon: "phone", status: "sold" }),

    L("l22", "s9", "home", "lamps", ["Desk lamp, warm light", "Stolní lampa, teplé světlo"],
      ["Adjustable arm, LED bulb included.", "Nastavitelné rameno, LED žárovka součástí."],
      300, "likenew", "Height 45 cm", "smichov", 2, { ph: "#F1E6CF", icon: "lamp" }),
    L("l23", "s5", "home", "kitchen", ["Pots and pans set, 6 pieces", "Sada hrnců a pánví, 6 kusů"],
      ["Starter kitchen set, all pieces work on induction.", "Startovací sada do kuchyně, vše funguje na indukci."],
      650, "good", "6 pieces", "karlin", 6, { ph: "#E5E3DD", icon: "pot" }),
    L("l24", "s4", "home", "appliances", ["Microwave, 20 litres", "Mikrovlnná trouba, 20 litrů"],
      ["Works well, clean inside.", "Funguje, uvnitř čistá."],
      500, "good", "45 × 35 × 26 cm", "prague8", 9, { ph: "#E2E2DF", icon: "appliance" }),
    L("l25", "s7", "home", "decor", ["Big monstera plant with pot", "Velká monstera s květináčem"],
      ["Healthy plant, about 1 m tall. Leaving in January.", "Zdravá rostlina, cca 1 m vysoká. V lednu odjíždím."],
      400, "good", "Height ~100 cm", "suchdol", 1, { ph: "#D6E4D2", icon: "plant" }),

    L("l26", "s7", "books", "textbooks", ["Statistics textbook (English)", "Učebnice statistiky (anglicky)"],
      ["Used for the Statistics course at CZU. Some notes in pencil.", "Používaná na předmět Statistika na ČZU. Pár poznámek tužkou."],
      250, "good", "A4, 520 pages", "suchdol", 3, { ph: "#E8E0D4", icon: "book" }),
    L("l27", "s2", "books", "novels", ["Box of Czech novels, 15 books", "Krabice českých románů, 15 knih"],
      ["Mixed classics and new titles, only as a whole.", "Mix klasiky a novinek, pouze vcelku."],
      300, "good", "15 books", "prague5", 15, { ph: "#EADCCB", icon: "book" }),

    L("l28", "s10", "clothing", "jackets", ["Winter jacket, size M", "Zimní bunda, velikost M"],
      ["Warm down jacket, dark blue. Worn one winter.", "Teplá péřová bunda, tmavě modrá. Nošená jednu zimu."],
      1200, "likenew", "Size M", "holesovice", 4, { csize: "M", ph: "#D8DDE6", icon: "shirt" }),
    L("l29", "s9", "clothing", "shoes", ["Hiking boots, EU 43", "Turistické boty, EU 43"],
      ["Waterproof boots, used on a few trips.", "Nepromokavé boty, použité na pár výletů."],
      900, "good", "EU 43", "smichov", 11, { csize: "L", ph: "#E1DBD3", icon: "boot" }),

    L("l30", "s8", "sport", "winter", ["Skis 170 cm with bindings", "Lyže 170 cm s vázáním"],
      ["All-mountain skis, edges sharpened last season.", "All-mountain lyže, hrany broušené minulou sezónu."],
      2500, "good", "170 cm", "prague10", 5, { ph: "#DCE3EA", icon: "ski" }),
    L("l31", "s11", "sport", "fitness", ["Dumbbell set 2 × 10 kg", "Sada činek 2 × 10 kg"],
      ["Adjustable dumbbells with case.", "Nastavitelné činky s kufrem."],
      950, "likenew", "2 × 10 kg", "zizkov", 2, { ph: "#DADBDA", icon: "dumbbell" }),
    L("l32", "s1", "sport", "camping", ["Two-person tent", "Stan pro dvě osoby"],
      ["Light tent, used twice. All pegs included.", "Lehký stan, použitý dvakrát. Všechny kolíky součástí."],
      1400, "likenew", "2.1 kg packed", "prague3", 20, { ph: "#DCE4D6", icon: "tent" }),

    L("l33", "s6", "tools", "handtools", ["Set of wrenches, 12 pieces", "Sada klíčů, 12 kusů"],
      ["Combination wrenches 8–19 mm in a roll case. From my workshop, all in good shape.", "Očkoplochá sada 8–19 mm v rolovacím pouzdře. Z mé dílny, vše v dobrém stavu."],
      450, "good", "40 × 25 × 8 cm, 2 kg", "kladno", 6, { ph: "#DCDDDA", icon: "wrench" }),
    L("l34", "s6", "tools", "powertools", ["Cordless drill Bosch, 2 batteries", "Aku vrtačka Bosch, 2 baterie"],
      ["18 V drill with two batteries and charger. Works without problems.", "Vrtačka 18 V se dvěma bateriemi a nabíječkou. Funguje bez problémů."],
      1700, "good", "Case 38 × 30 × 10 cm", "kladno", 3, { ph: "#E6DDD2", icon: "drill" }),
    L("l35", "s6", "tools", "garden", ["Lawn mower, petrol", "Benzínová sekačka"],
      ["Starts on the second pull. Needs a new blade soon.", "Startuje na druhé zatažení. Brzy potřebuje nový nůž."],
      2200, "repair", "Cut 46 cm", "kladno", 18, { ph: "#D8E2D2", icon: "mower", status: "reserved" }),

    L("l36", "s4", "kids", "prams", ["Pram with carrycot", "Kočárek s korbou"],
      ["Combination pram, carrycot and seat. Washed covers.", "Kombinovaný kočárek, korba i sportovní sedačka. Vyprané potahy."],
      3200, "good", "Folded 85 × 60 × 40 cm", "prague8", 7, { ph: "#E4E0E8", icon: "baby" }),
    L("l37", "s2", "kids", "toys", ["LEGO Classic box, 900 pieces", "LEGO Classic, 900 dílků"],
      ["Complete box, checked.", "Kompletní krabice, zkontrolováno."],
      700, "likenew", "Box 37 × 26 cm", "prague5", 5, { ph: "#F1E2CC", icon: "package" }),

    L("l38", "s5", "other", "misc", ["Moving boxes, 15 pieces", "Stěhovací krabice, 15 kusů"],
      ["Strong boxes, used once. Free for students, otherwise symbolic price.", "Pevné krabice, použité jednou. Pro studenty zdarma, jinak symbolická cena."],
      50, "good", "60 × 40 × 40 cm", "karlin", 1, { ph: "#E6DCCB", icon: "package" }),
    L("l39", "s1", "furniture", "storage", ["Shoe rack, 3 levels", "Botník, 3 patra"],
      ["Simple metal shoe rack.", "Jednoduchý kovový botník."],
      150, "good", "70 × 26 × 50 cm", "prague3", 9, { width: 70, ph: "#E3E4E2", icon: "shelf" }),
    L("l40", "s3", "furniture", "chairs", ["Desk chair on wheels", "Židle ke stolu na kolečkách"],
      ["Basic chair, seat can go up and down. Fabric a bit worn.", "Jednoduchá židle, sedák jde nahoru a dolů. Látka trochu odřená."],
      350, "repair", "Seat height 42–52 cm", "dejvice", 2, { ph: "#DCDCE0", icon: "chair" })
  ];

  /* Canned seller replies for the chat simulation */
  const replies = {
    available: { cs: "Dobrý den, ano, ještě je k dispozici.", en: "Hello, yes, it is still available." },
    pickup: { cs: "Vyzvednutí je možné ve všední dny po 18:00. Přesnou adresu pošlu tady v chatu.", en: "Pickup is possible on weekdays after 18:00. I will send the exact address here in the chat." },
    price: { cs: "Cena je už nízká, ale při rychlém vyzvednutí můžu slevit 100 Kč.", en: "The price is already low, but if you pick it up soon I can take off 100 Kč." },
    photo: { cs: "Jasně, pošlu další fotky večer.", en: "Sure, I will send more photos in the evening." },
    generic: { cs: "Děkuji za zprávu, odpovím co nejdříve.", en: "Thanks for the message, I will reply as soon as I can." },
    reserved: { cs: "Omlouvám se, předmět je zatím rezervovaný. Napíšu vám, kdyby se uvolnil.", en: "Sorry, the item is reserved for now. I will write to you if it becomes free." }
  };

  /* Demo accounts for the usability test */
  const demoUsers = {
    lucas: { id: "u_lucas", name: "Lucas Almeida", email: "lucas.almeida@example.com", place: "suchdol", phone: "", verified: true, since: "2026-09", sellerId: null },
    jan: { id: "u_jan", name: "Jan Dvořák", email: "jan.dvorak@example.com", place: "kladno", phone: "", verified: true, since: "2019-04", sellerId: "s6" }
  };

  return { categories, places, sellers, reviews, listings, replies, demoUsers };
})();
