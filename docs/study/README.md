# Memory Design Lab engineering stack

[Start the step-by-step build guide](BUILD-GUIDE.md)

[Open a saved experiment](https://murshid-cse.github.io/dataforge/?experiment=1&seed=73&d=8&N=12&rho=0.7&rule=delta&query=3&dataset=2) · [Source](https://github.com/Murshid-CSE/dataforge)

| Area | Implementation |
|---|---|
| Languages and UI | TypeScript/TSX, JavaScript tooling and CSS. Next.js, React, Tailwind CSS, PostCSS, Recharts and KaTeX. |
| Data model | Browser memory holds vectors and a fixed-size matrix. Six URL parameters encode the experiment configuration. CSV exports carry the numerical results. The published experiment requires no server database. |
| Algorithms | Hebbian outer-product writes and error-correcting delta writes, matrix-vector retrieval, cosine similarity, per-coordinate mean squared error and an exact key-value reference using nearest cosine match. Mulberry32 and a Box-Muller transform generate reproducible synthetic inputs. |
| Testing and delivery | Vitest, Playwright, ESLint, npm, GitHub Actions and static export to GitHub Pages. |
| Evidence | For 10 seeds, dimension 32, 32 stored associations, overlap 0.7 and delta learning rate 1, mean retrieval MSE was 0.45029 for Hebbian and 0.03917 for delta. A saved single-seed experiment separately reproduced an identical 64-row CSV in a fresh browser. |

## Browser release check

This check opens a saved experiment and compares its CSV in two browser contexts. Use Node.js, Chromium and Playwright. From the repository root run `npm ci`, then `npx playwright install chromium` and `node docs/study/check-live.mjs`.
