# ToC test coverage audit

Static audit: **PASS**.
Module families: 25/25; test files: 23; explicitly declared tests: 278; per-face generated cases: 221.
Action effect predictions: 110/110, complete IDs and schema: yes.
Action effect families with state assertions: 31/31.
FAQ semantic scenarios: 18; all correction groups have an exact test ID: yes.
Skipped/todo/only files: none.
Missing module families: none.

| Module family | Test file | Target |
|---|---|---|
| PoG utilities | `test/pog-core.test.cjs` | `lib/pog-core.js` |
| paper map and movement | `test/map.test.cjs` | `lib/map.js` |
| generated rules data | `test/data.test.cjs` | `data.js` |
| politics | `test/politics.test.cjs` | `lib/politics.js` |
| factions | `test/factions.test.cjs` | `lib/factions.js` |
| cards and individual faces | `test/cards.test.cjs` | `lib/cards.js` |
| 110 action-event effects | `test/action-events.test.cjs` | `lib/action-events.js` |
| FAQ semantic scenarios | `test/faq-semantics.test.cjs` | `lib/logistics.js` |
| RTT event integration | `test/event-integration.test.cjs` | `rules.js` |
| campaign OPS, SR, RS and event choices | `test/campaign-interactions.test.cjs` | `rules.js` |
| campaign action engine | `test/campaign-interactions.test.cjs` | `lib/campaign-actions.js` |
| paper map authority and remaining campaign gaps | `test/full-campaign-gaps.test.cjs` | `data/map-authority.json` |
| political choice interactions | `test/full-campaign-gaps.test.cjs` | `lib/political-choices.js` |
| complete-game playtest and replay | `test/playtest-machine.test.cjs` | `tools/playtest-machine.cjs` |
| FAQ and optional rule interactions | `test/campaign-faq-options.test.cjs` | `rules.js` |
| 16-turn military action trace | `test/campaign-military-trace.test.cjs` | `rules.js` |
| combat | `test/combat.test.cjs` | `lib/combat.js` |
| logistics | `test/logistics.test.cjs` | `lib/logistics.js` |
| victory | `test/victory.test.cjs` | `lib/victory.js` |
| options | `test/options.test.cjs` | `lib/options.js` |
| RTT server contract | `test/rtt.test.cjs` | `rules.js` |
| 16-turn campaign | `test/campaign.test.cjs` | `rules.js` |
| client and deployment | `test/client.test.cjs` | `play.html` |
| Vassal setup parser | `test/vassal-setup.test.cjs` | `tools/parse-vassal-setup.cjs` |
| source authority | `test/source-policy.test.cjs` | `data/rule-matrix.json` |
