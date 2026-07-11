# Axiom — curated R&D matchmaking (prototype)

A high-fidelity, front-end-only prototype of **Axiom**: a curated matchmaking platform that introduces organisations with hard technical problems to specialist R&D providers, styled like a premium "dating" experience. Built for the thermo-fluidics pilot wedge.

This is a **static demo**. There is no backend — all state lives in the browser's `localStorage`, seeded with a realistic scenario. One browser plays all three roles (buyer, provider, curator) against a shared local dataset, so the full loop is demoable in a single sitting.

## Files

| File | Purpose |
|------|---------|
| `index.html` | App shell + Google Fonts + favicon |
| `styles.css` | Full custom stylesheet (the "thermal bond" identity) |
| `data.js` | Seed dataset (buyers, providers, problems, shortlists, matches) |
| `app.js` | All application logic: routing, views, state, event handling |

No build step, no dependencies, no framework. Just open it.

## Run locally

Because it uses `localStorage` and relative script paths, open it through a local server (double-clicking the file also works in most browsers):

```bash
cd axiom
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

1. Create a new GitHub repository (e.g. `axiom-demo`).
2. Put these four files (plus this README) in the repository **root** and push to the `main` branch:
   ```bash
   git init
   git add index.html styles.css data.js app.js README.md
   git commit -m "Axiom prototype"
   git branch -M main
   git remote add origin https://github.com/<you>/axiom-demo.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose **`main`** and folder **`/ (root)`**, then **Save**.
5. Wait ~1 minute. Your demo will be live at `https://<you>.github.io/axiom-demo/`.

No other configuration is needed — everything runs client-side.

## Demoing the full loop

Use the **role switcher** (top right) to move between buyer, provider and curator. The **"How to demo the full loop"** link in the demo strip walks through it in-app. A good path:

1. **Buyer** → open *"Cold-plate cooling loop loses prime"* → mark a shortlisted provider **Interested**.
2. **Provider** (Fluidic Insight Labs) → the same problem is waiting → mark it **Interested**.
3. **Curator** → an introduction is now awaiting approval → **Approve** it to create a match.
4. **Match room** → accept the mutual NDA, reveal identity, schedule a call, exchange messages.
5. **Curator** → review a freshly submitted problem, tag it against the taxonomy, and build a shortlist using the advisory match scores.

**Reset demo data** (in the demo strip) restores the original seeded scenario at any time.

## Notes on scope

- Confidentiality levels, verification badges, audit logging, curator mediation and outcome tracking are all represented in the UI, but disclosures are simulated (no real NDA, identity or file handling).
- Match "scores" are an illustrative curator-assist heuristic, not a production algorithm.
- Fonts load from Google Fonts at runtime; everything else is self-contained.
