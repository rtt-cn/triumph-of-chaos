# Card inventory and transcription status

The local Vassal module embeds all card faces as images. Its XML `CardSlot`
records contain **110 AC** and **66 PC** front references but no operative
rules text; the 30 other card slots are in-fighting chits. The image directory
also has **45 `LC-*` leader-face files**. The Rulebook component list states
**44 leader cards**. Visual comparison identifies `LC-Brn-Archduke.png` and
`LC-Wh-Archduke.png` as two color variants of the same Archduke Wilhelm card:
the portrait, name, history, and W/P/R/C/E values match. Runtime identity
`lc-brn-archduke` therefore has `lc-wh-archduke` as an alternate face; 45
image faces represent 44 leader identities. All leader-card gameplay values and
printed rule references are transcribed in `data/verified-leaders.json` and
explained in [LEADER_RULE_ANALYSIS.md](LEADER_RULE_ANALYSIS.md). Historical
biography text remains provisional OCR. Card slot identity and artwork provenance are recorded in `data/vassal_card_slots.csv`,
`data/asset_inventory.csv`, and `data/cards.csv`.

The [publisher's ToC v2 page](https://www.clashofarms.com/ToCV2.html) links
the living rulebook, supplement and errata but does not provide a complete
text card list. The [BGG v2 files listing](https://boardgamegeek.com/boardgame/190462/triumph-of-chaos-v2-deluxe-edition/files)
includes player-made Action Card Charts and Faction Cards, but the accessible
listing does not establish a complete designer-approved card text database.
The authoritative source available here is therefore each Vassal image plus
the [FAQ's card corrections](../rules/source-text/errata-faq.md#pdf-page-7).

## Delivered for development

- `assets/cards/action/`: 110 numbered faces plus two backs.
- `assets/cards/political/`: 66 numbered faces plus six back variants.
- `assets/cards/leader/`: 45 face images representing 44 identities; Archduke Wilhelm has brown and white variants.
- `docs/cards/ocr-candidates.md`: one image-linked OCR block for **every**
  face. Action cards include an extra lower-strip OCR pass, which recovers
  small white-on-dark event text missed by whole-card OCR.
- `csv/cards.csv`: PoG-style row schema with image, OCR candidates and blank
  verified fields (`title`, `event_effect`, `value`, `prerequisites`, etc.).
  `review_status=unverified_ocr` prevents accidental treatment as final text.
- `data/verified-cards.json`: independently checked overlay for all 66 PC
  faces. `tools/build-runtime-data.cjs` applies it to generated `data.js`;
  action faces remain unverified. `data/verified-leaders.json` adds all 45
  mechanically checked leader faces, with an inactive Archduke color variant.
  `data/verified-action-values.json` adds all 110 visually checked AC values;
  five event texts are checked in `data/verified-action-events.json`; all other
  event text remains provisional in `docs/cards/action-region-transcript.md`.
- `docs/cards/ACTION_EFFECT_TEST_PLAN.md`: source-linked, card-by-card
  hypotheses for all 110 AC events, backed by 110 direct state-effect tests and 42
  branch, timing, prerequisite, state and FAQ behavior tests. Predictions
  beyond the five image-checked event transcriptions remain provisional.
  Some special PC effects still
  require interactive resolution after their card text is verified.

An OCR example: W23's lower strip is recovered as the Insurrection Armies die
roll and modifiers, while its whole-image OCR is noisy. Political card images
contain faction-specific IP changes around artwork; OCR can confuse `1R/1W`,
names, and small print. A card's numeric effect cannot be enabled by OCR alone.

## Review procedure

For each row: open its original image, transcribe title/CV/year and every
event branch into the blank fields, compare with FAQ p.7 and Rulebook §13.8,
record source image and errata references, then mark `verified`. For PC cards,
represent each printed faction/IP shift as a separate structured effect and
keep non-IP text separate. For leader cards, capture front/back effects and
retain the Archduke color variant link. Test prerequisite,
removal, timing, and last-two-round restrictions before coding events.
