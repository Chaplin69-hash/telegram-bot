# 🤖 GramMy Pro Bot

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![grammY](https://img.shields.io/badge/grammY-1.30-0088cc?style=for-the-badge&logo=telegram&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Production--Ready-brightgreen?style=for-the-badge)

> **Professional Telegram Bot Framework** built with [grammY](https://grammy.dev/) — featuring command handlers, inline keyboards, session management, MongoDB integration, admin panel, broadcast system, payment scaffolding (Stripe + Telegram Stars), webhook & polling modes, i18n, and comprehensive middleware.

---

## 📸 Screenshots

| Bot Menu | Admin Panel | Payment Flow |
|:---------:|:------------:|:-------------:|
| ![Menu](docs/screenshots/bot-menu.png) | ![Admin](docs/screenshots/admin-panel.png) | ![Payment](docs/screenshots/payment.png) |

---

## ✨ Features

- **🎯 Command System** — Declarative command registration with descriptions, middleware chains, and admin-only commands
- **⌨️ Inline Keyboards** — Paginated menus, confirmation dialogs, callback query handling
- **💾 Session Management** — MongoDB-backed persistent sessions via `@grammyjs/session`
- **🔌 Middleware Pipeline** — Logging, rate limiting, auth, error handling, i18n, anti-spam
- **🗄️ MongoDB Integration** — Mongoose ODM with User, Chat, Session, Payment models
- **📡 Dual Mode** — Webhook (production) & Polling (development) with zero code changes
- **🛡️ Admin Panel** — `/admin` dashboard with user stats, broadcast, ban system
- **📢 Broadcast System** — Bulk messaging with progress tracking and error collection
- **💳 Payments** — Stripe integration scaffold + native Telegram Stars support
- **🌍 i18n** — Multi-language support via i18next
- **📊 Logging** — Structured logging with Winston
- **🐳 Docker Ready** — Dockerfile + docker-compose for one-command deployment
- **☁️ Cloud Deploy** — Heroku, Railway, and Render configuration included

---

## 🏗️ Architecture

```
src/
├── index.js                 # Entry point (polling mode)
├── webhook.js               # Webhook server (Express)
├── bot.js                   # Bot instance & core setup
├── config/
│   └── index.js             # Environment config validation
├── commands/
│   ├── start.js             # /start - welcome flow
│   ├── help.js              # /help - command list
│   ├── settings.js          # /settings - user preferences
│   └── admin.js             # /admin, /broadcast, /stats
├── handlers/
│   ├── callback.js          # Inline keyboard callback handlers
│   ├── payment.js           # Stripe & Telegram Stars handlers
│   └── conversation.js      # Multi-step conversation flows
├── middleware/
│   ├── auth.js              # Auth & admin guard
│   ├── logger.js            # Request logging
│   ├── rateLimit.js         # Per-user rate limiting
│   ├── errorHandler.js      # Global error boundary
│   └── i18n.js              # Language middleware
├── models/
│   ├── User.js              # User schema
│   ├── Payment.js           # Payment schema
│   └── Broadcast.js         # Broadcast history schema
├── services/
│   ├── database.js          # MongoDB connection manager
│   ├── payment.js           # Stripe service wrapper
│   ├── broadcast.js         # Broadcast engine
│   └── analytics.js         # Usage analytics
├── utils/
│   ├── keyboards.js         # Keyboard builders
│   ├── formatters.js        # Text formatters
│   └── validators.js        # Input validators
└── locales/
    ├── en.json              # English translations
    └── ru.json              # Russian translations
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** instance (local or [Atlas](https://www.mongodb.com/atlas))
- **Telegram Bot Token** from [@BotFather](https://t.me/BotFather)

### Installation

```bash
# Clone the repo
git clone https://github.com/Chaplin69-hash/grammy-pro-bot.git
cd grammy-pro-bot

# Install dependencies
npm install

# Copy environment template
cp .env.example .env
```

### Configuration

Edit `.env` with your credentials:

```env
# ── Bot ──────────────────────────
BOT_TOKEN=your_telegram_bot_token
BOT_USERNAME=your_bot_username

# ── Database ─────────────────────
MONGODB_URI=mongodb://localhost:27017/grammy-bot

# ── Admin ────────────────────────
ADMIN_IDS=123456789,987654321

# ── Server (webhook mode) ────────
WEBHOOK_URL=https://your-domain.com/webhook
WEBHOOK_PATH=/webhook
PORT=3000

# ── Payments (optional) ──────────
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# ── Logging ──────────────────────
LOG_LEVEL=info
```

### Run

```bash
# Development (polling mode)
npm run dev

# Production (polling mode)
npm start

# Production (webhook mode)
npm run webhook
```

---

## ☁️ Deploy to Heroku

```bash
# Install Heroku CLI, then:
heroku create your-bot-name
heroku addons:create mongolab:sandbox
heroku config:set BOT_TOKEN=your_token
heroku config:set ADMIN_IDS=your_id
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Scale worker (polling) or web (webhook)
heroku ps:scale worker=1
```

A `Procfile` is included.

---

## ☁️ Deploy to Railway

1. Push repo to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add MongoDB plugin (one click)
4. Set environment variables in Railway dashboard
5. Railway auto-deploys on push

A `railway.toml` is included.

---

## ☁️ Deploy to Render

1. Push repo to GitHub
2. Go to [render.com](https://render.com) → New → Background Worker
3. Connect repo, set build command `npm install`, start command `npm start`
4. Add environment variables

A `render.yaml` is included.

---

## 🐳 Docker

```bash
# Build & run with docker-compose
docker-compose up -d

# Or standalone
docker build -t grammy-pro-bot .
docker run -d --env-file .env --name bot grammy-pro-bot
```

---

## 📖 Usage Examples

### Basic Commands

```
/start    — Welcome message with inline keyboard
/help     — List all available commands
/settings — Language, notifications, profile
/admin    — Admin dashboard (admin only)
```

### Admin Commands

```
/admin          — Dashboard with stats
/broadcast <msg> — Send message to all users
/stats          — User & usage statistics
/ban <id>       — Ban a user
/unban <id>     — Unban a user
```

### Adding a Custom Command

```javascript
// src/commands/mycommand.js
export default function registerMyCommand(bot) {
  bot.command('mycommand', async (ctx) => {
    await ctx.reply('Hello from my custom command!');
  });
}
```

Then add to `bot.js`:
```javascript
import registerMyCommand from './commands/mycommand.js';
registerMyCommand(bot);
```

---

## 🔌 Middleware Stack

The bot processes updates through this middleware pipeline:

1. **Error Handler** — catches all errors, logs, sends user-friendly message
2. **Rate Limiter** — per-user request throttling (configurable)
3. **Logger** — logs every update with Winston
4. **Session** — loads/saves user session from MongoDB
5. **Auth** — identifies admin users, guards admin commands
6. **i18n** — loads user's preferred language
7. **Command/Handler** — actual business logic

---

## 💳 Payment Integration

### Stripe (Card Payments)

```javascript
// Create a checkout session
const session = await paymentService.createCheckout(userId, {
  name: 'Premium Plan',
  amount: 999, // cents
  currency: 'usd',
});
```

### Telegram Stars (Native)

```javascript
// Send invoice via Telegram Stars
await ctx.replyWithInvoice('Premium Access', 'Unlock all features', '{}', 'XTR', [{ label: 'Stars', amount: 50 }]);
```

---

## 🌍 Internationalization

Add a new language by creating `src/locales/fr.json` and updating the i18n config. Users switch with `/settings → 🌐 Language`.

---

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open a Pull Request

---

## 📜 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- [grammY](https://grammy.dev/) — The Telegram Bot Framework for Node.js
- [grammY docs](https://grammy.dev/docs) — Excellent documentation
- [@BotFather](https://t.me/BotFather) — Telegram Bot management

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/Chaplin69-hash">Chaplin69-hash</a>
</p>
