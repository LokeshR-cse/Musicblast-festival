# MusicBlast 2027 — Music Festival Prototype

A responsive promotional website for **MusicBlast 2027**, featuring an HTML5 `<video>` festival trailer, a live JavaScript countdown timer, a client-side validated registration form, and a dedicated booking confirmation page.

## Features
- **Video Trailer (`<video>`)**: Embedded HTML5 `<video>` player with custom poster artwork (`assets/trailer-poster.jpg`), playback controls, and fallback messaging (swap the `<source>` `src` with your own local `.mp4` file anytime).
- **Live JavaScript Countdown Timer**: Real-time Days / Hours / Minutes / Seconds countdown to **August 14, 2027 at 16:00**.
- **Validated Registration Form**:
  - Full Name (required, min 2 characters, letters/spaces/hyphens)
  - Email Address (required, valid email format)
  - Phone Number (required, 10–15 digits)
  - Age Verification (must be 18+ to register)
  - Pass Tier Selection (`General Admission`, `VIP Backstage`, `3-Day Camping`) & Ticket Quantity (`1–6`)
  - Terms & Conditions agreement checkbox
  - Live inline error messages and accessible `aria-invalid` / `aria-describedby` attributes
- **Confirmation Page (`confirm.html`)**: Redirects upon valid submission, displaying a personalized digital pass, booking reference ID, pass breakdown, and print/save pass option.

## Project Structure
```text
musicblast-festival/
├── index.html          # Main festival landing page, trailer, countdown & registration
├── confirm.html        # Registration confirmation & digital festival pass
├── styles.css          # Festival dark-neon theme & responsive layout
├── script.js           # Countdown timer, validation logic, and confirmation rendering
├── assets/
│   └── trailer-poster.jpg
├── .gitignore
└── README.md
```

## Run Locally
Open `index.html` directly in any modern browser, or serve it locally:
```bash
npx serve .
```

## Upload to GitHub Using Git
This repository is initialized locally with Git. To push it to your GitHub account:
```bash
git remote add origin https://github.com/<your-username>/musicblast-festival.git
git branch -M main
git push -u origin main
```
