# Build a reproducible memory experiment

## Plan the learning experience

A learner adjusts overlap, vector dimension, number of associations and learning rule, then observes retrieval error. A recipient should be able to open a shared URL and download the exact same numerical sweep. Build the numerical model before charts so tests can explain a result without the UI.

## Architecture and files

```text
URL → validate experiment settings → seeded synthetic samples → train matrix
    → retrieve selected value → calculate metrics → chart, share URL and CSV
```

`src/app/page.tsx` coordinates the controls, URL and exports. `src/lib/random.ts` and `generators.ts` build deterministic samples with a seeded uniform generator and Box–Muller Gaussian sampling. `associativeMemory.ts` implements the memory update and read, `experiments.ts` runs individual experiments and sweeps, `metrics.ts` measures errors, and `exactKVReference.ts` gives a nearest-key comparison. `ScenarioMode.tsx` lets the reader explore a scenario and share its configuration.

## Model and hand calculation

Use a key vector k and target value v. If keys have d coordinates and values have m, a linear associative memory uses an m-by-d matrix W. Begin with zeros. A Hebbian write adds the outer product v times k-transpose to W. A delta write adds learning rate times the outer product of the residual (v minus Wk) and k-transpose. Read by computing Wk. Dot product measures alignment. Cosine similarity divides it by both vector lengths. Mean squared error averages squared coordinate differences.

With k=(1,0), v=(0,1), and zero W, either rule at learning rate 1 makes the first column (0,1). Reading k returns v. Store a different value under the same key with a delta write and the residual corrects that prediction. When different keys overlap, one update can also change another key’s output. Compare this with the exact-key reference, which explicitly keeps keys and values and selects the nearest stored key by cosine similarity. Its growing storage and lookup work are different from the fixed matrix.

## Build it in stages

1. Implement dot product, outer product, matrix-vector multiplication and metrics. Test the two-coordinate example before adding random inputs.
2. Seed the generator and generate reusable key/value samples. For a controlled sweep, train each point using the appropriate prefix of the same sample set. Independent randomness per chart point would mix changes in load with changes in the dataset.
3. Assemble the experiment result with selected query details and the sweep. Derive charts and exports from that result. This keeps CSV, plots and the visible score accountable to the same computation.
4. Add a typed query parser and allow only supported dimensions, counts, overlap and learning rules. Reject out-of-range values before allocating arrays. Preserve dataset version in the URL so old experiments can be interpreted.
5. Build readable panels for controls, results, comparisons and scenarios. Add a link with the full canonical query. Export the sweep as CSV with a header, stable column order and one row per N.

## Data and persistence

There is no server database. Experiment settings are in URL query parameters and generated vectors and matrices live in the browser. The saved example uses `?experiment=1&seed=73&d=8&N=12&rho=0.7&rule=delta&query=3&dataset=2`. The selected query is an index. In the current design the sweep spans N=1 through 64. Scenario links additionally preserve the scenario and its seed. CSV holds observed metrics and supports offline analysis. Changing random draw order can change every score even when the seed stays constant, so dataset version and draw order are part of the reproducibility contract.

## Develop, test and deploy

Install the Node.js version used by the workflow. Run `npm ci`, `npm run dev`, `npm run lint`, `npm test` and `npm run build`. Use a Git branch per experiment change. Review deterministic fixtures before merging a numerical change. The Pages workflow sets `PAGES_BUILD=true`, which enables static export with base path `/dataforge`. It uploads the exported `out` directory to GitHub Pages. Static hosting keeps the experiment usable without an API and avoids storing user inputs.

Open a shared link in a clean browser context. Compare controls and CSV with the original. Click the download link and verify its saved bytes, header and 64 data rows. Change the scenario seed and reopen its link. Test narrow viewports and malformed URLs. `check-live.mjs` in this folder exercises restore, reproducibility and malformed links.

## Troubleshoot and extend

| Symptom | First check |
|---|---|
| Shared link opens defaults | Inspect parsing, ranges and dataset version. |
| Two identical configurations disagree | Compare seed, iteration order and where the random generator is reset. |
| Chart and CSV differ | Confirm they use the same sweep array and metric. |
| GitHub Pages assets 404 | Confirm the export flag and repository base path. |

Try adding a learning-rate sweep. Hold seed, dataset, N and dimension fixed. Specify which variable changes, predict the shape, write one deterministic fixture and export the rate as a column. Keep broad conclusions tied to multiple seeds. A synthetic experiment illustrates behavior under controlled assumptions and does not establish universal performance.

## Live verification

On 16 December 2026, after at least 15 minutes without visits from the test session, an isolated browser reproduced the same 64 data rows from a share link. The actual memory-sweep-delta-seed-73.csv download matched the export byte for byte. Scenario seed 81 survived the link round trip and an out-of-range N was rejected. Layout was checked at widths 320, 390, 768 and 1280.
