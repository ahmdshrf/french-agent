# 🇫🇷 French Learning Agent — للناطقين بالعربية

An AI-powered French tutor specifically designed for Arabic native speakers.
Built with Node.js + Claude API. Runs 100% on your local machine.

---

## 📋 Prerequisites

Before you start, you need to install **two things only**:

### 1. Node.js
- Go to: https://nodejs.org
- Download the **LTS version** (green button)
- Run the installer — click Next → Next → Install
- ✅ Done

Verify it worked — open **Command Prompt** and type:
```
node --version
npm --version
```
Both should print a version number (e.g. `v20.11.0`).

### 2. An Anthropic API Key
- Go to: https://console.anthropic.com
- Sign up or log in
- Click **"API Keys"** in the sidebar → **"Create Key"**
- Copy the key (starts with `sk-ant-...`)
- ⚠️ You only see it once — save it somewhere safe

---

## 🚀 Installation & Setup

### Step 1 — Open the project folder in Command Prompt
```cmd
cd F:\Ahmed\Repos\french-agent
```

### Step 2 — Install dependencies (one command)
```cmd
npm install
```
This downloads `express`, `cors`, and `dotenv` automatically. Takes ~30 seconds.

### Step 3 — Add your API key
Open the file `.env` in the project folder (use Notepad or VS Code) and replace the placeholder:

```
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
```

Save the file.

### Step 4 — Start the agent
```cmd
npm start
```

You should see:
```
✅ French Agent running at http://localhost:3000
```

### Step 5 — Open in browser
Go to: **http://localhost:3000**

🎉 Your agent is live!

---

## 📁 Project Structure

```
french-agent/
├── .env              ← Your secret API key (NEVER share this file)
├── .gitignore        ← Prevents .env from being uploaded to GitHub
├── server.js         ← Local proxy server (keeps your API key safe)
├── package.json      ← Project config & dependencies
├── README.md         ← This file
└── public/
    └── index.html    ← The full agent UI (all-in-one)
```

---

## 🎓 Features

| Tab | What it does |
|-----|-------------|
| 💬 محادثة (Chat) | Talk to your AI tutor in Arabic or French — get corrections & explanations |
| 📖 درس (Lesson) | Structured lessons A0 → A1 → A2 → B1 with vocabulary, grammar, pronunciation |
| ✏️ اختبار (Quiz) | Multiple choice quizzes — tracks your weak areas automatically |
| 🔤 مفردات (Vocab) | Flashcard system with spaced repetition (easy/hard rating) |
| 📊 تقدّمي (Progress) | XP, accuracy %, lesson completion map, weak topics |

---

## 🔄 How to Use Daily (10–20 min sessions)

**Recommended daily routine:**
1. Start with **Vocab** — review 10 flashcards (5 min)
2. Open **Lesson** — read today's lesson (5 min)
3. Take the **Quiz** for that lesson (5 min)
4. End with **Chat** — have a short conversation with the tutor (5 min)

---

## 🛑 How to Stop the Server

In the Command Prompt window where the server is running, press:
```
Ctrl + C
```

---

## ❓ Troubleshooting

| Problem | Solution |
|---------|----------|
| `node` is not recognized | Node.js not installed — download from nodejs.org |
| `Cannot find module 'express'` | Run `npm install` in the french-agent folder |
| Chat says "تعذّر الاتصال" | Check your `.env` file has the correct API key |
| Port 3000 already in use | Change `3000` to `3001` in `server.js` line `app.listen(3000, ...)` |
| Page not loading | Make sure you ran `npm start` and see the ✅ message |

---

## 🔒 Security Note

Your API key is stored only in `.env` on your machine. The `.gitignore` file prevents it from being accidentally uploaded if you use Git. Never share the `.env` file with anyone.

---

## 📈 Levels Covered

| Level | Description | Topics |
|-------|-------------|--------|
| A0 | Complete beginner | Greetings, numbers, basic phrases |
| A1 | Elementary | Self-introduction, present tense, family |
| A2 | Pre-intermediate | Past tense, daily routines, shopping |
| B1 | Intermediate | Opinions, subjunctive mood, complex sentences |

---

*Built with ❤️ for Arabic speakers learning French*
