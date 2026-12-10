# Bristol Coach — Personal Gym, Diet & Live Antigravity Bridge (Akash & Sahana)

A mobile-first iOS Progressive Web App (PWA) built specifically for **Akash (Non-Veg)** and **Sahana (Veg)** starting at **S R Bristol Fit, KR Puram, Bengaluru** — synced directly to your **1TB Google Drive** (`WorkoutCoach` folder) and powered by **Antigravity Automations** on your Mac.

---

## What's Included

1. **Dual-Mode iPhone UI (`Akash` ↔ `Sahana` one-tap switch):**
   - **Akash's Iron Lab:** Obsidian titanium + electric volt athletic UI, Non-Veg daily meal plan, S R Bristol Fit machine foundation.
   - **Sahana's Studio:** Warm porcelain + dusty rose & sage editorial UI, Vegetarian daily meal plan, glute/posture/toning flow.
   - Completely separate plans, logs, profiles, and Google Drive files.
2. **S R Bristol Fit Beginner Coach:**
   - Guided pin-loaded machine sequence, zone labels, form cues, **"What NOT to Do"** safety checklist, built-in rest timer, busy-machine instant swap, and Sauna/Steam/Red Light/Ice Bath recovery advice.
3. **Bengaluru Monthly Diet Cost Estimator (₹):**
   - Realistic KR Puram / Bengaluru grocery breakdown for **Akash (Non-Veg)**, **Sahana (Veg)**, and **Combined Monthly Total** across 3 tiers (*Smart Budget*, *Balanced*, *Zero-Prep Premium*).
4. **1TB Google Drive Sync + Nightly AI Trainer Automation:**
   - Every workout set, meal check-off, water glass, and soreness check-in syncs to Google Drive (`WorkoutCoach/`).
   - Every night at **10:00 PM IST**, the Antigravity automation reads both logs and writes tomorrow's fresh personalized plans directly back to Drive.
5. **Live Phone ↔ Mac Antigravity Chat:**
   - Send gym/diet questions OR app code edit requests right from your iPhone; Antigravity picks them up from Google Drive, updates plans or app code, and replies back to your phone.

---

## 3-Minute Setup for Both iPhones (iPhone 18 Pro & iPhone 16 Pro)

### Step 1: Activate Your Private Google Drive Bridge (60 seconds)
Your `WorkoutCoach` folder is created and seeded in your personal Google Drive.

1. Open [script.google.com](https://script.google.com) signed into your Google account.
2. Click **New Project** → name it `WorkoutCoach Drive Bridge`.
3. Paste the entire contents of `bridge/google-apps-script.js`.
4. (Optional) Change `ACCESS_PIN` from `bristol2026` to your own secret passcode.
5. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Authorize Drive access once and copy the **Web App URL** (`https://script.google.com/macros/s/.../exec`).

### Step 2: Open on Both iPhones (No App Store Needed)
- **Fastest local test (same Wi-Fi):**
  ```bash
  npm run dev
  ```
  Open the printed `Network: http://192.168.x.x:5173` URL in Safari on your iPhone.
- **Best for inside the gym (works on 5G anywhere — free):**
  Deploy this folder to **Vercel** (`npx vercel`) or push to GitHub + enable **GitHub Pages** / connect Vercel.
- **Install like a native iOS app:**
  On each iPhone, open the URL in **Safari → Share icon → Add to Home Screen**.
- Open the app → tap the **Settings (gear)** icon → paste your **Apps Script Web App URL** & passcode → set **Default Mode** (`Akash` on your iPhone, `Sahana` on hers) → tap **Save & Sync**.

### Step 3: Enable the Antigravity Automations on Your Mac
Open the **Automations Dashboard** in Antigravity and enable:
1. **Daily Bristol Fit Trainer Planner** — runs nightly at 10:00 PM IST to generate tomorrow's workouts & meals from Drive logs.
2. **Bristol Coach Phone Chat Bridge** — checks Google Drive for new phone chat messages, replies back, and applies requested plan or app updates.
