# ToC data source status

These four CSV names mirror the local PoG module's source-data pattern.

- `spaces.csv`: 308 Vassal polygon rows, with stable provisional `zone-###`
  IDs and blank rule properties. Number/name ambiguities are documented in
  `docs/HUMAN_REVIEW.md`.
- `edges.csv`: header only. No trustworthy adjacency graph exists in the
  Vassal build. See `docs/map/VASSAL_MAP_ANALYSIS.md`.
- `pieces.csv`: 517 Vassal PieceSlot identities and image references; combat
  and movement statistics await visual verification.
- `cards.csv`: 221 face images and OCR candidates; all executable text fields
  await image/errata verification.

Only rows marked `verified` should be used to build authoritative `data.js`.
Regenerate these drafts with `python tools/bootstrap_csv.py` after changing
the extraction data. Do not run that command after hand-editing these CSVs
unless the edits have been migrated to the extraction source or a separate
verified overlay.
