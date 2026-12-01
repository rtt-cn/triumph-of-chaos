# Action cards: direct image extraction and rule interpretation

The local Vassal module contains 110 numbered action-card faces: 55 RED and
55 WHITE. The module's card-slot XML identifies faces but does **not** contain
their playable text. `data/action-ocr-regions.json` stores direct image OCR of
each face in four separate regions (value, heading, body and lower strip),
with its source-image path. `data/cards.csv` also contains whole-image OCR.
Both are evidence for transcription, **not approved rules text**: small
columns, red or white lettering, and artwork regularly cause omissions.
The fixed CV or variable Influence symbol on all 110 faces has separately
been checked against enlarged image crops and stored in
`data/verified-action-values.json`; 16 OCR results were missing or wrong.
Five events (R1–R3, R45 and W1) also have image-checked, structured
transcriptions in `data/verified-action-events.json`. Their runtime event
handlers are still pending, so the catalog keeps their overall face status
unverified for the full-game acceptance test.
The [card-by-card effect test plan](ACTION_EFFECT_TEST_PLAN.md) records the
most likely executable outcome for all 110 ACs and links each original face.

The authoritative sequence for deciding an event is the **card face**, with
the designer's [Rule FAQ](../rules/source-text/errata-faq.md) as the sole
correction source. The [Rulebook](../rules/source-text/rulebook.md) explains
the meaning of card terms and general limits. The FAQ's explicit amendment
supersedes an inconsistent printed instruction.

## Meaning of printed fields

| Card field | Rule meaning | Rulebook |
| --- | --- | --- |
| Upper-left CV | Choose **one** of Operations, Replacement Steps or Strategic Redeployment instead of the event. It is also used for Political Phase bidding where applicable. | §3.5, §6.2 |
| Year / card number | Identifies the faction deck and subdeck. The 1919 subdeck enters on turn 4 and 1920 on turn 10. | §3.5, turn chart |
| Event title and `*` | Playing a starred card **as an event** permanently removes it. Playing the same card for CV use does not trigger the printed event. | §6.2 |
| `ENABLES` | Prerequisite relation for a later named AC; it does not automatically execute that later AC. | Card face; §6.2 |
| `PREREQ` / `PRECLUDES` | Event play condition or mutual exclusion. Check the FAQ for changes before enforcing. | Card face; §13.8 |
| `OR` | The player chooses one printed event branch. A die table inside a branch is then resolved for that branch only. | Card face; §6.1 |
| `1L` / `1R`, FCM / PIT | A specified track marker moves one space left or right; its political timing and control consequences follow the political rules. | §15; card face |
| `Place`, `Flip`, `Shift`, `Roll` | Different operations: place a named counter; turn it to its other side; move a track marker; or resolve a d6 table. They must be stored as distinct effects. | §6.1, §11; card face |

One AC is spent in one chosen mode. Movement is completed before combat in an
Operations action (§6). Replacements, reinforcements and SR cannot be played
in consecutive action rounds by the same side (§6.24). Star removal only
applies when actually played as an event. The last two action rounds block
events involving Greens, Insurrection Armies, Faction Inaction, Treachery,
Makhno or W41 (FAQ p.7). An offensive AC can repair only units that
participated in an attack that action round (FAQ p.7).

## Worked image-to-rule examples

- [R1 image](../../assets/cards/action/AC-Red-1.png): CV **5**, 1918,
  starred `Home Front or Near Abroad?`, enables R24. As an event the player
  chooses the political branch or placement of People's Armies 1 and 2.
  The political branch permits Ukraine FCM to move to RED control during the
  Political Phase and rolls: 1–4 Ukraine FCM 1L, 5 no effect, 6 Poland FCM
  1R. The FAQ adds that choosing People's Armies bars R24 as RED's **next
  event card**. The event's `OR` prevents applying both branches.
- [R2 image](../../assets/cards/action/AC-Red-2.png): CV **4**, 1918,
  starred same-title event, enables R44. Choose the Poland FCM political
  branch or place People's Armies 3 and 4. The **FAQ replaces** the printed
  die table: 1 Poland FCM 1L, 2–4 no effect, 5–6 Ukraine FCM 1R. If the
  People's Armies branch is chosen, R44 cannot be RED's next event card.
- [R3 image](../../assets/cards/action/AC-Red-3.png): CV **4**, 1918,
  starred same-title event, enables R20. Choose Baltic FCM political branch
  or place People's Armies 5 and 6. The political branch permits Estonia,
  Lithuania and Latvia FCMs to move to RED control in the Political Phase;
  roll separately for each: 1–3 FCM 1L, 4–5 no effect, 6 FCM 1R. The
  People's Armies branch bars R20 as RED's next event card (FAQ p.7).
- [W1 image](../../assets/cards/action/AC-White-1.png): starred `Kolchak's
  Coup`, CV **5**. The printed event spans left and right columns and has
  enabling, preclusion, deployment, track and in-fighting effects. The FAQ
  explicitly **deletes** the printed Socialist Revolutionaries and RED Far
  East recruitment left shift and **adds** 1 RS each turn for each WHITE
  controlled Britain, France and USA. W1 therefore cannot be implemented
  from either whole-image OCR or card face alone.

## FAQ amendments that must be applied to action cards

The following is a direct index of FAQ p.7. Shared rows apply to every
listed card. Its statements are implementation rules, not OCR guesses.

| Cards | Required interpretation |
| --- | --- |
| R22, W23 | Printed section 16 reference means Rulebook §13.3. |
| R39, W39 | Printed section 16 reference means Rulebook §13.5. |
| R4, R29, W15, W40 | Switch Side can target adjacent enemy armies except Major Powers, Poland, Finland, Makhno, Green and RED CHEKA. |
| R30, W25 as printed in FAQ | Cannot force an attack on uncontrolled Czech Legion or Socialist Revolutionaries. The W25 image is Far East Recruitment; the forced-attack card is W26, so effect tests apply this to W26 as an explicit contextual inference. |
| R1, R2, R3 | Playing the People's Armies branch bars the next action card in that printed sequence as an event. |
| R2 | Replace printed die table with: 1 Poland FCM 1L; 2–4 no effect; 5–6 Ukraine FCM 1R. |
| R10, R11 | Improved Training shifts the **RED Reinforcement Track** 1R. |
| R34, R38, R40 | WHITE may attempt to activate a faction space under `no activation`: roll 1–2 to activate and spend the activation, 3–6 fails and still spends it. RED attacking the faction or entering its home region releases the restriction. |
| W1 | Delete printed Socialist Revolutionaries / RED Far East recruitment 1L shift; grant 1 RS each turn per WHITE controlled Britain, France and USA. |
| W4 | A locked Czech Legion FCM cannot be moved again, including by W1. |
| W6 | Delete the `+1 DRM if W2 played` text. |
| W7 | VDG condition is met when the Central Powers FCM is WHITE controlled, WHITE influenced or neutral. |
| W24 | Prerequisites: R34 unplayed and Kolchak eliminated or absent; W4 is no longer required. W24 can gain WHITE control of Finland in Political Phase. |
| W29 | Deploy VDG armies 1 and 2, VDG leader and VDG corps 1 and 2; no elite unit exists in the counter mix. |
| W38 | Prerequisites: W28, WHITE control of Britain and either Astrakhan or Transcaucasia, WHITE lead in VCs, R38 unplayed. |
| W45 | Delete the Polish Levy die roll. |

## Transcription status and implementation boundary

The leader values, 66 political faces and all 110 AC CVs are image checked.
R1–R3, R45 and W1 are worked event transcriptions; the remaining AC OCR rows still require comparison
with their original images. A card with provisional text must not be promoted
to `verified` or given a placeholder handler to make tests green. Each AC
event also needs structured branch choices, prerequisites, timing, named
unit IDs, and any FAQ amendment before it can be executed. The current
`test/cards.test.cjs` deliberately reports the missing AC handlers and
unverified faces.
