# ToC v2.3 designer errata and research record

Checked 21 October 2026 (Asia/Tokyo). The [publisher's ToC v2 page](https://www.clashofarms.com/ToCV2.html)
still labels May 2020 errata, Rulebook v2.3, Supplement v2.3 and playaids
v2.3 as the latest public versions. Its [errata index](https://clashofarms.com/errata.html)
also lists ToC v2. The [BGG v2 files listing](https://boardgamegeek.com/boardgame/190462/triumph-of-chaos-v2-deluxe-edition/files)
shows the v2.3 Errata/FAQ and supplement attributed to “Herr Dr” (the rulebook
credits designer D B Dockter). Search did not establish a later designer-issued
correction. Community player aids and forum interpretations should therefore
be treated as aids, not as replacement rules.

The **complete seven-page FAQ** is at `sources/pdf/ToCv2 Errata FAQ MAY 2020 v2.3p.pdf`,
with searchable page text at [errata-faq.md](source-text/errata-faq.md).
The list below highlights changes likely to affect code; it does not replace
the full FAQ.

| Domain | Corrected implementation reading | FAQ PDF page |
|---|---|---:|
| Setup | RED begins with 8 RC, WHITE with 7; “factories” means RC. | 1 |
| Leaders | Alternative/inactive leader recovery is on 1 or 6, and Krasnov is cavalry. | 1 |
| WHITE link-up | WHITE **may not** activate spaces in multiple regions before link-up under §7.25. | 1 |
| Supply | Attrition supply prevents attrition elimination but does not cancel limited/out-of-supply checks at activation or before combat. | 1 |
| Logistics | Correct 1920 Far East, Green, Insurrection Army and leader recovery wrap-up rolls. | 1 |
| Map/setup | Tula is the intended RC reference; 322 begins WHITE controlled; 327 does not exist. | 3 |
| PIT | Ukraine/Poland involvement levels cannot backslide after specified thresholds. | 5 |
| Republics | “Subjugation armies” is an obsolete v1.5 reference; out-of-home-region republic units face a Logistics elimination check with exceptions. | 5 |
| Ukraine | Non-cooperation applies to both sides; only one Polish Ukraine Legion army; Peasant Army 3 uses Insurrection Army treatment. | 5 |
| Finland/Baltics | Finnish units ignore Road 2; WHITE AC37 grants second Baltic armies without the conflicting die roll. | 5 |
| Poland | Polish peace is triggered by WHITE AC46 or RED Polish VC control; it has distinct neutrality, VP, withdrawal and RS consequences. | 5-6 |
| Central Powers | Two RS may repair designated dotted units but cannot rebuild them; neutral Czech units permit supply tracing. | 6 |
| Cards | PC1 does not kill the Tsar; PC47 is intentionally without effect. Several AC prerequisites, targets, timing and results are corrected. | 7 |

## Graphic table missing from ordinary PDF extraction

The FAQ PDF page 6 contains an embedded **15.53 CP WITHDRAWAL: Herr Heinzmann
Effect** table that is absent from its regular text layer. Visually checked
transcription from the PDF (B = one eligible WHITE FCM push, R = one immediate
WHITE RS if supplied Kolchak or rescued Tsar is on map):

| Modified d6 | 1 Western Ally faction WHITE controlled | 2 | 3 |
|---:|---|---|---|
| 1 | NYET | 1B | 2B |
| 2 | 1B | 1B 1R | 2B 1R |
| 3 | 1B | 2B | 3B 1R |
| 4 | 1B 1R | 2B 1R | 3B 2R |
| 5 | 1B 1R | 2B 2R | 3B 3R |
| 6 | 1B 2R | 2B 3R | 3B 4R |

B may move an FCM one box on the Faction Control Table, even more than once,
but **not into or out of control**. Die modifiers: Tsar alive +1; RED AC R9
played as event +1; WHITE controls at least three RED home VCs +1; RED
controls any Western Ally -1; WHITE controlled Central Powers at its
withdrawal -1; WHITE controls no more than two RED home VCs -1. Keep the
[PDF page 6 image](errata-page6.png) beside this transcription during coding.

## Action-card changes to track individually

FAQ PDF page 7 restricts Green/Insurrection/Faction Inaction/Treachery/Makhno
events and W41 in the last two action rounds. It also changes/clarifies
R1-R3, R2, R10-R11, R22/R39/W23/W39 section references, R30/W25 targets,
R34/R38/R40 activation restrictions, W1, W4, W6, W7, W24, W29, W38 and W45.
Every card row must have an errata reference and a verified final effect before
its event is enabled. The OCR candidates are deliberately not accepted text.
