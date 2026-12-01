# Player-aid visual transcription (v2.3p)

The two playaids are image-only PDF pages; generic OCR is incomplete. These
core charts were transcribed by visual inspection of [page 1](playaid-page1.png)
and [page 2](playaid-page2.png). The original in `sources/pdf/` remains the
authority for small print and all unlisted material. Cross-check the Rulebook
and dated FAQ before coding; the Rulebook says books outrank aids.

## Page 1: combat

Combat order: declaration (one space at a time), special assets, leader
withdrawal/pursuit/reinforce, DRM determination, simultaneous fire unless
surprise, then victory, losses (defender first), leader counterattack, retreat,
advance and counterattack. A leader may use capabilities only once per side's
action round.

**Army Combat Table**: rows are die, columns are friendly combat strength;
cells are enemy loss factors. A dash means no loss.

| d6 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 9 | 12 | 15 | 17+ |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | - | - | 1 | 1 | 2 | 2 | 3 | 3 | 4 | 4 | 4 |
| 2 | - | 1 | 1 | 2 | 2 | 3 | 3 | 4 | 4 | 5 | 5 |
| 3 | 1 | 1 | 2 | 2 | 3 | 3 | 4 | 4 | 5 | 5 | 6 |
| 4 | 1 | 1 | 2 | 3 | 3 | 4 | 4 | 5 | 5 | 6 | 7 |
| 5 | 1 | 2 | 3 | 3 | 4 | 4 | 5 | 5 | 6 | 7 | 8 |
| 6 | 1 | 2 | 3 | 4 | 4 | 5 | 5 | 6 | 6 | 7 | 9 |

**Corps Combat Table**:

| d6 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7+ |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | - | - | - | 1 | 1 | 1 | 1 | 1 |
| 2 | - | - | 1 | 1 | 1 | 1 | 2 | 2 |
| 3 | - | - | 1 | 1 | 1 | 2 | 2 | 3 |
| 4 | - | 1 | 1 | 1 | 2 | 2 | 2 | 3 |
| 5 | 1 | 1 | 1 | 2 | 2 | 2 | 3 | 3 |
| 6 | 1 | 1 | 2 | 2 | 2 | 3 | 3 | 4 |

Combat modifiers printed on the aid: +1 to either side for superior
leadership, most elite steps and most special assets; -1 to either side if
more than one camp/faction participates; +1 WHITE for Kappel's Coffin;
+1 attacker if defender fails withdrawal; +1 defender for successful
reinforcement or forest; +2 defender in specified VCs. Compare both sides'
modifier totals. Differential 0 gives no die modifier, 1 gives higher side
+1, 2 gives higher side +1 **or** lower side -1, 3 gives higher +1 and lower
-1.

Column shifts: 1 attacker-left for defender in marsh, river, mountain,
desert or fortress; 1 attacker-left for limited supply; 2 attacker-left for
out of supply; 1 defender-left if defender out of supply; 1 defender-right
for fortress. Shifts accumulate but only one negative terrain shift counts;
negative shift requires at least half of steps subject to that condition;
attacker maximum is 2 left shifts. Inspect Rulebook §8 and FAQ before
encoding the exact limited-supply season condition.

Cancel Retreat requires an elite unit and at least two friendly steps. Its
d6 outcomes are: 1-3 cancel and lose one extra step; 4-5 retreat; 6 retreat
and lose one extra step. Printed DRMs: -2 fortress, -1 mountain/swamp,
-1 defending Czech, -1 attempting stack with a rating-4 leader,
+1 subject to in-fighting, +1 enemy captured a friendly home VC this turn,
+2 clear space (maximum modifier magnitude 2).

Special-asset surprise requires the attacker to have **more** assets than
defender (FAQ p.1 confirms the aid): 1-4 fire first; 5 no surprise and lose
attacker asset; 6 debacle, defender fires first. Cavalry surprise requires
no mud, clear defender terrain, no river crossing penalty, more cavalry steps
and a cavalry leader; same 1-4 success, 5 attacker loses cavalry step,
6 defender fires first. Printed DRMs: -1 Wrangel/Budyenny, -1 if attacker
has a special asset deployed.

## Page 2: other tables

**Strategic Redeployment vs Card Value**:

| CV | Maximum type and number of forces |
|---:|---|
| 2 | 2 corps |
| 3 | 3 corps, or 1 leader, or 1 army |
| 4 | 4 corps, or 1 leader and 1 army |
| 5 | 5 corps, or 1 leader, 1 army and 1 corps |

**Port Corruption**: d6 1-5 no effect, 6 lose 1 RS, 7+ lose 2 RS.
Add +1 at Vladivostok (+2 if Kolchak is in an inactive state).

**Stacking**: a space holds at most three units including at most two armies;
a box holds at most five units including at most three armies. Leaders,
the IGSR Train and information counters do not count. Check stacking after
movement, combat retreat and advance.

**Leader special result** when a 6 is rolled: 1-2 flip leader to back side,
3-5 no effect, 6 death/removal (and a stacked friendly leader is required
for the death outcome). The printed page also has WHITE/RED in-fighting
tables, replacement constraints/bonuses, turn-sequence reminders and a small
copy of the CP-withdrawal table. Use [page 2](playaid-page2.png), the complete
Rulebook sections, and [FAQ p.6 transcription](ERRATA_SUMMARY.md) for those
detailed rules.
