# JSON Tree Visualizer (APIWIZ Assignment) - Updated UI + Dark Mode + Node Click Copy

This repository includes UI improvements, a Dark/Light mode toggle, and click-to-copy JSON path on nodes.

## What I updated
- UI spacing, colors, and header to match the design reference more closely.
- Dark / Light mode toggle in the header.
- Clicking any node copies its JSON path to clipboard (and shows a brief alert).
- Tip and improved styling for nodes and toolbar.

## Development / Build (local)
I cannot run `npm` or push to GitHub from this environment. To run locally, follow these steps:

```bash
# 1. Install dependencies
npm install

# 2. Run dev server
npm run dev
# open http://localhost:5173

# 3. Create production build
npm run build
# This produces a `dist` folder which you can deploy to Netlify/Vercel/GitHub Pages
```

## How to create a GitHub repo and push (run these locally)
```bash
git init
git add .
git commit -m "Initial commit - JSON Tree Visualizer with UI updates and dark mode"
# create repo on GitHub via web, then:
git remote add origin https://github.com/<your-username>/json-tree-visualizer.git
git branch -M main
git push -u origin main
```

## About this ZIP
- This ZIP contains the full source code with UI updates.
- I could not run `npm run build` here because the execution environment doesn't have Node.js / npm or network access to fetch packages. 
- Once you run `npm run build` locally, `dist/` will be created. If you want, run that and I can help further with deployment commands or validating the built files.

