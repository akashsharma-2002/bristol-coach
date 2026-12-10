# Bristol Coach — Complete End-to-End System Architecture

This document explains **everything we are building and running end-to-end** for **Akash & Sahana** at **S R Bristol Fit (KR Puram, Bengaluru)** — from the iPhone 18 Pro & iPhone 16 Pro PWA, to your 1TB Google Drive database, to the Mac Antigravity nightly AI trainer and live phone-to-laptop chat/code-editing loop.

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph PHONES["iPhones (No App Store · Safari Add to Home Screen)"]
        IP1["Akash's iPhone 18 Pro\n(Akash Iron Lab · Non-Veg)"]
        IP2["Sahana's iPhone 16 Pro\n(Sahana Studio · Veg · ?mode=sahana)"]
        ICS["Native iOS Lock-Screen Alerts\n(.ics Daily Water, Gym & 9:15 PM Log)"]
    end

    subgraph HOSTING["Free HTTPS Hosting (Auto-Deploys on Git Push)"]
        GH["GitHub Repo: akashsharma-2002/bristol-coach\n+ GitHub Actions (.github/workflows/deploy.yml)"]
        PAGES["Live PWA URL (Works on 5G Inside Gym)\nhttps://akashsharma-2002.github.io/bristol-coach/"]
        MEDIA["Auto-Playing Looping Exercise GIFs\n(jsDelivr CDN Real Machine Form + Small YT Tip Link)"]
    end

    subgraph GDRIVE["Akash's 1TB Google Drive (Single Source of Truth)"]
        GAS["Private Google Apps Script Web App\n(Protected by ACCESS_PIN · Zero Expiring OAuth)"]
        FOLDER["Folder: WorkoutCoach/"]
        F1["akash_plan.json & sahana_plan.json\n(Today's Sets, Weights, Rest, Meals)"]
        F2["akash_logs.json & sahana_logs.json\n(Profile, BCA Scan, Completed Sets, Meals, Water)"]
        F3["chat.json & config.json\n(Phone <-> Mac Live Message Queue)"]
    end

    subgraph MAC["Akash's MacBook (Antigravity Engine)"]
        A1["Automation 1: Daily Bristol Fit Trainer Planner\n(Every Night 10:00 PM IST · --reuse-conversation)"]
        A2["Automation 2: Bristol Coach Phone Chat Bridge\n(Every 5 Min IST · --reuse-conversation)"]
        REPO["Local Workspace: /Users/akashsharma/workout\n(React + TypeScript + Vite PWA)"]
    end

    IP1 & IP2 -->|Loads App on 5G| PAGES
    IP1 & IP2 -->|Streams Real Form Photos| MEDIA
    IP1 & IP2 -->|1-Tap Install| ICS
    IP1 & IP2 <-->|Real-Time Set ✓, Meals, Water, Chat| GAS
    GAS <--> FOLDER
    FOLDER --- F1 & F2 & F3

    A1 -->|Reads Logs via gdrive CLI| F2
    A1 -->|Writes Tomorrow's Progressive Plan| F1
    A2 -->|Polls Pending Phone Messages| F3
    A2 -->|Updates Plans or Replies| F1 & F3
    A2 -->|If 'Modify App Code': Edits, Builds & Pushes| REPO
    REPO -->|git push origin main| GH
    GH -->|Auto-Redeploys (~30s)| PAGES
```

---

## 2. How Every Real-Time Loop Works

### A. During Your Workout at S R Bristol Fit (Real-Time Set-by-Set Tracking)
1. Open the app from your iPhone Home Screen (`Akash` opens in **Iron Lab**, `Sahana` opens in **Studio**, or tap the small top-right **`Sahana` / `Akash`** pill to transform the entire UI instantly).
2. Each exercise card shows:
   - **Auto-playing looping exercise GIF** (smooth continuous full-motion machine posture animation loaded directly via jsDelivr CDN with zero YouTube loading required, plus a small `YT Tip ↗` side pill for optional audio explanation).
   - **Set-by-set trainer table (`S1`, `S2`, `S3`)** with exact target weight (`kg`), reps, rest time (`s`), and per-set coaching cue.
3. The moment you tap **`Mark ✓`** on a set:
   - The set turns green (`Done ✓`) with an exact timestamp.
   - The **Live Rest Countdown Timer** starts automatically (with `-15s / +15s / Skip` and an audio chime when rest ends).
   - Your set data (`weight`, `reps`, `done`, `swapped`) **auto-syncs to Google Drive** (`akash_logs.json` or `sahana_logs.json`) immediately.
4. Checking off meals and tapping **`+250 ml / +500 ml`** on the Water Tracker also auto-syncs to Google Drive in real time.

### B. Nightly 10:00 PM IST Automated Trainer Progression (`Daily Bristol Fit Trainer Planner`)
1. Every night at **10:00 PM IST** (`CRON_TZ=Asia/Kolkata 0 22 * * *`), Antigravity wakes up on your Mac with persistent coaching memory (`--reuse-conversation`).
2. It downloads `akash_logs.json`, `sahana_logs.json`, `akash_plan.json`, and `sahana_plan.json` from Google Drive using the official `gdrive` CLI.
3. It inspects **every single set completed today**, exact weights lifted, RPE, muscle soreness, meals eaten vs. missed, water intake, and each person's body profile / BCA goals.
4. It generates **tomorrow's progressive Day N+1 plan** (advancing the 7-day roadmap, gently increasing weight/reps where sets felt strong, rotating muscle groups or scheduling recovery/sauna/ice bath when soreness is high, and adapting tomorrow's Veg/Non-Veg Indian food plan).
5. It writes the new plans back to `akash_plan.json` and `sahana_plan.json` in Google Drive.
6. The next morning, both iPhones pull the fresh plans automatically on launch — **zero app reinstall or redeploy required**.

### C. Live Phone ↔ Mac Antigravity Chat & On-The-Go App Editing (`Bristol Coach Phone Chat Bridge`)
1. From the **Coach Chat** tab on your iPhone (anywhere on 5G), pick one of two modes:
   - **Gym / Diet Coach:** Ask for a live busy-machine swap, meal adjustment (e.g. *"ate biryani at lunch, fix dinner"*), or generate tomorrow's plan early.
   - **Modify App Code:** Tell Antigravity to change the app itself (e.g. *"add a weight history chart"* or *"change accent color"*).
2. Your iPhone appends the message (`status: "pending"`) to `WorkoutCoach/chat.json` in Google Drive.
3. Every **5 minutes (IST)**, Antigravity checks `chat.json` on your Mac:
   - If no pending messages exist, it exits immediately.
   - If a **Coach** message exists, it updates your Drive plan if needed and writes the trainer reply into `chat.json`.
   - If an **App Edit** request exists, it edits `/Users/akashsharma/workout`, runs `npm run build` to verify TypeScript + Vite compile cleanly, commits & runs `git push origin main` (triggering GitHub Actions to update your live iPhone app in ~30 seconds), and replies *"Done — refresh your app!"* into `chat.json`.
4. Your phone polls `chat.json` every 5 seconds while waiting and displays the reply right in the chat bubble.

---

## 3. Personalized Clinical & Training Baselines

### Akash — Lean Athletic Recomposition (Non-Veg)
| Metric | Value / Target |
| :--- | :--- |
| **Height / Weight** | 182 cm · 84 kg (BMI 25.4) |
| **Estimated BMR / Goal** | ~1,860 kcal · Recomp 84 kg → 77–78 kg lean muscle |
| **Daily Nutrition Target** | **2,180 kcal** · **155g Protein** · 205g Carbs · 65g Fat |
| **Daily Hydration Target** | **3.8 L / day** (especially on Steam/Sauna days) |
| **Weekly Split (5 Days)** | Day 1 Intro ✓ → **Day 2 Upper Push + Core** → Day 3 Pull → Day 4 Rest/Sauna → Day 5 Legs → Day 6 Conditioning → Day 7 Rest/Ice Bath |
| **Est. Monthly Diet Cost** | ₹7,400 (Budget) · **₹10,700 (Balanced + Whey)** · ₹15,600 (Premium) |

### Sahana — BCA-Driven Body Recomposition (Vegetarian)
Based on her **7 December 2026 Gym Body Composition Analysis (BCA)**:

| BCA Metric | Sahana's Scan | Reference Range | Action Built Into App |
| :--- | :---: | :---: | :--- |
| **Age / Height / Weight** | 24F · 154 cm · 54 kg (54.6 scan) | 42.3–57.3 kg (Normal) | No crash dieting — recomposition focus |
| **Body Fat / Visceral Fat** | **39.4% (21.5 kg)** · **VFAL 10** | 18–28% · VFAL 1–9 (High) | Sustainable **1,420 kcal** + strength + incline walk |
| **Skeletal Muscle / Protein** | **16.1 kg** · **6.1 kg** | 18.6–22.8 kg · 6.8–8.3 kg (Low) | **92g Veg Protein/day** + progressive machines |
| **Body Water (ICW/ECW)** | **22.8 kg** (14.2 / 8.5) | 25.4–31.0 kg (Low) | **3.1 L/day** + **6 timed iPhone water alerts** |
| **Bone / Mineral Mass** | **1.7 kg** / **2.2 kg** | 2.0–2.4 kg / 2.3–2.8 kg (Low) | Resistance loading + daily curd/paneer/calcium |
| **BMR / BCA Score** | **1,041 kcal** · **Score 63/100** | 1,187–1,369 kcal | Building lean muscle permanently raises BMR |
| **Est. Monthly Diet Cost** | ₹6,250 (Budget) · **₹9,650 (Balanced + Whey)** · ₹13,150 (Premium) | Bengaluru DMart / Nandini / Hopcoms rates |

---

## 4. iPhone Notification & Reminder System (No App Store Required)

Because iOS Safari suspends background web tabs when an iPhone screen is locked, the app uses a **2-layer iPhone reminder architecture** (`src/services/reminders.ts` + `src/components/RemindersSheet.tsx`):

1. **Native iPhone Lock-Screen Alerts (`.ics` Recurring Calendar Pack):**
   - Tap the **Bell icon** in the top bar → customize your **Gym Time** & **Pre-10PM Log Time** → tap **"Add Daily Alerts to iPhone Lock Screen"**.
   - iOS natively imports recurring daily lock-screen alerts with sound/vibration that fire **100% reliably even when Safari is closed**:
     - **Sahana:** 6 daily water alerts (8:30 AM, 11:00 AM, 1:30 PM, 4:00 PM, 6:45 PM, 8:30 PM targeting 3.1L for her low 22.8 kg BCA water) + Gym Time + 9:15 PM Drive Log reminder.
     - **Akash:** 5 daily water alerts (3.8L target) + Gym Time + 9:15 PM protein & Drive Log reminder.
2. **In-App Live Hydration Pace Engine + PWA Notifications:**
   - The **Eat / Avoid** tab calculates expected water intake for the current hour and shows a live alert banner whenever you fall behind pace, plus supports Safari Home Screen Web Notifications.

---

## 5. Google Drive Storage Schema (`WorkoutCoach/`)

All user progress lives in Akash's 1TB Google Drive inside a single folder:

| File in Google Drive | Purpose | Written By | Read By |
| :--- | :--- | :--- | :--- |
| `akash_plan.json` | Akash's active Day N workout, set targets, form demo keys, meals & recovery | Nightly Automation / Chat Bridge | iPhone PWA |
| `sahana_plan.json` | Sahana's active Day N workout, set targets, form demo keys, meals & recovery | Nightly Automation / Chat Bridge | iPhone PWA |
| `akash_logs.json` | Akash's profile, body baseline, and daily history (`sets[]`, weights, meals, water, RPE, soreness) | iPhone PWA (real-time) | Nightly Automation / Chat Bridge |
| `sahana_logs.json` | Sahana's profile, Dec 7 BCA report, and daily history (`sets[]`, weights, meals, water, RPE, soreness) | iPhone PWA (real-time) | Nightly Automation / Chat Bridge |
| `chat.json` | Two-way message queue between iPhones and Mac Antigravity (`status: pending \| replied`) | iPhone PWA & Chat Bridge | iPhone PWA & Chat Bridge |
| `config.json` | Metadata & `lastAutomationRun` timestamp | Nightly Automation | iPhone PWA & Automations |

---

## 6. Codebase & Security Map

```text
/Users/akashsharma/workout/
├── ARCHITECTURE.md                  # This complete end-to-end architecture reference
├── README.md                        # Quick-start & setup guide
├── .github/workflows/deploy.yml     # Auto-builds & deploys to GitHub Pages on every push
├── index.html                       # iOS PWA meta tags, Dynamic Island viewport, Google Fonts
├── public/
│   ├── manifest.json                # Safari "Add to Home Screen" standalone PWA manifest
│   ├── icon.svg                     # App icon
│   └── sw.js                        # Offline service worker (network-first for Drive bridge)
├── src/
│   ├── App.tsx                      # Root dual-theme controller, Drive auto-sync, bottom iOS dock
│   ├── index.css                    # Complete dual-theme design tokens (Akash Obsidian vs Sahana Silk)
│   ├── types.ts                     # TypeScript contracts for plans, set logs, BCA, budget & chat
│   ├── data/
│   │   ├── defaultPlans.ts          # Personalized Day 2 plans + Sahana BCA + Akash 84kg baseline
│   │   └── dietBudget.ts            # Bengaluru monthly ₹ grocery estimator (3 tiers, Veg & Non-Veg)
│   ├── services/
│   │   ├── driveSync.ts             # Google Apps Script bridge client + offline localStorage cache + URL params
│   │   └── reminders.ts             # Live hydration pace engine + native iOS .ics recurring alert generator
│   └── components/
│       ├── TopBar.tsx               # Sticky glass header + iconic Sahana/Akash switch + Bell + Sync + Settings
│       ├── WorkoutView.tsx          # Circular progress ring, 7-day roadmap, set-by-set logger & auto rest timer
│       ├── ExerciseMotionDemo.tsx   # Auto-playing looping real-machine form GIFs + small YT Tip side button
│       ├── NutritionView.tsx        # Daily Eat/Avoid meals, macros, live water pace alert & hydration controls
│       ├── BudgetView.tsx           # Akash + Sahana + Combined Bengaluru monthly ₹ cost breakdown
│       ├── ChatView.tsx             # Live Phone <-> Drive <-> Mac Antigravity chat (Coach + App Edit modes)
│       ├── RemindersSheet.tsx       # BCA Body Insights dashboard + 1-tap iPhone lock-screen alerts installer
│       └── SettingsSheet.tsx        # Drive bridge URL/PIN config, default iPhone mode & editable profile
├── bridge/                          # [GITIGNORED — LOCAL ONLY] Never pushed to public GitHub!
│   ├── google-apps-script.js        # Private Google Apps Script code with your Drive Folder ID & PIN
│   └── drive_ids.json               # Exact Google Drive file IDs for Antigravity automations
└── drive-seed/                      # [GITIGNORED — LOCAL ONLY] Local mirror of seeded Drive JSONs
```

### Security & Privacy Design
- **Public GitHub Repo contains ZERO secrets:** `bridge/` and `drive-seed/` are strictly `.gitignore`d so your Google Drive Folder ID, `ACCESS_PIN`, personal email, and logs never touch GitHub.
- **No Expiring Safari Logins:** The private Google Apps Script bridge runs under your own Google account, protected by `ACCESS_PIN`, so both iPhones sync seamlessly without sharing Google passwords or hitting 60-minute OAuth expirations.
- **Laptop Sleep Safety:** If your Mac is asleep while you're at the gym, your phone still logs everything cleanly to Google Drive and caches offline; both Mac automations process queued messages/logs the moment your Mac wakes up.
