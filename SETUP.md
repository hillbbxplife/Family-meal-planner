# Weekly Table — Family Meal Planner
## Setup Guide (takes about 15 minutes)

You need two free accounts: Firebase (database) and Vercel (hosting).

---

## STEP 1 — Create a Firebase project (free database)

1. Go to https://console.firebase.google.com
2. Click **"Add project"** → name it anything (e.g. "family-meal-planner") → click through the steps
3. Once inside your project, click **"Realtime Database"** in the left sidebar
4. Click **"Create Database"** → choose your region → start in **Test mode** → click Enable
5. Click the **gear icon ⚙️** (top left) → **Project settings**
6. Scroll down to **"Your apps"** → click the **</>** (web) icon
7. Give it a nickname (e.g. "meal-planner-web") → click **Register app**
8. You'll see a block of code like this:

   ```
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "your-project.firebaseapp.com",
     databaseURL: "https://your-project-default-rtdb.firebaseio.com",
     projectId: "your-project",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abc123"
   };
   ```

9. Copy these 7 values — you'll need them in Step 2.

---

## STEP 2 — Add your Firebase config to the app

1. Open the file: `src/firebase.js`
2. Replace each `PASTE_YOUR_..._HERE` placeholder with the values you copied from Firebase
3. Save the file

---

## STEP 3 — Deploy to Vercel (free hosting)

1. Go to https://vercel.com and sign up for a free account (use "Continue with GitHub" — you'll need a free GitHub account too)
2. Create a free GitHub account at https://github.com if you don't have one
3. Create a new GitHub repository:
   - Go to https://github.com/new
   - Name it "family-meal-planner" → click **Create repository**
4. Upload your project files to that repository:
   - On the repo page, click **"uploading an existing file"**
   - Drag the entire `meal-planner` folder contents (all files and folders inside it) into the upload area
   - Click **Commit changes**
5. Back on Vercel:
   - Click **"Add New Project"**
   - Click **"Import"** next to your `family-meal-planner` repo
   - Leave all settings as default → click **Deploy**
   - Wait about 2 minutes — Vercel builds and deploys automatically
6. You'll get a URL like: `https://family-meal-planner-abc123.vercel.app`

---

## STEP 4 — Add to your home screens

**On iPhone (Safari):**
1. Open your Vercel URL in Safari
2. Tap the Share button (box with arrow at the bottom)
3. Tap **"Add to Home Screen"**
4. Tap **"Add"** — it appears as an app icon

**On Android (Chrome):**
1. Open your Vercel URL in Chrome
2. Tap the three-dot menu
3. Tap **"Add to Home Screen"**

Share the same Vercel URL with your wife and she does the same steps on her phone.

---

## How it works

- Both phones connect to the same Firebase database
- Any change either of you makes (new plan, grocery check, swap a meal) syncs to the other phone in real time
- Your name is remembered on your own device — you only enter it once
- The app works offline for reading; changes sync when you're back online

---

## Questions?

If you get stuck on any step, just ask in Claude and paste the error message you see.
