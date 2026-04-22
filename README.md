# CarDeal AI — Landing

Маркетинговая страница для AI-анализа машин для дилеров в Израиле. Ведёт трафик в Telegram-бот.

**Языки:** RU / EN / HE (с RTL для иврита).

## Стек

- HTML + CSS (Tailwind CDN)
- React 18 + Babel Standalone (всё в браузере, без сборки)
- Шрифты: Inter (EN/RU), Heebo (HE)
- Нет бэкенда — вся логика демо-формы на клиенте (`components.jsx`)

## Структура

```
landing/
├── index.html          # точка входа
├── data.js             # тексты на 3 языках
├── components.jsx      # React-компоненты + логика analyzeCar()
├── .gitignore
└── README.md
```

## Запуск локально

В папке `landing/`:

```bash
python -m http.server 4000
```

Открой [http://localhost:4000](http://localhost:4000).

> Прямое открытие `file://index.html` **не сработает** — Babel и скрипты не загружаются из `file://`.

## Деплой на Render (статический сайт)

1. Запушь эту папку в отдельный репозиторий на GitHub.
2. На [render.com](https://render.com) → **New** → **Static Site**.
3. Подключи репозиторий.
4. Настройки:
   - **Build Command:** (оставить пустым)
   - **Publish Directory:** `.` (точка)
5. **Create Static Site** → через 1–2 минуты получишь публичный URL вида `https://cardeal-ai-landing.onrender.com`.

Альтернативы: Netlify (drag&drop), Vercel, GitHub Pages.

## Безопасность

В лендинге **нет секретов**: ни API-ключей, ни токенов, ни паролей. Только публичный HTML/CSS/JS. Безопасно для публичного деплоя.

Ссылка на Telegram-бот в `data.js` → `telegramUrl`.

## Обновление контента

- Все тексты — в `data.js` (`window.DATA.ru`, `window.DATA.en`, `window.DATA.he`).
- UI-компоненты — в `components.jsx`.
- Логика анализа машины (BUY / NO BUY / NEGOTIATE) — функция `analyzeCar()` в `components.jsx`.
