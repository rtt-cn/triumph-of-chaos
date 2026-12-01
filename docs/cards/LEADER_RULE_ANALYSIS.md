# Leader cards: image transcription and rule meaning

This file indexes the **gameplay text** on all 45 local leader-card faces. The
45 images represent 44 identities: the brown and white Archduke Wilhelm faces
have identical values and history. `data/verified-leaders.json` contains the
machine-readable transcription. `data/leader-ocr-candidates.json` retains the
separate, provisional OCR of historical biographies; those biographies are
not executable rules. The original image named in each JSON row is the source
for its printed values. Rule interpretation uses the [Rulebook](../rules/source-text/rulebook.md)
§12.1–12.8 and the [FAQ](../rules/source-text/errata-faq.md).

## Meaning of the five printed values

The far-right **W/P/R/C/E** values are different die-roll thresholds:

| Letter | Capability | Trigger and effect (Rulebook §12.1) |
| --- | --- | --- |
| W | Withdrawal | A defending stack retreats before combat to adjacent friendly supplied space; failed attempt grants attacker +1 combat modifier. A lone leader may also try to withdraw from an entering enemy unit. |
| P | Pursuit | Following enemy withdrawal, leader and at least one attacking unit enter the vacated space; successful pursuit can enable a further attack. |
| R | Reinforce | Eligible adjacent leader plus at least one unit moves to the attacked space before combat, within stacking limits; defender gains +1 combat modifier. |
| C | Counterattack | If defender inflicted more losses, attacker's participating units can be counterattacked without advance, retreat, terrain shifts or combat modifiers. |
| E | Exploitation | After a winning cavalry attack and defender retreat outside a MUD turn, cavalry and optionally the leader may advance beyond the defender's space, subject to restrictions. |

Under §12.3 a declared capability succeeds when a d6 result is **at most** its
printed threshold. The action requires an army in the leader's space, except
that a lone leader may try W. Faction leaders cannot use these capabilities
with exclusively RED or WHITE armies. An initial 6 fails and triggers a second
roll: 1–2 alternate state, 3–5 no further effect, 6 death. Multi-space attack
coordination needs a leader and an army in one participating attacking space
but has no W/P/R/C/E roll. Only one leader per space can use capabilities in
one active player's round; a leader that participates in combat cannot use a
capability in another combat during that round (§12.1).

§12.8 makes these five thresholds an **optional module** replacing only the
counter's generic capability rating. Keep the counter rating for movement
allowance and for purchase cost. The portrait code controls entry: P purchase,
C when faction controlled, V variable, `XX` year through AC, `nc` informational
only. Do not use W/P/R/C/E as movement or purchase values. The optional rule
does not change AC deck membership or the printed special rules.

## Card-face special rules and cross-references

The card-face references below are additional to the five thresholds. They
must be implemented through the corresponding rule module; a biography's
historical claims are flavor unless the card prints a gameplay instruction.

| Leader(s) | Card instruction / implication | Rulebook |
| --- | --- | --- |
| Kappel | Coffin alternate state; Socialist Revolutionary behavior. | §12.71, §13.6 |
| Makhno | Cavalry surprise; special faction activation. | §8.422, §7.25 |
| von der Goltz | May become Green; VDG rules. | §12.71, §13.1 |
| Brusilov | May switch to WHITE in alternate state. | §12.71 |
| Budyenny, Ghai-Khan, Krasnov, Wrangel | Cavalry surprise capability. | §8.422 |
| Lenin | Leader loss, wounded state, death effect. He begins wounded per §12.71. | §12.5, §12.71, §11.3 |
| Trotsky | Unit repair, propaganda, death, rail movement. | §7.32, §7.33, §11.3, §12.6 |
| Belsky, Koshelev | Printed text allows commanding any WHITE units; no camp means In Fighting does not affect them. | Card faces; §13.5 |
| Bogayevsky, Krasnov | Shared Don Cossack non-cooperation alternate state; recovery of one also recovers the other. | §12.71 |
| Denikin, Kolchak | IP purchase modifiers; Kolchak also has a drug-use alternate state. | §11.52; Kolchak §12.71 |
| Gajda | Putsch. | §13.71 |
| Mai-Maevski | Debauchery alternate state. | §12.71 |
| Tsar Nicholas II | RS bonus, captured state and execution/rescue rules. | §11.4, §12.71, §13.1 |
| Wrangel | Repair, propaganda and WHITE Tide in addition to cavalry surprise. | §7.32, §7.33, §13.9 |
| Yudenich | Baltic Sea rule. | §13.42 |

The FAQ is the sole correction authority selected for implementation. Its
leader recovery clarification agrees with Rulebook §12.73: recover from an
alternate or inactive state on **1 or 6** in the Logistics event segment.
The FAQ's Krasnov clarification must be applied to cavalry surprise even
though the card only cites §8.422.

## Source-identification cautions

- `LC-Red-Satlin.png` prints **Stalin**; `LC-Red-Stalin.png` prints **Zhukov**.
  The file stems are source IDs, not reliable displayed names.
- `LC-Wh-Reenov.png` prints **Ivano-Reenov**. The Rulebook roster uses
  “Ivano-Rinvo”; follow the card face for the displayed name.
- `LC-Wh-Archduke.png` is the alternate face of `LC-Brn-Archduke.png`; it is
  indexed but not added as a second playable leader.
- The Rulebook roster contains spelling and generic-rating differences. §12.8
  expressly makes the card-face W/P/R/C/E values authoritative for the
  optional leader-card procedure. Counter values remain authoritative for
  movement and purchase.

## Complete mechanical transcription

Each row below has a direct image path in `data/verified-leaders.json`. Values
were visually checked in three contact sheets against the original 45 images.

<!-- LEADER_TABLE_START -->
| Card ID | Printed name | Affiliation | W | P | R | C | E | Printed references |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `lc-brn-anselme` | [d’Anselme](../../assets/cards/leader/LC-Brn-Anselme.png) | France | 2 | 1 | 1 | 2 | 1 |  |
| `lc-brn-archduke` | [Archduke Wilhelm](../../assets/cards/leader/LC-Brn-Archduke.png) | Ukraine | 2 | 1 | 2 | 1 | 1 |  |
| `lc-brn-eichhorn` | [Eichhorn](../../assets/cards/leader/LC-Brn-Eichhorn.png) | Central Powers | 2 | 2 | 3 | 2 | 2 |  |
| `lc-brn-graves` | [Graves](../../assets/cards/leader/LC-Brn-Graves.png) | USA | 3 | 1 | 3 | 3 | 1 |  |
| `lc-brn-haller` | [Haller](../../assets/cards/leader/LC-Brn-Haller.png) | Poland | 3 | 3 | 3 | 4 | 1 |  |
| `lc-brn-ironside` | [Ironside](../../assets/cards/leader/LC-Brn-Ironside.png) | Britain | 3 | 2 | 3 | 2 | 2 |  |
| `lc-brn-kappel` | [Kappel](../../assets/cards/leader/LC-Brn-Kappel.png) | Soc Rev/WHITEs | 3 | 4 | 3 | 3 | 4 | 12.71, 13.6 |
| `lc-brn-makhno` | [Makhno](../../assets/cards/leader/LC-Brn-Makhno.png) | Makhno | 5 | 5 | 3 | 3 | 5 | 8.422, 7.25 |
| `lc-brn-mannerheim` | [Mannerheim](../../assets/cards/leader/LC-Brn-Mannerheim.png) | Finland | 3 | 3 | 3 | 3 | 3 |  |
| `lc-brn-pavlenko` | [Omelianovych-Pavlenko](../../assets/cards/leader/LC-Brn-Pavlenko.png) | West Ukraine | 4 | 2 | 3 | 3 | 2 |  |
| `lc-brn-petliura` | [Petliura](../../assets/cards/leader/LC-Brn-Petliura.png) | Ukraine | 2 | 1 | 2 | 2 | 1 |  |
| `lc-brn-pilsudski` | [Pilsudski](../../assets/cards/leader/LC-Brn-Pilsudski.png) | Poland | 3 | 3 | 4 | 4 | 3 |  |
| `lc-brn-syrovy` | [Syrovy](../../assets/cards/leader/LC-Brn-Syrovy.png) | Czech Legion | 3 | 3 | 4 | 3 | 3 |  |
| `lc-brn-vdgoltz` | [von der Goltz](../../assets/cards/leader/LC-Brn-vdGoltz.png) | Whites/Green | 2 | 2 | 2 | 2 | 2 | 12.71, 13.1 |
| `lc-red-antonov` | [Antonov-Ovseyenko](../../assets/cards/leader/LC-Red-Antonov.png) | Trotsky | 3 | 3 | 3 | 3 | 3 |  |
| `lc-red-blyukher` | [Blyukher](../../assets/cards/leader/LC-Red-Blyukher.png) | — | 3 | 5 | 4 | 3 | 5 |  |
| `lc-red-brusilov` | [Brusilov](../../assets/cards/leader/LC-Red-Brusilov.png) | — | 4 | 4 | 4 | 4 | 3 | 12.71 |
| `lc-red-budyenny` | [Budyenny](../../assets/cards/leader/LC-Red-Budyenny.png) | Stalin | 4 | 5 | 4 | 4 | 5 | 8.422 |
| `lc-red-egorov` | [Egorov](../../assets/cards/leader/LC-Red-Egorov.png) | Stalin | 2 | 2 | 3 | 2 | 2 |  |
| `lc-red-frunze` | [Frunze](../../assets/cards/leader/LC-Red-Frunze.png) | Stalin | 3 | 4 | 2 | 3 | 4 |  |
| `lc-red-gaikhan` | [Ghai-Khan](../../assets/cards/leader/LC-Red-GaiKhan.png) | Trotsky | 3 | 5 | 4 | 3 | 5 | 8.422 |
| `lc-red-lenin` | [Lenin](../../assets/cards/leader/LC-Red-Lenin.png) | — | 2 | 1 | 1 | 2 | 1 | 12.5, 12.71, 11.3 |
| `lc-red-mironov` | [Mironov](../../assets/cards/leader/LC-Red-Mironov.png) | — | 3 | 3 | 2 | 3 | 3 |  |
| `lc-red-satlin` | [Stalin](../../assets/cards/leader/LC-Red-Satlin.png) | Stalin | 2 | 1 | 2 | 3 | 1 |  |
| `lc-red-stalin` | [Zhukov](../../assets/cards/leader/LC-Red-Stalin.png) | Stalin | 2 | 2 | 2 | 4 | 2 |  |
| `lc-red-trotsky` | [Trotsky](../../assets/cards/leader/LC-Red-Trotsky.png) | Trotsky | 3 | 4 | 4 | 4 | 3 | 7.32, 7.33, 11.3, 12.6 |
| `lc-red-tuhkachevsky` | [Tukhachevsky](../../assets/cards/leader/LC-Red-Tuhkachevsky.png) | Trotsky | 2 | 4 | 3 | 3 | 4 |  |
| `lc-red-vatzetis` | [Vatzetis](../../assets/cards/leader/LC-Red-Vatzetis.png) | Trotsky | 2 | 3 | 3 | 4 | 2 |  |
| `lc-red-voroshilov` | [Voroshilov](../../assets/cards/leader/LC-Red-Voroshilov.png) | Stalin | 2 | 1 | 2 | 2 | 1 |  |
| `lc-wh-archduke` | [Archduke Wilhelm](../../assets/cards/leader/LC-Wh-Archduke.png) | Ukraine | 2 | 1 | 2 | 1 | 1 |  |
| `lc-wh-belsky` | [Belsky](../../assets/cards/leader/LC-Wh-Belsky.png) | WHITEs | 3 | 3 | 3 | 3 | 3 |  |
| `lc-wh-bogo` | [Bogayevsky](../../assets/cards/leader/LC-Wh-Bogo.png) | Don Cossacks | 2 | 3 | 3 | 2 | 3 | 12.71 |
| `lc-wh-denikin` | [Denikin](../../assets/cards/leader/LC-Wh-Denikin.png) | AFSR | 4 | 3 | 4 | 4 | 3 | 11.52 |
| `lc-wh-dutov` | [Dutov](../../assets/cards/leader/LC-Wh-Dutov.png) | Siberian Cossacks | 2 | 3 | 3 | 2 | 3 |  |
| `lc-wh-gadja` | [Gajda](../../assets/cards/leader/LC-Wh-Gadja.png) | Siberian | 3 | 2 | 3 | 3 | 2 | 13.71 |
| `lc-wh-khanzin` | [Khanzhin](../../assets/cards/leader/LC-Wh-Khanzin.png) | Siberian | 3 | 4 | 3 | 4 | 4 |  |
| `lc-wh-kolchak` | [Kolchak](../../assets/cards/leader/LC-Wh-Kolchak.png) | Siberian | 2 | 2 | 2 | 2 | 1 | 12.71, 11.52 |
| `lc-wh-koshelev` | [Koshelev](../../assets/cards/leader/LC-Wh-Koshelev.png) | WHITEs | 2 | 2 | 2 | 2 | 2 |  |
| `lc-wh-krasnov` | [Krasnov](../../assets/cards/leader/LC-Wh-Krasnov.png) | Don Cossacks | 3 | 4 | 3 | 3 | 4 | 8.422, 12.71 |
| `lc-wh-mmaevski` | [Mai-Maevski](../../assets/cards/leader/LC-Wh-MMaevski.png) | AFSR | 3 | 3 | 3 | 4 | 4 | 12.71 |
| `lc-wh-reenov` | [Ivano-Reenov](../../assets/cards/leader/LC-Wh-Reenov.png) | Siberian Cossacks | 2 | 2 | 1 | 1 | 2 |  |
| `lc-wh-tokmakov` | [Tokmakov](../../assets/cards/leader/LC-Wh-Tokmakov.png) | Insurrectionist | 2 | 3 | 3 | 4 | 3 |  |
| `lc-wh-tsar` | [Tsar Nicholas II](../../assets/cards/leader/LC-Wh-Tsar.png) | WHITEs | 2 | 1 | 1 | 2 | 1 | 11.4, 12.71, 13.1 |
| `lc-wh-wrangel` | [Wrangel](../../assets/cards/leader/LC-Wh-Wrangel.png) | AFSR | 4 | 5 | 4 | 4 | 5 | 7.32, 8.422, 7.33, 13.9 |
| `lc-wh-yudenich` | [Yudenich](../../assets/cards/leader/LC-Wh-Yudenich.png) | North | 3 | 2 | 3 | 4 | 2 | 13.42 |
<!-- LEADER_TABLE_END -->
