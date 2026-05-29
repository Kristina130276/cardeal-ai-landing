const { useState, useEffect, useRef } = React;

// ---------- Icons ----------
const Icon = ({ path, size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...rest}>
    {path}
  </svg>
);

const I = {
  car: <><path d="M7 17h10M5 17H3v-4l3-7h12l3 7v4h-2M7 13h10"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></>,
  arrowRight: <><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>,
  check: <polyline points="20 6 9 17 4 12"/>,
  x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>,
  sun: <><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></>,
  menu: <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>,
  telegram: <><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></>,
};

// ---------- Analyzer logic (ported from app.py + vehicle_price_tiers.py) ----
// The old `estimateMarketPrice` ignored brand/model entirely (hardcoded
// base = 210_000) which caused up to 2x errors between performance trims
// (AMG / M / RS) and base models. Classification + price-tier lookup now
// happens in vehicle_taxonomy.js (loaded globally as VehicleTaxonomy).
function legacyEstimate(year, mileage) {
  const age = Math.max(0, 2026 - year);
  const base = 210000;
  const agePenalty = age * 11500;
  const mileagePenalty = Math.floor((mileage / 1000) * 220);
  return Math.max(25000, base - agePenalty - mileagePenalty);
}

function getLiquidity(year, mileage, priceGap, isPerformance) {
  if (isPerformance) {
    if (year >= 2022 && mileage <= 60000 && priceGap >= 0) return "Medium";
    return "Low";
  }
  if (year >= 2021 && mileage <= 90000 && priceGap >= 0) return "High";
  if (year >= 2018 && mileage <= 140000 && priceGap > -15000) return "Medium";
  return "Low";
}

function fmtILS(value) {
  return "₪" + Math.round(value).toLocaleString("en-US");
}

const LOC = {
  ru: {
    priceGapBig: (v) => `Цена примерно на ${v} ниже рыночной оценки — хорошая маржа.`,
    priceGapSmall: (v) => `Цена на ${v} ниже рынка — небольшой запас на перепродаже.`,
    priceGapNeg: (v) => `Цена примерно на ${v} выше рыночной оценки.`,
    mileageHigh: "Пробег выше 120 000 км — медленнее перепродажа, выше износ.",
    mileageHighExp: "Большой пробег снижает спрос и сжимает диапазон прибыли.",
    mileageOk: "Пробег в здоровом диапазоне — машина уйдёт быстрее.",
    errorCodeRisk: (c) => `Код неисправности '${c}' — может потребовать диагностики и ремонта перед продажей.`,
    errorCodeExp: "Возможные дефекты давят на переговоры и добавляют неопределённости по ремонту.",
    noRedFlags: "Серьёзных красных флагов нет — стандартная проверка перед покупкой.",
    tuned: (b, m, ml) => `Оценка для ${b} ${m} по данным рынка ${ml}.`,
    generic: (ml) => `Оценка относительно похожих машин на ${ml}.`,
    market: (ml) => `Рынок: ${ml}`,
    warnPerfApprox: "Обнаружена performance-версия (AMG / M / RS / S), но точных данных по ней нет. Оценка приблизительная — обязательно сверьте цену с живыми объявлениями вручную.",
    warnApprox: "Нет точного совпадения по комплектации. Диапазон прибыли — ориентировочный.",
    warnPerfDowngrade: "Performance-версия без точных рыночных данных: решение понижено с BUY до CONDITIONAL до ручной проверки.",
  },
  en: {
    priceGapBig: (v) => `Listed price is around ${v} below estimated market value.`,
    priceGapSmall: (v) => `Price sits ${v} under market estimate, leaving margin.`,
    priceGapNeg: (v) => `Price is about ${v} above estimated market levels.`,
    mileageHigh: "Mileage is above 120,000 km, which can slow resale and increase wear.",
    mileageHighExp: "Higher mileage reduces buyer demand and likely resale spread.",
    mileageOk: "Mileage is in a healthier range for faster resale velocity.",
    errorCodeRisk: (c) => `Reported fault code '${c}' may require diagnostics and repair before listing.`,
    errorCodeExp: "Potential fault history adds negotiation pressure and repair uncertainty.",
    noRedFlags: "No immediate red flags; complete a standard inspection before purchase.",
    tuned: (b, m, ml) => `Assessment tuned for ${b} ${m} using ${ml} listing behavior.`,
    generic: (ml) => `Assessment benchmarked against similar vehicles on ${ml}.`,
    market: (ml) => `Market: ${ml}`,
    warnPerfApprox: "Performance version (AMG / M / RS / S) detected but no exact market data available. Estimate is approximate — verify the listing price against live market comps manually.",
    warnApprox: "No exact trim match — profit range is indicative only.",
    warnPerfDowngrade: "Performance trim without exact price data — BUY downgraded to CONDITIONAL until a manual market check is done.",
  },
  he: {
    priceGapBig: (v) => `המחיר נמוך בכ-${v} משווי השוק המוערך — מרווח רווח טוב.`,
    priceGapSmall: (v) => `המחיר נמוך ב-${v} מהערכת השוק — מותיר מרווח למכירה חוזרת.`,
    priceGapNeg: (v) => `המחיר גבוה בכ-${v} מרמות השוק המוערכות.`,
    mileageHigh: "הק״מ מעל 120,000 — מכירה חוזרת איטית יותר ובלאי גבוה.",
    mileageHighExp: "ק״מ גבוה מוריד ביקוש ומצמצם את טווח הרווח.",
    mileageOk: "הק״מ בטווח בריא — הרכב ימכר מהר יותר.",
    errorCodeRisk: (c) => `קוד תקלה '${c}' עשוי לדרוש אבחון ותיקון לפני העמדה למכירה.`,
    errorCodeExp: "היסטוריית תקלות אפשרית מוסיפה לחץ במשא ומתן ואי-ודאות בתיקונים.",
    noRedFlags: "אין דגלים אדומים מיידיים — יש לבצע בדיקה סטנדרטית לפני רכישה.",
    tuned: (b, m, ml) => `הערכה מכוונת ל-${b} ${m} לפי התנהגות המודעות ב-${ml}.`,
    generic: (ml) => `הערכה ביחס לרכבים דומים ב-${ml}.`,
    market: (ml) => `שוק: ${ml}`,
    warnPerfApprox: "זוהתה גרסת ביצועים (AMG / M / RS / S) אך אין עליה נתוני שוק מדויקים. ההערכה משוערת — יש לאמת מחירון מול מודעות חיות ידנית.",
    warnApprox: "אין התאמה מדויקת לגרסה. טווח הרווח אינדיקטיבי בלבד.",
    warnPerfDowngrade: "גרסת ביצועים ללא נתוני מחיר מדויקים: ההמלצה הורדה מ-BUY ל-CONDITIONAL עד לבדיקה ידנית.",
  },
};

function analyzeCar(data, lang) {
  const brand = String(data.brand || "").trim();
  const model = String(data.model || "").trim();
  const year = parseInt(data.year || 0, 10);
  const mileage = parseInt(data.mileage || 0, 10);
  const price = parseInt(data.price || 0, 10);
  const errorCode = String(data.errorCode || "").trim();
  const marketLabel = "Israel (Yad2)";
  const L = LOC[lang] || LOC.en;

  // Defensive fallback: if the taxonomy script failed to load, emulate the
  // old code path so the page still renders something meaningful.
  const VT = (typeof window !== "undefined" && window.VehicleTaxonomy) || null;
  let classification;
  let estimate;
  if (VT) {
    classification = VT.classifyVehicle(brand, model);
    estimate = VT.estimatePrice(classification, year, mileage);
  } else {
    classification = { isPerformance: false, brand: "", family: "", trim: "", tier: "unknown" };
    estimate = {
      valueIls: legacyEstimate(year, mileage),
      referencePriceIls: legacyEstimate(year, mileage),
      matchConfidence: "legacy_fallback",
      notes: [],
      isApproximate: true,
    };
  }

  const marketEstimate = estimate.valueIls;
  const priceGap = marketEstimate - price;

  let low = Math.max(0, marketEstimate - (price + 7500));
  let high = Math.max(low, marketEstimate - (price - 7500));

  const explanation = [];
  const warnings = [];
  const risks = [];

  if (classification.isPerformance && estimate.isApproximate) {
    warnings.push(L.warnPerfApprox);
  } else if (estimate.isApproximate) {
    warnings.push(L.warnApprox);
  }

  if (priceGap >= 15000) explanation.push(L.priceGapBig(fmtILS(priceGap)));
  else if (priceGap > 0) explanation.push(L.priceGapSmall(fmtILS(priceGap)));
  else explanation.push(L.priceGapNeg(fmtILS(Math.abs(priceGap))));

  if (mileage > 120000) {
    risks.push(L.mileageHigh);
    low = Math.floor(low * 0.85);
    high = Math.floor(high * 0.85);
    explanation.push(L.mileageHighExp);
  } else {
    explanation.push(L.mileageOk);
  }

  if (errorCode) {
    risks.push(L.errorCodeRisk(errorCode));
    low = Math.floor(low * 0.7);
    high = Math.floor(high * 0.7);
    explanation.push(L.errorCodeExp);
  }

  let decision;
  if (price > marketEstimate + 20000) decision = "NO BUY";
  else if (priceGap >= 10000 && mileage <= 120000 && !errorCode) decision = "BUY";
  else decision = "CONDITIONAL";

  // Guard-rail: never BUY a performance car without an exact price match.
  if (decision === "BUY" && classification.isPerformance && estimate.isApproximate) {
    decision = "CONDITIONAL";
    risks.unshift(L.warnPerfDowngrade);
  }

  const liquidity = getLiquidity(year, mileage, priceGap, classification.isPerformance);
  const riskSummary = risks.length ? risks[0] : L.noRedFlags;

  if (brand && model) explanation.push(L.tuned(brand, model, marketLabel));
  else explanation.push(L.generic(marketLabel));

  const orderedExplanation = warnings.concat(explanation);

  return {
    decision,
    profitRange: `${fmtILS(low)} — ${fmtILS(high)}`,
    liquidity,
    risk: riskSummary,
    market: L.market(marketLabel),
    explanation: orderedExplanation.slice(0, 4),
    matchConfidence: estimate.matchConfidence,
    approximate: estimate.isApproximate,
    warnings,
    classification: {
      brand: classification.brand,
      family: classification.family,
      trim: classification.trim,
      tier: classification.tier,
      isPerformance: classification.isPerformance,
      referencePrice: estimate.referencePriceIls,
    },
  };
}

// ---------- Header ----------
function Header({ t, lang, setLang, dark, setDark }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled ? "bg-[var(--surface)]/85 backdrop-blur-xl border-b border-[var(--border)]" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a href="#" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 text-white">
              <Icon path={I.car} size={18} />
            </span>
            <span>CarFlip AI</span>
          </a>

          <nav className="hidden md:flex items-center gap-8">
            {t.nav.map((item) => (
              <a key={item.href} href={item.href} className="text-sm text-[var(--fg-secondary)] hover:text-[var(--fg)] transition-colors">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center rounded-full border border-[var(--border)] p-0.5 text-xs font-medium">
              <button onClick={() => setLang("ru")} className={`px-2.5 py-1 rounded-full transition-colors ${lang === "ru" ? "bg-[var(--fg)] text-[var(--surface)]" : "text-[var(--fg-muted)]"}`}>RU</button>
              <button onClick={() => setLang("en")} className={`px-2.5 py-1 rounded-full transition-colors ${lang === "en" ? "bg-[var(--fg)] text-[var(--surface)]" : "text-[var(--fg-muted)]"}`}>EN</button>
              <button onClick={() => setLang("he")} className={`px-2.5 py-1 rounded-full transition-colors ${lang === "he" ? "bg-[var(--fg)] text-[var(--surface)]" : "text-[var(--fg-muted)]"}`}>HE</button>
            </div>

            <button onClick={() => setDark(!dark)} className="w-9 h-9 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--fg-secondary)] hover:text-[var(--fg)] transition-colors" aria-label="Toggle theme">
              <Icon path={dark ? I.sun : I.moon} size={16} />
            </button>

            <a href={t.telegramUrl} target="_blank" rel="noopener" className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-strong)] text-white text-sm font-semibold transition-colors">
              <Icon path={I.telegram} size={14} />
              <span>{t.navCta}</span>
            </a>

            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden w-9 h-9 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--fg-secondary)]" aria-label="Menu">
              <Icon path={menuOpen ? I.x : I.menu} size={18} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden py-4 border-t border-[var(--border)]">
            <nav className="flex flex-col gap-3">
              {t.nav.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="text-base text-[var(--fg-secondary)] hover:text-[var(--fg)]">
                  {item.label}
                </a>
              ))}
              <div className="flex items-center gap-2 pt-2">
                <button onClick={() => setLang("ru")} className={`px-3 py-1.5 rounded-full text-xs font-medium ${lang === "ru" ? "bg-[var(--fg)] text-[var(--surface)]" : "border border-[var(--border)] text-[var(--fg-muted)]"}`}>RU</button>
                <button onClick={() => setLang("en")} className={`px-3 py-1.5 rounded-full text-xs font-medium ${lang === "en" ? "bg-[var(--fg)] text-[var(--surface)]" : "border border-[var(--border)] text-[var(--fg-muted)]"}`}>EN</button>
                <button onClick={() => setLang("he")} className={`px-3 py-1.5 rounded-full text-xs font-medium ${lang === "he" ? "bg-[var(--fg)] text-[var(--surface)]" : "border border-[var(--border)] text-[var(--fg-muted)]"}`}>HE</button>
              </div>
              <a href={t.telegramUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--accent)] text-white text-sm font-semibold w-max">
                <Icon path={I.telegram} size={14} />
                <span>{t.navCta}</span>
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

// ---------- Hero ----------
function Hero({ t }) {
  return (
    <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-40 dark:opacity-60" style={{background: "radial-gradient(60% 50% at 50% 0%, rgba(59,130,246,0.25), transparent 70%)"}} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface-alt)] border border-[var(--border)] text-xs font-medium text-[var(--fg-secondary)] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
            {t.hero.badge}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05] mb-6">
            {t.hero.h1pre}{" "}
            <span className="bg-gradient-to-r from-[var(--accent)] to-cyan-400 bg-clip-text text-transparent">{t.hero.h1post}</span>
          </h1>

          <p className="text-lg sm:text-xl text-[var(--fg-secondary)] leading-relaxed mb-4 max-w-2xl">
            {t.hero.lead}
          </p>

          {t.hero.note && (
            <p className="text-base text-[var(--fg-muted)] leading-relaxed mb-8 max-w-2xl border-l-4 border-[var(--accent)] pl-4">
              {t.hero.note}
            </p>
          )}

          <div className="flex flex-wrap gap-3 mb-10">
            <a href="#demo" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--fg)] text-[var(--surface)] font-semibold hover:opacity-90 transition-opacity">
              {t.hero.ctaPrimary}
              <Icon path={I.arrowRight} size={16} />
            </a>
            <a href={t.telegramUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--border-strong)] font-semibold hover:bg-[var(--surface-alt)] transition-colors">
              <Icon path={I.telegram} size={14} />
              {t.hero.ctaSecondary}
            </a>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--fg-muted)]">
            {t.hero.meta.map((m, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-[var(--accent)]" />
                {m}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- Problem ----------
function Problem({ t }) {
  return (
    <section id="problem" className="py-20 sm:py-28 bg-[var(--surface-alt)] border-y border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold tracking-widest uppercase text-[var(--accent)] mb-3">{t.problem.eyebrow}</div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            {t.problem.title} <span className="text-[var(--fg-muted)]">{t.problem.titleMuted}</span>
          </h2>
          <p className="text-lg text-[var(--fg-secondary)]">{t.problem.sub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.problem.cards.map((c, i) => (
            <div key={i} className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-lg font-bold mb-2">{c.stat}</div>
              <div className="text-sm text-[var(--fg-secondary)] leading-relaxed">{c.d}</div>
            </div>
          ))}
        </div>

        <blockquote className="mt-12 max-w-3xl text-lg italic text-[var(--fg-secondary)] border-l-4 border-[var(--accent)] pl-6">
          {t.problem.quote}
        </blockquote>

        {t.trust && (
          <div className="mt-8 max-w-3xl p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
            <div className="text-lg font-bold mb-2">{t.trust.title}</div>
            <p className="text-[var(--fg-secondary)] leading-relaxed">{t.trust.body}</p>
          </div>
        )}
      </div>
    </section>
  );
}

// ---------- Solution ----------
function Solution({ t }) {
  return (
    <section id="solution" className="py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold tracking-widest uppercase text-[var(--accent)] mb-3">{t.solution.eyebrow}</div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            {t.solution.title}{" "}
            <span className="bg-gradient-to-r from-[var(--accent)] to-cyan-400 bg-clip-text text-transparent">{t.solution.titleHighlight}</span>
          </h2>
          <p className="text-lg text-[var(--fg-secondary)]">{t.solution.sub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {t.solution.items.map((item, i) => (
            <div key={i} className="p-6 rounded-2xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
              <div className="text-sm font-mono text-[var(--accent)] mb-3">{item.n}</div>
              <div className="text-lg font-bold mb-2">{item.t}</div>
              <div className="text-sm text-[var(--fg-secondary)] leading-relaxed">{item.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- How it works ----------
function How({ t }) {
  return (
    <section id="how" className="py-20 sm:py-28 bg-[var(--surface-alt)] border-y border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold tracking-widest uppercase text-[var(--accent)] mb-3">{t.how.eyebrow}</div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            {t.how.title}{" "}
            <span className="text-[var(--fg-muted)]">{t.how.titleHighlight}</span>
          </h2>
          <p className="text-lg text-[var(--fg-secondary)]">{t.how.sub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.how.steps.map((s, i) => (
            <div key={i} className="relative p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-3xl font-extrabold text-[var(--accent)] mb-4">{s.n}</div>
              <div className="text-xl font-bold mb-2">{s.t}</div>
              <div className="text-sm text-[var(--fg-secondary)] leading-relaxed">{s.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Demo (interactive form) ----------
function Demo({ t, lang }) {
  const [form, setForm] = useState({
    brand: "",
    model: "",
    year: "",
    mileage: "",
    price: "",
    errorCode: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const L = t.demo.labels;

  const onChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    setError("");
    const required = ["brand", "model", "year", "mileage", "price"];
    if (required.some((k) => !form[k])) {
      setError(L.required);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const r = analyzeCar(form, lang);
      setResult(r);
      setLoading(false);
      setTimeout(() => {
        const el = document.getElementById("demo-result");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    }, 600);
  };

  const reset = () => {
    setResult(null);
    setForm({ brand: "", model: "", year: "", mileage: "", price: "", errorCode: "" });
  };

  const decisionColor = {
    BUY: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
    "NO BUY": "bg-red-500/15 text-red-500 border-red-500/30",
    CONDITIONAL: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  };

  return (
    <section id="demo" className="py-20 sm:py-28">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="text-xs font-semibold tracking-widest uppercase text-[var(--accent)] mb-3">{t.demo.eyebrow}</div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">{t.demo.title}</h2>
          <p className="text-lg text-[var(--fg-secondary)]">{t.demo.sub}</p>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl border border-[var(--border)] bg-[var(--surface-alt)]">
          <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={L.brand} placeholder={L.brandPh} value={form.brand} onChange={onChange("brand")} />
            <Field label={L.model} placeholder={L.modelPh} value={form.model} onChange={onChange("model")} />
            <Field label={L.year} placeholder={L.yearPh} type="number" value={form.year} onChange={onChange("year")} />
            <Field label={L.mileage} placeholder={L.mileagePh} type="number" value={form.mileage} onChange={onChange("mileage")} />
            <Field label={L.price} placeholder={L.pricePh} type="number" value={form.price} onChange={onChange("price")} />
            <Field label={L.errorCode} placeholder={L.errorCodePh} value={form.errorCode} onChange={onChange("errorCode")} optional />

            {error && <div className="sm:col-span-2 text-sm text-red-500">{error}</div>}

            <div className="sm:col-span-2 flex gap-3 mt-2">
              <button type="submit" disabled={loading} className="flex-1 sm:flex-none px-6 py-3 rounded-full bg-[var(--fg)] text-[var(--surface)] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 inline-flex items-center justify-center gap-2">
                {loading ? L.submitting : L.submit}
                {!loading && <Icon path={I.arrowRight} size={16} />}
              </button>
              {result && (
                <button type="button" onClick={reset} className="px-6 py-3 rounded-full border border-[var(--border-strong)] font-semibold hover:bg-[var(--surface)] transition-colors">
                  {L.tryAnother}
                </button>
              )}
            </div>
          </form>
        </div>

        {result && result.warnings && result.warnings.length > 0 && (
          <div id="demo-result" className="mt-6 p-4 sm:p-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <div className="flex gap-3 items-start">
              <span className="mt-0.5"><Icon path={I.x} size={16} /></span>
              <div className="text-sm leading-relaxed">
                {result.warnings.map((w, i) => (
                  <div key={i} className={i > 0 ? "mt-2" : ""}>{w}</div>
                ))}
              </div>
            </div>
          </div>
        )}

        {result && (
          <div id={result.warnings && result.warnings.length ? undefined : "demo-result"} className="mt-6 p-6 sm:p-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <div className="text-xs font-semibold tracking-widest uppercase text-[var(--fg-muted)] mb-1">{L.decision}</div>
                <div className={`inline-flex items-center px-4 py-1.5 rounded-full border font-bold text-lg ${decisionColor[result.decision]}`}>
                  {t.demo.decisions[result.decision]}
                </div>
              </div>
              <div className="sm:text-right">
                <div className="text-xs font-semibold tracking-widest uppercase text-[var(--fg-muted)] mb-1">{L.profit}</div>
                <div className="text-2xl font-extrabold">{result.profitRange}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <Stat label={L.liquidity} value={t.demo.liquidity[result.liquidity]} />
              <Stat label={L.market} value={result.market} />
            </div>

            <div className="mb-6">
              <div className="text-xs font-semibold tracking-widest uppercase text-[var(--fg-muted)] mb-2">{L.risk}</div>
              <div className="text-sm text-[var(--fg-secondary)] leading-relaxed">{result.risk}</div>
            </div>

            <div>
              <div className="text-xs font-semibold tracking-widest uppercase text-[var(--fg-muted)] mb-2">{L.explanation}</div>
              <ul className="space-y-1.5">
                {result.explanation.map((ex, i) => (
                  <li key={i} className="flex gap-2 text-sm text-[var(--fg-secondary)] leading-relaxed">
                    <span className="text-[var(--accent)] mt-0.5"><Icon path={I.check} size={14} /></span>
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Field({ label, placeholder, value, onChange, type = "text", optional = false }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1.5 text-[var(--fg-secondary)]">
        {label} {optional && <span className="text-[var(--fg-subtle)] text-xs">·</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none transition-colors text-[var(--fg)]"
      />
    </label>
  );
}

function Stat({ label, value }) {
  return (
    <div className="p-4 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)]">
      <div className="text-xs font-semibold tracking-widest uppercase text-[var(--fg-muted)] mb-1">{label}</div>
      <div className="text-base font-bold">{value}</div>
    </div>
  );
}

// ---------- CTA ----------
function CTA({ t }) {
  return (
    <section className="py-20 sm:py-28 bg-[var(--surface-alt)] border-y border-[var(--border)]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">{t.cta.title}</h2>
        <p className="text-lg text-[var(--fg-secondary)] mb-8">{t.cta.sub}</p>
        <a href={t.telegramUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-strong)] text-white text-lg font-semibold transition-colors">
          <Icon path={I.telegram} size={18} />
          {t.cta.primary}
          <Icon path={I.arrowRight} size={16} />
        </a>
        <p className="text-sm text-[var(--fg-muted)] mt-6">{t.cta.small}</p>
      </div>
    </section>
  );
}

// ---------- Footer ----------
function Footer({ t }) {
  return (
    <footer className="py-12 border-t border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 font-bold tracking-tight mb-3">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 text-white">
                <Icon path={I.car} size={18} />
              </span>
              <span>{t.footer.tag}</span>
            </div>
            <p className="text-sm text-[var(--fg-muted)] leading-relaxed">{t.footer.desc}</p>
          </div>
          {t.footer.cols.map((col, i) => (
            <div key={i}>
              <div className="text-sm font-bold mb-3">{col.t}</div>
              <ul className="space-y-2">
                {col.links.map((link, j) => (
                  <li key={j}>
                    {link.href ? (
                      <a
                        className="text-sm text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
                        href={link.href}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <span className="text-sm text-[var(--fg-muted)]">{link.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pt-8 border-t border-[var(--border)] text-xs text-[var(--fg-subtle)]">
          {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}

// ---------- App ----------
function App() {
  const [lang, setLang] = useState(() => localStorage.getItem("cardeal-lang") || "ru");
  const [dark, setDark] = useState(() => localStorage.getItem("cardeal-theme") !== "light");
  const t = window.DATA[lang];

  useEffect(() => {
    localStorage.setItem("cardeal-lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("cardeal-theme", dark ? "dark" : "light");
    if (dark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [dark]);

  return (
    <div>
      <Header t={t} lang={lang} setLang={setLang} dark={dark} setDark={setDark} />
      <main>
        <Hero t={t} />
        <Problem t={t} />
        <Solution t={t} />
        <How t={t} />
        <Demo t={t} lang={lang} />
        <CTA t={t} />
      </main>
      <Footer t={t} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
