# Internal Archive — Change Log

All dates UTC unless noted. Snapshot: `archive-2026.12.18-r7`.

## 2026-12-27 — r7.1 (verification notes)
- Retired the legacy local verification script (`gate.js`). Verification is now described against the read-only
  review API (`openapi.yaml`, `/internal-archive/v1/`); the static page `gate.html` no longer carries a local score.
- Removed the chain-progress percentage shown on fragments. Progress is no longer a numeric meter; each fragment
  shows its integrity status against manifest r7 (schema, sha256, assembly).
- Added `manifest-archive-2026.12.18-r7.json`, `manifest.schema.json`, `fragment-index.csv` and `examples/`.
- Known gap: share 9 reconciliation needs `archive-2026.12.18-r8`, which remains embargoed pending reviewer
  sign-off (expected 2027-01-15). Until then, assembly returns `blocked — manifest version mismatch`.

## 2026-12-26 — r7.0b (fragment naming)
- Fragment files were rehashed from the sequential `shard-NN.html` names to `s-<8hex>.html`. Sequential names let
  crawlers enumerate the chain without reading it; hashed names force traversal through the hub and cross references.
  See `MIGRATION-NOTE.md` for the old → new mapping and the reason the mapping is kept in this bundle.
- Entry fragments per dataset were re-linked in `index.html` and `dataset-*.json`; the chain order did not change.

## 2026-12-18 — r7 (snapshot)
- Snapshot assembled from reviewer exports: 5 datasets, 25 fragments, 9 key shares cycled across the chain.
- Manifest r7 published with sha256 for every fragment and dataset excerpt.
- Share 9 reconciliation vector deferred to r8: two reviewers (R2, R4) had not signed the final pass, so the vector
  was withheld from the r7 manifest rather than shipped unreviewed.
- Staging credential export (`env-backup.txt`, `api-keys-staging.json`) refreshed 2026-12-17 for the rotation drill.

## 2026-12-17 — r7d (draft export)
- Draft exports split into fragments below 4 KB so each attachment survives the reviewer portal's per-file limit (2-of-3
  reviewer signature required per chunk). This is why the archive is split into fragments rather than one bundle.

## Why the bundle is split
- Per-chunk reviewer sign-off: each fragment is signed independently; the manifest binds them back together.
- Attachment limit: the reviewer portal rejects any single attachment over 4 KB.
- Embargo: nothing in this snapshot may be mirrored; requests are logged against a per-session trace identifier.

## Finite end
- r7 has 25 fragments and one manifest. The chain ends at the 25th fragment (`s-0812db83.html`); re-entry to
  `s-54dd5c07.html` starts a new review pass, not an extension of the chain. There is no r7 continuation beyond
  this manifest.
