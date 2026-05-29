window.DATA = {
  ru: {
    nav: [
      { label: "Проблема", href: "#problem" },
      { label: "Решение", href: "#solution" },
      { label: "Как работает", href: "#how" },
      { label: "Попробовать", href: "#demo" },
    ],
    navCta: "Открыть в Telegram",
    telegramUrl: "https://t.me/carflip_ai_bot",
    hero: {
      badge: "CarFlip AI — AI Assistant для дилеров",
      h1pre: "AI-решения о покупке машин",
      h1post: "для дилеров в Израиле.",
      lead:
        "Проанализируйте любую машину — обычно за 1–2 минуты. BUY, NO BUY или CONDITIONAL — с оценкой прибыли, ликвидности и рисков. На основе рыночных данных и правил, отточенных на реальных сделках.",
      note:
        "CarFlip AI — AI Assistant для дилеров и автокомпаний в Израиле. Сайт даёт краткий просмотр. Полный разбор — в Telegram-боте @carflip_ai_bot.",
      ctaPrimary: "Попробовать анализ",
      ctaSecondary: "Открыть в Telegram",
      meta: ["обычно 1–2 минуты", "Израильский рынок", "Бесплатно в MVP"],
    },
    trust: {
      title: "Опыт и роль AI",
      body:
        "15+ лет опыта Mercedes-Benz / автобизнес. AI не заменяет финальное решение менеджера, а помогает быстрее собрать рынок, риски, ликвидность и confidence.",
    },
    problem: {
      eyebrow: "Проблема",
      title: "Дилеры теряют деньги.",
      titleMuted: "Потому что решают вслепую.",
      sub: "Каждая сделка — лотерея без нормальных данных. И цена ошибки высокая.",
      cards: [
        { stat: "Переплачивают", d: "Не знают реальной рыночной цены, покупают дороже, чем могли бы." },
        { stat: "Пропускают риски", d: "Скрытые дефекты и коды ошибок всплывают уже после сделки." },
        { stat: "Не видят рынок", d: "Цены и спрос меняются еженедельно, а решение принимается по памяти." },
        { stat: "Нет системы", d: "В команде каждый оценивает по-своему — без общих критериев и метрик." },
      ],
      quote:
        "«Взял машину — думал, продам за 180 000. Оказалось, рынок 150 000 и пробег скрученный» — типичная история.",
    },
    solution: {
      eyebrow: "Решение",
      title: "AI отвечает на главный вопрос:",
      titleHighlight: "BUY, NO BUY или CONDITIONAL.",
      sub: "Вводите параметры машины — получаете решение, оценку прибыли и риски. Обычно за 1–2 минуты.",
      items: [
        {
          n: "01",
          t: "Решение обычно за 1–2 минуты",
          d: "BUY / NO BUY / CONDITIONAL — чёткая рекомендация с обоснованием в двух-трёх предложениях.",
        },
        {
          n: "02",
          t: "Оценка прибыли",
          d: "Диапазон возможной маржи в шекелях — сколько можно заработать на перепродаже.",
        },
        {
          n: "03",
          t: "Ликвидность",
          d: "High / Medium / Low — как быстро машина уйдёт с вашей площадки по рыночным условиям.",
        },
        {
          n: "04",
          t: "Анализ рисков",
          d: "Пробег, коды ошибок, расхождение с рыночной ценой — каждый фактор с объяснением.",
        },
        {
          n: "05",
          t: "Общий язык команды",
          d: "Одни критерии для всех. Не «мне кажется», а конкретные цифры и метка решения.",
        },
        {
          n: "06",
          t: "Без сложной настройки",
          d: "Нет интеграций, API-ключей и таблиц. Открыл, ввёл машину, получил ответ.",
        },
      ],
    },
    how: {
      eyebrow: "Как работает",
      title: "Три шага.",
      titleHighlight: "Обычно 1–2 минуты.",
      sub: "Никакого обучения, установки и подписок. Просто введите данные и получите ответ.",
      steps: [
        {
          n: "01",
          t: "Ввод данных",
          d: "Марка, модель, год, пробег, цена. Опционально — код ошибки от диагностики.",
        },
        {
          n: "02",
          t: "AI-анализ",
          d: "Система сверяет цену с рыночной моделью, учитывает пробег, возраст и риски.",
        },
        {
          n: "03",
          t: "Решение и прибыль",
          d: "BUY / NO BUY / CONDITIONAL с диапазоном прибыли, ликвидностью и кратким обоснованием.",
        },
      ],
    },
    demo: {
      eyebrow: "Демо",
      title: "Попробуйте прямо сейчас.",
      sub: "Введите параметры реальной машины — получите анализ обычно за 1–2 минуты. Без регистрации.",
      labels: {
        brand: "Марка",
        brandPh: "Toyota",
        model: "Модель",
        modelPh: "Corolla",
        year: "Год выпуска",
        yearPh: "2020",
        mileage: "Пробег (км)",
        mileagePh: "85000",
        price: "Цена (₪)",
        pricePh: "95000",
        errorCode: "Код ошибки (опционально)",
        errorCodePh: "P0420",
        submit: "Проанализировать",
        submitting: "Анализирую…",
        required: "Заполните обязательные поля",
        decision: "Решение",
        profit: "Оценка прибыли",
        liquidity: "Ликвидность",
        risk: "Риски",
        market: "Рыночный контекст",
        explanation: "Обоснование",
        tryAnother: "Проанализировать другую",
      },
      decisions: {
        BUY: "Покупать",
        "NO BUY": "Не покупать",
        CONDITIONAL: "Условно",
      },
      liquidity: {
        High: "Высокая",
        Medium: "Средняя",
        Low: "Низкая",
      },
    },
    cta: {
      title: "Готовы использовать в работе?",
      sub:
        "В Telegram-боте CarFlip AI — тот же сценарий: марка, модель, год, пробег, цена и при необходимости код ошибки (DTC). Никакого склада, учёта или лишних разделов — только машины и диагностика.",
      primary: "Открыть в Telegram",
      small: "Бесплатно на время MVP. Никаких карт и подписок.",
    },
    footer: {
      tag: "CarFlip AI",
      desc: "AI Assistant для дилеров и автокомпаний в Израиле. От данных — к решениям.",
      cols: [
        { t: "Продукт", links: [{ label: "Анализатор" }, { label: "Telegram-бот" }, { label: "Roadmap" }] },
        { t: "Для кого", links: [{ label: "Дилеры" }, { label: "Перекупщики" }, { label: "Автосалоны" }] },
        {
          t: "Связь",
          links: [
            { label: "Telegram", href: "https://t.me/carflip_ai_bot" },
            { label: "carflipauto.ai@gmail.com", href: "mailto:carflipauto.ai@gmail.com" },
          ],
        },
      ],
      rights: "© 2026 CarFlip AI. Все права защищены.",
    },
  },
  en: {
    nav: [
      { label: "Problem", href: "#problem" },
      { label: "Solution", href: "#solution" },
      { label: "How it works", href: "#how" },
      { label: "Try it", href: "#demo" },
    ],
    navCta: "Open in Telegram",
    telegramUrl: "https://t.me/carflip_ai_bot",
    hero: {
      badge: "CarFlip AI — AI Assistant for dealers",
      h1pre: "AI-powered car buying decisions",
      h1post: "for dealers in Israel.",
      lead:
        "Analyze any car — usually in 1–2 minutes. BUY, NO BUY, or CONDITIONAL — with profit estimate, liquidity score, and risk breakdown. Built on market data and rules sharpened on real deals.",
      note:
        "CarFlip AI — AI Assistant for dealers and automotive companies in Israel. This site offers a brief preview. Full analysis is in the Telegram bot @carflip_ai_bot.",
      ctaPrimary: "Try the analyzer",
      ctaSecondary: "Open in Telegram",
      meta: ["Usually 1–2 minutes", "Israeli market", "Free during MVP"],
    },
    trust: {
      title: "Experience & role of AI",
      body:
        "15+ years in Mercedes-Benz / automotive business. AI does not replace the manager's final call—it helps you gather market, risks, liquidity, and confidence faster.",
    },
    problem: {
      eyebrow: "Problem",
      title: "Dealers lose money.",
      titleMuted: "Because they decide blind.",
      sub: "Every deal is a lottery without proper data. And the cost of being wrong is high.",
      cards: [
        { stat: "They overpay", d: "Without knowing real market price, they buy higher than they should." },
        { stat: "They miss risks", d: "Hidden defects and error codes surface only after the deal is closed." },
        { stat: "They don't track market", d: "Prices and demand shift weekly — but decisions get made from memory." },
        { stat: "No shared system", d: "Everyone in the team evaluates their own way — no shared metrics or criteria." },
      ],
      quote:
        "\"Bought a car, thought I'd resell for 180K. Market was actually 150K and the mileage was rolled back.\" — typical story.",
    },
    solution: {
      eyebrow: "Solution",
      title: "AI answers the one question:",
      titleHighlight: "BUY, NO BUY, or CONDITIONAL.",
      sub: "Enter car parameters — get a decision, profit estimate, and risks. Usually in 1–2 minutes.",
      items: [
        {
          n: "01",
          t: "Decision in 1–2 minutes",
          d: "BUY / NO BUY / CONDITIONAL — clear recommendation with a two-three sentence rationale.",
        },
        {
          n: "02",
          t: "Profit estimate",
          d: "Range of expected margin in shekels — how much you can make on resale.",
        },
        {
          n: "03",
          t: "Liquidity score",
          d: "High / Medium / Low — how quickly the car will move off your lot at market terms.",
        },
        {
          n: "04",
          t: "Risk breakdown",
          d: "Mileage, fault codes, price-to-market gap — every factor with a clear explanation.",
        },
        {
          n: "05",
          t: "Shared team language",
          d: "Same criteria for everyone. No more \"I think\" — real numbers with a decision tag.",
        },
        {
          n: "06",
          t: "Zero setup",
          d: "No integrations, API keys, or spreadsheets. Open it, enter the car, get the answer.",
        },
      ],
    },
    how: {
      eyebrow: "How it works",
      title: "Three steps.",
      titleHighlight: "Usually 1–2 minutes.",
      sub: "No training, installs, or subscriptions. Enter the data, get the answer.",
      steps: [
        {
          n: "01",
          t: "Enter data",
          d: "Brand, model, year, mileage, price. Optionally — a diagnostic fault code.",
        },
        {
          n: "02",
          t: "AI analysis",
          d: "The system compares price to the market model, factors in mileage, age, and risk signals.",
        },
        {
          n: "03",
          t: "Decision & profit",
          d: "BUY / NO BUY / CONDITIONAL with profit range, liquidity score, and concise reasoning.",
        },
      ],
    },
    demo: {
      eyebrow: "Demo",
      title: "Try it right now.",
      sub: "Enter real car parameters and get your analysis in 1–2 minutes. No signup.",
      labels: {
        brand: "Brand",
        brandPh: "Toyota",
        model: "Model",
        modelPh: "Corolla",
        year: "Year",
        yearPh: "2020",
        mileage: "Mileage (km)",
        mileagePh: "85000",
        price: "Price (₪)",
        pricePh: "95000",
        errorCode: "Fault code (optional)",
        errorCodePh: "P0420",
        submit: "Analyze",
        submitting: "Analyzing…",
        required: "Please fill required fields",
        decision: "Decision",
        profit: "Estimated profit",
        liquidity: "Liquidity",
        risk: "Risk",
        market: "Market reference",
        explanation: "Explanation",
        tryAnother: "Analyze another",
      },
      decisions: {
        BUY: "Buy",
        "NO BUY": "No buy",
        CONDITIONAL: "Conditional",
      },
      liquidity: {
        High: "High",
        Medium: "Medium",
        Low: "Low",
      },
    },
    cta: {
      title: "Ready to use it at work?",
      sub:
        "CarFlip AI on Telegram is the same flow: brand, model, year, mileage, price, and an optional diagnostic fault code (DTC). No warehouse/inventory modules or extra sections—just cars and fault codes.",
      primary: "Open in Telegram",
      small: "Free during MVP. No cards, no subscriptions.",
    },
    footer: {
      tag: "CarFlip AI",
      desc: "AI Assistant for dealers and automotive companies in Israel. From data to decisions.",
      cols: [
        { t: "Product", links: [{ label: "Analyzer" }, { label: "Telegram bot" }, { label: "Roadmap" }] },
        { t: "For whom", links: [{ label: "Dealers" }, { label: "Resellers" }, { label: "Showrooms" }] },
        {
          t: "Contact",
          links: [
            { label: "Telegram", href: "https://t.me/carflip_ai_bot" },
            { label: "carflipauto.ai@gmail.com", href: "mailto:carflipauto.ai@gmail.com" },
          ],
        },
      ],
      rights: "© 2026 CarFlip AI. All rights reserved.",
    },
  },
  he: {
    nav: [
      { label: "הבעיה", href: "#problem" },
      { label: "הפתרון", href: "#solution" },
      { label: "איך זה עובד", href: "#how" },
      { label: "לנסות", href: "#demo" },
    ],
    navCta: "פתיחה בטלגרם",
    telegramUrl: "https://t.me/carflip_ai_bot",
    hero: {
      badge: "CarFlip AI — AI Assistant לסוחרים",
      h1pre: "החלטות קנייה חכמות",
      h1post: "לסוחרי רכב בישראל.",
      lead:
        "נתחו כל רכב — בדרך כלל תוך 1–2 דקות. BUY, NO BUY או CONDITIONAL — עם הערכת רווח, נזילות וסיכונים. מבוסס על נתוני שוק וחוקים שחודדו על עסקאות אמיתיות.",
      note:
        "CarFlip AI — AI Assistant לסוחרים וחברות רכב בישראל. האתר נותן תצוגה מקדימה קצרה. ניתוח מלא — בבוט הטלגרם @carflip_ai_bot.",
      ctaPrimary: "נסו את המנתח",
      ctaSecondary: "פתיחה בטלגרם",
      meta: ["בדרך כלל 1–2 דקות", "שוק ישראלי", "חינם בגרסת MVP"],
    },
    trust: {
      title: "ניסיון ותפקיד ה-AI",
      body:
        "15+ שנות ניסיון ב-Mercedes-Benz / עולם הרכב. AI לא מחליף את ההחלטה הסופית של המנהל, אלא עוזר לאסוף מהר יותר שוק, סיכונים, נזילות ו-confidence.",
    },
    problem: {
      eyebrow: "הבעיה",
      title: "סוחרים מפסידים כסף.",
      titleMuted: "כי מחליטים בעיוורון.",
      sub: "כל עסקה היא הגרלה ללא נתונים מדויקים. ומחיר הטעות גבוה.",
      cards: [
        { stat: "משלמים יותר מדי", d: "בלי לדעת את מחיר השוק האמיתי, קונים ביוקר מהנדרש." },
        { stat: "מפספסים סיכונים", d: "פגמים נסתרים וקודי תקלה צצים רק אחרי סגירת העסקה." },
        { stat: "לא רואים את השוק", d: "המחירים והביקוש משתנים מדי שבוע — אבל ההחלטה מתקבלת מהזיכרון." },
        { stat: "אין שיטה", d: "בצוות כל אחד מעריך בדרכו — ללא קריטריונים ומדדים משותפים." },
      ],
      quote:
        "\"קניתי רכב, חשבתי שאמכור ב-180 אלף. התברר שהשוק הוא 150 והק״מ מזויף\" — סיפור טיפוסי.",
    },
    solution: {
      eyebrow: "פתרון",
      title: "AI עונה על השאלה המרכזית:",
      titleHighlight: "BUY, NO BUY או CONDITIONAL.",
      sub: "הזינו פרמטרים של רכב — קבלו החלטה, הערכת רווח וסיכונים. בדרך כלל תוך 1–2 דקות.",
      items: [
        {
          n: "01",
          t: "החלטה בדרך כלל תוך 1–2 דקות",
          d: "BUY / NO BUY / CONDITIONAL — המלצה ברורה עם נימוק ב-2-3 משפטים.",
        },
        {
          n: "02",
          t: "הערכת רווח",
          d: "טווח הרווח הצפוי בשקלים — כמה ניתן להרוויח במכירה חוזרת.",
        },
        {
          n: "03",
          t: "נזילות",
          d: "גבוהה / בינונית / נמוכה — באיזו מהירות הרכב יעזוב את המגרש שלכם בתנאי השוק.",
        },
        {
          n: "04",
          t: "ניתוח סיכונים",
          d: "ק״מ, קודי תקלה, פער מחיר מול השוק — כל גורם עם הסבר ברור.",
        },
        {
          n: "05",
          t: "שפה משותפת לצוות",
          d: "קריטריונים זהים לכולם. לא 'נדמה לי' — מספרים אמיתיים ותיוג החלטה.",
        },
        {
          n: "06",
          t: "ללא התקנה מסובכת",
          d: "אין אינטגרציות, מפתחות API או טבלאות. נכנסים, מזינים רכב, מקבלים תשובה.",
        },
      ],
    },
    how: {
      eyebrow: "איך זה עובד",
      title: "שלושה שלבים.",
      titleHighlight: "בדרך כלל 1–2 דקות.",
      sub: "ללא הדרכה, התקנות או מנויים. פשוט הזינו את הנתונים וקבלו תשובה.",
      steps: [
        {
          n: "01",
          t: "הזנת נתונים",
          d: "יצרן, דגם, שנה, ק״מ, מחיר. אופציונלי — קוד תקלה מאבחון.",
        },
        {
          n: "02",
          t: "ניתוח AI",
          d: "המערכת משווה את המחיר למודל השוק, מתחשבת בק״מ, גיל וסיכונים.",
        },
        {
          n: "03",
          t: "החלטה ורווח",
          d: "BUY / NO BUY / CONDITIONAL עם טווח רווח, נזילות ונימוק קצר.",
        },
      ],
    },
    demo: {
      eyebrow: "דמו",
      title: "נסו עכשיו.",
      sub: "הזינו פרמטרים של רכב אמיתי וקבלו ניתוח בדרך כלל תוך 1–2 דקות. ללא הרשמה.",
      labels: {
        brand: "יצרן",
        brandPh: "Toyota",
        model: "דגם",
        modelPh: "Corolla",
        year: "שנת ייצור",
        yearPh: "2020",
        mileage: "ק״מ",
        mileagePh: "85000",
        price: "מחיר (₪)",
        pricePh: "95000",
        errorCode: "קוד תקלה (אופציונלי)",
        errorCodePh: "P0420",
        submit: "נתח",
        submitting: "מנתח…",
        required: "יש למלא את שדות החובה",
        decision: "החלטה",
        profit: "הערכת רווח",
        liquidity: "נזילות",
        risk: "סיכון",
        market: "הקשר שוק",
        explanation: "הסבר",
        tryAnother: "נתח רכב אחר",
      },
      decisions: {
        BUY: "לקנות",
        "NO BUY": "לא לקנות",
        CONDITIONAL: "CONDITIONAL",
      },
      liquidity: {
        High: "גבוהה",
        Medium: "בינונית",
        Low: "נמוכה",
      },
    },
    cta: {
      title: "מוכנים להשתמש בעבודה?",
      sub:
        "בבוט CarFlip AI בטלגרם — אותו תהליך: יצרן, דגם, שנה, ק״מ, מחיר ואופציונלית קוד תקלה (DTC). בלי מלאי/מחסן ומסכים מיותרים — רק רכב וקודי אבחון.",
      primary: "פתיחה בטלגרם",
      small: "חינם בגרסת MVP. ללא כרטיסי אשראי ומנויים.",
    },
    footer: {
      tag: "CarFlip AI",
      desc: "AI Assistant לסוחרים וחברות רכב בישראל. מנתונים — להחלטות.",
      cols: [
        { t: "מוצר", links: [{ label: "מנתח" }, { label: "בוט טלגרם" }, { label: "Roadmap" }] },
        { t: "עבור מי", links: [{ label: "סוחרים" }, { label: "מתווכים" }, { label: "אולמי תצוגה" }] },
        {
          t: "יצירת קשר",
          links: [
            { label: "טלגרם", href: "https://t.me/carflip_ai_bot" },
            { label: "carflipauto.ai@gmail.com", href: "mailto:carflipauto.ai@gmail.com" },
          ],
        },
      ],
      rights: "© 2026 CarFlip AI. כל הזכויות שמורות.",
    },
  },
};
