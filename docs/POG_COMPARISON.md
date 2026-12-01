# ToC v2.3 compared with the local Paths of Glory RTT module

The designer explicitly identifies PoG as an influence (Rulebook PDF p.3),
and both games use card-driven, point-to-point operations. Implement behavior
that is truly identical by following the local PoG functions and testing
equivalence. Historical rules and static data differ. This comparison uses the local PoG `rules.js`, `data.js`, `play.js`,
`layout.js`, and CSV sources, plus ToC's 2020 living rules and Vassal build.

| Layer | What can be reused | ToC-specific work and source |
|---|---|---|
| RTT contract | PoG's `setup/view/action`, scenario/role exports, logging, undo, hidden-information view handling and state-machine idioms. See [PoG rules.js](../../paths-of-glory/rules.js) and [protocol guide](../../paths-of-glory/MODULE_SERVER_PROTOCOL.md). | Roles RED/WHITE, 16-turn ToC setup, phases and victory; see [ToC §5](rules/source-text/rulebook.md#pdf-page-9), [§14](rules/source-text/supplement.md#pdf-page-3). |
| Data pipeline | PoG's [`csv/spaces.csv`](../../paths-of-glory/csv/spaces.csv), [`edges.csv`](../../paths-of-glory/csv/edges.csv), [`pieces.csv`](../../paths-of-glory/csv/pieces.csv), [`cards.csv`](../../paths-of-glory/csv/cards.csv) and `data.js` form a sound schema pattern. | Create a ToC generator and separate IDs for 308 zones, rail/Road1/Road2 and special links, 18 factions, leaders, special assets, 110 AC/66 PC. Vassal polygons are not adjacency. |
| UI layout | Map background plus positioned pieces/cards, responsive event hooks and action transmission in [PoG play.js](../../paths-of-glory/play.js), [layout.js](../../paths-of-glory/layout.js), and CSS. | Different 6675×5175 map and 308 hit polygons; political boxes, faction table, PITs, RC/VP tracks, force pools, optional leader cards. |
| Card cycle | Separate hands/decks/discards/removed and event/operations/SR/RS choice can follow PoG's architecture. | ToC has 1918/1919/1920 deck injection, turn 1-9 political bids, 66 shared PCs, Bluff/Influence cards, different removal/prerequisite/last-round rules. See [§§5-6](rules/source-text/rulebook.md#pdf-page-9), [§15.1](rules/source-text/supplement.md#pdf-page-7), [FAQ p.7](rules/source-text/errata-faq.md#pdf-page-7). |
| Operations | Space activation, movement then combat, CRT-driven combat and supply search can reuse algorithm shapes. | ToC rail/Road1/Road2, seasonal mud, WHITE link-up, leaders, special assets, region/neutral restrictions, limited supply, RC replacement “faucets”, and Civil War-specific faction rules require new predicates. See [§§7-13](rules/source-text/rulebook.md#pdf-page-12). |
| Political/national state | PoG's event state and neutral-entry pattern can suggest storage and undo boundaries. | ToC's political phase, faction control markers/IPs, 18 faction-specific deployment and conquest rules, four PITs, Major Power withdrawals and in-fighting are new state machines. See [§15](rules/source-text/supplement.md#pdf-page-7), [§13.5](rules/source-text/rulebook.md#pdf-page-30). |
| Victory | Existing RTT `finish` flow and deterministic dice handling can be reused. | ToC VP differential, event awards, 5-35-5 sudden death, special Moskva/Petrograd and RED VC victories, turn-16 conditions. See [§14.3](rules/source-text/supplement.md#pdf-page-6). |

## Do not copy these PoG rule assumptions

- PoG's AP/CP war commitment, mandatory offensives, forts/trenches and war
  status are not substitutes for ToC's RED/WHITE political phase, RC/PITs and
  in-fighting. See [PoG rules.js](../../paths-of-glory/rules.js) and [ToC
  Rulebook §5](rules/source-text/rulebook.md#pdf-page-9).
- PoG's two-sided space control bitfield cannot by itself represent neutral,
  faction and conquered-region states in ToC.
- A PoG adjacency record cannot be imported: ToC needs typed rail/Road1/Road2
  edges and possible sea/box/region conditions. ToC currently has 356
  visually confirmed edges with evidence crops; all-neighbor completeness is
  still under review.
- A PoG card event key should not be assigned from card number alone: ToC
  R/W/PC/leader decks have distinct IDs, and FAQ p.7 alters multiple effects.

The ToC source and PoG source versions remain separate directories. Port
identical utilities and state-machine patterns function by function with
equivalence tests; put only ToC-specific behavior into new rule modules. The
source precedence and full-campaign test plan are in [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).
