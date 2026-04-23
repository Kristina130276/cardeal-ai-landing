/**
 * Vehicle classification + reference price table (JS port).
 *
 * Mirrors vehicle_taxonomy.py and vehicle_price_tiers.py from the backend.
 * Kept intentionally as plain JS (not JSX) so it can be loaded with a
 * standard <script> tag before the Babel-compiled components.jsx.
 *
 * The core rule enforced here: never mix performance trims (AMG / M / RS)
 * with base models of the same family during price estimation.
 */
(function (global) {
  "use strict";

  // --------------------------- Tier constants -------------------------- //
  var TIER = {
    BASE: "base",
    PREMIUM: "premium",
    PERF_LITE: "performance_lite",
    PERF_MID: "performance_mid",
    PERF_HIGH: "performance_high",
    MAYBACH: "maybach",
    UNKNOWN: "unknown",
  };
  var PERFORMANCE_TIERS = {
    performance_lite: true,
    performance_mid: true,
    performance_high: true,
    maybach: true,
  };

  // --------------------------- Brand aliases --------------------------- //
  var BRAND_ALIASES = {
    mercedes: "mercedes",
    "mercedes-benz": "mercedes",
    "mercedes benz": "mercedes",
    mercedesbenz: "mercedes",
    benz: "mercedes",
    mb: "mercedes",
    мерседес: "mercedes",
    "мерседес-бенц": "mercedes",
    bmw: "bmw",
    бмв: "bmw",
    audi: "audi",
    ауди: "audi",
  };

  function normalizeBrand(raw) {
    var key = (raw || "").trim().toLowerCase();
    if (!key) return "";
    if (BRAND_ALIASES[key]) return BRAND_ALIASES[key];
    return key.replace(/[^a-z0-9\u0400-\u04ff]+/g, "_").replace(/^_+|_+$/g, "");
  }

  // --------------------------- Mercedes -------------------------------- //
  var MERCEDES_AMG_NUMBERS = { "35": 1, "43": 1, "45": 1, "53": 1, "63": 1 };
  var AMG_NUMBERED = /\bamg\s*(\d{2})(?!\d)|(?<!\d)(\d{2})\s*amg\b/i;
  var AMG_BARE_NUMBER = /(?<!\d)(35|43|45|53|63)(?!\d)/;
  var MAYBACH_WORD = /\bmaybach\b/i;

  var MERCEDES_FAMILIES = [
    ["g_class", /\bg[-\s]?class\b|\bg[-\s]?wagon\b|\bg\s*(?:500|550|63|350)\b|\bg\s?63\b/i],
    ["gle", /\bgle\b/i],
    ["gls", /\bgls\b/i],
    ["glc", /\bglc\b/i],
    ["gla", /\bgla\b/i],
    ["glb", /\bglb\b/i],
    ["eqs", /\beqs\b/i],
    ["eqe", /\beqe\b/i],
    ["eqc", /\beqc\b/i],
    ["eqb", /\beqb\b/i],
    ["eqa", /\beqa\b/i],
    ["cla", /\bcla\b/i],
    ["cls", /\bcls\b/i],
    ["sls", /\bsls\b/i],
    ["slc", /\bslc\b/i],
    ["slk", /\bslk\b/i],
    ["amg_gt", /\bamg\s*gt\b|\bgt\s*amg\b/i],
    ["v_class", /\bv[-\s]?class\b|\bvito\b|\bviano\b/i],
    ["a_class", /\ba[-\s]?class\b|\ba\s?(?:1[358]0|2[05]0|35|45|220|250|200|180)\b/i],
    ["b_class", /\bb[-\s]?class\b|\bb\s?(?:180|200|220|250)\b/i],
    ["c_class", /\bc[-\s]?class\b|\bc\s?(?:180|200|220|250|300|350|400|43|53|63)\b/i],
    ["e_class", /\be[-\s]?class\b|\be\s?(?:200|220|250|300|350|400|450|500|53|63)\b/i],
    ["s_class", /\bs[-\s]?class\b|\bs\s?(?:350|400|450|500|580|600|63|65)\b/i],
    ["sl", /\bsl\s?(?:350|400|450|500|550|63|65)\b|\bsl[-\s]?class\b/i],
  ];

  function engRe(n) {
    return new RegExp("(?<!\\d)" + n + "(?!\\d)");
  }
  var MERCEDES_ENGINE_TIERS = [
    ["eng_600", TIER.PREMIUM, engRe("600")],
    ["eng_580", TIER.PREMIUM, engRe("580")],
    ["eng_560", TIER.PREMIUM, engRe("560")],
    ["eng_550", TIER.PREMIUM, engRe("550")],
    ["eng_500", TIER.PREMIUM, engRe("500")],
    ["eng_450", TIER.PREMIUM, engRe("450")],
    ["eng_400", TIER.PREMIUM, engRe("400")],
    ["eng_350", TIER.BASE, engRe("350")],
    ["eng_320", TIER.BASE, engRe("320")],
    ["eng_300", TIER.BASE, engRe("300")],
    ["eng_280", TIER.BASE, engRe("280")],
    ["eng_260", TIER.BASE, engRe("260")],
    ["eng_250", TIER.BASE, engRe("250")],
    ["eng_220", TIER.BASE, engRe("220")],
    ["eng_200", TIER.BASE, engRe("200")],
    ["eng_180", TIER.BASE, engRe("180")],
    ["eng_160", TIER.BASE, engRe("160")],
  ];

  function classifyMercedes(rawModel) {
    var text = (rawModel || "").trim();
    if (!text) return { family: "", trim: "", tier: TIER.UNKNOWN, confidence: "brand_only" };

    var family = "";
    for (var i = 0; i < MERCEDES_FAMILIES.length; i++) {
      if (MERCEDES_FAMILIES[i][1].test(text)) {
        family = MERCEDES_FAMILIES[i][0];
        break;
      }
    }

    if (MAYBACH_WORD.test(text)) {
      var fam = family || "s_class";
      return {
        family: fam,
        trim: "maybach",
        tier: TIER.MAYBACH,
        confidence: family ? "exact" : "family_only",
      };
    }

    var amgNumber = null;
    var mn = AMG_NUMBERED.exec(text);
    if (mn) {
      amgNumber = mn[1] || mn[2];
    } else {
      var mb = AMG_BARE_NUMBER.exec(text);
      if (mb) amgNumber = mb[1];
    }

    if (amgNumber && MERCEDES_AMG_NUMBERS[amgNumber]) {
      var amgMap = {
        "35": ["amg_35", TIER.PERF_LITE],
        "43": ["amg_43", TIER.PERF_LITE],
        "45": ["amg_45", TIER.PERF_MID],
        "53": ["amg_53", TIER.PERF_MID],
        "63": ["amg_63", TIER.PERF_HIGH],
      };
      var tr = amgMap[amgNumber];
      return {
        family: family,
        trim: tr[0],
        tier: tr[1],
        confidence: family ? "exact" : "brand_only",
      };
    }

    // Bare "AMG" without 35/43/45/53/63 — cosmetic / package residue only.

    for (var j = 0; j < MERCEDES_ENGINE_TIERS.length; j++) {
      var row = MERCEDES_ENGINE_TIERS[j];
      if (row[2].test(text)) {
        return {
          family: family,
          trim: row[0],
          tier: row[1],
          confidence: family ? "exact" : "brand_only",
        };
      }
    }

    if (family) return { family: family, trim: "base", tier: TIER.BASE, confidence: "family_only" };
    return { family: "", trim: "", tier: TIER.UNKNOWN, confidence: "brand_only" };
  }

  // --------------------------- BMW ------------------------------------- //
  var BMW_SUV_M = /\bx\s?([1-7])\s*m\b(?!\d)/i;
  var BMW_M_PROPER = /\bm\s?([2-8])(?!\d)(?!i)(?!d)\b/i;
  var BMW_M_PERF = /\bm\s?(\d{2,3})([id])\b/i;
  var BMW_ENGINE_I = /(?<!\d)(\d{2,3})i\b/i;
  var BMW_ENGINE_D = /(?<!\d)(\d{2,3})d\b/i;
  var BMW_X_FAMILY = /\bx\s?([1-7])(?!\d)/i;
  var BMW_I_ELECTRIC = /\bi\s?([3-9x])\b/i;
  var BMW_SERIES_WORD = /\b([1-8])\s*series\b/i;

  function bmwEngineTier(num) {
    var n = parseInt(num, 10);
    if (isNaN(n)) return ["eng_" + num, TIER.BASE];
    var last2 = n % 100;
    if (last2 >= 40) return ["eng_" + num, TIER.PREMIUM];
    return ["eng_" + num, TIER.BASE];
  }

  function bmwFamilyFromEngine(num) {
    if (num.length === 3 && "12345678".indexOf(num[0]) >= 0) {
      return num[0] + "_series";
    }
    return "";
  }

  function classifyBmw(rawModel) {
    var text = (rawModel || "").trim();
    if (!text) return { family: "", trim: "", tier: TIER.UNKNOWN, confidence: "brand_only" };

    var family = "";
    var m = BMW_X_FAMILY.exec(text);
    if (m) family = "x" + m[1];
    else {
      m = BMW_SERIES_WORD.exec(text);
      if (m) family = m[1] + "_series";
      else {
        m = BMW_I_ELECTRIC.exec(text);
        if (m) family = "i" + m[1].toLowerCase();
      }
    }

    m = BMW_SUV_M.exec(text);
    if (m) {
      var f = "x" + m[1];
      return { family: f, trim: f + "_m", tier: TIER.PERF_HIGH, confidence: "exact" };
    }

    m = BMW_M_PERF.exec(text);
    if (m) {
      var num = m[1];
      var suffix = m[2].toLowerCase();
      var fam = family || (num.length === 3 ? num[0] + "_series" : "");
      return {
        family: fam,
        trim: "m" + num + suffix,
        tier: TIER.PERF_LITE,
        confidence: fam ? "exact" : "brand_only",
      };
    }

    m = BMW_M_PROPER.exec(text);
    if (m) {
      var d = m[1];
      var fam2 = family || d + "_series";
      return { family: fam2, trim: "m" + d, tier: TIER.PERF_HIGH, confidence: "exact" };
    }

    m = BMW_ENGINE_I.exec(text);
    if (m) {
      var tr = bmwEngineTier(m[1]);
      var fam3 = family || bmwFamilyFromEngine(m[1]);
      return { family: fam3, trim: tr[0], tier: tr[1], confidence: fam3 ? "exact" : "brand_only" };
    }

    m = BMW_ENGINE_D.exec(text);
    if (m) {
      var tr2 = bmwEngineTier(m[1]);
      var fam4 = family || bmwFamilyFromEngine(m[1]);
      return { family: fam4, trim: tr2[0] + "d", tier: tr2[1], confidence: fam4 ? "exact" : "brand_only" };
    }

    if (family) return { family: family, trim: "base", tier: TIER.BASE, confidence: "family_only" };
    return { family: "", trim: "", tier: TIER.UNKNOWN, confidence: "brand_only" };
  }

  // --------------------------- Audi ------------------------------------ //
  var AUDI_RS = /\brs\s?(q?\d)\b/i;
  var AUDI_S = /\bs\s?(q?\d)\b/i;
  var AUDI_A = /\ba\s?([1-8])\b/i;
  var AUDI_Q = /\bq\s?([2-8])\b/i;
  var AUDI_ETRON = /\be[-\s]?tron\b/i;
  var AUDI_TT = /\btt\b/i;
  var AUDI_R8 = /\br\s?8\b/i;

  function audiFamilyFromNumber(slug) {
    var s = slug.toLowerCase();
    if (s.charAt(0) === "q") return s;
    return "a" + s;
  }

  function classifyAudi(rawModel) {
    var text = (rawModel || "").trim();
    if (!text) return { family: "", trim: "", tier: TIER.UNKNOWN, confidence: "brand_only" };

    if (AUDI_R8.test(text)) return { family: "r8", trim: "r8", tier: TIER.PERF_HIGH, confidence: "exact" };

    var m = AUDI_RS.exec(text);
    if (m) {
      return { family: audiFamilyFromNumber(m[1]), trim: "rs", tier: TIER.PERF_HIGH, confidence: "exact" };
    }
    m = AUDI_S.exec(text);
    if (m) {
      return { family: audiFamilyFromNumber(m[1]), trim: "s", tier: TIER.PERF_MID, confidence: "exact" };
    }
    m = AUDI_Q.exec(text);
    if (m) {
      return { family: "q" + m[1], trim: "base", tier: TIER.BASE, confidence: "exact" };
    }
    m = AUDI_A.exec(text);
    if (m) {
      return { family: "a" + m[1], trim: "base", tier: TIER.BASE, confidence: "exact" };
    }
    if (AUDI_ETRON.test(text)) return { family: "etron", trim: "base", tier: TIER.PREMIUM, confidence: "family_only" };
    if (AUDI_TT.test(text)) return { family: "tt", trim: "base", tier: TIER.BASE, confidence: "exact" };

    return { family: "", trim: "", tier: TIER.UNKNOWN, confidence: "brand_only" };
  }

  // --------------------------- Generic --------------------------------- //
  function classifyGeneric(rawModel) {
    var slug = (rawModel || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    if (!slug) return { family: "", trim: "", tier: TIER.UNKNOWN, confidence: "unknown" };
    return { family: slug, trim: "base", tier: TIER.UNKNOWN, confidence: "family_only" };
  }

  var BRAND_CLASSIFIERS = {
    mercedes: classifyMercedes,
    bmw: classifyBmw,
    audi: classifyAudi,
  };

  function classifyVehicle(rawBrand, rawModel) {
    var brandSlug = normalizeBrand(rawBrand || "");
    var classifier = BRAND_CLASSIFIERS[brandSlug];
    var r;
    if (!classifier) {
      r = classifyGeneric(rawModel || "");
      if (brandSlug && r.confidence === "unknown") r.confidence = "brand_only";
    } else {
      r = classifier(rawModel || "");
    }
    r.brand = brandSlug;
    r.rawBrand = rawBrand || "";
    r.rawModel = rawModel || "";
    r.key = [r.brand, r.family, r.trim].join("|");
    r.isPerformance = !!PERFORMANCE_TIERS[r.tier];
    return r;
  }

  // --------------------------- Price table ----------------------------- //
  // Mirror of vehicle_price_tiers.PRICE_TABLE_ILS.
  // Keys stored as "brand|family|trim" for O(1) lookup.
  var PRICE_TABLE_ILS = {
    // Mercedes A-Class
    "mercedes|a_class|eng_180": 155000,
    "mercedes|a_class|eng_200": 175000,
    "mercedes|a_class|eng_250": 210000,
    "mercedes|a_class|amg_35": 310000,
    "mercedes|a_class|amg_45": 420000,
    // B-Class
    "mercedes|b_class|eng_180": 165000,
    "mercedes|b_class|eng_200": 185000,
    "mercedes|b_class|eng_250": 215000,
    // CLA
    "mercedes|cla|eng_200": 200000,
    "mercedes|cla|eng_250": 235000,
    "mercedes|cla|amg_35": 340000,
    "mercedes|cla|amg_45": 450000,
    // C-Class
    "mercedes|c_class|eng_180": 200000,
    "mercedes|c_class|eng_200": 230000,
    "mercedes|c_class|eng_220": 260000,
    "mercedes|c_class|eng_300": 300000,
    "mercedes|c_class|amg_43": 420000,
    "mercedes|c_class|amg_53": 520000,
    "mercedes|c_class|amg_63": 620000,
    // E-Class
    "mercedes|e_class|eng_200": 300000,
    "mercedes|e_class|eng_220": 330000,
    "mercedes|e_class|eng_300": 370000,
    "mercedes|e_class|eng_350": 410000,
    "mercedes|e_class|eng_400": 460000,
    "mercedes|e_class|eng_450": 510000,
    "mercedes|e_class|amg_43": 520000,
    "mercedes|e_class|amg_53": 620000,
    "mercedes|e_class|amg_63": 820000,
    // S-Class
    "mercedes|s_class|eng_350": 550000,
    "mercedes|s_class|eng_450": 650000,
    "mercedes|s_class|eng_500": 750000,
    "mercedes|s_class|eng_580": 900000,
    "mercedes|s_class|amg_63": 1050000,
    "mercedes|s_class|maybach": 1500000,
    // GLA
    "mercedes|gla|eng_180": 190000,
    "mercedes|gla|eng_200": 210000,
    "mercedes|gla|eng_250": 245000,
    "mercedes|gla|amg_35": 340000,
    "mercedes|gla|amg_45": 440000,
    // GLB
    "mercedes|glb|eng_200": 225000,
    "mercedes|glb|eng_250": 260000,
    "mercedes|glb|amg_35": 360000,
    // GLC
    "mercedes|glc|eng_200": 290000,
    "mercedes|glc|eng_220": 310000,
    "mercedes|glc|eng_300": 350000,
    "mercedes|glc|amg_43": 490000,
    "mercedes|glc|amg_63": 680000,
    // GLE
    "mercedes|gle|eng_300": 430000,
    "mercedes|gle|eng_350": 470000,
    "mercedes|gle|eng_400": 530000,
    "mercedes|gle|eng_450": 580000,
    "mercedes|gle|eng_500": 640000,
    "mercedes|gle|amg_53": 720000,
    "mercedes|gle|amg_63": 960000,
    // GLS
    "mercedes|gls|eng_350": 620000,
    "mercedes|gls|eng_400": 680000,
    "mercedes|gls|eng_450": 740000,
    "mercedes|gls|eng_580": 900000,
    "mercedes|gls|amg_63": 1100000,
    "mercedes|gls|maybach": 1650000,
    // G-Class
    "mercedes|g_class|eng_500": 950000,
    "mercedes|g_class|amg_63": 1800000,

    // BMW 1/2 Series
    "bmw|1_series|eng_18i": 170000,
    "bmw|1_series|eng_20i": 195000,
    "bmw|2_series|eng_20i": 210000,
    "bmw|2_series|eng_30i": 245000,
    "bmw|2_series|m2": 480000,
    // 3 Series
    "bmw|3_series|eng_20i": 230000,
    "bmw|3_series|eng_30i": 270000,
    "bmw|3_series|eng_320": 230000,
    "bmw|3_series|eng_330i": 290000,
    "bmw|3_series|m340i": 380000,
    "bmw|3_series|m3": 600000,
    // 4 Series
    "bmw|4_series|eng_20i": 260000,
    "bmw|4_series|eng_30i": 300000,
    "bmw|4_series|m440i": 420000,
    "bmw|4_series|m4": 650000,
    // 5 Series
    "bmw|5_series|eng_20i": 320000,
    "bmw|5_series|eng_30i": 360000,
    "bmw|5_series|eng_40i": 420000,
    "bmw|5_series|eng_540i": 430000,
    "bmw|5_series|m550i": 540000,
    "bmw|5_series|m5": 800000,
    // 7 Series
    "bmw|7_series|eng_30i": 550000,
    "bmw|7_series|eng_40i": 650000,
    "bmw|7_series|eng_50i": 800000,
    "bmw|7_series|m760i": 950000,
    // 8 Series
    "bmw|8_series|eng_40i": 600000,
    "bmw|8_series|m850i": 800000,
    "bmw|8_series|m8": 1050000,
    // X
    "bmw|x1|eng_18i": 200000,
    "bmw|x1|eng_20i": 225000,
    "bmw|x2|eng_20i": 230000,
    "bmw|x3|eng_20i": 270000,
    "bmw|x3|eng_30i": 310000,
    "bmw|x3|m40i": 400000,
    "bmw|x3|x3_m": 620000,
    "bmw|x4|eng_30i": 330000,
    "bmw|x4|m40i": 420000,
    "bmw|x4|x4_m": 650000,
    "bmw|x5|eng_30i": 430000,
    "bmw|x5|eng_40i": 490000,
    "bmw|x5|m50i": 620000,
    "bmw|x5|x5_m": 900000,
    "bmw|x6|eng_40i": 520000,
    "bmw|x6|m50i": 650000,
    "bmw|x6|x6_m": 950000,
    "bmw|x7|eng_40i": 620000,
    "bmw|x7|m50i": 780000,
    // BMW i electric
    "bmw|i4|base": 300000,
    "bmw|ix|base": 500000,

    // Audi A
    "audi|a1|base": 165000,
    "audi|a3|base": 195000,
    "audi|a3|s": 330000,
    "audi|a3|rs": 460000,
    "audi|a4|base": 230000,
    "audi|a4|s": 380000,
    "audi|a4|rs": 540000,
    "audi|a5|base": 270000,
    "audi|a5|s": 420000,
    "audi|a5|rs": 600000,
    "audi|a6|base": 320000,
    "audi|a6|s": 460000,
    "audi|a6|rs": 720000,
    "audi|a7|base": 380000,
    "audi|a7|s": 520000,
    "audi|a7|rs": 780000,
    "audi|a8|base": 520000,
    // Q
    "audi|q2|base": 190000,
    "audi|q3|base": 230000,
    "audi|q3|rs": 440000,
    "audi|q4|base": 280000,
    "audi|q5|base": 300000,
    "audi|q5|s": 440000,
    "audi|q7|base": 450000,
    "audi|q7|s": 580000,
    "audi|q8|base": 530000,
    "audi|q8|s": 640000,
    "audi|q8|rs": 900000,
    // R8
    "audi|r8|r8": 1300000,
  };

  var FAMILY_MEDIAN_ILS = {
    "mercedes|a_class": 190000,
    "mercedes|b_class": 185000,
    "mercedes|cla": 225000,
    "mercedes|c_class": 260000,
    "mercedes|e_class": 380000,
    "mercedes|s_class": 700000,
    "mercedes|gla": 230000,
    "mercedes|glb": 245000,
    "mercedes|glc": 330000,
    "mercedes|gle": 520000,
    "mercedes|gls": 720000,
    "mercedes|g_class": 1200000,
    "bmw|1_series": 185000,
    "bmw|2_series": 225000,
    "bmw|3_series": 260000,
    "bmw|4_series": 290000,
    "bmw|5_series": 360000,
    "bmw|7_series": 650000,
    "bmw|8_series": 650000,
    "bmw|x1": 215000,
    "bmw|x2": 230000,
    "bmw|x3": 300000,
    "bmw|x4": 330000,
    "bmw|x5": 470000,
    "bmw|x6": 540000,
    "bmw|x7": 650000,
    "audi|a1": 165000,
    "audi|a3": 205000,
    "audi|a4": 240000,
    "audi|a5": 275000,
    "audi|a6": 340000,
    "audi|a7": 390000,
    "audi|a8": 520000,
    "audi|q2": 190000,
    "audi|q3": 240000,
    "audi|q5": 320000,
    "audi|q7": 470000,
    "audi|q8": 550000,
  };

  var TIER_MEDIAN_ILS = {
    "mercedes|base": 230000,
    "mercedes|premium": 450000,
    "mercedes|performance_lite": 380000,
    "mercedes|performance_mid": 600000,
    "mercedes|performance_high": 850000,
    "mercedes|maybach": 1500000,
    "bmw|base": 260000,
    "bmw|premium": 420000,
    "bmw|performance_lite": 420000,
    "bmw|performance_high": 700000,
    "audi|base": 260000,
    "audi|premium": 400000,
    "audi|performance_mid": 440000,
    "audi|performance_high": 700000,
  };

  // --------------------------- Depreciation ---------------------------- //
  var REFERENCE_YEAR = 2021;
  var REFERENCE_MILEAGE_KM = 50000;
  var MIN_PRICE_ILS = 25000;
  var DEPRECIATION_PER_YEAR = 0.08;
  var APPRECIATION_PER_YEAR_NEWER = 0.06;
  var MILEAGE_PENALTY_PER_1000KM = 0.0015;

  function legacyFormula(year, mileage) {
    var age = Math.max(0, 2026 - year);
    var base = 210000;
    var agePen = age * 11500;
    var milePen = Math.floor((mileage / 1000) * 220);
    return Math.max(MIN_PRICE_ILS, base - agePen - milePen);
  }

  function depreciate(reference, year, mileage) {
    var yearGap = REFERENCE_YEAR - year;
    var yearFactor;
    if (yearGap >= 0) {
      yearFactor = Math.max(0.15, 1.0 - DEPRECIATION_PER_YEAR * yearGap);
    } else {
      yearFactor = 1.0 + APPRECIATION_PER_YEAR_NEWER * Math.min(3, -yearGap);
    }
    var mileageGapK = (mileage - REFERENCE_MILEAGE_KM) / 1000;
    var milePen = reference * MILEAGE_PENALTY_PER_1000KM * mileageGapK;
    var val = reference * yearFactor - milePen;
    return Math.max(MIN_PRICE_ILS, Math.floor(val));
  }

  function lookupReferencePrice(cls) {
    var notes = [];
    var exact = PRICE_TABLE_ILS[cls.key];
    if (typeof exact === "number") return { ref: exact, conf: "exact", notes: notes };

    var famKey = cls.brand + "|" + cls.family;
    if (cls.family && !PERFORMANCE_TIERS[cls.tier] && FAMILY_MEDIAN_ILS[famKey] != null) {
      notes.push("No exact trim row; using family median for " + cls.brand + " " + cls.family + ".");
      return { ref: FAMILY_MEDIAN_ILS[famKey], conf: "family_approx", notes: notes };
    }

    var tierKey = cls.brand + "|" + cls.tier;
    if (cls.brand && TIER_MEDIAN_ILS[tierKey] != null) {
      if (cls.isPerformance) {
        notes.push("No exact row for this performance version. Using a brand+tier median as an approximate floor — manual price check is strongly recommended.");
      } else {
        notes.push("No exact row; using brand+tier median for " + cls.brand + ".");
      }
      return { ref: TIER_MEDIAN_ILS[tierKey], conf: "tier_approx", notes: notes };
    }

    return { ref: null, conf: "legacy_fallback", notes: notes };
  }

  function estimatePrice(cls, year, mileage) {
    var lookup = lookupReferencePrice(cls);
    var notes = lookup.notes;
    var conf = lookup.conf;
    if (lookup.ref == null) {
      var val = legacyFormula(year, mileage);
      if (cls.isPerformance) {
        notes.push("Performance version detected but no price data available. Estimate is a generic fallback — do NOT trust the profit range without manual market check.");
      }
      return {
        valueIls: val,
        referencePriceIls: val,
        matchConfidence: "legacy_fallback",
        notes: notes,
        isApproximate: true,
      };
    }
    var value = depreciate(lookup.ref, year, mileage);
    return {
      valueIls: value,
      referencePriceIls: lookup.ref,
      matchConfidence: conf,
      notes: notes,
      isApproximate: conf !== "exact",
    };
  }

  // --------------------------- Exports --------------------------------- //
  global.VehicleTaxonomy = {
    classifyVehicle: classifyVehicle,
    estimatePrice: estimatePrice,
    TIER: TIER,
    PERFORMANCE_TIERS: PERFORMANCE_TIERS,
    legacyFormula: legacyFormula,
  };
})(typeof window !== "undefined" ? window : globalThis);
