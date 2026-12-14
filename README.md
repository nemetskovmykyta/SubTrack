# SubTrack

https://www.figma.com/make/Ydja4CgoQ6XF4IrRC7QOhS/SubTrack-login-and-registration?t=sf8p5hpSYoBukBA9-1&preview-route=%2Fdashboard

## Структура проєкту

```
SubTrack/
├── frontend/              # React-застосунок (клієнт)
│   ├── src/               # компоненти, сторінки, хуки, сервіси, стилі
│   ├── cypress/           # e2e та компонентні тести Cypress
│   ├── index.html
│   ├── vite.config.ts     # dev-сервер, підключає мок-бекенд
│   ├── vitest.config.ts   # unit-тести
│   ├── cypress.config.ts
│   ├── tsconfig.json
│   └── .env.example       # змінні оточення VITE_*
├── backend/               # мок-бекенд (API /api/*)
│   ├── mockApi.ts         # обробники /api/subscriptions, /api/settings, /api/auth/me
│   └── mockaroo/          # схеми та мок-дані Mockaroo
└── package.json           # спільні залежності та скрипти (npm run dev / test / build)
```

Усі команди запускаються з кореня проєкту: `npm run dev`, `npm test`, `npm run build`, `npm run e2e`.
