# Aditya Kute — Cybersecurity & IoT Hub (Web + Android)

A unified **Web + Android (Capacitor)** project command center matching the exact visual theme of [aditya-kute.netlify.app](https://aditya-kute.netlify.app/) and the IoT/Cybersecurity blueprint aesthetic of [github.com/Adi-kute](https://github.com/Adi-kute).

## Features
- **Exact Matching Dark Emerald Theme**: `#000000` night background, `#171717` graphite rounded cards, `#10B981` emerald accents, `Antonio` display / `Inter` body / `JetBrains Mono` telemetry fonts, fixed structural grid, subtle film grain, pulsing live status dot, and pale-blueprint framed contact section.
- **Single Source of Truth (`public/data/projects.json`)**: All portfolio projects (`AK-01`–`AK-05`) and profile data live in one clean JSON manifest.
- **Live GitHub Sync Engine**:
  - Reads public repositories and profile telemetry from `github.com/Adi-kute`.
  - One-click **Import to Hub** from any GitHub repo (Admin mode).
  - Admin **GitHub Token Mode** commits Add / Edit / Remove actions straight to your GitHub repo (`data/projects.json`) via the GitHub Contents API.
  - Built-in **README.md Markdown Table** generator & **Portfolio `projects.js`** snippet copier.
- **Public Read-Only + Locked Admin Mode**:
  - Visitors browse all projects in read-only mode.
  - Unlock via **GitHub Personal Access Token** (`Contents: Read & Write`) or **Local Admin PIN** (SHA-256 hashed on device) to Add, Edit, or Remove projects.
- **Android App Ready (Capacitor 7)**:
  - Native-feeling mobile bottom tab navigation with safe-area insets.
  - Dark splash screen & status bar (`com.adityakute.hub`).

## Quick Start (Web)
```bash
npm install
npm run dev
```

## Build Production Web Bundle
```bash
npm run build
npm run preview
```

## Build Android APK (Capacitor)
```bash
npx cap add android     # Run once if android/ folder isn't generated yet
npm run cap:sync        # Builds dist/ and syncs into android/
npm run cap:open        # Opens Android Studio to build & install APK
```

## GitHub Repo Sync Workflow
1. Create a repo (e.g. `Adi-kute/aditya-kute-hub`) and push this project.
2. In the app, go to **Sync & Admin** → configure `Owner / Repository / Branch / JSON Path` (defaults to `Adi-kute/aditya-kute-hub/main/public/data/projects.json`).
3. Create a fine-grained GitHub PAT with `Contents: Read & Write` on that repo and click **Admin → GitHub Token** to unlock live commits.
4. Deploy `dist/` to Netlify or GitHub Pages for your public web link, and build the APK for Android — both stay synced with the same GitHub repo!
