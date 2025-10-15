# CyberPashto - Team Management (Frontend Only)

**What this is**
A simple, single-page static project (HTML, CSS, JavaScript) that implements a small **Team Management System** using **LocalStorage** for persistence.  
Built to match the Cyber Pashto technical assessment requirements: Admin page, Team page, member CRUD, member status, CSV export, search, and dark-mode toggle.

## Files included
- `index.html` — Landing page linking to admin & team views  
- `admin.html` — Admin dashboard (create/edit/delete teams & members, export CSV, search)  
- `team.html` — Team listing and team detail view with member status update  
- `style.css` — Shared styles  
- `script.js` — All JavaScript logic (CRUD + LocalStorage)  
- `README.md` — This file  
- `.gitignore` — Useful ignores for GitHub

## How to use (local)
1. Unzip the project folder.  
2. Open `index.html` in your browser (double-click).  
3. Use **Admin Dashboard** to add teams and members.  
4. Go to **Team View** to see teams and update member status.  
5. All data is stored in your browser's LocalStorage (won't be lost on refresh).

## How to deploy (Hostinger - simple)
1. Zip the project folder (if not already zipped).  
2. Login to Hostinger hPanel → Hosting → Manage → Files → File Manager.  
3. Open `public_html`. Upload the ZIP. Right-click the ZIP and **Extract**.  
4. Ensure the files (`index.html`, etc.) are directly inside `public_html`.  
5. Visit your domain (e.g., `https://yourdomain.com`) — `index.html` will load.

## How to publish on GitHub (optional)
1. Create a new GitHub repo (`CyberPashtoProject`).  
2. Initialize a local git repo in the project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - CyberPashtoProject"
   git branch -M main
   git remote add origin https://github.com/yourusername/CyberPashtoProject.git
   git push -u origin main
   ```
3. Enable GitHub Pages in repository settings → Pages → Serve from `main` branch `/ (root)`.

## Notes & Tips
- If you clear browser LocalStorage, your data will be lost.  
- For production or multi-user features, you'd need a backend (Node/Express + DB). This project is frontend-only as requested.

---

Good luck with the submission — agar chaho to main GitHub repo create kar ke, Hostinger deploy steps ke screenshots aur final README translation (Urdu/Hinglish) bhi add kar doon.