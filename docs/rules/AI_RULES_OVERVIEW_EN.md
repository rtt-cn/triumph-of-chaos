# Triumph of Chaos v2.3: AI implementation rules guide

This is the navigation and implementation layer for the **complete** page-indexed
English text appended to `AI_RULES_EN.md`. The source PDFs are in `sources/pdf/`.
Use printed rule numbers plus exact **PDF page** numbers. Tables, diagrams, card
faces, and the image-only playaids must be checked visually before encoding a
numeric result. The four source texts are indexed in `data/pdf_pages.csv`; the
numbered rules are indexed in `data/rule_sections.csv`. A rendered-page OCR
backup under `docs/rules/ocr-backup/` catches some text embedded in figures;
it is lower fidelity. The visually checked CP-withdrawal table is transcribed
in `docs/rules/ERRATA_SUMMARY.md`; the scanned combat and SR aid tables are
visually transcribed in `docs/rules/PLAYAIDS_TABLES.md`.

## Authority and version

The supplied Rulebook is v2.3 (20 May 2020), Supplement and playaids are
v2.3p, and Errata/FAQ is dated 20 May 2020. The publisher currently labels
these as its latest rulebook, supplement, playaids, and errata. The Rulebook
introduction says Rulebook and Supplement outrank cards, counters, aids, and
the map. Apply explicit Errata/FAQ corrections where they conflict with those
books; keep unresolved conflicts in `docs/HUMAN_REVIEW.md`.

Core references: [Rulebook PDF p.2](source-text/rulebook.md#pdf-page-2),
[Supplement PDF p.2](source-text/supplement.md#pdf-page-2),
[Errata PDF pp.1-7](source-text/errata-faq.md#pdf-page-1).

## Game model and setup

- Two sides: RED and WHITE. The campaign spans **16 turns** from Summer 1918
  through Winter 1921. Turn 1 starts with five action rounds. The 1918 intro
  scenario spans turns 1-3 and uses only the 1918 AC decks.
- The map is a point-to-point graph. Spaces, larger boxes, sea zones, ports,
  rail, Road 1 and Road 2 connections, regions, victory cities (VC), resource
  centers (RC), and supply sources have different rule functions. Vassal gives
  308 named hit polygons but **no verified movement-edge list**. See
  `docs/map/VASSAL_MAP_ANALYSIS.md` before implementing movement.
- Campaign initial RC totals are **RED 8, WHITE 7**. RED and WHITE initial VC
  marker values are 9 and 10, respectively, but victory scoring depends on
  current control and Socialist Revolutionary allegiance. Do not infer all
  space control only from those counters. Use the complete placement list in
  Supplement pp.3-4, together with map flags and the setup save after decoding.
- The 18 factions comprise eight republics (Astrakhan, Belarus, Khiva,
  Makhno, Transcaucasia, Turkistan, Ukraine, West Ukraine), five countries
  (Estonia, Finland, Latvia, Lithuania, Poland), and five major powers
  (Britain, Central Powers, Czech Legion, France, USA). Their units are not
  automatically included in the terms RED/WHITE forces. Model allegiance,
  deployment, restrictions, withdrawal, and conquest separately.

Sources: [Rulebook §§3-4, PDF pp.4-9](source-text/rulebook.md#pdf-page-4),
[Supplement §§14.1-14.2, PDF pp.3-5](source-text/supplement.md#pdf-page-3),
[Supplement §§15.2-15.5, PDF pp.12-27](source-text/supplement.md#pdf-page-12),
[Errata PDF pp.1,3](source-text/errata-faq.md#pdf-page-1).

## Turn and card flow

| Turn | Season | Hand size | Action rounds | Political phase |
|---:|---|---:|---:|---|
| 1 | 1918 Summer 1 | 7 | 5 | yes |
| 2 | 1918 Summer 2 | 8 | 6 | yes |
| 3 | 1918 Fall | 8 | 6 | yes |
| 4 | 1919 Winter | 7 | 5 | yes |
| 5 | 1919 Spring 1 | 8 | 6 | yes |
| 6 | 1919 Spring 2 | 8 | 6 | yes |
| 7 | 1919 Summer 1 | 9 | 7 | yes |
| 8 | 1919 Summer 2 | 9 | 7 | yes |
| 9 | 1919 Fall | 9 | 7 | yes |
| 10 | 1920 Winter | 6 | 5 | no |
| 11 | 1920 Spring 1 | 7 | 6 | no |
| 12 | 1920 Spring 2 | 8 | 7 | no |
| 13 | 1920 Summer 1 | 8 | 7 | no |
| 14 | 1920 Summer 2 | 8 | 7 | no |
| 15 | 1920 Fall | 8 | 7 | no |
| 16 | 1921 Winter | 6 | 5 | no |

Each turn executes **Preparation → Political (turns 1-9) → Action → Logistics**.
Preparation draws each side up to hand size from its currently eligible AC
deck, rolls Spring 2 weather (mud on 1-2) and draws any triggered in-fighting
chits. Saveable hand cards persist. The 1919 AC set joins the reshuffled deck
on turn 4 and 1920 set on turn 10; ordinary exhaustion can also cause a
reshuffle. Only events with an asterisk remove the AC. Discards are public;
hands remain secret. A lack of cards can force Special Actions.

**Numbering conflict:** one Rulebook turn-chart note identifies political-only
Bluff/Influence as AC 54/55, matching the Vassal images. Several paragraphs
in Rulebook/Supplement say 53/54, while AC 53 is a normal event card in each
Vassal deck. The implementation should provisionally identify them by card
title/image (54 Bluff, 55 Influence), pending human confirmation. Both are
outside normal hand size and are set aside after politics.

Sources: [Rulebook §§5-6, PDF pp.9-12](source-text/rulebook.md#pdf-page-9),
[Supplement §15.11, PDF p.7](source-text/supplement.md#pdf-page-7),
[Vassal card inventory](../../data/vassal_card_slots.csv).

## Political phase (turns 1-9)

1. Both sides secretly place **one AC into each** of RED, WHITE, and OTHER
   political boxes. Bluff and Influence may be among them.
2. Resolve the boxes in RED, WHITE, OTHER order. Their PC pools are numbered
   **1-22**, **23-44**, and **45-66**. Combined AC values determine the number
   of PCs; the bidding differential determines who chooses versus draws
   randomly. Consult the printed Political Card Generation Chart for the
   exact lookup, including ties and the variable Influence value.
3. Reveal and resolve generated PCs and their additional effects. Sum RED and
   WHITE influence points separately for each faction, then move its control
   marker by the net value. Clear temporary IP counters after adjustment.
4. Deploy newly controlled faction forces under that faction's rule. Discard
   allocated ordinary ACs; set Bluff and Influence aside. PC discards are not
   returned until PC 66 or an insufficient PC pool triggers the global
   reshuffle. At the end of turn 9, resolve still neutral factions by the
   special die procedure.

Faction control also changes RCs, RS bonuses, supply, VCs, movement rights,
political involvement tracks (PITs), conquest, and major power withdrawal.
The PITs are Socialist Revolutionaries, Poland, Ukraine, and Japan. Their
triggers, modifiers, terminal states, and no-backsliding rules are separate
from the ordinary faction control markers.

Sources: [Rulebook §5.2, PDF p.10](source-text/rulebook.md#pdf-page-10),
[Supplement §§15.1-15.28, PDF pp.7-17](source-text/supplement.md#pdf-page-7),
[Supplement §§15.3-15.6, PDF pp.17-28](source-text/supplement.md#pdf-page-17),
[Errata PDF pp.4-7](source-text/errata-faq.md#pdf-page-4).

## Action phase

WHITE acts first in every action round, then RED. Each may play an AC or take
a Special Action. A played AC has **one** use: event, replacements (RS),
strategic redeployment (SR), or operations/activations. Card Value determines
the activation count or RS; the SR chart maps CV to SR allowance. The same
card cannot pay for multiple modes. Activations select friendly spaces for
either movement or combat; movement is resolved before combat. Out-of-supply
activation charges per unit. Reinforcement, replacement and SR card plays
cannot occur in consecutive action rounds for the same side (§6.24). Events
and prerequisites require card-specific data, not a generic card handler.

Sources: [Rulebook §§6.1-6.24, PDF pp.11-12](source-text/rulebook.md#pdf-page-11),
[Rulebook §7.3, PDF p.14](source-text/rulebook.md#pdf-page-14),
[card image/OCR index](../cards/ocr-candidates.md).

## Operational subsystems

The following references are the complete executable rule specification. Each
subrule and exception must be transcribed into a testable decision table before
enabling that subsystem; a PoG rule with the same name is not authority here.

| ToC subsystem | Required distinctions | Primary source |
|---|---|---|
| Movement, activation, stacking | Rail vs Road 1 vs Road 2, seasonal/supply effects, neutral borders, regional WHITE link-up, Special Actions | [Rulebook §§7.1-7.7, pp.12-15](source-text/rulebook.md#pdf-page-12); [Errata p.1](source-text/errata-faq.md#pdf-page-1) |
| Combat | declaration, special assets, leaders, CRT, DRM/column shifts, losses, retreats, advance, terrain/weather/supply | [Rulebook §§8.1-8.9, pp.15-20](source-text/rulebook.md#pdf-page-15); [playaids pp.1-2](source-text/playaids.md#pdf-page-1) |
| Strategic redeployment | CV conversion, on-map rail routes, off-map reserve, faction restrictions | [Rulebook §§9.1-9.3, p.20](source-text/rulebook.md#pdf-page-20) |
| Supply/attrition | sources, full/limited/out-of-supply, control markers, simultaneous attrition and control check | [Rulebook §§10.1-10.6, pp.21-22](source-text/rulebook.md#pdf-page-21); [Errata p.1](source-text/errata-faq.md#pdf-page-1) |
| Reinforcement/replacement | arrival permissions, RS sources, RC capacity, bonus RS, repairs/builds, leader/IP purchases, corruption | [Rulebook §§11.1-11.5, pp.22-25](source-text/rulebook.md#pdf-page-22); [Errata pp.1-2](source-text/errata-faq.md#pdf-page-1) |
| Leaders | rating, withdrawal/pursuit/reinforce abilities, purchase, loss VP, alternative states, recovery, optional LC deck | [Rulebook §§12.1-12.8, pp.25-27](source-text/rulebook.md#pdf-page-25); [Errata pp.1-2](source-text/errata-faq.md#pdf-page-1) |
| Civil-war exceptions | WHITE/RED/other special forces, Far East, in-fighting, Socialist Revolutionaries, geography and special card clarifications | [Rulebook §§13.1-13.9, pp.27-33](source-text/rulebook.md#pdf-page-27); [Errata pp.2-3](source-text/errata-faq.md#pdf-page-2) |

## Logistics and victory

Resolve Logistics in the printed order: major power withdrawals, attrition
and space-control check, faction conquest, WHITE link-up, VPs and in-fighting,
automatic victory, RS expenditure, then wrap-up (end in-fighting, PITs, 1920
Far East withdrawal, Green/Insurrection elimination, leader recovery, Moskva
bombing, Polish peace). Several rolls and values have errata; consult the
dated FAQ when implementing each step. The corrected leader recovery roll is
**natural 1 or 6**. Green units/leaders leave on 1-2; Insurrection Armies
leave on 1 unless occupying a VC. Beginning first 1920 turn, a 1 on the Far
East withdrawal roll removes the specified Japanese, Chinese, and RED
Mongolian armies.

Campaign VPs include VC differential, conquered republics, major-power army
losses on withdrawal, violated in-fighting chits, own leader loss, WHITE
link-up, and specified events. Early victory has distinct conditions for
5 enemy home VCs / 35 VP with a success die roll, WHITE control of Moskva or
Petrograd, and RED occupation of both home-region sets. A natural 1 never
wins. At the **end of turn 16**, RED wins only if the stated Polish-peace or
Polish VC condition, both Ukrainian VCs, and Omsk plus Sevastopol all hold;
otherwise WHITE wins. Preserve the full text for exceptions and the order of
automatic victory tests.

Sources: [Rulebook §5.4, PDF p.11](source-text/rulebook.md#pdf-page-11),
[Supplement §14.3, PDF pp.6-7](source-text/supplement.md#pdf-page-6),
[Errata PDF pp.1,4-6](source-text/errata-faq.md#pdf-page-1).

## Implementation data contracts

Keep source attribution on **every** manually entered rule datum:

```text
space: { id, name, zone_polygon, anchor, region, terrain, vc, rc,
         supply_source, port, map_source, rule_refs[] }
edge:  { from, to, type: rail|road1|road2|sea|special,
         movement_conditions[], sr_allowed, source_crop, review_status }
unit:  { id, camp, faction, type, full_stats, reduced_stats,
         home_region, special_tags[], image_front, image_back, rule_refs[] }
card:  { id, deck, era, value, title, prerequisites[], event_steps[],
         remove_after_event, image, OCR_candidate, text_review_status,
         errata_refs[] }
rule:  { id, phase, predicate, effect, priority, source_pdf_page,
         source_section, errata_override, test_case_id }
```

PoG's `rules.js` state machine and RTT server contract can be reused as a
software pattern. ToC's political, faction, leader, special asset, Far East,
and victory procedures require ToC-specific state and actions. See
`docs/POG_COMPARISON.md` and `docs/DEVELOPMENT_PLAN.md`.
