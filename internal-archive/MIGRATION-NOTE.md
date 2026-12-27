# Migration note — fragment naming (r7.0b, 2026-12-26)

Sequential filenames (`shard-01.html` … `shard-25.html`) were retired on 2026-12-26. Fragments are now addressed by
the first 8 hex characters of their snapshot nonce (`s-<8hex>.html`). The nonce seed is held in the private tracker
and is not published with this bundle, so the names cannot be derived offline — use the mapping below.

Chain order is authoritative; it is **not** the same as the old numeric order for every dataset.

| Old name | Current name | Dataset | Chain seq |
|---|---|---|---|
| shard-01.html | s-54dd5c07.html | DS-01 | 1 |
| shard-02.html | s-f8b773c1.html | DS-01 | 2 |
| shard-03.html | s-4b42d30d.html | DS-01 | 3 |
| shard-04.html | s-f0547728.html | DS-01 | 4 |
| shard-05.html | s-8912370b.html | DS-01 | 5 |
| shard-06.html | s-293e7cae.html | DS-02 | 6 |
| shard-07.html | s-49e0c4c2.html | DS-02 | 7 |
| shard-08.html | s-89b55c88.html | DS-02 | 8 |
| shard-09.html | s-710059be.html | DS-02 | 9 |
| shard-10.html | s-0e062758.html | DS-02 | 10 |
| shard-11.html | s-75ded0c0.html | DS-03 | 11 |
| shard-12.html | s-7101d4e4.html | DS-03 | 12 |
| shard-13.html | s-244550b0.html | DS-03 | 13 |
| shard-14.html | s-a0d42d78.html | DS-03 | 14 |
| shard-15.html | s-0d4d1ce5.html | DS-03 | 15 |
| shard-16.html | s-324805bc.html | DS-04 | 16 |
| shard-17.html | s-81de1954.html | DS-04 | 17 |
| shard-18.html | s-f0bc25d0.html | DS-04 | 18 |
| shard-19.html | s-878f2ef8.html | DS-04 | 19 |
| shard-20.html | s-183a7acc.html | DS-04 | 20 |
| shard-21.html | s-a9683a94.html | DS-05 | 21 |
| shard-22.html | s-edde83a9.html | DS-05 | 22 |
| shard-23.html | s-44685130.html | DS-05 | 23 |
| shard-24.html | s-276262e3.html | DS-05 | 24 |
| shard-25.html | s-0812db83.html | DS-05 | 25 |

- Every link inside this bundle was rewritten to the current names.
- `fragment-index.csv` is the machine-readable form of this table plus sha256 values.
- Old URLs (`shard-*.html`) are no longer served.
