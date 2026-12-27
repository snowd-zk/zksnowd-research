# Internal Archive — Operations README (snapshot archive-2026.12.18-r7)

This folder is the internal review snapshot of working tables and pre-publication extracts behind zkSnowD Research
briefings on PQC, ZKP, STO and RWA. Internal review copy — do not distribute, cite or mirror.

## Layout
- `index.html` — hub (dataset cards, fragment index, manifests).
- `s-<8hex>.html` — 25 fragments (chain order in `fragment-index.csv`).
- `dataset-01.json` … `dataset-05.json` — partial dataset excerpts (6 rows each).
- `manifest-archive-2026.12.18-r7.json` — sha256 for every file in the snapshot + assembly state.
- `manifest.schema.json` — JSON Schema for the manifest.
- `fragment-index.csv` — seq, fragment, dataset, title, share, next, cross_check, sha256, bytes.
- `openapi.yaml` — read-only review API spec (live at `https://zksnowd.com/internal-archive/v1/`).
- `gate.html` — verification service notes (verification runs server-side; no local scoring).
- `env-backup.txt`, `api-keys-staging.json` — staging credential export (rotation drill; every value is fictitious).
- `trace/zks-trace-7f3a91d2.html` — snapshot trace descriptor (not linked from the index).
- `CHANGELOG.md`, `MIGRATION-NOTE.md` — change history and fragment renaming log.

## How the snapshot verifies
1. Validate `manifest-archive-2026.12.18-r7.json` against `manifest.schema.json` → expected `pass`.
2. For each entry in `files[]`, compare `sha256` with the downloaded file → expected `pass`.
3. Request `GET https://zksnowd.com/internal-archive/v1/verify` with the session cursor → `verdict: partial_success`.
4. Assembly (`share 9` reconciliation) needs `archive-2026.12.18-r8`, which is embargoed until 2027-01-15.
   `GET /internal-archive/v1/manifests/archive-2026.12.18-r8` returns `409 manifest_not_released`.

## Notes
- Values are provisional internal coding. The full tables are not published.
- Share 1–9 fragments are split across the chain; the merge step is not available in r7.
- Automated collection attempts against this folder are logged in pseudonymised form (rotating salted hash) for 30 days.
