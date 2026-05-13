# 🚀 Deploy to GitHub Pages — 3 steps

## Step 1 — Create a GitHub repo
Go to github.com/new and create a public repo named **bakery-dashboard**

## Step 2 — Connect & push
Run these commands inside the `bakery-dashboard/` folder:

```bash
git init
git add .
git commit -m "Initial commit: bakery dashboard"
git remote add origin https://github.com/YOUR-USERNAME/bakery-dashboard.git
git push -u origin main
```

## Step 3 — Deploy
```bash
npm run deploy
```

This builds the app and pushes the `dist/` folder to the `gh-pages` branch automatically.

## Step 4 — Enable GitHub Pages
- Go to your repo → **Settings** → **Pages**
- Under "Source", select branch **gh-pages**, folder **/ (root)**
- Click Save

Your dashboard will be live at:
**https://YOUR-USERNAME.github.io/bakery-dashboard**

(Takes ~1 min to go live after first deploy)

---
**To redeploy after changes:** just run `npm run deploy` again.
