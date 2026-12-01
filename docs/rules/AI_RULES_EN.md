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


# Complete source text and page index

The following source appendices retain every extracted PDF page in order.
The appendix for playaids is unverified OCR. Text in an image, chart,
or graphic may be missed by extraction; consult the corresponding PDF.


## Source appendix: Rulebook

# ToCv2 Rulebook MAY 2020 v2.3.pdf

Source PDF: `sources/pdf/ToCv2 Rulebook MAY 2020 v2.3.pdf`

Each `### PDF page N` heading gives the exact PDF page index (one-based).
Printed page numbers may differ. Text is mechanically extracted; tables and
two-column layout require comparison with the PDF before implementation.

### PDF page 1

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:1 
 
 
 
 
 
 
 
 
 
 
 
Rulebook v 2.3
```

### PDF page 2

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:2 
  
Table of Contents 
 
Rulebook 
1.0 Introduction (p3) 
 
2.0 Credits (p3)   
 
3.0 Components (p4): 3.1 Game Map 3.2 Forces and Leaders. 3.3 Info Counters. 3.4 Political Cards 3.5 Action Cards  
 
4.0 Definitions (p8) 
 
5.0 Turn Sequence (p9) 5.1 Prep 5.2 Political Phase. 5.3 Action Phase. 5.4 Logistics Phase 
 
6.0 Action Phase (p11) 6.1Sequence 6.2 Action Cards. 
 
7.0 Movement (p12) 7.1 General Rules 7.2 Activation of Spaces 7.3 Special Actions 7.4 Stacking Limits 7.5 Seasonal 7.6 Supply 7.7 Neutral 
 
8.0 Combat (p15) 8.1 General 8.2 Sequence 8.3 Mods and Column Shifts 8.4 Resolution 8.5 Losses 8.6 Retreats 8.7 Advance 8.8 Special Assets 
 
9.0 Strategic Redeployment (p20) 9.1 General 9.2 On Map SR 9.3 Off Map SR 
 
10.0 Supply/Attrition (p21) 10.1 General 10.2 Sources 10.3 Limited Supply 10.4 Out of Supply 10.5 Control Markers 10.6 Logistics Phase 
 
11.0 Replacements/Reinforcements (p22) 11.1 Reinforce 11.2 Replace 11.3 Constraining RS 11.4 Bonus RS  11.5 Spending RS 
 
12.0 Leaders (p25) 12.1 Basic Capabilities 12.2 Special Capabilities 12.3 Use of Capabilities 12.4 Purchase 12.5 Elimination 12.6 Movement 
 12.7 Alternative States & Inactivity 12.8 Optional Leader Cards 
 
13.0 Miscellaneous Rules (p27) 13.1 Special WHITE Forces 13.2 Special RED Forces 13.3 Other Forces 13.4 Special Geography (including 
Far East) 13.5 In-Fighting 13.6 Socialist Revolutionaries 13.7 Miscellaneous Game Mechanics 13.8 Card Clarifications 13.9 Optional Rules 
 
Supplement 
14.0 Campaigns, Scenarios, Victory 
15.0 Political Phase/Factions 
17.0 Example of Play   
18.0 Designer Notes 
19.0 References  
 
Triumph of Chaos v2.0  DELUXE! (hereafter simply referred to as “ToC or ToCv2”) includes a Rulebook (the basic game engine) and a 
Supplement (Political Phase/Faction rules, deployment of initial forces related to the Campaign Game, an introductory scenario, an extended play 
example and designer notes) .The 1918 Introductory Scenario is very balanced and has been played at the WBC (World Boardgaming 
Championships). It takes 2- 3 hours and is a great place to start. If you’ve played other Card Driven Wargames (like Paths of Glory), you should 
have no problem playing Triumph of Chaos. You may wish to consult a “here is how one plays this beast” video I intend to publish. Check 
www.boardgamegeek.com or www.consimworld.com for additional playaids and ToC news.  
 
The cards, counters, map, Rulebook and Supplement have been extensively cross-referenced to increase ease of play and reduce the need to 
memorize “infrequently used rules” (“chrome” / flavor). One final note: The ToC Rulebook and Supplement take precedence over cards, counters, 
playaids and the game map, since I will keep a copy of the living rules posted and updated as required. 
 
Triumph of Chaos v2.0 is a deluxe version of ToC, first published in 2005 (and sold out!) and enhanced by Comrades Guide (2007).  
Rulebook Version v2.3 significant changes (from published rules) in RED.
```

### PDF page 3

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:3 
 
 
1. Introduction  
Triumph of Chaos v2 DELUXE!  
The Russian Civil War 1918 –1921 (ToCv2 or ToC)) 
is a two-player card driven strategic  board-game. Players 
assume the side of RED (Communist forces) and WHITE 
(anti-Communist forces) in the Russian Civil War. The 
epic conflict involved the toppling of the 304 year old 
Imperial Romanov dynasty, its replacement by a 
communist regime, significant foreign intervention by 
major powers, independence and anarchist movements in 
various Russian republics and wars between Russia and 
neighboring countries. 
 
There are three phases to a game turn: Political, Action 
and Logistics. During the Political Phase (conducted on 
turns 1-9), each side utilizes a shared deck of 66 Political 
Cards to drive the control of 18 separate factions.  Factions 
include Russian republics, independent countries and 
Major Powers. During the Action Phase, each player 
utilizes their respective deck of 55 Action Cards (ACs) to 
activate units for movement and combat, implement events 
(receive reinforcements, cause mutinies, etc.), generate 
replacements or strategically deploy units. The Logistics 
Phase addresses attrition, rebuilding units and other odds 
and ends. The campaign game is playable in about eight to 
ten hours, while the shorter scenario takes three hours. 
 
If this is your first strategic card-driven board-game, do 
not be intimidated by the complexity of the game. Well 
over half of the Rulebook and Supplement contains 
infrequently utilized game mechanics, tables, extensive 
cross- referencing and designer comments, hopefully, 
making the game easier to learn. The complexity arises 
from the number of military and political strategic choices 
available. Punch out the cardboard counters. Examine the 
cards. Glance at the rules – no need to memorize them. 
Jump online and view a video regarding this game and/or 
read a session report. Set up the game. Invite a friend over, 
play electronically or just solitaire it. 
 
There are a number of resources available to players: 
Online game discussion & playaids: 
www.consimworld.com & www.boardgamegeek.com  
Online game play: 
www.vassalengine.org/community/index.php  
Boardgamer’s association: www.boardgamers.org/  
I encourage you to make use of these online resources. 
There is a very strong and active gaming community 
playing historical simulation games (“wargames”). 
 
2. Credits 
Too many to list. The game began with a family link to the 
topic. After returning to gaming via GMT’s Paths of 
Glory, I explored basing Triumph of Chaos on PoG. I 
talked to the designer, Ted Raicer, and asked if he would 
mind if I incorporated many elements of his game into my 
design. He said, “Bad designers invent. Good designers 
steal”. And with that, I began to develop ToC in the 
summer of 2003. 
 
My first playtester, Casey Adams, a long time good friend 
and fellow wargamer, has been “subjected to” a number of 
my prototype games. After playing a lot of ToC and 
incorporating many of Casey’s suggestions, I was able to 
rope Charlie Hickok into giving ToC a whirl. He assisted 
greatly with the political component of this game. After 
that, Marvin Birnbaum gave ToC a toss. His brutally 
honest feedback, early in the design process, was also very 
helpful. Shortly after that, Don Greenwood recommended 
that I contact Vinny Frattali and Rob Robertson Jr.  These 
two gentlemen were the ToC workhorse playtesters. They 
had great suggestions and provided colorful after action 
reports. 
 
After talking with two other game companies, I stumbled 
upon Clash of Arms (CoA). I’ve always been a fan of the 
amount of historical flavor and color associated with their 
La Bataille Series of games. CoA was very helpful and 
encouraging to getting my first game published - and big 
kudos to the CoA “bullpen” of Rohrbaugh, Leeds and 
Jones who helped me make it across the finish line that 
first time back in 2005. 
 
After being published, the game developed a strong and 
dedicated following. An expansion (Comrades’ Guide) 
was added in 2007. Sometime in 2013, CoA asked if I 
would be interested designing version 2.0. I got the bug, 
bad, to revisit “my baby”, nip & tuck it, enhance game 
play and bake in learnings regarding the conflict gained 
over the last ten years. My great gaming mate Bob 
Malcomson and other 1st Minnesota Wargaming Society 
club mates helped me playtest the changes. 
 
Finally, a big thank you to my father and grandfather, who 
told endless Russian and Ukrainian stories on cold winter 
nights and helped inspire me to tell this particular tale.  
 
 
 
Credits: Triumph of Chaos v2 DELUXE! 
Designer: D B Dockter 
Art: Terry Leeds (map), Tim Schleif (box & backs of cards),  
D B Dockter (counters, playaids & fronts of cards) 
Editing v1: Ben Madison (map) David Jones (general) 
Editing v2: P Blignaut (cards) W Kingsley (rules)  
Ukraine & Russian Research: George Mikhalchishin  
Vassal v1: Mark Beninger (outstanding module!) 
Playtesters (v2): Dan Frick, Robert Malcomson, Mark 
Herman, Nic Annar and the glorious 1st MN crew.
```

### PDF page 4

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:4 
3. Game Components 
2 22” x 34” maps 
1 1 ½ ” counter-sheet (140 armies) 
1 1 ½” and ½” counter-sheet 
 (70 armies/leaders & 140 informational markers) 
1 5/8” counter-sheet (176 corps)  
1 Rulebook (32 pages) 
1 Supplement (32 pages) 
2 Action Card Decks (55 cards for each player) 
1 Political Card Deck (66 “shared” cards) 
 
 
1 Leader Deck (44 cards) 
1 11” x 17” Faction Control Table (FCT) 
2 Force Summaries  
Components, Abbreviations, Changes vs v1.0 
Selected Game Mechanics & Combat Summary 
2 Six-sided Dice (1 red, 1 white) 
20 /20 Red & White Victory City marker (“cubes”) 
15/15 RED & WHITE Resource markers (“barrels”) 
3.1 Game Map 
 
 
 
Box                            Region                      Victory City                    Space                  Supply Source 
 
 
 
 
 
We’ve tried to pay special attention to the look and feel of ToC components (map, cards, counters, playaids, rulebook) in order to accurately portray 
the “flavor” of the Russian Civil War (RCW). v1 game cover was from an actual RCW battle flag, Makhno’s, ”Death”.
```

### PDF page 5

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:5 
3.11 Spaces : The game map includes a series of 
spaces shaped like a circle, a square (“box”; denoting 
larger geographical areas) or a Victory City. These space 
are occupied by the cardboard pieces (“counters”) 
representing each side’s military forces (armies, corps 
and leaders) and informational counters.  Each space is 
connected by either a road (Road 1 or 2) or rail line; 
permitting movement and combat between the 
spaces. Each space contains a terrain type (clear, 
mountain, swamp, forest, fortress or desert) associated with 
possible movement and/or combat effects. The only 
other terrain type, river crossings, impacts combat, 
but not movement. Rivers are otherwise ignored on 
the game map. 
 
3.12 Boxes: Boxes represent larger geographical areas. 
Boxes function similar to a normal space, 
except they may contain more military 
forces than a circle or a Victory Circle 
(see “Stacking”7.4). 
 
3.13 REGIONS 
The game map is divided into RED Home, WHITE Home, Southeast, 
Republic and Country regions. All spaces and boxes are a part of a 
particular region. Exceptions: Eastern Hungary and Eastern Romania, 
East Prussia, Sweden and the Sea Zones. 
Region Resource 
Center 
Capacity* 
Victory 
Cities (35) 
Comments 
RED 
Home 
Region 
North (2), 
East (2), 
Central (4) 
North (4**), 
East (3), 
Central (3) 
All spaces in the region 
are RED controlled until 
subsequently controlled 
by WHITE or a Green 
force. 
WHITE 
Home 
Region 
Urals North 
(3),  Far 
East (1), 
Don (1), 
Kuban (2) 
Urals North, 
Urals Central 
Don, Kuban, 
Far East 
…all (2) 
All spaces in the region 
are WHITE controlled 
until subsequently 
controlled by a RED or a 
GREEN force 
SOUTH 
EAST 
  Includes 7 boxes – SE 1 
> 7. This region begins 
GREEN. 
REPUBLIC Ukraine (2), 
Turkistan 
(1) 
Astrakhan, 
Belarus, 
Khiva, 
Makhno, 
Transcaucasia, 
Turkistan, 
Ukraine, West 
Ukraine… all 
have (1) but 
Ukraine (2) 
Areas within Russia that 
are NOT RED or 
WHITE. These regions 
can only be occupied 
when one side gains 
control of the Faction 
thru the political portion 
of the game. 
COUNTRY Latvia (1), 
 
Estonia, 
Finland, 
Lithuania, 
Latvia...all (1) 
Poland (2) 
*= Resource Center Capacity does not include resources associated with ports (which only 
WHITE may utilize depending on  control of associated Allied Faction for a port) 
**=  Kronstadt in North is not active unless W48 played as an event. 
 
 
 
3.14 Victory Cities (VC): Larger spaces marked with a 
flag are called Victory Cities (VCs). There are 20 Home 
Regions, 9 Republic and 6 Country VCs for a total of 35 in 
the game. Kronstadt in the North only becomes active in 
the game upon play of an Action Card (W#48), while the 
Far East only becomes active one the Central Powers 
withdraws. Control of the Victory Cities are the key to 
winning the game, since the differential between the 
number of WHITE and RED controlled  VCs generates 
Victory Points (VPs) each turn. WHITE begins game with 
10 VCs (Socialist Revolutionaries control 2), RED 9 VCs. 
 
3.15 Supply Sources: Spaces on the map surrounded by 
a WHITE (ex: Rostov) or RED (ex: Moskva) or both (ex: 
Saratov). Friendly Victory Cities (VCs) within a country or 
republic supply that particular country’s or republic’s 
forces. 
 
3.16 Sea Zones: Baltic, Black, Caspian and 
Japan Sea Zones permit limited naval operations 
and are governed by Rule 13.42  
 
  
 
3.17 Ports: Ports permit limited naval operations and 
may act as Resource Centers for WHITE. 
 
3.18 Resource Centers (RCs): 
Control of Resource Centers permits a 
side to spend Replacement Steps (RS) 
building and repairing units stacked in 
that space or connected via controlled 
& supplied rail spaces. Think of RCs as faucets from 
which Replacement Steps flow to various locations where 
units are built and repaired. The number of RS that may 
“flow thru” in a turn, “RC capacity”, is indicated on the 
game map. RED begins the game controlling RCs with a 
capacity of 8, while WHITE has 7. WHITE only may also 
utilize RC capacity associated with ports, depending upon 
whether or not they control the particular Allied (Britain, 
France, USA) faction associated with a corresponding Sea 
Zone. 
Anchor symbol indicates a port, while the 
red circled “P” indicates ability to be 
utilized as a Resource Center
```

### PDF page 6

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:6 
 
3.19 Charts on the Game Map 
Item Comment 
Map Key Description of map symbols 
Turn Chart Tracks 16 turns of campaign game 
Japanese Political 
Involvement Track 
Tracks Japanese Involvement 
when/if Japan enters conflict 
OTHER PC Box Contains allocated ACs and PCs 
WHITE PC Box Contains allocated ACs and PCs  
RED PC Box Contains allocated ACs and PCs 
PC Generation Chart Indicates number and method of 
selection of Political Cards 
RED & WHITE 
Arriving Reinforcements 
Determines whether reinforcements 
arrive reduced (flipped) or full 
RED & WHITE 
Replacement Track 
Tracks replacement steps generated 
during the turn for each side 
Causality Boxes Space for eliminated units 
RED & WHITE 
Special Assets 
Contains Special Combat Assets 
available for the game turn 
RED & WHITE 
Strategic Reserve 
Contains off map corps 
Political Involvement 
Tracks (PIT)  
Governs involvement of Soc Rev’s, 
Poland and Ukraine. Note: only Soc 
Rev’s PIT active at game start. 
VP-VC-RC Track Tracks current Victory Points and 
Victory Cities, Resource Centers 
controlled by RED and WHITE 
Major Power 
Withdrawal Chart 
Chart regarding timetable of Major 
Power Withdrawal 
 
3.2 Forces: Leaders and Units 
3.21 Leaders: Leaders represent the key 
personalities, their associated staff and concentrated 
logistical resources. There are 15 RED, 16 WHITE, 
12 Faction and 1 Other (Kappel) leader counters and 
corresponding leader cards.  
 
All leaders have basic capabilities (see 12.1) 
including the ability to initiate a multi-space attack, 
use special assets, withdrawal, pursuit, reinforce, 
exploitation and counterattack capabilities. 
 
 
   
The Leader Rating indicates a number that must be 
rolled (equal to or less than) to utilize a basic 
capability. A leader’s Movement Allowance (MA) 
also equals their leadership rating (exception: Trotsky 
Rail Ability – see 12.6). RED & WHITE leaders are a 
part of a “camp” (see 13.51). In the bottom right hand 
corner, a “P” (indicates the leader may be purchased 
with Replacement Steps), a “Sxxx” on the backside 
(the leader starts the game in that hex location) or a 
year on (which indicates the year that the leader may 
arrive via play of an Action Card). FIVE leaders 
have a “CAV” indication (cavalry combat surprise: 
rule 8.42): Makhno, Wrangel, Ghai-Khan, Budyenny 
and Krasnov (note: designation was left off his counter, but is 
on his leader card) 
 
Leaders have a “back side” on their counter: either 
indicating a special “state” (For example, in the case of 
Kolchak, drug use, and for Mai-Maevsk, debauchery) or 
“inactivity” (in which case NO leadership capabilities 
may be utilized). This is possibly triggered by rolling a 
“6” whenever a leadership capability die roll is 
required; a subsequent roll is made. Leaders regain 
their active side by rolling a “1” or “6” during the 
Logistics Phase. Leader Cards contain specific leader 
ratings for each basic capability (for those desiring 
more “flavor”). Use of the Leader Cards is optional. 
  
3.22 Units: represent armies (1 1/2” x ½ “ inch 
counters) and corps (5/8” counters). Armies generally 
represent 15,000 to 50,000 soldiers, while corps 
represent 2,000 to 5,000. 
 
 
 
 
 
 
 
 
 
 
 
Information included on the unit counters: 
• Camps: RED: “CT” (Trotsky Camp) or “CS” (Stalin 
Camp). WHITE Camps are differentiated by a 
combination of color/icon/abbreviations (13.51) 
• Cavalry (Cav): Indicates the unit is cavalry. 
• Combat Strength (CS): This number is used on the 
Army Combat Table (if at least one army is 
participating in the combat) or the Corps Combat 
Table (if only corps are participating in the combat) to 
“fire” on an enemy force. The CS of a unit is 
indivisible. 
• Elite Unit (EU): Units marked with a large E. Elite 
units help generate favorable combat modifiers and 
allow a side to possibly cancel retreats. 
• Far East (FE): May enter Far East region. See 
13.41 for other units that may enter the Far East. 
Nothing radical here; mostly infantry and some cavalry. Air, 
artillery, armored trains and tanks are abstracted as special 
assets. Units have a combat strength (utilized to inflict losses on 
the enemy), a loss factor (utilized to absorb losses) and a 
movement allowance (the number of spaces a unit may move in 
one round). Some units are elite (helpful in generating positive 
combat die roll modifiers). A few units are non-replaceable (may 
not be rebuilt or repaired).
```

### PDF page 7

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:7 
• Loss Factor (LF): The number generated on the 
Combat Table from a side’s “combat fire” indicates 
the Loss Factors inflicted on the enemy. By flipping 
full units or eliminating reduced units (those turned 
over to their back side), the Loss Factor is satisfied. 
Armies have LF’s of 2 or 3, while corps have LF’s of 
1 or 2. 
• Movement Allowance (MA): Indicates the number 
of spaces a unit may move in one action round. 
• Non-Replaceable: A large dot in the upper right 
hand corner of the counter indicates that it may not be 
rebuilt or repaired. 
• R2: On Finnish corps: they are not impacted by 
infamous Road 2 rule. 
• RAIL: A designation on Czech Legion forces 
indicating that they move an unlimited number of 
friendly connected rail spaces when activated for 
movement. 
• Reduced Unit: The backside of most units; indicated 
with a large “X” or a diagonal line and a small icon. 
Also referred to as a “flipped” or reduced unit. 
• Setup: If a counter begins the game on the map, the 
space indicated is located on the back of the counter. 
If in parentheses, the counter is set up on its reduced 
side. If counter has a SR”, place in Strategic Reserve 
• Later Entry: 
o 18 (1918) 19 (1919) 20 (1920) {enters via 
Action Card} 
o V or “?”: variable – dependent on play of card 
or Faction rule 
o No indicator? Set up unit when faction enters 
conflict (becomes controlled by RED or 
WHITE) 
 
3.23 Types of Units 
Infantry: The vast majority of units in ToC 
Cavalry: The Russian Civil War was one of the last 
wars to witness significant cavalry action. Each side 
has a few cavalry units. Cavalry have a higher 
movement allowance and are eligible for 
“exploitation” (12.1); helping achieve cavalry 
surprise (with a leader possessing  cavalry combat 
surprise see 8.422).  
 
3.23 Special Assets (SAs) 
Each side gains special assets (Air, Armored Trains, 
Artillery, and Tanks) by play of triggering Action 
Cards or controlling various Factions. Special assets 
are NOT units and occupy special boxes on the game 
map. If one side has SAs in a combat and another 
side does not, the SA side receives a +1 CM or may 
attempt combat surprise. 
 
 
 
 
3.24 RED and WHITE “Camps” 
WHITE:  WHITE excelled at strategic and 
operational confusion. To simulate this, a number of 
“Camps” comprise the WHITE forces including, the 
“AFSR” (the core of the WHITE forces, primarily 
operating in the south), the Siberian Army (operating 
in the east), Don Cossacks (south), Siberian Cossacks 
(east) and the Baltic (or NW or BAF.. Forces 
including Yudenich, von der Goltz and an assortment 
of “wings and necks”). WHITE leaders, armies and 
corps comprise a particular Camp and are affected by 
In-Fighting (13.51) with the exception of a few forces 
that lack any camp designation (“intrinsic forces”).  
 
RED: Since there were also internal political 
divisions within the Communist side, I decided to 
utilize a similar type of “Camp division” for RED. 
Within the RED forces, there are two “Camps”: 
Trotsky (counters marked with a “CT”) and Stalin 
(“CS”). These Camps are subject to In-Fighting (see 
13.51). Leaders and armies are identified with a CT, 
CS or contain no letter code (in which case they are 
part of RED’s intrinsic forces and are not impacted 
by Camp In-Fighting restrictions). RED Corps are 
NOT a part of the “Camps” (in contrast to WHITE). 
 
FACTIONS: Faction forces are NOT impacted by a 
Camp designation.  
 
3. 3 Informational Counters:  
• Combat/Move: Activation markers placed on a 
space during the Action Phase, permitting 
attacks or movement from that space. 
• Control Marker/Influence Points (IPs): Placed 
on the map to indicate which side controls a 
particular space, or utilized on the Faction 
Control Table to track Influence Points (IPs) – 
the key to gaining control of a Faction. Green 
counters have been provided to indicate units 
that are enemies of both RED and WHITE. 
• Faction Control Marker (FCM): 18 markers, 1 
for each Faction. FCMs track control of an 
associated Faction on the Faction Control Table 
(FCT). 
• Resource Centers & Port Capacity: Indicates 
the maximum Replacement Steps a side may 
spend in a game turn. 
• In-Fighting: When In-Fighting is triggered, a 
player secretly draws one of these chits each 
turn and is bound by its conditions.  
• NO ACT: Prevents activation of the space or 
leaders utilizing their capabilities until removed 
(see 7.24). 
I’ve always had a number of issues with strategic level two-player 
wargames: complete unity of command, coordinated action on multiple 
fronts and a lack of the political dimension baked into games. I utilized 
“Camps” as one design mechanism to reflect the challenge of coordinating 
action on different fronts and grappling with internal political issues.
```

### PDF page 8

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:8 
• VCs/VPsx1 & x10: Tracks current Victory 
Cities/Victory Point level. VP counters are 2 
sided: VP total is either RED or WHITE. 
 
3.4 Political Cards (PCs) 
A “shared deck” of 66 Political Cards generates 
Influence Points (IPs), which are utilized to attempt 
to gain control of 18 different Factions (see 
Supplement for Faction and Political Card rules).   
 
 
 
 
 
 
 
 
 
3.5 Action Cards (ACs) 
Each player has a 55 card deck of Action Cards 
(ACs), containing three sub-decks: 1918, 1919 and 
1920. Each side begins the 
turn with the appropriate 
number of ACs indicated 
by the Turn Chart 
(between 6 to 9 ACs). 
Additionally, each side 
adds AC#’s 53 & 54 to 
their hand for use during 
the Political Phase (only 
turns 1-9). During the 
Action Phase, sides 
alternate playing ACs. The 
number in the upper left-
hand corner of the AC is the Card Value (CV). 
Higher CVs provide players with more ability to 
conduct various game operations. 
 
 
Each AC has the following uses: 
• As an event 
• or to generate replacements (Replacement Steps) 
• or to conduct Strategic Redeployment 
• or to activate spaces (either combat OR movement) 
Instead of playing an Action Card during a round, a 
player may elect to take a Special Action (see 7.3). 
 
4. Definitions 
• 1d6: Conduct a die roll using a six sided dice 
• Action Round: Play of an AC or taking a Special Action, 
sequentially (WHITE, then RED) during the Action Phase. 
• Activation: If a player utilizes an AC as operations, they 
may activate a number of spaces equal to the number (Card 
Value) in the upper right corner of the card. A space may be 
activated for either combat or movement. Activations are 
also known as “OPs”. 
• Active Player: The side taking an action in a particular 
component of the turn sequence.  
• Asterisk (*): If an event is marked with an asterisk (precedes 
the title on the AC), remove it from play after playing the 
AC as an event. 
• Camps: WHITE and RED have various “Camps” (see 13.5) 
including RED: Stalin and Trotsky and WHITE: Russian 
Army, Siberian Army, Don Cossacks, Siberian Cossacks, 
BAF/NW {Baltic Front/Northwest} 
• Card Value (CV): Each Action Card has a value between 2 
and 5 indicated in the upper left-hand corner of the card.  
During the Political Phase only, The Bluff and Influence 
Cards have CV’s of 1 and a variable amount respectively.  
• Control of a Space (RED, WHITE, Neutral, Green): 
Spaces are either RED, WHITE, Green or Neutral. Forces 
always control the space they occupy. Generally, control of 
a space is determined by the last side that occupied the 
space. Control of a space may also change during the 
Attrition step of the Logistics Phase (due to a lack of 
supply). Neutral spaces (uncontrolled Faction territory) may 
NOT be entered by either side. Supply MAY be traced 
through neutral Czech Legion forces (note: an exception had 
to made due to their game start on the map). Green spaces 
are considered “enemy controlled” to both sides. 
• DRMs: Die Roll Modifiers 
• Factions: The 18 Factions are the Countries, Major Powers 
and Republics representing other forces (versus RED and 
WHITE) involved in the conflict. Each side attempts to 
control these Factions; primarily attained via the Political 
Phase or conquering a Faction during the Action Phase. 
Factions have armies, corps, leaders and home regions 
(except Major Powers Factions). 
• Friendly: Spaces and forces controlled by your side. 
• Forces: Units and leaders. 
• Green: Forces and spaces considered enemy to both RED 
and WHITE. 
• Influence Points (IPs): Contained on Political Cards (the 
code next to listed Factions), generated by game events and 
Action Cards and purchased during the Logistical Phase. IPs 
are key to “pushing/pulling” Factions into and out of RED 
and WHITE control. 
• Neutral: Spaces that may not be entered by either side until 
one side controls the Faction. 
• Participants: Socialist Revolutionaries and Japan. Each are 
NOT Factions. Each are governed by their own rules. 
Action Cards drive the game. ACs are the “fuel” to gain and 
maintain strategic initiative. During a turn, sides alternate 
playing ACs (representing their “move”). Each card has a 
variety of uses. Some ACs enable or prevent other ACs. The 
design consideration is to force and enable strategic 
tradeoffs. ToC uses a separate deck for each player’s Action 
Phase, in contrast to a single “shared deck”, reducing the 
ability of one side to monopolize “the best cards”.
```

### PDF page 9

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:9 
• RED/WHITE Forces: Forces that are a part of that 
particular side. They do NOT include any Factions that a 
side may control unless stated in a specific rule. 
• Region: A Country (ex: Poland), Republic (ex: Ukraine), 
Home Region (ex: North or Don), or Green territory 
(Southeast begins Green). Uncontrolled Faction regions are 
neutral. 
• Repair: “Flipping” a unit from its reduced side to its full 
side.  
• Stack: All forces in one space. 
• Steps: Most units have two sides. Each side is a step. 
Combat losses are satisfied by flipping units from their full 
side to their reduced side and/or eliminating reduced units. 
A few units (ex: Social Revolutionaries) have only opposite 
sides indicating control by either RED or WHITE (so, 
essentially one step units): they only have ONE step. 
• Units: Units are corps and armies. Informational markers, 
leaders and special assets are NOT units. 
 
5.0 Turn Sequence 
5.1 Preparation 
5.11 Deal Action Cards: ACs are dealt 
from the respective player “decks” to bring 
each sides’ hand size as indicated on the Turn Chart: 
 
Turn Chart 
(1) 
Turn 
(2) 
Yr 
(3) 
Season 
(4) 
HAND 
SIZE:  
(5) 
Action 
Rounds 
(6) 
Political 
Phase? 
1 18 Sum 1 7 5  
 
 
 
YES 
2  Sum 2 8 6 
3  Fall 8 6 
4 19 Winter 7 5 
5  Spring 1 8 6 
6  Spring 2 8 6 
7  Sum 1 9 7 
8  Sum 2 9 7 
9  Fall 9 7 
10 20 Winter 6 5  
 
 
NO 
11  Spring 1 7 6 
12  Spring 2 8 7 
13  Sum 1 8 7 
14  Sum 2 8 7 
15  Fall 8 7 
16 21 Winter 6 5 
Tot   124 99 9 
NOTE: Bluff and Influence Action Cards are NOT included in the 
column (4) total. During Turns 1-9 both sides add AC 54 & 55 to 
their hands during the Political Phase. 
 
Action Cards (ACs) 
Overview: A player’s ACs are divided into 3 
segments: 1918, 1919, 1920 (indicated on each AC – 
upper right hand corner). On Turn 1, each player 
secretly draws 7 random ACs exclusively from their 
1918 deck and adds their Bluff and Influence Cards 
(AC#53 & 54 – used ONLY during the Political Phase) to 
form their “hand”. During the Political Phase, any 
ACs may be utilized to influence how Political Cards 
(PCs) are generated to impact the fight for the 
eighteen factions (major powers, countries and 
republics).  During the Action Phase, ACs are: 
 
• Played…for activations, replacements or 
strategic redeployment and then are discarded 
and comprise the discard pile 
• Played as an event…if marked with an 
asterisk are removed (“eliminated”) from the 
game. No asterisk?  Place in the discard pile. 
• Discarded…and end up in the discard pile 
• Saved…for use in a future turn 
 
Definitions 
• The Deck: ACs that remain in the “to be 
drawn” pile. 
• Discards: ACs that have been played or 
discarded and will be reshuffled when directed. 
Players may examine their own or their 
opponent’s discard pile at any time. 
• Eliminated: ACs that were played as events 
and contain an asterisk preceding the event title 
are eliminated from the game. 
• The Hand: ACs that you will use in a particular 
turn. 
 
Hand sizes 
• On Turn 1, the hand size is 7. Players deal ACs 
from their deck to bring their hand size up to 7. 
Bluff and Influence Cards (AC53 & 54) are then 
added to the players’ hands for use ONLY during 
the Political Phase. 
• On Turn 2, the hand size is 8. Players deal ACs 
from their deck to bring their hand size up to 8. 
Deal less than 8 if the player saved a card(s).  
Again, Bluff and Influence Cards (AC53 & 54) 
are THEN added to the players’ hands for the 
Political Phase. 
• On Turn 4, reshuffle the discards, add any 
remaining cards in the deck (formed from the 1918 
cards) and add the 1919 ACs to form a new deck. 
Draw the appropriate number of ACs to form a 
hand size of seven from the resulting shuffled 
deck. Finally, add AC53 & 54. 
• On Turn 10, similar approach as was utilized 
during Turn 4, but in this case add the 1920 cards 
and form a hand size of six.
```

### PDF page 10

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:10 
May save cards: Players may elect to save any 
non-played cards in their hand from one turn to the 
next. 
 
Hidden: ACs remain hidden from the opposing 
player until played or directed to be revealed by play 
of an opposing AC. 
 
Insufficient: Occasionally, (primarily Turn 3) a 
player may lack sufficient ACs after a deck reshuffle 
to produce the required hand size. This occurs if one 
side played a very large portion of their ACs as 
events (a rare occurrence). In this case, a player will 
need to take a number of Special Actions (see 7.3) 
that Action Phase.  
 
Reshuffle: A reshuffle occurs when: 
• Insufficient Deck: A lack of sufficient ACs in 
the deck to complete the hand size. If this is the 
case, draw all remaining ACs, reshuffle (include 
the discards!) and generate the required hand size. 
• Adding 1919 (Turn 4) and 1920 (Turn 10) 
to a player’s deck: Remember to add in any 
cards from the discard pile and un-played cards 
from the deck. 
 
 
 
 
 
 
 
 
 
5.12 Weather Roll (Spring 2 Only). Roll a die 
on Spring 2 turns during 1919 and 1920. On a roll of 
1-2, Mud condition applies. 
 
5.13 Draw In-Fighting chits (if triggered).  
See 13.5. A side will usually draw only one in-fighting 
chit per turn. However, particular Action Cards direct 
players to draw 
additional chits the 
following turn. 
Consequently, a 
player may be required to draw two or even three in-
fighting chits for a game turn: players’ decisions can 
create severe political turbulence! 
 
 
 
 
5.2 Political Phase (Turns 1-9 only) 
The Political Phase, occurring at the beginning 
of Turns 1-9, is detailed in the Supplement. The 
Political Phase involves attempting to gain 
control of the 18 Factions. 
 
Political Phase Sequence of Play 
• AC Placement: Each player adds their Bluff and 
Influence Cards to their “hand”. Players secretly 
allocate THREE Action Cards: ONE to each of the 
three Political Boxes (RED, WHITE, OTHER) on the 
game map. 
• PC/PB Resolution: Determine the number of 
Political Cards (PCs) generated and method of 
selection for the RED Political Box (PB).  Select and 
place PCs face down in the RED PB. Repeat for 
WHITE PB, then the OTHER PB. 
• Influence Points (IPs)/ Faction Control 
Marker (FCM) Adjustment: Adjust FCMs on the 
Faction Control Table as determined by NET IPs 
(compare WHITE & RED IPs for each faction). After FCM 
adjustment, eliminate all IPs (none will remain on the 
Faction Control Table).  
• Setup: Players setup any of their newly controlled 
Faction forces. 
 
Any Action Cards allocated to the Political Boxes are 
placed in the discard pile. Set the Bluff and Influence cards 
aside: they will be utilized in the next Political Phase and 
are not used in the Action Phase. The Political Cards that 
were selected for the Political Boxes are placed in a 
“discard PC pile”. These PCs are not used again until a 
reshuffle is directed by either PC#66 or insufficient PCs to 
fill any one Political Box (at which time ALL PCs are 
reshuffled). 
 
At the end of the Political Phase TURN 9, if a faction 
has not yet entered the conflict (CONTROLLED BY RED or 
WHITE), a die is rolled to determine whether that 
faction will become either RED or WHITE controlled 
or remain permanently NEUTRAL.  
 
5.3 Action Phase  
Action Rounds: Players alternate (WHITE first) 
playing Action Cards or taking Special Actions. 
 
Each player has a hand size (between 6 and 9 – see the Turn 
Chart in 5.11), minus any ACs that were “spent” during the 
Political Phase. These ACs will be utilized for “Actions 
Rounds” during the Action Phase (AP). A player may end 
the Action Phase with none, one or some ACs, depending 
on the number of ACs played and what has or has not been 
saved. The first Action Round begins with the WHITE 
player. Players alternate playing ACs or selecting Special 
Actions until the number of rounds indicated on the Turn 
Chart have been completed. 
Besides performing operations during the game turn, players 
utilize their Action Cards (ACs) to determine what Political 
Cards (PCs) are generated. Political Cards push and pull 
factions into and out of RED and WHITE control. Allocating a 
higher value AC to a particular Political Box (RED, WHITE and 
Other) gives a player a good chance to select the PCs they desire. 
However, there is a catch; if both sides allocate the same value 
AC, the PCs are generated randomly – essentially, both sides 
have wasted their ACs in the Political Phase.
```

### PDF page 11

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:11 
5.4 Logistics Phase (Follow this order) 
• Major Power Withdrawal: Roll a die for each 
Major Power and consult the Withdrawal Table: 
See 15.51 
• Attrition: Attrition of units (eliminated due to lack 
of supply) and control of spaces is verified  
simultaneously. See 10.6 
• Factions Conquered: Check status of Faction 
regarding whether a Faction is conquered. See 
15.31 (Republics) and 15.41 (Countries) 
• WHITE Link-up: VPs = to a die roll. See 7.25 
• VPs: Adjust the VP total. See 14.3 Conduct any 
required In-Fighting rolls. See 13.5 
• AV Check: Determine whether Automatic 
Victory has been achieved. See 14.3 
• Replacements: Players spend accumulated 
Replacement Steps {RSs} (generated by various PCs, 
ACs and control of Factions/VCs). First, players 
secretly indicate expenditure purchasing leaders 
or Influence Points. Second, both players 
(WHITE first) repair units/rebuild eliminated 
units subject to Resource Center capacities 
(“faucets”). See 11.2>11.5. Remember to roll for 
corruption! (11.51) 
• Wrap Up 
 
Wrap Up Segment 
✓ Item 1: End of In-Fighting  
Sides may attempt to end in-fighting if an appropriate 
AC has been played. See 13.51 
 
 
 
✓ Item 2: Political Involvement Tracks 
Overview: Poland, Ukraine and two participants 
(Japan and the Socialist Revolutionaries) are governed by 
Political Involvement Tracks (PITs). These 
tracks are meant to increase the difficulty of 
effectively utilizing these forces (Poland, Ukraine, 
Japan & the Socialist Revolutionaries). SEE 15.27 which 
covers Political Involvement Tracks in detail.  
 
Movement is “TRIGGERED” (meaning that a 
die is rolled then in each Logistics Phase to 
determine possible movement on the track) under the 
following conditions: 
 
• Socialist Revolutionaries: Turn 1   
• Ukraine: Turn of withdrawal of Central Powers 
• Poland: Turn of withdrawal of Central Powers 
• Japan: Turn of play of either W#36 or R#36 
 
Once TRIGGERED, Players may purchase and 
place IPs (see 11.52) on any of the PITs. During 
this segment, subtract RED IPs from WHITE IPs 
for each PIT to determine the DRM (die roll 
modifier), then conduct a 1d6 and consult the PIT 
Movement Table on the game map (bottom left). 
The result indicates possible movement of the 
marker for each PIT. 
 
Once triggered, continue to conduct a die roll for 
each PIT for the remainder of the game unless: 
• Social Revolutionaries: fate has finally resolved  
(see rule 15.27) 
• Japan (if it withdraws as a part of Far East 1920 
withdrawal – item 3 below) 
• Poland (Peace with Poland – 15.44 Poland)  
• Ukraine if conquered (15.31) 
 
✓ Item 3: Far East 1920  
Conduct a 1d6 for both WHITE and RED. Beginning on 
the first 1920 turn, roll a die. On a “1”, remove the 
following far east forces from the game: Japanese, Chinese 
and RED Mongolian armies.  
✓ Item 4: Green & Insurrection Army  
Roll a die for each green unit, green leader. If result is 1-2, 
eliminate. Roll a die for each Insurrection Army: eliminate 
on a 1, unless the IA currently occupies a VC. 
✓ Item 5: Leader Recovery 
For each “alternative state”  or “inactivity” leader (those 
that on their backside: 12.73) , roll a die: 1 or 6, return to 
frontside and “alternative state”  or “inactivity” ends 
(exception: Kaplan; once dead, always dead {with one 
exception outside the scope of this particular game}). 
Otherwise, no effect. 
✓ Item 6: Bomb Moskva?  
If possible, WHITE may attempt to bomb Moskva (13.74) 
(Actually, there is an interesting book that tells the story). 
✓ Item 7: Peace with Poland?  
Conduct Poland peace roll if it has been triggered (15.44).  
 
6.0 Action Phase (AP) 
During the Action Phase (first WHITE, then RED), 
players alternate playing Action Cards (conducting 
movement and combat, strategically redeploying units, 
generating replacements and implementing events) or 
selecting Special Actions (see 7.3). Movement is 
completed first; then combat. 
 
6.1 Action Phase (AP) Sequence 
The number of Action Rounds varies between 5 and 
7 (see Turn Chart). After the WHITE player has 
completed their action, the RED player proceeds with
```

### PDF page 12

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:12 
an action. This constitutes one “round”.  Complete 
the number of rounds indicated on the Turn Track 
(see 5.11). 
 
A side either plays an Action Card (AC) or selects a 
Special Action (see 7.3). ACs may be played as: 
•  An Event …Each card contains text that generates 
game events. When playing an AC as event, follow 
the specific instructions listed on the card. If an 
asterisk precedes an event name, the card is 
permanently eliminated after implementing the event. 
• …or as Replacements: The Card Value of an AC 
indicates the number of Replacement Steps (RSs) that 
a side may use to replace eliminated steps/units, buy 
leaders or Influence Points (see Political Phase). When 
spending RSs, they are limited by a side’s Resource 
Centers (RCs): think of the Resource Centers as 
“faucets”: each side runs their Replacement Steps 
through the RCs to build/repair units. 
• …or as Strategic Redeployment: A side may 
move corps into or out of their Strategic Reserve 
and/or move units on the map an unlimited number of 
rail connected friendly spaces. 
• …or as Operations/Activations: The Card Value 
of an AC indicates the number of friendly spaces a 
side may activate for either movement OR combat.  
 
6.2 Action Cards (ACs) 
6.21 Sample Card: Each side has its own deck of 
Action Cards (ACs). Below is AC#1 from the 
WHITE deck. This AC, if played as an event, triggers 
a number of items. 
 
 
 
6.22 Card Value: The Card Value (CV) of each 
AC is the number located in the upper left hand 
corner. The CV is utilized for: 
• Operations/Activations: Represents the number 
of friendly spaces that may be activated for movement 
or combat. Each space may only be activated for 
either movement OR combat and any combination of 
movement OR combat activations can occur up to the 
CV: one CV per space. Exception: OOS (out of 
supply) spaces cost 1 Card Value per unit to activate 
within that space.. 
• Replacement Steps: Generates a corresponding 
number of Replacement Steps (RSs) to rebuild 
eliminated or repair (un-flip) units or purchase IPs 
(Influence Points). 
• Strategic Redeployment: Cross-reference the CV 
with the chart in Rule 9.1 to generate the number of 
forces that may be strategically redeployed.  
 
The Card Value may be used for any ONE of these 
three items. If the AC is used instead during the 
Political Phase, the higher the Card Value, the 
more likely a side will be able to influence the 
selection of Political Cards, and, hence control of 
Factions. However, the AC will NOT be 
available for use during the Action Phase. 
 
6.23 Event and the asterisk: If an AC is played 
as an event and an asterisk precedes the event name, 
remove the AC from the game. 
6.24 Non-sequential: A player may NOT 
consecutively play ACs for reinforcements or 
replacements or strategic redeployment; meaning a 
side can not play reinforcements back-to-back. 
 
 
 
 
 
 
 
 
7.0 Movement 
7.1 General Movement Rules 
7.11 Utilizing Rail and Road Connections: 
Each space on the map is connected by either a Rail 
or Road connection. The connection permits 
movement and combat between spaces. Although 
there are two types of Road connections (Road 1 & 
Road 2), the type of connection does not impact 
combat, only strategic redeployment and movement. 
The only difference between the connections relates 
to the ability of forces to continue moving (see Road 
2 rule below). 
7.12 Cost of Movement: 
• Movement if connected by Rail or Road 1: 
ONE movement point: When a space is 
activated for movement, forces move space to 
space (using either the rail or road connections) at a cost 
of one movement point. The number of spaces a 
unit or leader may move is equal to its movement 
allowance (the bottom right number on its counter), 
modified by its supply condition at the time of 
space activation and the weather condition. 
Card 
#  Card Value Year 
enters 
play Asterisk 
Basically, forces move space to space at the cost of one 
movement point. A few spaces require the entire movement 
allowance for a round. And, there is the matter of Road 2 
connections; where movement from one space to another is 
dependent upon a die roll. 
This AC 
enables 
others 
ACs and 
precludes 
some ACs  
Indicates add 
an IF (In 
Fighting)) 
chit to pool
```

### PDF page 13

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:13 
Forces may not enter any enemy occupied space, 
UNLESS the enemy space is solely occupied by 
an enemy leader AND the moving force contains 
at least one army or corps (in which case the enemy 
leader may attempt withdrawal – see 12.1). 
• Movement if connected by Road 2: ONE 
Movement point: Road 2 is treated the same as 
Road 1 or a rail connected space 
except a unit may be forced to 
end its movement. There are 
spaces on the map that are 
connected by Road 2 connections (ex: space 130 has 
three Road 2 connections). When any army or corps 
moves from one space to another using a Road 2 
connection, roll a die. If the result is 1 or 2, the 
army or corps may not move any further that 
round: it enters the space it was attempting to 
move into and STOPS. This roll is conducted for 
EACH army or corps and EACH time it moves 
on a Road 2 connection.  
• Movement if connection contains a “1 in a 
black box”: ONE full Action Round: Some 
movement between spaces and 
boxes requires a unit’s entire 
movement allowance for that 
Action Round. 
7.13 Exceptions: 
• Space specific: See 13.4 Basically, restrictions 
regarding movement in Far East (only certain units 
may enter), Southeast Region, (need an AC prior to 
army movement),  Kerc-Taman Crossing (space 306 
> 307) and a few others. Also, these restrictions 
are indicated on the game map, so don’t worry 
about trying to memorize them. 
• Czech Legion Corps: When a space is activated 
for movement, Czech Legion corps may move an 
unlimited number of friendly connected rail 
spaces (Note: Czechs were pretty adept at running the 
railroads in East Russia. According these units have a 
“RAIL” designation on their counter). 
 
7.14 Enemy prevents entry: Friendly forces may 
not enter a space containing enemy units. Since 
enemy leaders are not units, by themselves they do 
not prevent entry (they’ll need to make a successful 
withdrawal roll to avoid elimination). 
 
7.15 Entering an enemy space containing only 
enemy leaders: A unit may enter a space 
containing only an enemy leader(s). In this case, the 
enemy leader(s) may attempt withdrawal (12.1). If 
unsuccessful, the RED or WHITE leader(s) is 
eliminated with any resulting VP cost (see 12.5). 
7.16 Forces may ALWAYS move a minimum 
of ONE space. 
 
7.2 Activation of Spaces  
7.21 Overview: A side places a number of 
Activation Markers (any combination of Combat or 
Movement - one per space) equal to the Card Value (CV) 
of the Action Card they played on FRIENDLY 
occupied spaces (unless those spaces are Out of Supply, in 
which case the cost is ONE CV PER OOS UNIT in that space) it 
wishes to activate for combat or movement. The 
space may NOT contain a NO ACT (no activation) 
chit. A side moves any or all forces, one activated 
space at a time, and upon completion of ALL 
movement, conducts combat (from those spaces marked 
with a Combat marker). Combat is resolved one enemy 
space at a time at the discretion of the active side.  
7.22 Supply state: Supply state for each unit in a 
space is determined at the moment of placing the 
Activation Markers and at the instant before combat 
fire. Friendly Out of Supply spaces cost ONE CV 
PER UNIT to activate. 
7.23 Move thru combat: Units may move thru, 
but not end their movement in a space activated for 
combat. 
7.24 NO ACT marker: Prevents activation of the 
space until removed. See 7.33. 
 
 
 
 
 
 
7.25 Activation Restrictions 
WHITE 
• Multiple Regions and WHITE Linkup: 
WHITE may NOT activate more than one space 
in more than one region until WHITE Linkup 
achieved. Linkup occurs when WHITE is able to 
trace a line of friendly rail spaces from Omsk (528) to 
Saratov (823) and friendly spaces to Tsaritsyn (601) 
and then friendly rail spaces to Yekaterinodar (310) 
during the Logistics Phase. Once achieved  this 
activation restriction is eliminated (along with the 
regional divisions in the WHITE Special Assets Box).  
WHITE Linkup also removes restrictions on where 
WHITE replacements may be built (11.1). 
Finally, roll a die. Result is the number of VPs 
WHITE immediately gains: a one time VP 
bonus for the game. 
 
 
The following activation restriction list is not as 
intimidating as it appears: only WHITE Multiple Regions 
and In-Fighting come into play on most turns. Why bother 
with them? I wanted to reflect historical political dynamics 
and the inability of WHITE to coordinate action.
```

### PDF page 14

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:14 
Both RED & WHITE  
• Insurrection armies (IAs): If a space is 
activated that contains an Insurrection Army, only 
spaces that contain IAs may be activated that Action 
Round. See 13.33 
• In-fighting: When in-fighting is triggered, 
restrictions are placed on activating various camps. 
See 13.5. 
• FAR EAST: Far East is not active until the Central 
Powers withdrawal. Each side may only activate 1 
space per action round for COMBAT in the Far East. 
Exceptions: any space containing an army allowed in 
the Far East (just a few of those) or as directed by an 
Action Card may be activated not subjected to the 1 
space per action round restriction.  
Factions 
• NEWLY Controlled Factions: A side may 
NOT activate any space containing a newly 
controlled Faction during the first Round 
DIRECTLY AFTER the Political Phase or in the 
Action Round of gaining control: essentially a 
one Action Round lag. See 15.25 
• Makhno: Roll a die when activating spaces 
containing these forces. If a “6” 
results, oye. See 15.35. 
 
• Western Allies: Britain, France and the USA 
may not be activated until play of W#1 (WHITE 
AC#1) or W#8. 
• Non-cooperation: Non-cooperation refers to the 
inability of a side (primarily impacting WHITE) 
to activate its intrinsic units (“RED” or WHITE”) 
along with a particular Faction as indicated 
below: 
 
o Czech Legion: Once W#1 (WHITE AC#1) 
is played, if WHITE activates a space 
containing Czech Legion forces, it may 
ONLY activate Czech Legion forces that 
Action Round. 
o CP/Ukraine/Poland: If a side activates a 
space containing the forces of the Central 
Powers or Ukraine or Poland, that side may 
only activate those factions that Action 
Round. Exceptions: The Ukrainian and 
Polish Political Involvement Tracks (PITs) 
may remove the non-cooperation restrictions 
related to either Ukraine or Poland. 
o Don Caucasus: Don Caucasus leaders may 
change to their “alternative state” and trigger 
non-cooperation. See 12.71 
 
 
 
7.3 Special Action (SA) 
Instead of playing an AC, a player may elect to 
utilize or “take” a Special Action. A side may use any 
particular SA only ONCE during a game turn with 
the exception of  the “One Space Activation” (players 
may use that SA as many times in a game turn as they 
wish). 
 
7.31 One space Activation: (a “1 OPs”) A player 
may activate one space for either combat OR 
movement. This is the only SA that may be selected 
an unlimited number of times during a turn. 
 
7.32 Unit Repair: Wrangel & Trotsky 
WHITE: Wrangel. WHITE may activate a space 
for movement that contains the Wrangel leader. Roll 
a die. On a roll of 1-2, Wrangel may repair (flip to 
full) one AFSR unit in the space at no RS cost. Units 
in that space that were not repaired may move. 
RED: Trotsky: Red may activate a space 
containing Trotsky. Roll a die. On a roll of 1-2, RED 
may repair any units in the space at no RS cost. Units 
in that space that were not repaired may move. 
 RED may then move Trotsky an unlimited amount 
along friendly connected rail spaces. This option may 
not be selected if RED has the Trotsky In-Fighting 
counter. 
 
7.33 Either Side: Propaganda  
Propaganda: NO ACT Placement: 
A side selects an enemy space 
containing forces (the target space) 
adjacent to a friendly leader (NOT itself 
marked with a NO ACT marker) and rolls a die: 
 
Propaganda – Placing NO ACTs 
Roll Result 
1-3 Place a NO ACT counter 
4-6 No effect 
DRMs: 
+1 if Trotsky, Wrangel or Voroshilov is in target space 
+1 if Elite unit is in target space 
-1 if RED attempting and Trotsky is adjacent to target space 
-1 if attempting when enemy side (the target) has lost control 
of a Home Region VC this turn 
 
NO ACT markers are limited to the counter mix (4). 
Spaces with NO ACT markers may not be activated 
and any leaders in that space may not use their 
capabilities. If units are forced to vacate the space, 
remove the NO ACT marker.
```

### PDF page 15

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:15 
Propaganda: NO ACT Removal: Instead of NO 
ACT counter placement, a side may identify a space 
and attempt a NO ACT removal: 
 
Propaganda – Removing NO ACTs 
Roll Result 
1-2 Remove a NO ACT counter 
3-6 No effect 
DRMs: 
-2 if  friendly Trotsky, Wrangel or Voroshilov is in or adjacent to 
the target 
-1 if any other friendly leader is in or adjacent to target space 
-1 if attempting side captured enemy controlled VC this turn 
 
7.34 RED Only: Politburo: RED may call for a 
Politburo meeting. Roll a die and consult this chart: 
 
Politburo Meeting 
Roll Result 
1-2 Conduct Accusation – see RED In-Fighting: 13.52 
3 No Effect 
4-6 Disregard RED In-Fighting for remainder of turn – 
reveal chit(s) 
DRMs:+1/-1 if RED ahead/behind in VCs 
 
7.35 Either: Greens! Activation: Roll a die: 
Green Activation 
Roll Result 
1 Activate 4 Green Spaces 
2 Activate 3 Green Spaces 
3-4 Activate 2 Green Spaces 
5 Enemy activates 1 Green Space 
6 Enemy activates 2 Green Spaces 
 
7.36 Either: Greens Eradication: Assuming a 
side currently has at least 2 Replacement Steps (RS) 
on the Game Track, roll a die: 
Partisan/Green Corps Removal 
Roll Result 
1-2 Remove 2 Green corps units. Roll again: 
1-2: No Replacement Step (RS) Cost 
3-5: Side immediately subtracts 1 RS 
   6 : Side immediately subtracts 2 RS 
3 Remove 1 Green corps: subtract 1 RS 
4 Remove 1 Green corps: no RS cost 
5-6 No Effect 
  
7.4 Stacking Limits (number of units that may 
occupy one space) 
• Spaces: Up to 3 friendly units (no more than two of 
which may be armies) may occupy a space at the end 
of movement. 
• Boxes: Up to 5 friendly units (no more than three of 
which may be armies). 
• No Stacking Cost: Leaders, the IGSR Train 
and informational markers are not counted 
against the stacking limits. 
• When:  Stacking requirements must be met after 
movement (meaning that stacking can be violated during 
movement), combat retreat and advance. Opponent 
selects the units eliminated. Any units eliminated 
for being over-stacked are eliminated as if OOS 
(see 10.4). 
7.5 Seasonal Movement Effect 
• Winter (Limited Supply): During winter, 
forces that would be normally considered to be in 
Full Supply are deemed to be in Limited Supply. 
These forces move one less space than Full 
Supply. 
• Spring (MUD): During a Spring 1 turn, forces 
may move ONLY 1 space UNLESS moving 
exclusively along spaces connected by friendly 
rail (which was friendly at beginning of their Action 
Round). During Spring 2 turns, a die roll of 1 or 2 
results in MUD and these restrictions are again in 
effect. 
 
7.6 Supply State Movement  
• Limited Supply forces move 1 less space than 
their stated movement allowance.  
• Out of Supply (OOS) forces may move only 1 
space per Action Round. Additionally, it costs 
one CV PER UNIT to activate OOS units. 
 
7.7 Neutral Faction Regions 
A side may not move thru non-RED or non-WHITE 
controlled (“neutral”) Faction regions. 
 
 
 
 
 
 
 
8.0 Combat 
8.1 General Combat Rules 
A side may only initiate offensive 
combat fire from spaces activated 
for combat. Basic principles: 
• Voluntary attacks: Any 
units in an activated combat space may attack, or 
not. Participating units take losses and/or forces 
may be eligible for advance after combat. A side 
Combat…basically, friendly units fire at enemy units. If an army is 
present, a side inflicts losses on the enemy utilizing the army table. No 
army present? Use the corps table. Leaders allow defenders to withdraw, 
reinforce or counterattack and attackers to pursue, exploit, conduct multi-
space attacks, deploy special assets (TANKS!). A differential in combat 
modifiers generated from a number of items (elites, terrain, leaders) 
produce actual combat die roll modifiers. Fire is conducted 
simultaneously, unless an attacker has achieved “combat surprise”. 
Losing defending stacks retreat, although they may cancel retreat under 
some conditions. Winning attackers may advance.
```

### PDF page 16

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:16 
may “call off” any attack (placing the combat 
activation marker does not mean that an attack must 
proceed) prior to conducting combat resolution (8.2 
step 2). By calling off the attack, that side has 
effectively forfeited one activation. 
• One defending space once per round: Each 
combat involves only ONE defending space and 
at least ONE activated attacking adjacent space. 
Each defending space may only be attacked once 
per action round. 
• Split attacks, but not split combat strength: 
Units in the same activated space may attack 
different spaces. Combat strength of a unit is 
indivisible.  
• Multi-space attacks only allowed with 
leaders: A space may only be attacked from 
more than one space if the attacker has a leader in 
one of the attacking spaces and at least one army 
from that leader space is participating in the 
attack. Leaders do not need to roll a die for this 
capability: the capability is automatic (in contrast to 
most leader capabilities). 
• Resolved after movement: Combat is resolved 
after all movement. 
 
8.2 Combat Sequence 
1. DECLARE: The active side declares which units 
in which space(s) are attacking a particular enemy 
space (the object of the attack is the “target space”).  This 
declaration is made one target space at a time and 
combat is resolved prior to the next declaration. 
 
2. DEPLOY Special Assets: If a side has a leader 
involved, and its space is connected via friendly rail 
to a supply source, a side may select special asset 
chit(s) available from their Special Asset Box (located 
on game map - see 8.8) 
 
3. CONSULT Leadership (see 12.1): 
• Withdraw: The defender may retreat forces prior 
to combat if they include a leader. Attacking 
enemy force may then advance into the defender’s 
space (from where they retreated). 
• Pursue: Forces with a leader may attempt to 
pursue a withdrawing force.  
• Reinforce: Adjacent (to the target space) 
defending forces may attempt to reinforce prior to 
combat (assuming they did not fail a withdrawal attempt). 
• Note: In each case a leader must be with an army 
and the attempting leader rolls a die. If result is 
less than or equal to the leader rating, the attempt 
is successful. 
 
4. DETERMINE Combat Die Roll Modifiers: 
Calculate the Combat Modifiers (8.3), which 
produces the combat DIE ROLL modifiers. 
5. CONDUCT Combat Fire: Resolve fire 
simultaneously, unless surprise was achieved (8.42). 
6. RESOLVE Combat: 
• Determine Winner of Combat (8.4) 
• Losses, defender takes first (8.5) 
• Possible defender retreat (8.6) 
• Possible attacker advance Additionally, a 
leader with accompanying cavalry may advance 
after combat and diverge from the defender’s 
path of retreat (See 12.1: Exploitation) 
• Defender conducts possible counterattack: 
If the defender inflicted more LFs than it 
suffered, a leader may attempt to counterattack 
(12.1) 
 
8.3 Combat Mods & Column Shifts 
 
 
 
8.31 Combat Modifiers (CMs)  
CMs are generated by leaders reinforcing or failing a 
withdrawal attempt, Action Cards, types/quality of 
units, Special Assets and terrain. It is the combination 
of both sides’ CMs that produces the actual combat 
die roll modifiers (DRMs) for each side’s combat die 
rolls on the appropriate Army or Corps Combat 
Chart. The side with the higher CM total receives a 
benefit and the lower side may sustain a penalty. 
 
8.311 Combat Modifiers 
Item CM Comment 
Superior Leader +1 Side with the higher leader rating 
participating in combat 
Fails withdrawal +1 +1 to attacking side 
Successfully 
reinforces 
+1 +1 for defending side 
Elite Steps +1 The side with the most elite steps 
(armies count as 1, corps count as 
½…reduced units are ½ strength of 
their full value) 
More than one 
camp or faction 
-1 If a side has more than one camp or 
faction participating in a combat. 
Switch side units and Socialist 
Revolutionaries excluded. 
Special Assets +1  Most Special Assets. See 8.8 
Terrain: VCs +2 A defender in a few Victory Cities 
(noted on map)  
Terrain: Forests +1 A defender in a forest  
Kappel’s Coffin +1 See 12.71 
  
 
The differential between each side’s combat modifiers (CMs) generates 
the actual combat DIE ROLL modifier for combat die rolls.
```

### PDF page 17

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:17 
Players follow the steps delineated in the table below when 
calculating the actual combat die roll modifiers to be applied: 
 
8.312 Combat die roll modifier (DRM) 
Step 
1 
Add all CMs for each side 
Step 
2 
Subtract the lower total (Lower Side = LS) from 
the higher total (Higher Side = HS) 
Step 
3 
Consult this table: 
If the result of Step 2 is 0 = no combat die roll 
modifiers 
If result is 1 = higher side (HS) +1 combat die roll 
modifier to their roll 
If result is 2 = HS +1 OR HS may give LS –1 
combat die roll modifier 
If result is 3 or more = HS +1, LS –1 combat die 
roll modifier 
 
8.32 Generating column shifts for combat 
Note: shift the column consulted on the combat table as 
indicated: ex: 1AL means the attacker shifts column 1 left 
Defender in Marsh, Mountain, River, Desert 1AL 
Attacking while in Limited Supply 1AL 
Attacking Fortress 1AL 
Defending Fortress 1DR 
Defending while Out of Supply (OOS) 1DL 
Attacking while Out of Supply (OOS) 2AL 
Key: 1AL/1DR (shift attacker/defender one column to the 
left/right). All column shifts are cumulative. Exception: only 
one negative shift may occur from terrain for the attacker.  
 Note: Negative column shifts occur if half or more of the 
involved steps (corps count as a half) share that negative 
condition. 
Max: Attacker are subjected to a maximum shift of 2AL  
 
8.33 Supply State Check: The supply state of 
each unit involved in a combat is checked at the 
INSTANT before combat. 
 
8.4 Combat Resolution 
8.41 Overview: Each side fires simultaneously, 
unless Combat Surprise is achieved (see 8.42). Each 
side rolls a die, applying the combat die roll 
modifiers, representing its fire. Each player consults 
the appropriate column (totals their combat strength - 
shifting left or right as appropriate - see 8.32) on either 
the Corps Combat Table (if only corps are present in 
firing side) or Army Combat Table (if at least one army 
is present in firing side). Tables are located on the 
Combat Tables and Mechanics play-aid. 
 
The result of the fire is the number of Loss Factors 
(LFs) that must be satisfied by the opposing side 
(either by reducing {flipping} or eliminating units). 
 
The side inflicting the higher LF is the winner of the 
combat OR the side avoiding elimination in the 
combat (if one side was eliminated). If LFs are tied and 
the defender is not eliminated, the defender wins the 
combat. 
 
8.42 Combat Surprise! There are two 
circumstances under which an attacking side fires 
first in combat: Special Asset or Cavalry Surprise. 
“Achieving combat surprise” results in firing prior to 
the enemy’s fire: the enemy takes losses first, then 
returns fire. The attacker declares their intent and 
attempts to achieve combat surprise via one of the 
two methods. 
 
8.421 Special Asset Surprise:  If an attacker has 
special assets present and the defender does not, the 
attacker may attempt to achieve surprise 
 
Special Asset Surprise Attempt 
Roll Result 
1-4 Surprise achieved – attacker fires first  
5 No surprise and eliminate an attacker SA 
6 Operational debacle: Defender fires first 
 
8.422 Cavalry Combat Surprise: An attacker 
may attempt to achieve Cavalry Combat Surprise if 
four conditions are met:  
• Weather: No Mud 
• Terrain: Defending space is clear terrain and the 
attacker is NOT subject to the river crossing penalty 
• Cavalry: Attacker has more cavalry steps than 
defender  
• CAV Leader: Wrangel, Budyenny, Ghai-Khan, 
Makhno or Krasnov is participating in the attack.  A 
leader may attempt only once a game turn and a side 
may only attempt Cavalry Combat Surprise once an 
Action Round. 
 
Cavalry Surprise Attempt 
Roll Result 
1-4 Surprise achieved – attacker fires first  
5 No surprise and attacker loses a cavalry step prior 
to combat fire 
6 Operational debacle: Defender fires first! 
DRMs: -1 to die roll if Wrangel or Budyenny attempting 
-1 to die roll if the attempting side has deployed a special asset  
 
8.43 Triggered Combat in Same Space: There 
are no combat die roll mods or Column Shifts if combat is 
triggered in the same hex between enemy forces. For 
example, combat within a space may be triggered through 
the Switch Sides Action Card. The force triggering the
```

### PDF page 18

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:18 
combat is the attacker. If the attacker fails to win, retreat 
one space (usual retreat priorities).  
 
8.5 Taking Losses 
8.51 Overview: LFs are satisfied by reducing 
(“flipping” – from full to reduced side) or eliminating 
units. Each unit reduced or eliminated satisfies the 
amount of LFs indicated on their counter.  
 
For example, the elite RED 9th Army has a LF of 3 
(depicted in rule 3.22). If the WHITE generated a LF of 3 
with its combat fire, RED could either flip the unit, if it is 
currently at full strength, or eliminate the unit, if already 
flipped (or reduced) and replace the unit with a elite corps 
from the Strategic Reserve. Players must satisfy all of the 
LF registered on their side, if possible. Occasionally, 
LFs that cannot be satisfied are ignored. For example, if 
the “full strength” elite RED 9th Army is alone and  
“suffers” 5 LFs of enemy fire, 2 LFs would be ignored 
since 6 LFs are require to reduce that unit from its full side 
to its reduced side and then to eliminate the unit. 
  
The DEFENDER always takes losses first. 
 
8.52 Army Losses: The general rule of thumb is 
that corps replace the same type of armies (inf, cav, 
elite) from their camp (ex: ASFR), Faction (ex: 
Ukraine) or side (ex: RED). A separate table is 
provided below for each side. Whenever an army is 
eliminated, place a full strength replacing corps from 
the Strategic Reserve box where the army was 
eliminated (use reduced strength corps if no full strength corps 
available). This corps may suffer additional required 
losses if needed.  If corps are not available, the army 
is permanently eliminated from the game (Exception; 
see Makhno Faction rule). 
 
White Corps Replacing Armies 
Army Corps that may replace 
Army belonging to 
specific camp 
Corps from that camp. For elite 
armies, elite corps or a regular corps if 
no elite corps is available 
Romanov Any corps 
 
RED Corps Replacing Armies 
Army Corps that may replace 
Elite RED Inf 
Army 
RED inf corps: elite or regular corps if 
no elite corps available 
RED Inf Army, Res 
or IA 
RED inf corps 
Elite RED Cav 
Army 
RED cav corps: elite or regular 
RED Cav Army RED cav corps 
Cheka Res Cheka or elite infantry 
 
Faction Corps Replacing Armies 
Army Corps that may replace 
Elite Army Elite or regular corps 
Regular INF Army Regular infantry corps 
Regular CAV Army Regular cavalry corps 
 
Other Armies 
No replacing corps placed. Exception: VDG. 
Switch Side armies: specific corps for each army 
 
8.53 Leader Losses: If all of a leader’s 
accompanying units are eliminated, roll a die. If the 
die roll is higher than their leadership rating, the 
leader is permanently eliminated from the game (this 
does not affect In-Fighting). Additionally, the side suffers 
a VP loss equal to the leader rating of RED or 
WHITE leaders (see rule 12.5). If the leader survives, 
retreat two spaces (following usual retreat priorities) and 
the attacker may advance into the a space the leader 
occupied. 
 
8.6 Retreats 
• Overview: If an attacker wins the combat, the 
defender is required to retreat unless the defender 
successfully exercises the option to cancel 
retreat. Attackers do not retreat.  
 
• Length of Retreat: The defender retreats 1 
space if the difference in LFs is 1 and 2 spaces if 
the difference in LFs is 2 or more.  
 
• Retreat priority:  
o 1sT: a supplied controlled adjacent space. 
o 2nd: a controlled adjacent space. 
o 3rd: enemy controlled adjacent space(s) 
(paying one additional step for the entire stack if the 
retreating force ends in such a space). If a force 
ends in an enemy controlled space(s), the 
space(s) converts to friendly control (forces 
always control the space they are in), but they do 
not convert space(s) they retreat thru. 
 
• Retreat Restrictions: The defender retreats 
their forces per these restrictions: 
o May not enter a space with enemy units 
o May not retreat back into the original 
defending space 
o May retreat thru spaces in violation of 
stacking, but if forced to end in a space that 
violates stacking, the excess forces are 
eliminated (enemy selects forces eliminated).
```

### PDF page 19

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:19 
• Elimination Due to a Retreat: Forces which 
cannot retreat the required number of required 
spaces are eliminated. Armies eliminated in this 
manner are considered to have been eliminated 
Out-of-Supply (OOS) and RED or WHITE 
leaders suffer VP penalties (see 12.5). 
 
• Different Spaces: Defending forces may 
retreat to different spaces. 
 
• Attacking Previously Retreated Units: If 
defending units retreat (retreating leaders are not 
affected) into a space that is attacked later in the 
Round, they do not add any defensive fire and are 
eliminated if the defender suffers any LFs.  
 
• Canceling Retreat: A defender may choose to 
attempt to cancel retreat if they have an elite unit 
present and at least 2 friendly steps. Roll a die: 
 
Attempt to Cancel Retreat 
1d6 Result 
1-3 Defender may cancel retreat: lose one additional step  
4-5 Defender retreats 
6 Defender retreats AND loses one additional step  
DRMs: (maximum of +2 or -2) 
• -2 if fortresses  
• -1 if mountain or swamp 
• -1 if defending Cheka unit present 
• -1 if attempting stack has a leader with a 4 leader rating 
• +1 if side is currently subject to In-Fighting 
• +1 if enemy captured friendly home region VC this turn 
• +2 if clear space 
 
8.7 Advance 
• Overview: Any remaining attacking forces (full 
or reduced if a unit) may advance if the defending 
units retreat or were completely eliminated in the 
combat. 
• Length of Advance: If the defending force 
was eliminated or retreats one space, any 
attacking units (and leaders stacked with these attacking 
units) may advance into the defender’s space (up to 
stacking limits). If the defender force retreats 2 
spaces, any attacking units may follow the path 
of the retreating units. Exploitation may be 
attempted in either case, and in the case of a one 
space retreat, may advance up to two spaces 
(12.1). MUD: During Mud turns, the length of 
advance is limited to 1 space in all cases. 
• Exploitation: Leaders and their exploiting units 
may utilize exploitation to follow a different path 
than retreating units. See 12.1 
• Terrain and Advance: All advancing units 
must stop when entering a swamp, mountain or 
fortress. 
 
8.8 Special Assets 
Special Assets include Air, Tanks, Artillery and 
Armored Trains and can impact combat (combat 
modifiers or combat surprise). Special Assets are 
generated by Action Cards. Some factions also 
possess Special Assets that are usable only if their 
forces are exclusively involved in a combat.  
 
When generated (through play of 
appropriate ACs or gaining control of 
a Faction), Special Assets are 
placed into a side’s Special 
Asset Box (SAB). WHITE’s SAB is further 
subdivided into three sections: North, South and East.  
Each has an associated “source” space (ex: East: 
Vladivostok) that must be friendly controlled to place a Special 
Asset (and remain friendly controlled to keep the particular 
Special Asset). When placed, Special Assets must 
remain in the section where originally placed. A 
Special Asset may be utilized only ONCE in a game 
turn.  
 
Special Assets may be deployed if:  
o The attacking or defending space for side 
attempting to use the SA can trace a line of 
friendly connected rail spaces to the “source 
space”: 
o Faction: Its home region Victory City 
o RED: Moskva 
o WHITE 
▪ North: A Baltic Port 
▪ East: Vladivostok 
▪ South: A port on the Black Sea 
o A friendly leader is present in the space 
If conditions are met, a side may commit Special 
Assets to a combat (attacker first – or, optionally both 
select secretly and reveal simultaneously). Roll a die for 
each asset: 
 
Attempted Use of Special Asset 
Roll Result 
1-4 Special Asset may be utilized in this combat 
5 Special Asset unavailable for this turn  
6 Flip Special Asset to “wrecked” side: it may possibly 
be repaired during Logistics Phase: See 11.52
```

### PDF page 20

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:20 
8.9 Seasonal & Supply Combat Effects 
• Winter: All units that would normally be in full 
supply are in limited supply during the winter 
turns. Attacking units in limited supply suffer a 
negative column shift (one left). 
• Spring: If MUD occurs (always in Spring 1, a 1-2 die 
roll for Spring 2), advance after combat is limited to 
1 space, regardless of the length of retreat. 
Leader Exploitation is prevented during MUD. 
• Limited Supply: Attacking units suffer a ONE 
column shift to the left (example: 5 column becomes 
the 4 column when firing on either Combat Table). 
• Out of Supply (OOS): Attacking units suffer a 
TWO column shift to the left. Defending units 
suffer a one column shift to the left. 
• One half or more: Penalty applies if half or 
more of the units (measured by steps) suffer the 
particular adverse supply condition. 
 
9.0 Strategic Redeployment (SR) 
9.1 General Rules 
Players may use an AC for Strategic 
Redeployment (SR). They may not take 
this option in sequential Rounds (example: 
if a player  “SRs” Round 1, they may not “SR” Round 2). By 
playing an AC as Strategic Redeployment, a player 
may move a number of forces (one at a time) according 
to the Card Value and table below: 
 
Strategic Redeployment and CV 
CV Maximum and type of forces 
2 2 corps 
3 3 corps or 1 leader or 1 army 
4 4 corps or 1 leader and army 
5 5 corps or 1 leader, army and corps 
 
9.2 On-Map SR: Forces may move an unlimited 
number of friendly RAIL controlled, connected, and 
supplied spaces. Exceptions: 
• Far East: Only corps and Czech Armies may SR 
into or out of the Far East Region. 
• Factions: Countries and republics may only be 
SR’d within their home region. Major Powers 
may SR by rail through friendly, supplied spaces. 
• OOS, IA, greens: Prohibited from SRing. 
 
9.3 Off-Map SR – The Strategic Reserve  
Corps in the Strategic Reserve Box are “off map” 
units that provide needed reinforcements. 
Additionally, they are placed in the space of an 
eligible eliminated army. 
 
9.31 Into the Strategic Reserve box 
Corps may SR into Strategic Reserve if they are in 
supply. Simply remove the corps and place in the 
Strategic Reserve. Armies and leaders may NOT 
enter the Strategic Reserve. 
 
9.32 Out of the Strategic Reserve box  
 
• RED: Corps may SR out of the Strategic 
Reserve onto a controlled and supplied home 
region VC or on any space with a supplied RED 
unit as long as that space is connected via RAIL 
connections thru friendly spaces to a friendly, 
supplied Moskva.  
 
• WHITE: WHITE corps, depending on its Camp 
affiliation, may SR in the following ways:  
o ASFR: Corps may SR onto a controlled and 
supplied home region VC, or on any space 
with a supplied WHITE unit, as long as that 
space is connected via friendly rail spaces to 
a friendly Yekaterinodar (310)  or Sevastopol 
(301) 
o Don: may only SR to a controlled and 
supplied space in the Don or Kuban Region. 
o Siberian or Siberian Cossack: may only 
SR to a controlled and supplied space in 
Urals North or Urals Central 
o Baltics: may only SR into a controlled and 
supplied space in the Baltics or Finland  
o Intrinsic: may only SR into any supplied 
and controlled WHITE VC in RED or 
WHITE home regions 
 
• Factions: Faction corps may SR out of the 
Strategic Reserve onto controlled and supplied 
home region Victory Cities. Major powers may 
SR to a force containing supplied unit(s) of their 
faction. 
 
 
 
 
 
 
 
 
 
 
 
ToC supply rules are similar to most strategic level 
games, hopefully somewhat simpler, but with enough 
detail to force players to grapple with the same strategic 
supply issues as RCW commanders. Forces must trace 
supply through controlled spaces to a friendly supply 
source (indicated on the map). Limited Supply units 
move 1 less space, while Out of Supply (OOS) units can 
still move – but, only 1 space.
```

### PDF page 21

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:21 
10.0 Supply/Attrition 
10.1 General Rules 
Forces possess one of three supply states: Full, 
Limited and Out of Supply (OOS): 
• Full Supply (FS): To be in Full Supply, forces 
must trace supply thru connected, controlled and 
supplied spaces to a friendly supply source 
(indicated on the map). NOTE: WHITE may trace supply 
through neutral on map Major Power forces; RED may 
NOT. 
• Limited Supply (LS): To be in Limited Supply, 
forces either occupy a space in the Southeast 
region, or, during the winter, would otherwise be 
considered to be in Full Supply.  
• Attrition Supply (AS): A few forces are 
always considered supplied (“attrition supply”):  
o Neutral (uncontrolled) Central Powers and 
Czech Legion  
o Insurrection Armies (IAs) & Green forces 
o RED & WHITE FE (Far East) Corps 
o Japanese, Chinese and Mongolian Armies 
o Socialist Revolutionaries until committed 
• Out of Supply (OOS): Any force not in FS, AS 
or LS. 
 
10.2 Supply Sources 
• RED: Any controlled space marked with a RED 
supply symbol – see game map. 
• WHITE: Any controlled space marked with a 
WHITE supply symbol – see game map. 
• BOTH: A few spaces provide supply to both 
sides: the border of the space is “candy cane” 
(alternating red & white) colored. 
• Factions - General: Any VC in their home 
territory or their controlling side’s supply 
sources. As long as a Faction’s forces can trace to 
any VC in their home territory, they are in full 
supply (except in winter – when they become LS like any 
other force). Makhno and West Ukraine forces are 
in supply if they are anywhere within their home 
region. 
10.3 Limited Supply (LS) Effects 
Limited Supply forces move one less space and units 
suffer a negative column shift when attacking. 
10.4 Out of Supply (OOS) Effects 
Activation: Activating an OOS stack 
costs ONE Activation for each leader 
or unit. 
• 1 Space Movement: OOS forces move only 
ONE space.   
• Negative Column Shift: OOS units suffer a 
negative shift when attacking (2) or defending (1).  
• No SR: OOS forces may not SR nor may a unit 
be SR’d to an OOS space. 
• Elimination:  OOS forces are eliminated during 
the Attrition Step of the Logistics Phase.  
 
10.5 Control Markers (CMs) 
Control markers are placed to indicate control of a 
space. At the beginning of the game, all spaces within 
a side’s home region are considered friendly, unless 
controlled by the enemy (indicated in the setup). When a 
supplied unit enters a space, place a control marker.  
Some forces do NOT place CMs: 
• OOS Units 
• Green Units 
• Insurrection Armies (IAs) 
• Leaders 
• The Central Powers 
 
All units control the space they occupy. 
 
10.6 Logistics Phase Attrition Step 
• Simultaneously: Attrition is conducted 
simultaneously. Therefore, elimination of an 
OOS enemy unit cannot open a supply line to a 
friendly OOS unit.  
• Units: OOS corps are placed in the Dead Box. 
OOS armies are eliminated and placed on the 
turn track 3 turns later (when they may be rebuilt). 
Additionally, take a corps from the reserve for 
each OOS eliminated army and place in the Dead 
Box. If no corps exist, the army is permanently 
eliminated. 
• Spaces: Any friendly controlled space, that if it 
contained a friendly force, would be eliminated 
for OOS, becomes enemy controlled. 
• Leaders: Although a leader is not a unit, a 
leader is permanently removed from the game if 
it is OOS, with the resulting VP penalty (equal to the 
Leader Rating) for RED or WHITE leaders (12.5). 
• Czech Legion and Central Powers: Czech 
Legion and Central Powers forces are ignored for 
supply purposes while they are uncontrolled. 
 
 
 
 
 
 
 
 
 
Two important uses of Action Cards include generating reinforcements 
(new units) and replacements (a way to repair/rebuild units). 
Replacement Steps (RS) may also be utilized to purchase Influence 
Points (utilized during the Political Phase) and some leaders. 
 
Repairing and rebuilding units is geographically restricted by friendly 
controlled Resource Centers (they act as faucets). 
Additionally, both sides are subject to constraints, and penalties. 
However, either side can obtain bonuses thru control of key locations 
and selection of particular Political Cards (during the Political 
Phase).
```

### PDF page 22

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:22 
11.0 Reinforcements & Replacements 
11.1 Principles Governing Reinforcements 
• Overview: Each side has a number of ACs (when 
played as an event) that generate additional forces. 
These ACs are removed from play when utilized 
as events (if an asterisk precedes the event name).  
• General Placement: Unless stated on the 
Action Card, forces are places as follows: 
o Armies/Leaders: Home region Victory City 
(RED=Central, East, North…WHITE=Urals 
Central, Urals North, Don, Kuban). RED 
may also use Tula and Smolensk. Both sides 
may place units in their Causalities Box (and 
will need to rebuilt, of course). 
o Corps: Strategic Reserve 
 
Forces placed in a specific location may NOT be 
placed if the location is either out of supply 
(OOS), enemy controlled or would result in over-
stacking (if the reinforcing unit is a corps, it may 
be placed in the SR - if an army, it may be placed 
in the Dead Box).  
• Exceptions: Switch Sides and Green Uprising 
ACs generate Insurrection Armies and Greens 
may be placed on enemy controlled non-Victory 
City spaces. 
• WHITE camp restrictions: Siberian or 
Siberian Cossacks in Urals North or Urals 
Central, Don Cossacks in Don, AFSR in Don or 
Kuban. If White Linkup (7.25) occurs, these 
restrictions are ended. 
• Arriving Reinforcement Track: Full or 
Flipped? Each side has a 
reinforcement track governing 
whether armies arrive full or 
flipped. Action Cards may 
move the marker on that track such that armies 
arrive full. Insurrection, Subjugation and Faction 
Armies ALWAYS arrive FULL. 
• Sequential Round Restriction: Reinforcement 
cards may not be played in sequential action 
rounds by a side. 
11.2 Principles Governing Replacements 
• Generating Replacement Steps (RS): The 
Card Value (CV) of an AC played for 
replacements generates that number of 
Replacement Steps (RS) for RED or WHITE. RS 
is also generated by capturing/controlling key 
territory (see RS bonuses),various bonus (from control 
of factions and various game events) and as a function 
of some Political Cards (generated during the Political 
Phase). 
• Constraining RS: Ability to spend RS is 
limited by Resource Center Capacity (see below). 
• Bonus RS: Each side is eligible for various 
bonus RSs 
• Spending RS: Each corps step costs ½ 
replacement step (RS) to rebuild or repair, while 
each army step costs 1 RS (NOTE: Units marked with 
a dot in the upper right hand corner may not be rebuilt or 
repaired). Spending RS is restricted (“throttled”) 
by the available capacity of Resource Centers: 
RS flow thru Resource Centers. To repair or 
build a unit in a space, trace that space via 
controlled and supplied rail spaces to the 
Resource Center. 
• RS may also be spent to purchase leaders 
and Influence Points (IPs are utilized to gain 
control of Factions and influence the Political Involvement 
Tracks).  
• Faction Replacements: Each Faction VC 
generates 1 or 2 RS for use with their forces. See 
11.2 
• Sequential Round Restriction: Replacement 
cards may not be played by one side in sequential 
action rounds.  
• Use or lose: Replacements Steps cannot be 
saved from one turn to the next. 
 
 
 
 
 
 
11.2 Generating RS 
RED & WHITE 
• Play of an AC for Replacements: The Card 
Value (upper left hand corner) of an Action Card 
generates that number of RS: mark on a side’s 
Replacement Track 
• Various Political Cards (PCs): Some PCs 
(see Supplement) generate RS for the side 
selecting the card (indicated on the PC). Limit of 2 
RS per Political Phase. 
 
FACTIONS (for use with indicated faction forces): 
Controlling side MAY spend Faction RS on their 
controlled Factions. Cards do NOT generate Faction 
RS. Rather, Faction RS are generated per the 
schedule below: 
• Republics & Countries: ONE RS per friendly 
controlled VC spent exclusively on the associated 
faction. Exceptions: 
Before spending any Replacement Steps (RSs), verify if RS  are 
constrained. Next, apply any bonuses or penalties. Finally, apply 
General Corruption and Inefficiency (11.51). Each side will then 
have the total RS they can spend that turn. However, there are 
additional challenges spending RS on Influence Points, and, in 
the case of WHITE, Port Corruption when attempting to spend RS 
using a friendly port.
```

### PDF page 23

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:23 
o Turkistan & Finland: TWO RS per 
friendly controlled VC 
o Poland: TWO RS per friendly controlled VC 
if Poland is enemy occupied. THREE RS if 
there is enemy unit adjacent to Warsaw  
o Ukraine: Since Ukraine has 2 VCs, they also 
receive TWO RS 
o ALL: Units outside of their home region may 
NOT be repaired. 
• Major Powers: Central Powers 2 Faction RS 
(may be spent repairing, but not rebuilding, any CP unit), 
the Allies 1 Faction RS, Czech Legion 1 RS (and 
if control IGSR Train, roll a die: 1-3: +1 RS) 
 
11.3 Constraining RS  
• BOTH 
• Home Region loss of control (optional): 
A side that does not control at least one VC 
in a friendly home region loses 1 RS PER 
such region. A nod to momentum. 
• RED  
o Death of Trotsky or Lenin: If Trotsky or 
Lenin has been removed from the game, roll a 
die: 
1-2: Subtract 2 RS, 3-4: Subtract 1 RS,  
5-6: No effect 
o VCs: Reduce RED RS by two for each of 
Petrograd (701) OR Moskva (801) if they are 
WHITE controlled. 
• WHITE  
o VCs: Reduce WHITE RS by two for each of 
Sevastopol (301) OR Omsk (514) if they are 
RED controlled. 
o In-Fighting: Corruption In-Fighting chit 
reduces RS (13.51). 
o Central Powers: If RED controls the CP, 
WHITE subtracts 2 RS  
• Factions  
o Blocked: If a Faction’s home region VC is 
enemy controlled (in the case of Poland, Warsaw 
and the in the case of Ukraine, Kyiv), the Faction’s 
controlling side may NOT spend associated 
RS. 
o  
11.4 Bonus RS 
Bonus: Both 
Enemy Home Region VC: 1 RS (immediately marked 
on the game track) to the capturing side of an enemy 
home region Victory City during the Action Phase. 
Limit: A VC can only generate one such RS a turn. 
(David J’s clarification: Capturing a VC, “losing control of it”, 
and recapturing results in only 1 RS for the game turn).  
 
Additionally, a side receives 1 IP (Influence Point)  for 
capturing an enemy home region VC, which is placed 
either on a Faction or an Influence Track. 
 
 
Ukraine: 1 RS per control of each Ukrainian VC  
 
 
 
Enemy Home Region (optional): A side that 
controls all VCs in an enemy home region gains 1 RS 
PER enemy home region controlled. A nod to 
momentum. 
 
BONUS: RED 
Turkistan: 1 RS for RED if RED can trace a friendly 
rail line from Turkistan to a RED or WHITE HOME 
Region VC. 
RED Polish Levy: RED rolls a die: RED receives 
that number of RS (mark on game track - See 15.44 Poland). 
 
BONUS: WHITE 
Bonus Western Allies RS: WHITE receives 1 RS 
per each of the USA, France and Britain controlled 
factions, if WHITE AC#1 (Kolchak’s Coup) has 
been played as an event. France is CP restricted, so, 
consequently, the French RS bonus does NOT occur 
until after the CP withdraws. Additionally, the Allied 
bonus may increase to 2 RS each for control of 
Britain and USA through play of WHITE AC#31. 
Eliminate the bonus as Western Allies withdraw. 
Tsar: If the Tsar is “Rescued” (13.1), WHITE may 
receive RS (die roll 1-4: 1 RS, 5-6: none) 
Central Powers: WHITE Control of the CP 
generates 2 RS. 
 
11.5 Spending RS 
11.51 General Corruption: Before spending any RS 
during the Logistics Phase, roll a die for each side:  
1: No Effect, 2-4: Subtract 1 RS, 5-6: Subtract 2 RS. 
If In Fighting in effect for a side, add 1 to the die roll. 
 
11.52 Leaders, Special Assets & IPs: In contrast 
to spending RS to repair/rebuild units (which is 
conducted sequentially - WHITE first), spending on leaders, 
special assets and influence points (IPs) is conducted 
secretly and concurrently. [Optional: WHITE spends 
first]. Both sides write down the amount they will 
attempt to spend on other RS purchases. Reveal. 
Each side conducts a die roll and consults this table:
```

### PDF page 24

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:24 
Attempted Influence Point (IP) Purchase 
Roll Result 
1 All RSs wasted and IPs not generated 
2-5 Receive IPs equal to RSs spent 
6 Receive IPs equal to RSs spent +1 (a free IP) 
DRMs: WHITE: +1 if Czar alive, -1 if Denikin or 
Kolchak on game map  
BOTH: +1/-1 if leading/trailing in VCs, -1 if In-
Fighting in effect (for the side attempting IP purchase) 
Spending RS on leaders & IPs: 
• Leaders: Leaders  (marked with a “P” on their counter) 
may be purchased (limit of 1 per turn) at a cost of their 
leadership rating on their counter (example: leader with a 
2 rating costs 2).  Purchased leaders are placed in a 
controlled VC subject to army Faction or Camp 
restrictions. 
• Influence Points: IPs are used to gain control of Factions 
(15.24) or influence Political Involvement Track 
resolution (15.27). Simply place the IPs purchased on 
each Faction and/or Involvement Tracks (limit of 1 IP per 
each Faction and/or Involvement Track).  
• Special Assets: Special Assets are repaired by spending 
IPs: 2 for WHITE per Special Asset, 1 for RED, 2 for 
Factions 
• Optional Vinny Rule: Ignore the 1 per faction/ Political 
Involvement Track limit. 
 
11.53 Rebuilding & Repairing Units: After 
spending RS on leaders and Influence Points, players 
rebuild & repair units (WHITE first). 
• Cost: Players spend ½ RS per corps step and 1 RS per 
army step to rebuild/repair units 
• Dots: Units with a dot in the upper right hand corner 
may NOT be rebuilt or repaired. 
Resource Center Replacement Step (RS) Capacity: 
Each Resource Center has an intrinsic capacity (indicated 
by a large number on the game map next to the  location) 
to spend accumulated RS rebuilding or repairing units. 
PORTS: Turn 9 or before: Ports have an 
indicated intrinsic capacity and may be used 
by WHITE if it controls the space and the 
indicated Britain, France and/or USA faction 
in the associated Sea Zone. For example, in 
the case of attempting to use Baku, WHITE must control 
Britain. Turn 10 or after: WHITE leads in Victory Points 
and WHITE played W1, W8 and W31  
• Resource Centers: “Faucets”: Think of the 
Resource Centers as faucets that control the flow of 
RS to locations. When repairing or rebuilding a unit, a 
player must trace the RS expenditure from the unit’s 
location via friendly controlled rail lines to a friendly 
supplied Resource Center. The amount spent is then 
deducted from the capacity of that Resource Center.  
• Port RCs: Port Corruption (only WHITE may 
use ports), WHITE simply declares an intention to use 
a friendly port for spending RS and then makes a die 
roll on the Port Corruption table to determine if any 
RS is lost for that turn: 
Port Corruption 
Roll Result 
1-5 No Effect 
6 -1 RS (the RS is lost) 
7+ -2 RS (the RS’s are lost) 
+1 if port is Vladivostok (+2 if Kolchak is in drug addicted state) 
 
• Rebuilt Army Placement 
RED: Any home RED region controlled VC. 
WHITE: Any home WHITE region controlled 
VC along with these “Camp restrictions”:  
o Baltic: Rebuilt in East Prussia. The North 
Army may be rebuilt in any Baltic port, East 
Prussia, Murmansk or Archangel. 
o Don Cossacks and ASFR: Don or Kuban 
VC 
o Siberian Army and Siberian Cossacks: 
Urals North or Urals Central VC. 
o Intrinsic (army not belonging to any camp): 
Any WHITE home region VC 
Non Major Power Factions: Home region 
supplied VC, unless specified in Faction specific 
rules. 
Major Power Factions:  
o Czech Legion: any controlled VC in Urals 
North or Urals Central 
o Britain: Slav Britain Legion at Archangel or 
Murmansk, RBEF 1&2 at the port where 
they arrived 
o USA: Omsk. 
 
Rebuilt Corps Placement: ALL rebuilt corps are 
placed in the Strategic Reserve utilizing capacity of 
any friendly Resource Center. 
 
FAR EAST Recruitment: Each side may spend 1 
RS to build FE Partisans. See 13.41 
How does this work? Assume WHITE wants to spend five RS 
rebuilding & repairing units. 
 
WHITE builds a full army (cost of 2 RS) at Perm (Urals North) using 
the RC at Perm (1) and Izhevsk (1). In the Don, WHITE builds a 
reduced army (cost of 1 RS) at Rostov using the RC at Taganro 
(338). Since WHITE controls Britain – which is one of the factions 
required to use ports in the Black Sea (403) – WHITE then attempts 
to also use the port at Taganrog. WHITE must roll on the Port 
Corruption table. Unfortunately WHITE rolls a “6” (no die roll 
modifiers apply) and loses 1 RS. Snap! WHITE has 1 RS remaining 
and uses the RC capacity from Novorossiysk (308) – since it can 
trace a friendly rail line to Novorossiysk -  to flip the newly built 
army at Rostov to full. 
 
RED will benefit from this Resource Center “faucet” mechanic, 
since their resource centers are likely to be all connected (interior 
lines). However, WHITE is not so lucky: they will have “pockets” of 
RC capacity and thus will be quite restricted.
```

### PDF page 25

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:25 
12.0 Leaders 
12.1 Basic Leader Capabilities 
All leaders have these basic capabilities: 
• Withdrawal:  A stack may retreat to a friendly 
adjacent supplied space (or spaces) if combat is 
declared against the space it occupies. All units must 
retreat with the leader and may retreat to different 
adjacent spaces. A failed withdrawal attempt by the 
defender produces a +1 CM for the attacker. 
Additionally, a leader without units may attempt 
withdrawal if an enemy unit attempts to enter its space 
(note: this is also indicated in 7.15) 
• Pursuit: If a defending stack withdraws, a leader 
and at least one unit from the attacking stack(s) may 
enter the vacated space (not all units in the leader’s 
space are required to pursue). If the leader 
successfully pursues, and enters the vacated space, 
mark the attacker’s space with a combat marker. 
Combat may then be initiated against ANY adjacent 
enemy space(s). This process (withdrawal and 
pursuit) may continue as long as an enemy stack 
successfully withdraws and the attacking stack 
successfully pursues. 
• Reinforce: If an enemy stack attacks an adjacent 
space, a stack (which has not previously withdrawn or 
failed to withdraw or reinforced or failed to reinforce 
during the active player’s round) may reinforce (abiding 
by stacking limits) the attacked space. If the reinforcing 
attempt is successful, place the leader and at least one 
unit in the target space. Then, conduct combat. This 
also produces a +1 CM for the defender. 
• Counterattack: If a defender inflicts more losses 
than an attacker, the defender may counter attack 
(against total attacking force). In this combat, there is no 
advance, retreat, terrain combat shifts and/or combat 
modifiers: just roll dice. Only those units that 
participated in the attack are subject to counterattack 
losses.  
• Exploitation: Exploitation occurs if: 
o The attacker “won” the combat 
o cavalry is present 
o it is not a MUD turn 
o a defender retreated  
o a leader is present (in the case of multi-space  attacks 
the cavalry unit(s) and the leader do not need to be in 
the same space) 
 
If these conditions are present, the first space entered 
must be the defender’s space.  After that, the cavalry 
unit(s) and the leader (attacker’s option) may advance 
into an adjacent space (Exploitation) that does not 
have a Combat marker regardless of whether the 
required retreat was one or two spaces, while 
abiding by the usual advance after combat terrain 
restrictions. 
 
• Multi-space Attacks: In order to attack an enemy 
space from more than one adjacent space, a side must 
have a leader present in at least one of the attacking 
spaces, and in that space there must be an army 
present, and unit(s) from that space must participate in 
the attack. 
• Ability to utilize Special Assets: A leader present 
in a combat space may deploy a special asset 
(assuming condition met – see 8.8). 
 
Multiple leaders in the same space: Only one leader 
per space may use their capabilities during an active 
player’s Action Round. 
Just once: A leader that has participated in a combat may 
not utilize leadership capabilities to participate in another 
combat that action round during the current phasing player. 
 
 
 
 
 
 
12.2 Special Capabilities 
A number of leaders have special capabilities: 
• CAV (cavalry combat surprise - 8.42): Krasnov, 
Wrangel, Budyenny, Ghai-Khan, Makhno 
• Movement (see 12.6): Trotsky 
• Special Action: Unit Repair (see 7.32) Wrangel, 
Trotsky 
• Provide DRMs to various tables: Many!  
 
12.3 Use of Leader Capabilities 
• Multi-space attacks: No die roll is required. The 
only requirement is that the leader must be 
stacked in the space with an army and that at 
least one unit (corps or army) from that same space 
must participate in the attack. 
• Other Basic Capabilities: In order to use any of 
the other capabilities (Withdrawal, Pursuit, Reinforce, 
Counterattack and Exploitation), a side:  
o Must have an army present in the leader’s 
space (Exception: Leader without any units may 
attempt withdrawal. 2nd Exception: Faction leaders 
may not use these capabilities with exclusively RED or 
WHITE armies). 
o Declares an irreversible intention to use 
the capability and rolls a die:  If the 
resulting die roll is less than or equal to the 
leader’s rating, the player performs the 
related action.  
o Death? Alternate State? Inactivity? If the 
die roll is a “6”, roll again:  
o 1-2: flip leader counter to its backside (ex: 
Kolchak – “drug use” – 12.71… essentially the 
leader loses all leadership capabilities).  
o 3-5: no effect.  
I felt I couldn’t make a Russian Civil War game without leaders – too many 
great/infamous characters involved in this particular RICH story. Leader 
counters represent more than just the personality; they represent the 
associated organization and concentrated resources to conduct campaigns. 
The other primary reason leaders were added was to enable players to 
exercise an amount of operational flexibility I feel is required in a fluid 
strategic game.
```

### PDF page 26

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:26 
o 6: Death: remove leader from game. 
• Special Capabilities: Ability to use the special 
ability is in the rule related to that capability. 
12.4 Leader Purchase & Placement 
During the Replacement Phase, a side may spend RSs 
equal to the leader’s rating to bring an “available for 
purchase” (counter contains a circled “P”). 
 
12.5 Leader Elimination & Removal 
• Elimination: Leaders are permanently 
eliminated from the game in one of these ways: 
o Play of a specific AC 
o RED In-Fighting (Accusation) 
o Major Power Withdrawal 
o If a leader is eliminated OOS 
o An enemy unit enters a space containing only a 
friendly leader(s) that fails to retreat  
o Voluntary removal 
• Involuntary Removal: If a RED or WHITE leader 
(not Faction) is eliminated involuntarily due to OOS 
or failure to retreat (if an enemy unit enters its space), 
the controlling side loses a number of VPs equal to the 
leader’s rating (ex: Trotsky costs RED 4 VPs). 
Exception: Lenin: Cost is 4 VPs. 
• Voluntary Removal: Non-OOS Friendly leaders 
may be voluntarily removed. Roll a die:  Divide by 2: 
round up. Result is the VP loss. 
• Effect on In-Fighting: If a leader is eliminated or 
removed, they do not affect In-Fighting (example: the 
loss of Trotsky or Stalin). 
• Faction Leader removal or elimination: No VP 
cost to the controlling side. 
 
12.6 Leader Movement 
• General: A leader’s Movement Allowance (MA) is 
equal to their leadership rating (example: Denikin has a 
leader rating and MA of 4). 
• Trotsky Rail Exception: Trotsky may either move 
an unlimited number of friendly controlled and 
supplied connected rail spaces using Special Action 
10.32 OR may move up to 4 spaces (if space is activated 
for movement). 
• Lenin: Lenin may not move from Moskva. If forced 
to retreat, eliminate Lenin from the game. 
• Tsar: May move 1 space with a unit when arrested 
with a RED unit(s). 
• Supply & Weather: Leaders are subject to 
movement restrictions regarding supply status  and 
weather (same as units). 
• If alone and enemy attempts to enter: Enemy 
corps and armies may enter a space only occupied by 
a friendly leader. The leader may attempt to retreat 
prior to combat. If they fail, the leader is eliminated 
(with an associated VP penalty12.51). 
 
 
 
 
12.7 Leaders: Alternative States and Inactivity 
Leader counters have a backside (to their counter). When on 
the backside, leaders are either subject to “alternative state 
“ or inactivity rules below.  
12.71 “Alternate States”: The following leaders’ 
backside counter have these effects: 
 
Kolchak: Drug Use. Loses all 
leadership capabilities and 
generates an additional +1 on the 
port corruption table if using 
Vladivostok for RS. 
 
Kappel: Kappel’s Coffin. Flip 
to backside and Kappel’s coffin 
may be utilized as a relic to 
inspire troops in combat (+1 CM) 
and avoid road 2 rolls. No leader rating, since, well, he 
is deceased. The coffin moves stacked with any unit it 
begins the Action Round with. If not stacked with a 
unit, eliminate the counter. Once on “the coffin side”, 
Kappel may not be returned to his alternative state 
(life! – perhaps in a future ToC expansion a 
resurrection/reincarnation table can be worked into the 
game). Note: if Kappel dies for any reason, utilize 
the Coffin side of the counter. 
 
Mai-Maevski: Debauchery. 
Loses all leadership capabilities. 
 
• Von der Goltz: Goes 
Green: Continues all leadership capabilities, just as a 
Green unit.  
 
• Gajda: Putsch. Loses leadership capabilities.  
 
• Krasnov and Bogayevsky: Non cooperation. 
Non cooperation with Don Caucasus forces triggered. 
Note: if one leader suffers the alternative state, both do. 
And, if one recovers, both do. 
 
• Lenin: Wounded. Loses all leadership capabilities. 
Note: Lenin starts the game in this state. 
• Tsar Nicholas:  Captured. If rescued by WHITE, 
flip the Tsar to his leader side. If killed by RED, 
remove from game (no VP cost to WHITE). Once 
captured, RED may move the counter 1 space along 
with any RED unit.  
• Brusilov: Goes WHITE: Brusilov goes WHITE: 
place with closest WHITE army. Note, he may flip back 
to RED, in which case, eliminate the counter from the game 
(no VP cost). 
 
12.72 Inactivity: Leaders lose ALL leadership 
capabilities except the ability to move. 
12.73 Returning to Normal State (or the front side 
of the counter). During the Logistics Phase, Event
```

### PDF page 27

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:27 
Segment, a leader may change from their “alternate state” 
or “inactivity” to their normal state (front side of the 
counter). A die is rolled during the appropriate segment: 
on a roll of a 1 or 6, flip the leader to its frontside 
 
FACTION/Other Leader Roster 
Leader Rating Faction Other 
Eichorn 2 CP  
Graves 2  USA  
Ironsides 2 Brit  
Mannerheim 3 Finland  
Makhno 4 Makhno CAV 
Petlura 2 Ukraine  
Red Prince  2 Ukraine (Archduke Wilhelm) 
Pilsudski 3 Poland  
Haller 3 Poland  
Pavlenko 2 W Ukr  
D’Anselme 2 France  
Syrovy 3 Czech  
Kappel 3 Social Rev White / coffin (12.71) 
 
RED Leader Roster 
Leader Rating Camp Enter Other 
Lenin 2  S wounded 
Antonov-Ovseenko 3 T 13  
Blyuker 3  I  
Brusilov 3  P (12.71) Go 
WHITE? 
Budyenny 4 S 16 CAV 
Egorov 2 S P  
Frunze 4 S P  
GhaiKhan 4 T 18 CAV 
Mironov 3  I CAV 
Stalin  2 S S  
Trotsky 4 T S Rail/Repair 
(7.32) 
Tukhachevsky 3 T P  
Vatzetis 3 T P  
Voroshilov 2 S 13  
Zhukov 2 S 20  
Enter: S=Starts game on board, P= Able for IP purchase, X = RED AC, 
I=Insurrection 
Note: Budyenny should have been in Stalin camp, however counter error 
shows him in Trotsky. 
 
WHITE Leader Roster 
 Rating Camp Enter Other 
TSAR *  S 13.1 
Belsky 2 none P  
Bogayevsky 3 DonCos P Non co-op 
(12.71) 
Denikin 4 AFSR S  
Dutov 2 Si Cos 22  
Gajda 3 Sib 4  
Ivano-Rinvo 2 Si Cos 2  
Khanzhin 3 Sib 16  
Kolchak 2 None 1 Drug use 
(12.71) 
Koshelev 2 Si P  
Kraznov 3 DonCos S Non co-op 
(12.71)CAV 
Mai-Maevski 3 ASFR 19 Debauchery 
(12.71) 
Tokmokav 3  I  
von der Goltz 3 NW/Baltic 29  May go 
Green 
Wrangel 4 ASFR 11 Repair (7.32) 
CAV, 
Yudenich 3 NW/Baltic 27  
Enter: S=Starts game on board, P= Able for IP purchase, X = RED AC, 
I=Insurrection 
 
12.8 Leader Cards (Optional rule) 
Leader Cards replace the generic leadership rating (on 
each leader counter) with specific ratings for each leader 
capability. If playing with Leader Cards, still use the value 
on the counter for purchase of “available for purchase” 
leaders and for movement allowance. The leader portrait 
contains both the Camp (if applicable) and a Code. The 
code indicates how the leader enters ToC: P=purchase, 
C=when controlled, receive that leader, V=variable, 
XX=year via AC, nc=no counter in ToC/informational 
card only.  Any leader specific rules are contained under 
the historical commentary. Letters and numbers on 
extreme right of the LC are leader ratings for each 
capability. 
 
13.0 Miscellaneous Rules 
13.1 Special WHITE Forces 
The Tsar: Nicholas II, Emperor of Russia, and his 
entire family were murdered by the Bolsheviks on 
July 17, 1918 at Ekaterinburg. 
 
If the Tsar is stacked with 
a RED unit (flip Tsar to 
Arrested!), RED may 
attempt to execute the 
Tsar by activating the 
space and rolling a die: 1-4 Tsar executed, 5-6 No 
effect…Central Committee orders not followed… 
investigation of counter revolutionaries ordered! 
 
IF TSAR is executed: Roll a separate die for Britain, 
France and USA: 1-2: place 1 IP, 3-4: place 2 IPs, 5-6: 
place 3 IPs (note IPs placed upon respective FCM on 
Faction Control Table) 
 
IF TSAR is rescued (WHITE gains control of the space 
with the captured Tsar and immediately flips the Tsar to its 
rescued side): 
• Roll a die. 1-3: RED Places ONE IP RED on ALL 
Republics …4-6: Place TWO on each 
• Place 3 Romanov armies into casualty box; WHITE 
may thereafter build these armies 
• WHITE possibly earns +1 RS each turn:  
Roll a die. 1-4: 1 RS, 5-6: No effect 
• Remove Denikin leader 
• Flip Tsar to leader side 
• WHITE AC#1 may not be played as an event 
 
Movement: While Arrested, RED may move the 
Tsar only one space with an accompanying unit(s). 
 
Other White Special Forces 
• Serb and Greek Expeditionary Forces: See 
Britain specific rules.
```

### PDF page 28

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:28 
• Von Der Goltz: VDG begins 
the game WHITE (part of NW 
camp), but may go green thru 
play of R#25. If VDG goes green as a result of a 
die roll on W29 or R25, flip VDG leader to green 
side, replace VDG armies with green armies and 
eliminate VDG corps from the game. If green 
armies already in play, eliminate all VDG forces 
from the game. 
 
• Bermondt Army: Place Bermondt Army in first 
WHITE controlled Baltic VC 
(RED determines which VC if 
more than one). RED may play an 
AC to cause Bermondt to “go green” through play 
of one of their “GREEN” ACs (R#6, R#41): see 
AC for instructions.  
 
• Chinese Army: Triggered by play of R#48.  
Roll a die: 1-4: Place army in Manchurian space 
5-6: No placement 
DRMs: +1 if Japanese army  in play 
 
13.2 Special RED Forces 
• Insurrection Armies: Upon play of R#7, R#23 
or R#46, RED may roll a die to determine if they 
immediately receive a RED Insurrection Leader, 
Blyukher or Mironov, to be placed with the 
Insurrection Army. 
• Peoples' Armies: Prior to the instant of a 
combat involving any space 
containing Peoples’ Armies, roll 
a die: 
 
Peoples Armies 
Roll Result 
1-3 Eliminate the army (and replacing corps) 
4-6 No effect 
Note: If RED is attacking, RED may call off the attack, after 
seeing the results of the die roll above. 
Modifiers: May apply only one of these: Stacked with Cheka 
unit +2, with a leader +1, with elite unit: +1,  defending +1 
 
13.3 Special Other Forces 
13.31 Green Units 
Green units are triggered by: 
• ACs: R#6, R#35, R#41 and W#13 
• Ukraine: Green Armies possibly generated 
during initial deployment 
• Green Peasant Army revolt 
Green units have these characteristics: 
• Are considered enemy units to both sides  
• Have attrition supply 
• May be activated only by a Special Action 
(Greens!) OR an AC allowing their activation 
OR if a side exclusively activates spaces 
containing friendly Insurrection Armies (then, at a 
cost of 1 activation per green space) 
• Do not place control markers 
• May not stack with any non Green forces 
• Are eliminated each Logistics Phase on a die roll 
of a 1 or 2 
13.32 Green Peasant Army Revolt 
When a Green Peasant Army Revolt is indicated by 
an Action Card and the Green Peasant Army is not on 
the game map or in casualty box, roll a die: on a roll 
of 1-3, the side playing the card must select one of its 
home regions and the enemy side may place the 
Green Peasant Army in any non-VC space in that 
region. If the Green Peasant Army is eliminated, no 
replacing corps is placed. 
 
13.33 Insurrection Armies (IAs) 
Unless indicated otherwise on the 
Action Card that generates a particular 
Insurrection Army (IA), these rules 
apply: 
• Placement: Indicated on the card. May not be 
placed on Victory Cities (ex: Kronstadt – W#48).  
• Placement: May only be placed on enemy 
occupied space if no other choice. This triggers 
immediate combat, which IA must win or dies. 
• May not place control markers 
• Have attrition supply 
• If a side activates a space containing an IA, it 
may only activate other spaces containing IAs 
and/or Green forces  
• IAs are placed per their generating ACs 
• IAs are eliminated during the Wrap Up segment 
of the Logistic Phase end of turn segment on a 
die roll of a “1” if they do NOT occupy a VC.
```

### PDF page 29

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:29 
 
 
13.4 Special Geography Rules 
13.41 Far East: I’ve included an abstracted Far East 
region with this version of ToC to account for that 
theatre’s impact on the conflict: which, was primarily to 
restrict supplies to the WHITE forces operating in the east. 
Just to give you an idea of the space/distances involved, if 
I were to have the Far East map at the same scale as the 
main map (Warsaw to Omsk), we would need to more than 
double the size of the game map to reflect Warsaw to 
Vladivostok. Hence, the Far East inset. There are two VCs 
in the Far East. Tracing RS from Vladivostok will be 
difficult: RED or Greens are likely to interrupt the rail line.  
Activation Restrictions & Cost: The Far East is 
not active until Central Powers withdrawal: meaning 
no activation or SRs. WHITE does receive VC credit. 
A side may activate a maximum of ONE SPACE per 
Action Round on the Far East map. Exceptions: a few 
Action Cards and spaces that contain FE capable 
armies. 
• Combat Restrictions: Retreats are only 1 
space and there are no multi-space attacks 
• Movement Costs; Each space entered costs 
units their ENTIRE movement allowance unless 
using strategic redeployment. 
• Recruitments: During the Logistics Phase, each 
side may spend 1RS and roll a die:  
1-3 place a friendly FE partisan unit (in a FE friendly 
restricted space) 
4-6 no effect 
• Repair: Far Eastern units may not be repaired 
• Restricted Forces: Only Far East (counters 
marked with a  “FE”), Major Power forces, the 
Socialist Revolutionaries (that begin in the FE) , 
Japanese, USA, WHITE Siberian corps and the 
RED FE Irregular Army, Mongolian, RED 15, 
Chinese and Ungren  may operate in the Far East. 
• Restricted Spaces: Entry to various FE spaces 
is restricted to the forces indicated: 
o Manchuria & East Mongolia: WHITE 
o Far East 1,2,3: RED 
o Sea of Japan: Japanese 
• Supply  
o FE (Far East) forces: RED and WHITE FE 
corps have attrition supply.  
o Japanese, Chinese and Mongolian armies 
have attrition supply. 
o Other forces permitted in the FE region draw 
supply as normal from their supply sources. 
• 1920 Withdrawal 
Beginning on the first turn of 1920, roll a die during 
the wrap up segment in the Logistics Phase: on a roll 
of “1”, permanently remove the Japanese, Chinese and 
RED Mongolian armies.  
 
Japan 
Japanese Political Involvement Track: Japan 
begins GREEN, but may move to RED or WHITE. 
(NOTE: This does not mean that Japan begins 
singing “The Internationale”, but, rather that 
they are pursuing their own interests at the 
expense of a WHITE victory).  
Entry into conflict: Upon play of AC#36 by either 
side, place Japanese forces in space 902 (a source of 
Japanese supply). Japanese forces may then enter or 
attack enemy forces in Vladivostok.  
Exit from conflict: Die roll (if result is a “1”), 
beginning 1920, remove all Japanese forces from 
game. 
 
13.42 Other 
East Prussia (space 136) This box may only be 
entered by VDG or Yudenich forces. It is a source of 
supply for these forces. It may not be attacked. 
 
East Romania Box (246) East Hungary Box 
(245) , Sweden (137) Ignore for all game purposes 
(may be used in a future ToC expansion). 
 
Finnish Border: At the beginning of the game, 
neither side may cross the Finnish/North Russia border. 
WHITE AC#34 lifts this restriction on the WHITE, while 
the restriction is lifted on RED if RED gains control of the 
Finland Faction or WHITE AC#34 is played. Once the 
restriction is lifted for either side, both sides may move 
freely (across the border) for the remainder of the game.
```

### PDF page 30

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:30 
Kerch-Taman Crossing (306 to 307)  
This marks the road connection between Kerch (306) and Taman 
(307). When RED attempts to cross, it must roll a die and consult 
this table for each force (each unit and leader) 
 
Kerch-Taman Crossing – Effect on RED 
Roll Result 
1-2 Eliminate unit or leader and end movement without 
crossing 
3-6 Spend entire movement crossing 
DRMs: (Die Roll Modifiers – subtract or add to the die roll 
if the condition indicated below is present) 
-2 if WHITE controls French or British Faction.  
+1 if Turn 10 or later. 
 
Kronstadt (123) This space does NOT exist until play 
of W#48. The connection between Petrograd and 
Kronstadt is a rail line. 
Poland: WHITE forces (other than WHITE controlled 
Polish forces) may not enter a WHITE controlled Poland. 
Sea Zones 
General: Sea Zones are controlled by controlling the 
associated Faction(s) indicated in the particular SZ. This 
permits WHITE to utilize the associated port’s Resource 
Center capacity. Additionally, the arrow between the SZ 
and the space permits movement or combat. 
Baltic Sea (space 120): Upon play of W#27, WHITE may 
elect to place the Yudenich forces (with the exception of 
one corps that is placed in the Strategic Reserve), into 
space 120. In any subsequent phase, these forces may 
leave the box and are placed directly on a controlled Baltic 
port (or Finland if WHITE has played AC#43), at the cost 
of activating the box for movement. The forces end their 
phase in the port space. 
Black Sea (403) & Caspian Sea (407): British forces may 
be placed in the SZ box upon play of W#38. They may 
subsequently move to or combat the space(s) linked with 
the SZ arrow.  
Japan Sea (902): Japanese forces may enter and move to 
Vladivostok. Note: if Japan is unfriendly, WHITE may 
NOT use the Vladivostok port. 
Smolensk (807) and Tula (817): Replacements and 
Reinforcements may be placed on these spaces as if they 
were a VC in the Central Region. WHITE capture of Tula 
also results in a replacement penalty for RED  
Southeast Region: In order for a side to move armies 
in the Southeast Region, they must first play AC#42. 
Taganrog (338): The port at Taganrog may not be 
used if RED controls either space 306 or 307. 
 
13.5 In-Fighting  
13.51 General Rules 
Overview: The In-Fighting rule reflects internal 
political divisions within the RED and WHITE 
Camps and internal “friction of war”; the inability of 
a side to utilize all of their resources to achieve goals. 
WHITE faced significant political obstacles, while 
RED also faced some internal turbulence. 
 
Camps: Within the Bolsheviks, there were two 
prime rivals: Trotsky and Stalin. Consequently, RED 
has been “divided” into two Camps: Trotsky and 
Stalin. ONLY armies and leaders are impacted by the 
Camp affiliation. Armies and leaders are marked with 
a CT (Camp Trotsky), CS (Camp Stalin) or no indicator (in 
which case they are “intrinsic” RED forces and not directly 
impacted by the camp distinction). WHITE had 
significantly more internal division and has 5 
“camps” in ToC. 
 
Triggering: Play of RED AC#12 triggers WHITE 
In-Fighting the FOLLOWING turn, while play of 
WHITE AC#14 triggers RED In-Fighting the 
FOLLOWING turn.  
 
The In-Fighting Counters: After triggered, a side 
places its “initial” In-Fighting counters (those not 
containing a RED or WHITE AC number) into a cup. These 
counters are first drawn the turn AFTER In-Fighting 
is triggered. Play of certain ACs will also add to “the 
initial IF pool”  (these additional counters have a AC number 
on the back) and occasionally instruct a player to draw 
an additional IF chit the following turn. During the 
turn, the counter(s) impacts a side’s play by generally 
placing certain restrictions or requirements on that 
side. At the end of the Action Phase, the side reveals 
the counter to the enemy to insure they abided by the 
chit. Failure to abide inflicts a VP penalty (see 
below). All IF counters are then returned to the cup 
for draw next turn. The process is repeated each turn 
until In-Fighting ends.  
 
Political Phase Penalty: While In-Fighting is in 
effect, any Action Card used during the Political 
Phase, has one subtracted from its Card Value. 
Exceptions: Bluff and Influence Card. 
 
Ending: Play of WHITE AC#39 triggers the 
possible cancellation of WHITE In-Fighting, while 
RED  AC#39 triggers the possible cancellation of 
RED In-Fighting during the turn’s Logistics Phase. In 
both cases, sides roll a die and consult this table: 
 
The End of In-Fighting? 
Die Roll Result 
1-4 In-Fighting ends 
5-6 In-Fighting continues; retry next game turn. 
Modifiers: -1 if 1920, -1 for WHITE if either Denikin or 
Kolchak has been permanently eliminated, -1 if all a 
side’s home region VCs are friendly
```

### PDF page 31

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:31 
Other IF Considerations: 
• Cost of violating an In-Fighting chit: 
2 VPs per chit. OPTIONAL: Do not allow players to 
violate any chit where they may have a choice (ex: 
Camp Restriction chits). 
• Corps: In contrast to RED, WHITE corps are 
also impacted by In-Fighting (in addition to 
armies and leaders).  
• Elimination of Trotsky and/or Stalin 
Elimination of these leaders does not affect In-
Fighting. 
 
13.52 IF Camps & Counters 
 RED Camps 
CAMP Leaders A C 
Trotsky Trotsky, Tukhachevsky, Ghai-Kahn, 
Vatzetis, Antonov-Ovs, Budyenny 
7 no 
Stalin Stalin, Zhukov, Voroshilov, Egorov, 
Frunze 
8 no 
Intrinsic Lenin, Brusilov, Blyuker, Mironov 31 51 
TOTAL A=# of armies, C=# of corps 46 45 
 
WHITE Camps 
CAMP Leaders A C Other info  
ASFR Denikin 
Wrangel 
Mai-Maevski 
7 12 Primarily operates in 
the South 
Siberian 
Army 
Gajda, 
Koshelev 
Kolchak 
Tokmakov 
5 8 Primarily operates in 
the Urals 
3 * IA Izhevsk, Ant 1 &2 
Don 
Cossacks 
Krasnov, 
Bogayevsky 
4 7 Primarily operates in 
the South. 
Siberian 
Cossacks 
Dutov 
Ivan-Rinvo 
Khanzhin 
 
4 6 Primarily operates in 
the Urals and 
Southeast 
 
 
Baltic or 
NW 
Yudenich,  
Van der Goltz 
4 4 Primarily operates in 
the Baltics, North and 
Finland 
Belsky 3 * IAs: 
Kronstadt, (Kron 1 
&2) , Karelia 
Intrinsic Ungern, 
Gajda 
8  Romanov 1,2,3, 
Bermondt, Ungern  
Serb 1, Greek 1 and 
possible Soc Revs, 
Chinese 1 
TOTAL  38 37  
Note: A=Armies, C=Corps 
 
WHITE In-Fighting Counters 
Counter  Effect 
Siberian (2)  
W#1 
These units may not attack this turn. Additionally, 
these leaders may not use their capabilities. 
Don Cossacks (2)  
W#5 
These units may not attack this turn. Additionally, 
these leaders may not use their capabilities. 
Siberian Cossacks 
(2) W#2 
These units may not attack this turn. Additionally, 
these leaders may not use their capabilities. 
Baltic (1) These units may not attack this turn. Additionally, 
these leaders may not use their capabilities. 
Corruption (1) During the Logistics Phase. 1d6: result (divided by 2 
rounded down) is number of RSs reduced  
One Russia (3) 
W#8 
W#10 
During the Logistic Phase,, 
Roll a die. Result is the number of IPs RED may 
place on Republics. Limit of 2 per Republic. 
No Effect (1) Surprisingly, no In-Fighting this turn. 
Desertion (1) 
 
During the Logistic Phase, if BEHIND in VCs, 
determine a random region (among Don, Kuban, 
Urals Central or Urals North) and roll a die: Result 
divided by two (round up) is the number of non-elite 
steps eliminated (WHITE selects). 
No VC (1) Capture an enemy VC this turn, during the Action 
Phase, or lose 4 VPs 
-VC  
-FCM (1) 
 
If WHITE loses a VC this turn (not during the 
Political Phase), RED may shift 2 uncontrolled 
FCMs 1 space towards RED control but not into 
RED control. 
(x) # counters, Wx= Play of WHITE ACx generates adtl counters 
 
RED In-Fighting Counters 
Counter Effect 
Trotsky (2)  
R#10 
or Stalin (2) 
R#11 
Only 1 space with an army of the indicated leader may 
be activated during any Action Round. No 
reinforcement card with armies from that Camp may be 
played as an event (e.g. in the case of Trotsky, the RED 
AC#1 is prevented). RED may not take the special 1 OP 
Trotsky option (if Trotsky In-Fighting counter selected) 
Accusation & 
Show Trial? 
(2) 
R#22 
During the Logistics Phase, roll a die. On 1-2, a trial 
occurs, the leader is guilty of treason and removed from 
the game (RED does NOT pay the Leader VP penalty – 
rule 12.5). Randomly determine a leader. Exclude 
Trotsky, Lenin and Stalin from the possible roll for 
elimination. ( RED may only be subjected to three such 
rolls during the game - becomes a No Effect counter if 
drawn after that).  
Bureaucracy 
(2) 
Roll a die. Result (divided by 2, round up) is subtracted 
from RED RS total. 
Defeatism  
(2) 
R#9 
Roll a die on for each space activated for combat in a 
round after the first activated space (one space “free” of 
effects). If 1-3, attack may proceed. Otherwise, it may 
not. 
Desertion 
(1) 
 
 
During the Logistics Phase, if BEHIND in VCs, 
determine a random region (among Central, East or 
North) and roll a die: Result divided by two (round up) 
is the number of non-elite steps eliminated (RED 
selects). 
NO ACT 
(1) 
During the Logistics Phase, roll a die:  
1-3: No effect, 4-6:WHITE may place 1 NO ACT on 
any space containing a RED unit without a leader if 
RED behind in VCs 
Heavy Hand 
(1) 
During the Logistics Phase, Roll a die. Result is the 
number of IPs WHITE may place on Republics. Limit 
of 2 per Republic. 
No Effect  (2) 
R#13 
No In-Fighting effect for RED this turn. 
No VC (1) Capture an enemy VC this turn, during Action Phase, or 
lose 4 VPs 
(x) # counters Rx= Play of RED ACx generates adtl counters
```

### PDF page 32

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:32 
 
 
 
13.6 Socialist Revolutionaries 
Overview: The Socialist Revolutionaries (referred to SRs 
in this section) represented somewhat of a “third way”. 
Soc Rev’s begin the game as WHITE units, but, that can 
change. If the SRs go RED, simply flip the counters to 
their back side. SRs units may not be rebuilt.  
 
The Socialist Revolutionary Political Involvement Track 
(SR PIT) governs whether SRs units are WHITE or RED 
and whether the controlling side may activate the units. 
The marker on the Soc Rev PIT moves as a result of AC 
play and during the Logistics Phase as modified by NET 
Influence Points (IPs) (placed on the SR PIT by players 
purchasing IPs). See 15.27.  
 
The final fate of the Soc Rev’s is resolved when the 
Central Powers withdrawal occurs or the Soc Rev PIT 
marker enters the “commit” box for either side. See 15.27 
for resolving the fate of the Soc Rev forces at that time. 
The controlling side may NOT activate the Soc Rev’s 
immediately: there is a one Action Round delay. 
 
13.7 Miscellaneous Game Mechanics 
13.71 Gajda Putsch: When a Gajda Putsch is 
indicated on an Action Card and Gajda is in play, flip 
Gajda to backside (putsch) and roll a die for each of the 
Siberian 2, 3 and 4 armies in play. On a roll of 1-3, place a 
NO ACT marker (if available) on spaces containing these 
units.  
13.72 Don Cossack Restriction: Area of 
Operation: Don Cossack forces 
may only move out of (but may 
attack out of) the Don and Kuban 
region if WHITE controls the four 
VCs in these regions and Tsaritsyn 
(601). If any Don Cossack forces happen to be outside of 
the Don and Kuban regions the instant WHITE no longer 
meets this condition (only once per game), roll a die for 
each unit outside of these regions and not in the Strategic 
Reserve 
 
Don Cossack Table 
Roll Result 
1-2 Place unit in the Dead Box 
3-4 Place unit in or next to any controlled VC within Don 
or Kuban region 
5-6 No effect on unit.  
DRMs: +1 if WHITE leads in VPs, -1 if RED leads in VPs, +1 
if WHITE controls Tsaritsyn 
 
13.73 Imperial Gold & Silver Reserve (IGSR) 
Train: The Imperial Gold and Silver was captured by 
WHITE forces at Kazan. It required 36 
freight cars to hold the treasure and its 
final disposition remains a great mystery 
today (an opportunity for treasure 
hunters and novelists). The Czech 
Legion held onto the IGSR and later traded it for free 
passage out of Russia via Vladivostok (along with tossing 
in Kolchak).  
 
The Imperial Gold and Silver Reserve Train (IGSR Train) 
begins the game at Kazan, under control of the Socialist 
Revolutionaries. The side controlling the IGSR Train may 
move it up to TWO spaces per turn via friendly connected 
rail space (move during Logistics Phase when it would take 
replacements). Control of the IGSR Train provides a 
positive modifier on that side’s Influence Card during the 
Political Phase and possibly generates an additional Czech 
Legion RS (die roll: 1-3: +1RS for Czech Legion). 
Additionally, if WHITE is able to control IGSR and move 
it to Omsk or if RED is able to move the IGSR to Moskva, 
conduct a 1d6. Divide by two (round up). Result is the 
number of VPs a side immediately receives. Eliminate the 
counter when either condition occurs OR the CL 
withdraws. 
 
13.74 Bombing Moskva 
If a AFSR, NW, Siberian or Siberian Cossack is 
within 3 spaces of Moskva and WHITE has an 
available air asset, roll a die during the Wrap Up 
segment of the Logistics Phase. If a 5 or 6, award 
WHITE 2 VPs. This is awarded only ONCE per 
game. 
 
 
 
 
 
 
 
Semyon Budyonny: founder of RED cavalry.
```

### PDF page 33

Extraction: `embedded_text`

```text
 
ToCv2: DELUXE! Rulebook Version 2.3   MAY 20, 2020              Page:33 
13.8 CARD CLARIFICATIONS 
 
Political Cards (PC) 
PC1...Kill the Whole Lot Playing this card does NOT 
kill the Tsar. See 13.1 regarding the Tsar's 
execution...or rescue. 
 
PC47 "Fear of German Expansion" has no effects 
of the card listed. Why? Well the “official reason” is 
that sometimes politics is all show and bluster 
..."noise". As we know, PCs can be generated 
randomly; in this case, the event did not impact the 
political situation.  
 
Action Cards (AC) 
Last two Action Rounds restricted: Any ACs 
involving greens, insurrection armies, Faction 
Inaction, Treachery and Makhno or W41 may NOT 
be played during the last two Action Rounds of a turn. 
Offensive ACs: A side may only repair units that 
participated in an attack that Action Round. 
Rule citation error (R22, R39, W23, W39) : These 
cards refer to a rule section 16. An error. Late change 
in structure of rules (renumbered Political Rules that 
had placed them into section 8 with ToCv1...was an 
inside). Consequently, R22 and W23 refers to 13.3, 
while W39 and R39 refer to 13.5. 
Switch Side ACs (R4,R29,W15,W40) may be played 
on any adjacent enemy army EXCEPT Major 
Powers, Poland, Finland, Makhno, Green and RED's 
CHEKA.  
R30, W25 may NOT be used to force enemy to 
attacked an uncontrolled Czech Legion or Socialist 
Revolutionaries. 
 
R1,R2,R3  If any of these cards are played for the 
Peoples Armies, RED is NOT able to play the next 
action card in the sequence. For example, RED plays 
R1 for Peoples Armies, RED may NOT play R24 as 
an event. 
 
R2: CHANGE: Die Roll on table indicated:  
1: POL FCM 1L, 2-4: No Effect, 5-6: UKR FCM 1R 
 
R10,R11 "Improved Training" Cards should be "Shift 
RED Reinforcement Track 1R (1 right) 
 
R34, R38, R40  CHANGE: WHITE may attempt to 
activate a space containing a faction subject to “no 
activation” indicated on the cards. Roll a die...1-2: 
WHITE may activate the desired space (and spends 
an activation) 3-6: may not active the space...and the 
activation is lost. Additionally, if RED attacks a faction 
(or enters its home region), the faction is released 
from the restrictions of the card. 
 
W1 Delete:“Remove Shift 1L Soc Rev’s and RED Far 
East Recruitment Table. Add: Enables 1 RS each per 
turn per WHITE controlled Britain, France and USA. 
W4 Once the Czech Legion FCM locks, it locks 
(nothing will move it; including W1) 
W6 Remove the "drm+1 of W2 played". 
W7 CHANGE: VDG WHITE does not need to only 
have the CP controlled; it meets the VDG 
prerequisite if the CP FCM is also in WHITE 
Influence or Neutral 
 
W24 CHANGE: PREREQ section: R34 NOT played 
and Kolchak eliminated or not in play (NOTE: I’ve 
removed W4 as one of the perquisites). Additionally, the 
card will allow WHITE to gain control of Finland 
during the Political Phase. 
 
W29 Should be VDG armies 1, 2 plus VDG leader 
plus VDG c1 & c2 (no elite in counter mix)  
W38 Prerequisites to play are W28, Control of Britain 
and control of either Astrakhan or Transcaucasia, 
WHITE ahead in VCs and R38 NOT played. 
W45: Remove roll for Polish Levy from the card. 
 
13.9 Optional Rules 
Speeding Play and Help the Learning Curve: 
Players may try to play ToC by: 
• Eliminating the In-Fighting (rule 13.5) 
• Eliminating Special Actions (rule 7.21) 
• Utilizing the Political Phase optional rule below 
 
Political Phase: Modify the Political Phase by: 
• Each side receives 1 less AC Turns 1-9. 
• Do not play with Initiative or Bluff cards 
• Randomly deal 1, 2 or 3 (determine via a die roll) Political 
Cards (of the appropriate type; ex: RED PCs 1-22 to the 
RED PB) to each Political Box 
• Reveal all PCs simultaneously, determine net IPs for each 
faction and adjust FCMs accordingly. 
 
White Tide: WHITE receives a -1 to Cavalry Surprise and a +1 
CM for WHITE attacks involving at least 1 cavalry step and a 
WHITE cavalry leader drawing supply from 301 (Sevastopol), 
310 (Yekaterinodar) or 324 (Rostov) providing: 
• WHITE controls a RED home VC by the end of Turn 2 
• WHITE has more VCs than RED 
• Wrangel has arrived 
 
Subsequently, WHITE loses "White Tide" immediately (for the 
game) when WHITE has less VCs than RED or Wrangel is 
eliminated.
```


## Source appendix: Supplement

# ToCv2 Supplement MAY 2020 v2.3p.pdf

Source PDF: `sources/pdf/ToCv2 Supplement MAY 2020 v2.3p.pdf`

Each `### PDF page N` heading gives the exact PDF page index (one-based).
Printed page numbers may differ. Text is mechanically extracted; tables and
two-column layout require comparison with the PDF before implementation.

### PDF page 1

Extraction: `ocr_unverified`

```text
° Triumph of Chaos



The Russian Civil War



0502+103



Supplement v 2.3



ToCv2 DELUXE! Supplement Version 2.3: MAY 20, 2020



Page: |
```

### PDF page 2

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 2  
Table of Contents
 
Rulebook 
R
1.0 Introduction p3) 
2.0 Credits   
3.0 Components  
4.0 Definitions  
5.0 Turn Sequence 
6.0 Action Phase  
7.0 Movement  
8.0 Combat  
9.0 Strategic Redeployment  
10.0 Supply/Attrition  
11.0 Replacements/Reinforcements  
12.0 Leaders  
13.0 Miscellaneous Rules 
  
Supplement 
14.0 Campaigns, Scenarios, Victory (p2)  
14.1 Campaign Game 14.2 Intro Scenario  
14.3 Victory Conditions  
 
15.0 Political Phase/Factions (p6)  
15.1 Political Phase Sequence of Play 15.2 Factions 
 15.3 Republics 15.4 Countries 15.5 Major Powers 
 15.6 Optional Political Rules 
 
16.0 Example of Play (p28)   
 
17.0 Designer Notes (p30) 
 
18.0 References (p31)  
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
Triumph of Chaos v2.0  DELUXE! includes a significant political component that complements military operations depicted in this game. This 
reflects a game design philosophy that any strategic conflict simulation worth its salt must reflect Carl von Clausewitz’s belief that “War is the 
continuation of politics by other means” and Napoleon Bonaparte’s statement that “The moral is to the physical as three to one”.  
 
If I were a better designer, my game would operate off of a strategic will model; where players’ focus would be to preserve their national will 
while destroying the will of the enemy. Instead, I relied upon a trusted and true wargaming model of “capturing the flag” – in this case victory 
cities. Impacting that geographic struggle is the ability of the political arena to change the geography by opening up new fronts of conflict (ex: the 
sudden entry of a neutral on one side of the conflict).  
 
The Supplement contains the preponderance of the political rules governing Triumph of Chaos v2.0  DELUXE! I hope they relatively accurately 
reflect the primary dynamics of the political arena engulfing the Russian Civil War, provide a ton of story flavor, and, well entertain gamers and 
students of the conflict. Enjoy. 
Rulebook Version v2.3 significant changes in RED.
```

### PDF page 3

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 3  
14.0 Campaign, Scenarios, 
Victory 
14.1 Campaign Game  
Note: Throughout the Rules & Supplement this is referred to as 
the “game”. 
 
Place Information Markers 
Place the Game Turn marker on Turn 1. Note that Turn 1 
has 5 Action Rounds. 
• Place Victory Center markers (“cubes”) 
o RED 9 =  9 VCs (9 RED Home Regions plus 2 
{Migulinskaya in the Don, Perm in Urals North} 
minus 2 {WHITE controlled Socialist 
Revolutionaries - Kazan & Samara in East}).  
o WHITE 10 = 8 VCs  (8 WHITE Home Regions 
minus 2 {RED controlled Migulinskaya & Perm} 
plus 2 {WHITE controlled Kazan & Samara} plus 
2 Far East) 
Note: 16 VCs are neutral at the start 
• Place Resource Centers markers (“barrels”) 
o RED 8: Petrograd, Moskva, Tula 817, Saratov 823, 
N.Novogorod 642 and Perm 523…note Petrograd 
and Moskva count as two each 
o WHITE 7: Sevastopol 301, Novorossiysk 308, 
Taranrog 338, Izhevsk 635, Vladivostok 901, Omsk 
528 {counts as 2} 
Note: 6 Resource Centers are neutral at the start. As 
an aside, if WHITE can gain control of Britain or 
France, they can utilize 308 and 338 (if controlled) 
which would provide an additional 2 of capacity 
(denoted by P1 in each port). 
 
Place the Faction Control Markers  
Place FCMs on the Neutral space of the Faction Control 
Track for all Factions except those listed below: 
• FCMs Starting the game in the WHITE Influence 
box: Czech Legion, Britain, USA, Khiva 
• FCMs Starting the game in the RED Influence box: 
Belarus and Turkistan  
 
Place markers on Involvement Tracks  
At start locations for Socialist Revolutionaries, Polish, 
Ukrainian, Japanese 
Disposition of Force (“Setup”)  
Units marked with a “circle S” are placed on the map 
locations with the appropriate flag. The flags are color 
coded for side (red=RED, white=WHITE, green=Czech 
Legion and black=Central Powers) and contain an 
abbreviation for each particular unit. Units marked with a 
“circle SR” are placed in their respective Strategic 
Reserve. All units are placed on their “full side” unless 
they have a parentheses: ex (1) would mean Army 1 is 
reduced. The Socialist Revolutionary forces begin the 
game on their “WHITE” side (see Socialist Revolutionary 
Involvement Track) 
 
 
Units on Map 
Place units on the spaces with flags. Each location below 
also contains the space #. Key: R=RED, c=corps, a=army, 
(x)=reduced 
 
RED (11 Armies, 27 Corps, 2 Leaders) 
North 
715 Petrozavodsk – Rc16 
701 Petrograd – Ra7, Latvian Rifle Corps 1 
719 Kem – Rc15 
729 Severodvinsk – Rc18 
726 Vologda – Ra6 
742 Balezino – Rc17 
East 
645 Valeriia - Rc19 
638 Norlinsk – Ra (2) 
642 N.Novgorod – Rc14 
629 Cheboksary – Ra5, Latvian Rifle Corps 3 
627 Irena – Rc13 
625 Balakovo – Rc9 
618 Yershov – Rc10 
609 Dzhambeyty – Rc11 
606 Karabau – Rc12 
615 Kamyshin – Rc7 (note: setup info on counter incorrect) 
601 Tsaritsyn – Ra10 
603 Elton – Rc8 
Urals North 
523 Perm – Ra (3) 
516 Ekaterinburg – Rc20, Tsar (on Arrested! side) 
Far East (FE) 
915 FE Restrict 2 – RcFE5 
907 FE Restrict 3 – RcFE6 
Central 
801 Moskva – Latvian Rifle Corps 2, Lenin (backside – 
wounded) 
814 Kursk – RcMurv 
818 Stary Oskol – Rc4 
825 Penza – Ra (1) 
819 Voronezh – Ra8, Rc5 
822 Balashov – Rc6 
823 Saratov – Ra4, Stalin 
Don 
330 Millerovo – Rc3 
326 Belaya Kalitva – Ra9, Rc2, Trotsky 
321 Gashun – Rc1 
Kuban 
317 Svyatoi Krest – Ra11 
316 Kizlyar – Ra12
```

### PDF page 4

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 4  
WHITE  (9 Armies, 14 Corps, 2 Leaders) 
Urals Central 
507 Orenburg: Si Oren a (1) 
510 Sterlitamak: Si c4 
504 Orsk: Si Cos c1 
501 Emba: Si Cos Cav c1 
Urals North 
518 Kurgan: Si c3 
526 Ishim: Si a (1), Si c1 
528 Omsk: Si a (2), Si c2 
East 
607 Karatobe: Si Cos 3 
608 Lebedevka: Si Cos 2 
Far East 
910 Chita: W FE c4 
905 Svobodny: W FE c5 
908 Skovorodino: W FE c6 
Don 
329 Kamemsk-Shakhtinsky: Don South Army 
324 Rostov: Don Cavalry Army, Don c1, Krasnov 
325 Novocherkassk: Don North Army  
322 Velikokniazh: Volunteer a1, AFSR elite c2, Denikin 
Kuban 
301 Sevastopol: AFSR c1 
319 Petrovskoye: Volunteer a2, AFSR elite c1 
315 Pyatigorsk: Volunteer a3, AFSR c2 
 
Other Forces 
Central Powers (6 armies/9 corps) 
Estonia:  
122 Narva: German c1 
 
Latvia:  
119 Daugavpils: German Army a8A, 8B 
 
Lithunia:  
114 Ulena: German c2 
 
Belarus:  
241 Minsk: German Army a9A, a9B 
238 Homel: German c3 
 
Ukraine 
218 Kyiv: German cShock 
220 Shostka: German c4 
222 Sumy: German a Group Kyiv, Eichorn 
223 Akhtyrka: German c5 
224 Kharkiv: German Army a10A, a10B 
225 Lugansk: Austrian c1 
226 Donetsk: Austrian Army a2  
303 Dzhankoy: Austrian c2 
Transcaucasia 
401 Baku: Turkish Army  
404 Batum: Turkish c1 
 
Czech Legion (3 armies, 2 corps, 1 leader) 
East 
643 Oktyabrskiy: Czech Legion corps c2 
633 Buguruslan: Czech Legion a1, c1, Syrovy 
Urals North 
511 Ufa: Czech Legion a2 
513 Chelyabinsk: Czech Legion a3 
Far East 
916 Krasnoyarsk: Czech Legion c3 
918 Irkutsk: Czech Legion c5 
(Note: NO other Factions begin game on map) 
 
Socialist Revolutionaries  
(3 armies, 6 corps, 1 leader) 
Urals North 
520 Kungur: SR cBakhir 
Far East 
913 Novosibirsk: SR c3 
914 Tayshet: SR c4 
East 
635 Izhevsk: SR aURR 
637 Vyatskiye Polyany: SR c2 
630 Kazan: SR aKU2, IGSR TRAIN (WHITE side) 
632 Borovka: SR cCAV 
623 Samara: SR aKU1, Kappel 
624 Syzran: SRc1 
(Note: SocRev begins game WHITE controlled) 
 
Units in Strategic Reserve 
 
RED (5 corps) 
Red Elite corps 1, 2 
Red corps 21, 22, 23 
 
WHITE  (9 corps) 
AFSRc3, AFSRc4 
Don elite c1 
Don c2, Don c3 
Don CAV c1 
Si c5 
Si elite c1 
Si Cos c4 
 
Czech Legion (3 corps) 
Czech Legion c4, elite c1, elite c2 
 
Central Powers & Socialist Revolutionaries 
None   
 
Place Control Markers 
Spaces that are behind the initial line (example: 318, 328, 
331, 334 and 335 are RED controlled) do not require 
Control Markers unless players desire to clearly mark 
everything.
```

### PDF page 5

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 5  
Optional Setup 
The provided setup is somewhat based upon the actual 
deployment of forces during the summer of 1918. Both 
sides were still mobilizing, and the front was chaotic. 
Additionally, the Russian Civil War presents any 
potential designer with the challenge of finding accurate 
order of battles (OOBs). So, if players wish for a little 
more uncertainty in the setup, try the following: 
 
• For each army listed on the setup (except WHITE 
Socialist Rev, Siberian 1 & 2 Armies), roll a die. If a 
4-6 results, flip the army to its reduced side 
• After the Action Cards (ACs) have been dealt and 
prior to start of the Political Phase, each player may 
secretly allocate 1 card to generating immediate 
replacements. Each player places a card face down (a 
player may allocate their Bluff or Influence Cards 
{AC#53 or 54}, but they receive no replacement 
steps) in front of them. Reveal ACs simultaneously.  
The Card Value of each Action Card is the number 
of reduced strength armies that may be flipped back 
to their full side. Players alternate flipping armies to 
full; with the player that allocated the higher value 
AC starting (die roll if tied). WHITE may not flip 
either the Siberian 1 or 2 armies to their full side. 
 
Victory Conditions: See rule 14.3 
Game Length: 16 turns 
 
 
 
 
 
 
 
 
 
14.2 Intro Scenario: 1918 
Overview: If you are new to Triumph of Chaos, you 
may wish to start here: a short learning scenario. 
Additionally, this scenario was used as the tournament 
scenario at the World Boardgaming Championships, so it 
is well tested and balanced. 
 
Markers: Place Information, Faction Control and 
Political Involvement Track markers as the Campaign 
Game. The only change is the that the only PIT used is 
the Socialist Revolutionary (Ukraine, Poland, Japan are 
NOT used) 
 
Initial Force Disposition: Same as Campaign 
Game, except do not set up the Central Powers Faction 
(not utilized in this short scenario). 
 
Victory Conditions: Determine sides by bidding  
(rule 6.4). The side leading in Victory Points (VPs) at the 
end of the scenario, wins (RED wins if tied).  
 
Action Card Penalties: Since the scenario does not 
involve the 1919 Deck, but utilizes all the cards in the 
1918 Deck, some of which would be normally played as 
“prerequisite cards, the following VP penalties exist if the 
indicated cards are not played as events during the 
scenario: 
 
WHITE:   - 1VP:ACs 1,3,5,7,9:   -2VP:AC 14 
RED: - 1VP: ACs: 1,2,10,11,13 : -2VP: AC 12 
 
Faction control bonuses: A side gains a VP each for 
control of a faction at the end of the game: 2 VPs in the 
case of both Poland & Ukraine.  
 
The AC penalties and Faction control bonuses are 
assessed at the end of the scenario. 
 
Scenario Length: Scenario begins Turn 1 (Summer 
1918) and ends at conclusion of the Turn 3. Only the 
1918 Deck is utilized in the game. 
 
Other Scenario rules: 
• NOT in conflict: The Baltics, Ukaine, Poland, 
Belarus,Transcaucasia and France may NOT enter the 
conflict (however, they do participate in the Political 
Phase – sides can still gain control via the Faction 
Control Table, which generates a VP bonus {see 
above}). 
• No TSAR or IGSR TRAIN 
• SA Restrict: Special Actions (rule 10.2): Only 1 
space activation and NO ACT Removal may be 
utilized. 
 
 
The following is a short scenario, designed for two purposes: 
playable in about two hours and something that can quickly 
introduce players to the game. The Central Powers, Poland and 
Ukraine have been removed from the game to simplify the learning 
experience. Given the absence of these Factions, control of other 
Factions may determine the winner of the scenario. We have 
utilized this scenario at the World Boardgaming Championships 
convention and found it to be very well balanced – playable in 2 to 
3 hours.
```

### PDF page 6

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 6  
14.3 Victory Conditions (Campaign Game) 
 
 
 
Victory Points (VPs)  
VPs are generated by… 
 
The Differential: The difference between RED and 
WHITE controlled Victory Cities at the end of the 
game turn, generates that amount of VPs.  
 
For example, assume it is the end of Turn 1. There has 
been no change in control of any VC. There has been no 
change of Factions on the Faction Control Chart. There 
has been no change in the Social Revolutionary 
Involvement Track (they remain  WHITE). The situation 
is: 
 
• RED controls 8 VCs: 3 in the North, 3 in the 
Central, 1 in the East (2 VCs in that  region are not 
controlled by RED - Samara 623 and Kazan 630 are 
controlled by WHITE Socialist Revolutionaries) , 1 in 
Don (Migulinskaya).  
• WHITE controls 11 VCs:  (2 in Kuban, 1 in Don 
(Rostov), 2 in Urals South, 2 in Urals North, 2 in the 
Far East and 2 in the East (Samara & Kazan – 
again, assuming no change in the Socialist 
Revolutionary Involvement Track).  
• In this case, 3 WHITE VPs are generated. The VP 
total is tracked on the Game Track on the Map. The 
VP marker is subsequently adjusted at the end of 
each turn based by adding or subtracting the VP 
total from the leading side. 
 
Conquering: Conquering a Republic (2 VP per  
Faction Victory City) (15.31). No VPs are awarded for 
conquering a Country. Major Powers cannot be 
conquered. 
 
Major Power army losses: Elimination of player 
controlled Major Power armies at the time of a 
Major Power’s withdrawal provides VPs for the 
enemy. When the Major Power Faction (Britain, 
France, USA, Central Powers and Czech Legion) 
withdraws, the non-controlling side receives 1 VP 
per Faction army that is currently eliminated. If 
neither side controls the Faction, no VPs are 
generated. For example, WHITE controls France. 
During the Logistics Phase, it is determined that 
France withdraws from the conflict. One French 
army is in a Dead Box. RED immediately receives 
one VP. 
 
Violation of an In-Fighting Chit: 2 VPs for the 
enemy (13.51) 
 
Loss of a leader: Elimination or removal of a 
friendly RED or WHITE (not Faction) leader 
generates VPs equal to the leadership rating (12.5)  
 
WHITE Link-up: A one time VP bonus equal to a die 
roll (7.25) is made during the Logistics Phase 
 
Miscellaneous: Moskva bombed by WHITE Air 
units (13.74), IGSR Train captured and moved to 
Omsk (13.73) and Polish Peace (15.44). 
 
Victory: There are two possible paths to victory: 
“sudden death” or “end-of-game”: 
 
Sudden Death Victory: Turns 1 - 15  
 
EITHER SIDE: 5-35-5: When a side gains control of 
5 enemy home Victory Cities (VCs) or gains at least 35 
Victory Points (VPs) that side rolls a die. On a result of 5 
or 6, that side (with 5 enemy home VCs or 35 VPs) 
immediately wins the game. Modify the die roll by 1 for 
each turn of meeting either victory condition (controlling 
5 enemy home Victory Cities or having 35 VPs). For 
example, WHITE has at least 35 VPs for two consecutive 
turns. WHITE only needs to roll a 4, 5 or 6 to win. One 
exception: a victory die roll of a natural “1” never results 
in victory. 
 
VC Control: WHITE must have control of all of its 10 
home VCs. However, Polish control of VCs outside of 
Poland may count towards the 10 home VC requirement 
(or by the number Poland controlled at the time of 
WHITE triggering Polish Peace). For example, WHITE 
controls all of its home region VCs except Rostov. 
However, Poland controls Minsk. The condition is 
satisfied. RED must always have control of all of its 
home VCs AND control of both Ukrainian VCS to 
attempt a Sudden Death Victory. 
 
WHITE: Control of Moskva OR Petrograd: If 
WHITE controls of Moskva or Petrograd, roll a die. 
On a result of a 5 or 6. WHITE wins. Modify the die 
roll by 1 for each turn of continuous control. For 
example, WHITE has controlled Moskva for two 
consecutive turns. WHITE only needs to roll a 4, 5 
or 6 to win. One exception: a victory die roll of a 
natural “1” never results in victory.
```

### PDF page 7

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 7  
RED: Control all home region AND WHITE home 
region VCs (Far East not required). 
 
End of Game Victory: Only Turn 16 
RED wins at the end of turn 16 if: 
1) Polish Peace has been triggered OR Poland does NOT 
control any VC outside of Poland 
2) RED control of both Ukrainian VCs. 
3) RED control of Omsk and Sevastopol.  
Otherwise, WHITE wins. 
 
Tournament Play – Side Determination 
For tournament play of ToC, roll a die. High die 
declares the side they wish to play. 
 
15.0 Political Phase/Factions 
15.1 Political Phase 
15.11 Action Card (AC) Placement 
15.12 Political Box (PB) Resolution 
15.13 Faction Control Marker (FCM) Movement 
15.14 Concluding the Political Phase 
15.15 Putting It All Together! 
 
15.2 Factions 
15.21 Overview 
15.22 Faction Control Benefits 
15.23 Using Factions 
15.24 Gaining Control of Factions 
15.25 Deploying Newly Controlled Factions 
15.26 Losing Control of Factions 
15.27 Political Involvement Tracks 
15.28 Turn 9 Faction Control Resolution 
15.3 Factions: Republics 
(Astrakhan, Belarus, Khiva, Makhno, Transcaucasia, 
Turkistan, Ukraine, West Ukraine) 
15.4 Factions: Countries 
(Estonia, Finland, Latvia, Lithuania, Poland) 
15.5 Factions: Major Powers 
(Britain, Central Powers, Czech Legion, France, USA ) 
15.6 Optional Political Rules 
 
15.0 Political Phase/Factions 
Players attempt to gain control of the 18 Factions 
(representing countries, republics and major powers) by 
influencing the selection of Political Cards (PCs). 
PCs generate Influence Points which pull/push 
Factions to control by a side. A few PCs produce 
other benefits (ex: Replacement Steps, shifts on the Political 
Involvement Tracks, etc). Control of a Faction may 
provide troops, supply, VPs (through control of 
Victory Cities), Replacement Step (RS) bonuses, 
Resource Centers and/or influence regarding the 
when Major Powers withdraw from the conflict. 
 
15.1 Political Phase Sequence of Play 
• Action Card (AC) Placement 
• Political Card (PC) Resolution 
• Factional Control Marker (FCM) 
Adjustment  
• Concluding the Political Phase 
 
 
15.11 Action Card (AC) Placement 
• Place Bluff (AC#53) & Influence (AC#54) in 
hand 
• Place ONE AC in each Political Box (RED, 
WHITE, Other) 
 
STEP 1: Each side places their Bluff and 
Influence Cards (AC#53 & 54) into their Action 
Card Hand. 
 
 
 
These cards are only utilized in the Political Phase 
and have no other game purpose. They are NOT 
included in the number of ACs required for the hand 
size (rule 7.1). So, for Turn 1, each player draws 7 
ACs and adds their Bluff and Influence Cards (ACs 
53 & 54) to their hand for a total of 9 cards. 
 
 
 
STEP 2: Place one AC (may or may not include Bluff & 
Influence Card – player choice) face down in each 
Political Box (bottom right hand corner of game map – 
RED, WHITE, Other). Each Political Box (PB) must 
receive one Action Card from each player. 
Consequently, there will be six ACs in the three 
Political Boxes during any Political Phase.  
 
 
 
 
The Bluff and Influence Cards serve the purpose of 
allowing players to “conserve” their Action Cards for the 
Action Phase – if they so desire.
```

### PDF page 8

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 8  
 
 
 
 
 
 
 
 
 
 
 
15.12 Political Box Resolution 
 
• Reveal ACs in RED Political Box 
• Determine number and method of Political Card 
selection for RED Political Box 
• Place (face down) RED PCs generated in RED 
Political Box 
• Repeat process for WHITE Political Box 
• Repeat process for Other Political Box 
 
STEP 1: Reveal Action Cards in the RED 
Political Box. 
 
STEP 2: Determine number and method of 
Political Cards (PC) selection for the RED 
Political Box.  
 
Each Political Box (PB) has its own set of Political 
Cards: the RED PB has PCs 1-22, WHITE PB has 
PCs 23-44 and OTHER PB has 45-66. For example, 
the Political Cards for the RED Political Box (PB) 
can only be selected or generated from PCs 1-22. So 
how many and which PCs are selected for a given 
Political Phase? 
 
 
 
 
The number of Political Cards (PCs) generated are a 
function of the combined Card Value (CV) of the 
Action Cards each side placed in the RED Political 
Box. The actual PCs generated is a function of the 
differential in Card Value of the Action Cards (AC) 
allocated by each side. The side that allocates the 
higher Card Value AC has a better chance of 
selecting the PCs and thus driving the political game 
that turn. If a side is subject to IN FIGHTING, the 
value of the AC allocated is 1 less (with the 
exception of the Bluff and Influence Card). 
Consult the chart below to determine both the 
number and the method of generating Political Cards 
for a Political Box: 
 
Political Card Generation Chart 
 Subtract Lower Card Value AC 
allocated from the Higher CV AC 
Combined 
CV (note) 
0 1 2 3 + 
7-10 3R 1H2R 2H1R 3H 
4-6 2R 1H1R 2H 2H 
2-3 1R 1H  
Note: Combined Card Value of Action Cards 
allocated by the players to a Political Box 
Note 2: Remember to subtract one from the 
value of an AC if a side is subject to In Fighting 
Key:  
• yR=# of PCs are randomly generated from a 
particular Political Box deck 
• xH=# of PCs selected by Side with Higher 
Card Value Action Card 
• xHyR=Higher Value Side selects x # of PCs 
first, then y# of PCs are randomly generated 
 
STEP 3: Place the appropriate RED Political 
Cards in the RED Political Box.  
 
Which PCs? For example, if RED allocated an AC 
with a Card Value of 4 and WHITE allocated an AC 
with a Card Value of 3, the combined value is 7, 
which according to the Political Card Generation 
Chart, generates 3 Political Cards (PCs).  
 
Continuing the example, we subtract the higher Card 
Value from the lower, and, arrive at a differential of 
ONE for RED. Consulting the chart, we see that the 
higher CV side (in this case RED) selects 1 PC first. 
Then, 2 random Political Cards (from the RED PCs 
1-22) are generated.  The random PCs are generated 
Think of the Action Cards (AC) as “political influence/ 
currency” during the Political Phase. ACs influence the 
selection of favorable Political Cards. The higher the Card 
Value (upper right hand corner of each AC), the more political 
influence. However, influence does not guarantee outcome: such 
is life. 
 
Since players allocate the ACs secretly, there is great room for 
the ACs to be “wasted”. For example, if both players allocate 
the same value AC, PCs are determined randomly…or… PC#66 
“Anarchy in Russia” could be generated in the OTHER Political 
Box (resulting in the replacement of all PCs already generated 
that turn). Finally, ACs “spent” in the Political Phase mean they 
will not be available during the Action Phase.
```

### PDF page 9

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 9  
from any remaining “to be drawn PCs” (“the deck”) 
for that particular Political Box.  
 
STEP 4: Resolve WHITE Political Box 
 
STEP 5: Resolve OTHER Political Box 
 
Political Card Clarifications 
 
• DJ’s Clarification: To generate the required 
random PCs indicated (from the Political Card 
Generation Chart), shuffle the remaining PCs in 
a particular deck (do NOT add in the discarded 
PCs - they are only added when a reshuffle is 
required - see 8.14) and randomly draw that 
number of PCs required.   
• The two-minute rule: A side may take only 2 
minutes to make a selection for its Political 
Cards for a particular Political Box. If the limit 
is exceeded, utilize a random selection for ALL 
of the PCs that side was entitled to select. 
Players are recommended to have their 
selections in mind prior to beginning of the 
Political Phase. 
 
• Face down: All PCs are placed face down in the 
RED Political Box. Neither side may examine 
the PCs once they are placed face down. 
 
• PC other effects: Various PCs provide other 
“effects” listed in a rectangle above the Factions 
IP section including possible RS (Replacement 
Step) bonuses, Political Influence Track 
movement, etc. In order to produce “the effect”, 
that side must have SELECTED (vs the PC being 
randomly generated) the PC, announced “the 
effect” at the time of PC selection and revealed 
the card to the opponent. A player may receive 
only ONE declared “effect” per Political Phase 
– so, choose wisely. 
 
• Special Event PCs (64-66) 
 
o Cannot be selected: Special Event PCs 
may NOT be selected by either side: they 
are ONLY generated randomly. 
o One per Political Phase limit: If more than 
1 Special Event PC is generated for the 
OTHER Political Box (which is the only place 
they can appear), use only ONE of those PCs 
(randomly determine) AND discard any 
additional PCs that may be in the OTHER 
Political Box. 
o Special PC 64, “A Nest of Spies”: Allows 
a side to replace PCs in the RED or WHITE 
Political Box with randomly generated PCs. 
Note: If PC#64 occurs in Turn 1, WHITE is 
“ahead” in VCs. 
o Special PC 65, “Independence 
Movements in the Republics”: Prevents 
movement of any Republic FCM during the 
Political Phase. 
o Special PC 66, “Anarchy in Russia”: 
Discard all PCs currently in Political Boxes and 
ignore their effects. Reshuffle all PCs except 
PCs 64, 65,66. Draw 6 random PCs: 2 for each 
Political Box and then resolve the IP effects of 
each PC. Finally, place PCs 64, 65, 66 in the to 
be drawn deck. 
 
 
 
 
 
 
 
 
 
 
 
 
15.13 Faction Control Marker (FCM) 
Movement 
Faction Control Markers (FCMs) move on the 
Faction Control Table (FCT). What causes their 
movement? Each Political Card contains codes such 
as 2R, 1R, 1W and 2W listed next to a Faction. 
These codes are known as Influence Points (IPs). 
(NOTE: IPs can also be generated during the Action Phase & 
purchased during the Logistics Phase). The NET effect of 
IPs is to “push/pull” Faction Control Markers 
(FCM) on the Faction Control Table (FCT) towards 
control or away from control for a particular side. 
 
                                   
 
…moved on this track on the Faction Control 
Table(FCT)… 
 
 
 
 
FCM for the 
Czech 
Legion 
The goal of the political sub-game is to gain control  (or 
deny it to the enemy) of particular Factions. Control is 
indicated by movement of the Faction Control Marker 
(FCM) into a Control Box on the Faction Control Table 
(FCT). 
 
While the Political Cards reflect historic tradeoffs and 
constraints between the factions, players have the ability to 
influence how and when events play out. And, as with 
anything, timing is everything. 
 
The Special PCs (64-66) were included to reflect part of the 
“wild card” element inherent in any political contest. 
Excerpt from the FCT for the Czech Legion shows five boxes or “states 
of political control, influence or neutrality”
```

### PDF page 10

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 10  
  
 
There are 5 boxes for each Faction on the 
Faction Control Table (FCT):  
• RED Control 
• RED Influence 
• Neutral 
• WHITE Influence  
• WHITE Control 
 
The circled “S” (“Start”) indicates position for the 
FCM on the Faction Control Table at the beginning 
of the game. Most Factions’ FCMs begin the game 
in the Neutral Box. 
 
Moving Faction Control Markers (FCM) 
• Reveal Political Cards 
• Calculate NET Influence Points 
• Adjust Faction Control Markers 
 
STEP 1: Reveal all Political Cards: “Line-up” 
the PCs side by side (overlapping the cards works best: 
they were designed to facilitate easy reference). The effects 
of Special PCs #64-66 (assuming at least one was 
generated in the OTHER Political Box) occur after 
revealing all PCs.  If more than one Special PC was 
generated, determine by random die roll which 
Special PC remains, and discard all other(s) – plus 
an other PCs in the OTHER Political Box. To 
summarize, only ONE Special PC may apply in a 
Political Phase and any other PCs in the OTHER 
Box are discarded. 
 
STEP 2: Calculate NET Influence Points 
(IPs):  Calculate the net all IPs for each Faction on 
all the PCs. Read across the PCs. For example, let’s 
say Czech Legion is listed on 3 PCs. The codes (or 
Influence Points) next to Czech Legion are 2R, 2R 
and 1W. This nets to 3R (subtract one side from the 
other).  Additionally, include any Influence Point(s) 
for a particular Faction that were generated or 
allocated during the previous Action Phase (either by 
an Action Card or a game event) or the Logistics Phase 
(if purchased). 
 
STEP 3:  Move Faction Control Markers: 
All boxes on the Faction Control Table require a 
difference of TWO IPs to move into an adjacent 
box on the FCT (RED Control, RED Influence, 
Neutral, WHITE Influence and WHITE Control). 
However, once a FCM is in either RED or WHITE 
Control, it requires THREE IPs to move it out of
```

### PDF page 11

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 11  
the Control Box to an Influence Box. A FCM may 
move more than one box in a Political Phase.  
 
Any “unused” IPs are ignored/lost. Continuing the 
example from above that generated 3 Czech Legion 
IPs, ignore the third IP: the Czech Legion FCM only 
moves one box.  At the end of the Political Phase, 
there will be no IPs remaining on any Faction. 
 
Restrictions Regarding FCM 
Movement 
Faction Control Markers movement is restricted 
by: 
• Army Occupation 
• Locking 
• Conquered Fractions & Major Power 
Withdrawal 
• Faction Control Table Gates (“speed bumps”) 
• Final Disposition (end of Turn 9 Political Phase) 
 
Army occupation: No Republic or Country’s 
FCM moves during a turn if the associated Faction’s 
territory (region) is occupied by at least one army of 
the controlling side (including any controlled Faction 
army). The “Army Occupation” rule overrides 
ANY Action Card based FCM movement. For 
example, if RED played RED AC#24 “Sovietization 
of Ukraine” as an event, it could not move the 
Ukrainian FCM if a WHITE army (or a WHITE 
controlled Ukrainian army) was in a WHITE controlled 
Ukraine. I recommend turning over the Faction 
Control Marker (FCM) to the “no move” side in 
order to keep track of which FCMs may move, and 
which may not. Note: In the case of RED Control of 
Poland, Army occupation does NOT apply – since, 
RED may never set up or control Polish forces. 
 
Locking 
• WHITE AC#8: When played as an event, the 
Britain, France, USA and Czech Legion may 
NOT move from WHITE Control during the 
Political Phase for the remainder of the game. 
• WHITE AC#4: When played as an event, the 
Czech Legion may not move from WHITE 
Control during the Political Phase for remainder 
of the game. 
 
Conquered Factions & Withdrawal: Faction 
“out of the game: Any FCM for a Faction that 
has been conquered or Major Power that has 
withdrawn is ignored for the remainder of the 
game. Note: players still receive VPs for control of 
conquered Faction VCs. 
Faction Control Table (FCT) Gates: Some 
Factions have “gates” (“speed bumps”) on the FCT. 
A particular AC must be played prior to a 
particular Faction being able to move a side’s 
control DURING the Political Phase. These 
ACs include: 
 
• W4, W17, R1, R24: Ukraine 
• W10, R15: West Ukraine, Astrakhan, 
Transcaucasia  
• R3: Baltics (Estonia, Lithuania, Latvia) 
• R2: Poland 
• R20, W4: Finland 
 
NOTE: A side may circumvent this rule and 
control of the Faction during the Action Phase 
without prior play of any of the ACs listed 
above. A side does this by simply playing an AC 
(example: R44 Thaw with Warszawa – pushes 
Polish FCM 1L {left}) that moves a Faction 
Control Marker one space (”jumping the speed 
bump”). 
Final Disposition: There is NO further 
movement of FCMs after the Turn 9 Political 
Phase: the control of any neutral faction is 
immediately resolved. See 15.26.  
 
15.14 Concluding the Political Phase 
Conclude the Political Phase by following these 
steps: 
• Card Cleanup 
o Discard ACs: Any Action Cards that 
were allocated to the Political Boxes are 
placed in the AC discard pile. Set the 
Bluff and Influence Cards aside; they 
will be utilized during the next Political 
Phase. 
o Discard PCs: Political Cards that are 
utilized in the Political Phase are placed 
in a PC discard pile. These PCs are not 
used again until a reshuffle is required. 
o Reshuffle: Reshuffling the PCs occurs 
either as a result of PC#66 OR if one 
Political Box cannot be completely filled 
with the required number of PCs (all 
PCs not currently in Political Boxes are 
then reshuffled).
```

### PDF page 12

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 12  
• Deploy any newly controlled Factions. (note: 
a player may NOT activate them on the 1st Action Round!) 
 
 
15.15 Putting It All Together! 
The Political Phase begins. Add the Bluff and 
Influence AC to your hand. Select one Action 
Card to place in each Political Box. Place them 
face down.  
 
Reveal the cards in the RED Political Box. 
Consult the Political Card Generation Chart. 
One player selects Political Cards (the side that 
placed the higher Card Value Action Card) and/or they are 
generated randomly. Repeat for WHITE and 
then the OTHER Political Box. Reveal all the 
PCs. Line them up. Read across for each 
faction. Net out the IPs (adding in any IPs that may 
have been purchased during the Logistics Phase or acquired 
during the previous Action Phase). Shift the Faction 
Control Marker 1 box on the Faction Control 
Table for each NET difference of 2 IPs: to the 
right for WHITE, to the left for RED. Get 
control of a faction? Hurrah! Set it up. 
Remember, that you won’t be able to use it 
during the first action round. That’s it! 
 
 
 
 
 
 
 
 
15.2 Factions 
15.21 Overview 
There are three types of factions:  
• Countries 
• Major Powers 
• Republics 
Specific rules govern each. Factions provide a 
range of benefits including troops, leaders, 
sources of supply, Victory Cities, Replacement 
Step bonuses, Factory & Port Capacity, etc. 
 
Countries: Estonia, Finland, Latvia, Lithuania 
and Poland. The Baltics (Estonia, Latvia and 
Lithuania) and Finland are unique in the sense 
that a few specific WHITE forces (Yudenich!) 
may enter play thru Baltic and Finnish ports. 
Poland has the third largest army in the game: 
historically they fought RED to a standstill. 
 
Major Powers: Britain (Great Britain), 
France, USA, Central Powers, Czech Legion: 
Britain provides forces for WHITE’s North 
Russia efforts. France provides a few armies for 
use on the southern front. American forces enter 
in the Far East. (Historically, Americans were deployed by 
President Wilson, but upon arriving in Russia, were ordered not 
to attack.). All three (“the Western Allies”) may 
generate a Replacement Step bonus for WHITE. 
 
The Central Powers (CP) represent the 
combined forces of Germany, Austria and 
Turkey. They can withdraw Turn 2, usually by 
Turn 3 and definitely by Turn 5. 
 
The Czech Legion (CL) represents Czech forces 
that originally fought for the Austro Hungarian 
empire, were taken prisoner by Russia, 
reconstituted as a “legion” to fight Austria, 
fought/made their way to Siberia (when Russia 
withdrew from WWI), became involved in an incident 
with Austrian prisoners of war, began fighting 
RED, turned over Kolchak and some disputed 
amount of the Imperial Russia Gold and Silver 
supply to the communists and finally made their 
way to Vladivostok, returning home via France. 
 
In this game, WHITE usually gains control of 
the Czech Legion early in the game and will 
Factions were developed to reflect the historic political dynamics 
and constraints surrounding the RCW - primarily in “European” 
Russia. Why 18 Factions? Why 3 categories? ToC could have had 
more than 18 Factions (ex: Japan as a Major Power). ToC could 
have had less than 18 Factions if I wanted a shorter, “less 
granular” strategic game. I believe that these particular 18 
Factions reflect the major “actors” in the drama and leaving any 
of them out would have weakened the story.
```

### PDF page 13

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 13  
utilize these forces to secure the eastern front 
and/or provide the punch for an early push on 
Moskva. 
 
For game purposes, the Czech Legion is a 
Major Power since they have the characteristics 
of a Major Power (no territory and withdraw from the 
conflict).All of these Major Power factions are 
subject to withdrawal from the game (see15.4) 
and the Major Power VP penalty (see 14). 
 
Republics: Astrakhan, Belarus, Khiva, 
Makhno, Transcaucasia, Turkistan, West 
Ukraine, and Ukraine: Republic is somewhat of 
a misnomer for these Factions, since it includes 
Makhno (really a portion of the Ukrainian province of 
Yekaterinoslav under the nominal control of the anarchist 
Makhno), West Ukraine (a combination of 
Polish/Ukrainian and Hungarian areas that unsuccessfully tried 
to gain independence) and Astrakhan (a city). 
 
Astrakhan straddles the southern front: a 
backdoor to Tsaritsyn, a front-door to the 
Southeast and a gate for linking WHITE forces 
from the south and east. Historically, WHITE 
forces in the city received German aid and 
Allied attention. Belarus occupies a central 
position in the west and flanks Ukraine to the 
north. Khiva and Turkistan provide forces for 
the Southeast region. Additionally, Turkistan 
can generate free replacement steps for RED. 
Transcaucasia sits in the backyard of WHITE’s 
southern region. 
 
The Ukrainian Bloc (Makhno, Ukraine and 
West Ukraine) is one of the most significant 
sources of Victory Cities and forces in ToC. 
Additionally, Ukraine can provide replacement 
step bonuses and increase a side’s control of 
resource cities. 
 
15.22 Faction Control Benefits 
• Use of Forces: Controlled Factions forces 
may stack, move, attack and defend with 
other forces of that side unless noted in the 
Faction Specific Rules.  
• Additional sources of supply: Some Faction 
territories contain sources of supply for 
RED and WHITE. 
• Victory Cities: Factions other than the 
Major Powers have VCs in their territory. 
• Major Powers: Provides the controlling side 
with a favorable modifier on their 
withdrawal rolls. 
• Replacement Step Bonus: Ukraine, 
Turkistan and Major Powers 
• Resource Centers: Ukraine, Makhno, 
Turkistan and Latvia 
• Ports: Latvia, Finland, Transcaucasia and 
Astrakhan contain ports that WHITE may 
utilize to run Western Allied bonus RS thru 
to repair/rebuild units. 
 
 
 
 
 
15.23 Using Factions 
Restricted Force Factions: Each side has 
“Restricted Force Factions” (a side is prevented from 
using the forces of a particular faction for ANY game purpose): 
 
• RED: May not use (ex: activate) the forces of 
any controlled Major Power Faction (Britain, 
Central Powers, Czech Legion, France, USA) or 
POLAND 
• WHITE: May not use MAKHNO (with the 
exception of the WHITE AC#41, which may 
allow WHITE to utilize Makhno forces for that 
turn) or TURKISTAN forces. 
 
 
 
 
 
Reinforcements: A few ACs allow the 
controlling side to deploy Faction reinforcement 
forces. 
Replacements: Faction units are rebuilt and 
arrive as reinforcements (those Factions with 
reinforcements) at a VC within their Faction’s 
region. Corps arrive in the Strategic Reserve. 
Setup: Forces may be placed anywhere within 
their home region. A player may decide to place 
any corps either in their home region or the 
Strategic Reserve. 
There is one important strategic benefit from controlling a 
Faction – opening up another front versus the enemy. 
Triumph of Chaos represents a strategic conflict lacking 
clear/stable “fronts”. The idea for both sides is to stretch 
the opponent and then “flood the zone” at the key moment.  
Why the “Restrictions on Use of Faction’s Forces” rule? - 
One attempt to mitigate historically unrealistic outcomes 
that didn’t pass the giggle test: we had some wild 
playtesters.
```

### PDF page 14

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 14  
Supply: Factions draw supply from VCs in 
their region and supply sources for their 
controlling side. 
 
15.24 Gaining Control of Factions  
Control of Factions occurs via: 
• The Political Phase: IPs (from Political Cards 
plus any already existing on the Faction Control Table) 
are NETTED and a possible resulting shift 
of the FCM to the Control box for RED or 
WHITE on the Faction Control Table 
(FCT). 
• The Action Phase: A few Action Cards 
provide immediate control of a particular 
Faction (example: WHITE AC#4 of the Czech Legion) 
or allow a side to shift a Faction Control 
Marker a space (perhaps to control) on the 
Faction Control Table.  
• The Logistic Phase: A side conquers an 
enemy Faction when it occupies an enemy 
controlled faction VC during the Logistics 
Phase. 
 
State of WAR: Acquiring control of a Faction 
means that the forces of that Faction are 
friendly to your side and an enemy of the other 
side. Either side may then freely enter the 
territory. 
 
 
 
 
 
 
 
 
15.25 Deploying Newly Controlled 
Factions: If a side gains control of a Faction 
during the Political Phase, set up the Faction at 
the end of the Political Phase. If a side gains 
control of a Faction during the Action Phase, set 
it up immediately.  
 
Regarding CP Restricted Factions, setup of 
those Faction forces only occurs at the end of 
the Political Phase FOLLOWING the turn the 
CP withdrew. When multiple Factions must be 
setup at one time, randomly determine the 
order. 
The following chart summarizes the forces that 
are setup for each Faction (but check the 
Faction specific rules for further detail):  
 
 
 
A Ukrainian Tatchanka; one on display at museum in Lyiv, 
Ukraine. 
 
Summary of Faction Forces   
 
FACTION 
 
Forces at Setup 
Adtl Forces  
(from ACs, game events) 
Astrakhan 1 army, 1 corps  
Belarus 1 army, 1 corps  
Britain  3 corps 6 armies (includes 
Serbs & Greeks),  
2 corps, leader…4 
special assets 
Central 
Powers 
9 armies, 9 corps, 
leader 
1 mutiny army 
Czech Legion 3 armies, 7 corps, 
leader 
1 army 
Estonia 1 army, 2 corps  1 army 
Finland 2 armies, 4 corps, 
leader 
2 armies…2 
special assets 
France 2 armies, 2 corps, 
leader 
 
Latvia 1 army, 2 corps 1 army 
Lithuania 1 army, 2 corps 1 army 
Khiva 1 army, 1 corps  
Makhno 2 armies, 3 corps, + 
variable Black Guards 
corps (may be green) 
leader (CAV) 
1 army, 1 mutiny 
corps 
Poland 8 armies, 14 corps, 
leader 
7 armies, leader, 
3 special assets 
Transcausasia 1 army, 1 corps  
Turkistan 2 armies, 3 corps 2 armies 
Ukraine 5 armies 
Variable: 6 corps, 2 
leaders, 3 peasant 
armies, intervention 
army 
 
USA 1 army, 2 corps, leader  
West Ukraine 3 armies, 2 corps, 
leader 
1 special asset 
Armies and leaders start in a Factions Home Region and corps 
may either start on the map or in Strategic Reserve (SR) unless 
indicated in the specific Faction rules. 
 
Think of “control” as either enlisting a Faction to actively 
support your side or denying support to the opposing side. 
For example, if RED obtains control of Britain, it does not 
mean that Churchill & Co have decided to send lads to 
support the establishment of communism. Rather, it means 
that Britain will not send support to the WHITE cause 
(historically, Lloyd George’s policy)
```

### PDF page 15

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 15  
First Round Delay After Gaining Control 
Restriction: A side may not activate any space 
containing a newly controlled Faction during 
the first Round directly after the Political Phase 
or Action Round of gaining control. 
Additionally, the enemy side is restricted during 
their portion of the Action Round: the newly 
controlled Faction units may not be attacked 
NOR its territory entered. Note: This rule 
provides a player with at least one Action 
Round to react to dramatically new board 
situations. 
 
15.26 Losing Control of Factions: 
Occasionally, a side will lose control of one of 
their Factions during the Political Phase. When 
triggered, consult the following: 
 
• Effect on friendly forces: The side simply 
places its forces in the closet friendly spaces 
(of course, not over stacking). 
• Effect on enemy forces: Place in the closest 
available enemy space(s) as selected by the 
enemy. 
• Effect on Faction forces: Remove all 
faction forces and place on Faction Control 
Table display. Losses remain in the 
Causality Box. Exception: Major Power 
forces remain on game map, with players 
displacing any of the their friendly forces to 
the closet friendly spaces. Players may NOT 
enter these spaces containing uncontrolled 
Major Power. WHITE may trace supply 
through these spaces; RED may not. A 
player may attack these spaces, but that will 
give control of the faction to the enemy. 
 
Veto of Enemy Faction Control Loss: A 
player may “veto” the loss of control of an 
enemy controlled Faction at the moment of its 
occurrence. Why? A player may be seeking to 
“game the political rules and violate their spirit 
of intent”. For example, WHITE controls 
France. France has 2 dead armies, which means 
WHITE will lose 2 VPs if France withdraws 
(while those armies are in the Casualty Box). If WHITE 
somehow loses control of the French Faction (for 
example, during the Political Phase as a result of IPs), RED 
may exercise its veto and prevent WHITE from 
losing control: WHITE is stuck with the VP loss 
resulting from the dead French armies. 
 
 
15.27 Political Involvement Tracks 
Overview: Poland, Ukraine and two non-
Factions (Japan and the Socialist Revolutionaries) are 
governed by Political Involvement Tracks 
(PITs). These tracks are meant to increase the 
difficulty of effectively utilizing these forces 
(Poland, Ukraine, Japan and the Socialist Revolutionaries). If 
ToC were a multiple player game, the 3rd and 4th 
players would play Ukraine & Poland; and both 
Japan & the Socialist Revolutionaries would 
require still other players given their historic 
divergent agendas from either RED or WHITE. 
 
 
General Principles: A marker on each PIT (“the 
PIT marker’) indicates the capabilities of using a 
Faction’s forces, and, in the case of Japan and 
the Socialist Revolutionaries, whether these 
forces are RED, WHITE or GREEN.  
 
Movement on the Political Involvement 
Tracks: A marker is moved on each track by 
various Political or Action Cards and during the 
Wrap up segment of the Logistics Phase by 
rolling a die and consulting the following table: 
 
 
 
Rules regarding each track…
```

### PDF page 16

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 16  
Japan 
The Japanese PIT becomes active by play of 
AC#36 by either side or W#1 Kolchak’s coup. 
Once active, movement on the PIT occurs as a 
result of AC play and during the Logistics 
Phase. Roll a die and consult the PIT Movement 
Table. Japan immediately moves to the 
opponent’s committed box if attacked. 
  
 
 
Poland & Ukraine 
The Polish/Ukrainian PITs become active when 
the Central Powers withdraws. Once active, 
movement on the PIT occurs as a result of AC 
play and during the Logistics Phase. Roll a die 
and consult the PIT Movement Table. 
 
 
 
Regarding Polish and Ukrainian PITs:  
• If enemy forces enter either Poland or 
Ukraine, roll a die: the opponent moves the PIT 
marker (in the direction they desire) the number of 
spaces indicated below: 
o 1-3: 2 spaces 
o 4-5: 1 space 
o 6: no effect 
This only occurs during the INITIAL time an 
enemy occupies the Poland or Ukraine. 
• Codes on the PIT: 
o NO ACT: None of the Factions may be 
activated  
o CO-OP: A side may move the forces of 
Poland/Ukraine in the same Action Round as 
its other non-Polish/ non-Ukrainian forces; 
otherwise, it may NOT (“non-cooperation”). 
o Poland/Ukraine, Limited and Unrestricted: 
Indicates the geographic area where forces 
may move. Limited indicates either its home 
region or any adjacent region. Unrestricted 
removes all restrictions. Note: Faction forces 
may not leave their region if it is enemy 
occupied. 
 
No Backsliding: Once a PIT has reached a 
higher level of involvement for Ukraine or 
Poland, it may NOT backslide (move to lower 
level of involvement). For example, if Poland 
reaches Limited, it may NOT move back to 
Poland Only. Same with Limited CO-OP; in that 
it may NOT move back to Limited. In the case of 
Ukraine, once the level of involvement is Ukraine 
Only, involvement may NOT move back to 
Ukraine NO ACT. 
 
Socialist Revolutionaries 
The Socialist Revolutionary PIT is the only PIT 
that begins the game active (the PIT marker 
may move). Once active, movement on the PIT 
occurs as a result of AC play and during the 
Logistics Phase. Roll a die and consult the PIT 
Movement Table. The SRs immediately move 
to the opponent’s committed box if attacked. 
 
Regarding the SR PIT: 
• Spaces:  
NO ACT: No SR forces may be activated. 
Additionally, no other forces may enter those spaces 
without attacking and advancing after combat. 
-1/-2 or +1/+2: This drm is applied to die rolls when 
determining the Final Resolution of SR forces: a 
separate die roll is required for EACH SR unit. 
 
 
 
Final Resolution: The SR Involvement Track is 
removed from the game when the Central Powers 
withdraws OR the SRs enter the RED or WHITE 
“commit box”. Roll a die for EACH SR unit to 
determine their permanent resolution: WHITE, RED 
or elimination. One exception: Kappel: Kappel 
automatically goes WHITE. If it happens to be 
stacked with a unit that goes RED, place Kappel 
with closest WHITE army. 
 
15.28 Turn 9 Uncontrolled Faction 
Final Resolution 
During the end of the Political Phase of Turn 9, 
the final disposition of any uncontrolled 
Factions is determined. For each such Faction,
```

### PDF page 17

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 17  
conduct a 1d6. Cross reference with the table 
below to determine its resolution: 
 
 
Turn 9 Resolution of Factions 
1d6 RED 
Influence 
Neutral WHITE 
Influence 
1 RED RED Neutral 
2 RED Neutral Neutral 
3 RED Neutral Neutral 
4 Neutral Neutral WHITE 
5 Neutral Neutral WHITE 
6 Neutral WHITE WHITE 
DRMs:  
-1 if RED ahead in VPs, +1 if WHITE ahead in VPs 
RED/WHITE: Becomes RED/WHITE controlled. NOTE: 
If a side has not played the proper AC to eliminate a 
Faction Control Gate, it may not win control of that 
faction. 
NEUTRAL: Neutral for remainder of the game: Ignored 
for all game purposes and NO FORCES MAY ENTER! 
 
15.3 Faction: Republics 
15.31 General rules 
• Supply & Rebuild: All Republics draw 
supply from their VCs and may rebuild 
armies at their VCs. 
 
• Geographic Restriction regarding Forces: 
Republic forces may NOT leave their home 
region if it is enemy occupied. However, 
any forces outside their region when enemy 
occupied are not affected. 
 
• Close to Home: If a unit from a Republic 
Faction is outside of its Home Region 
during the Logistics Phase [Wrap up 
segment…same time as Greens and 
Insurrection Army die rolls], roll a die: if a 
“1”, eliminate the unit. Exceptions: 
Makhno, Turkistan and Khiva. 
 
• Conquering Republics: When an enemy 
side occupies all the VC(s) of a friendly 
controlled Republic during the Logistics 
Phase, that Republic is conquered. The 
conquering side immediately receives 2 VPs 
(4 VPs for Ukraine!). Eliminate the 
conquered forces from the game. Control of 
the VC will still generate VPs for either 
side. However, the Faction no longer has 
any forces.  
 
• Replacement Steps (RSs): Each Republic 
receives 1 RS each turn for use with its 
forces. Exceptions: Ukraine and Turkistan 
receive 2.  
 
15.32 Astrakhan  
• W38: British units may 
enter thru the Astrakhan 
port per WHITE AC#38. 
• W10/R15: A side must 
play an AC (WHITE AC#10, RED AC#15) 
to gain control of Astrakhan during the 
Political Phase 
 
 
 
 
 
 
 
15.33 Belarus  
• CP restriction: Belarus is subject to the CP 
restriction (see Central Powers). 
• Neutrality: Play of W#46 (Possible Polish – 
Soviet Peace) can cause Belarus to go 
permanently neutral: its forces are removed, 
no force many enter and neither side 
receives any further VC credit for Belarus. 
• Polish Response: Entry of RED forces may 
result in movement of Polish FCM and/or 
Polish Involvement Track. Conduct 1d6 on 
Polish Response Table (15.6) 
• RED Belarus Army:  If RED gains control 
of Belarus during a Political Phase, RED 
may place the RED 
Belarus Army during 
the next Logistics 
Phase. Placement of 
Early control of Astrakhan can present your opponent with 
quite a problem: for RED, possible loss of Tsaritsyn, for 
WHITE a back door to Kuban.
```

### PDF page 18

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 18  
the army is delayed until CP withdrawal, in 
which case RED places it during the next 
Logistics Phase. The RED Belarus Army 
triggers the Polish Response Table, so RED 
may want to simply place this army in the 
Dead Box. 
 
 
Kaplan, Lenin and Armand 
 
15.34 Khiva 
• AC42: Play of AC#42 permits 
friendly army movement into the 
Southeast boxes. 
 
 
 
 
 
 
 
 
15.35 Makhno 
• Activation Restrictions: The “6”: 
Whenever a space containing a controlled 
Makhno unit is activated for combat or 
movement, roll a die. 
If a “6” results, the 
enemy may either have 
the Makhno unit(s) 
attack (yes, even if it was a movement activation) any 
units  they are stacked with (but not other 
Makhno forces) OR friendly units (the side 
controlling Makhno) in an adjacent space (but not 
spaces containing other Makhno forces) OR  the 
activation counter is simply removed and 
the activation is lost. The enemy makes the 
decision; the cost of doing business with 
Makhno. 
• Army elimination: In contrast to all other 
armies in the game, Makhno armies may be 
immediately rebuilt (during the Logistics 
Phase with Faction RS) if eliminated for any 
reason (OOS, lack of retreat, no corps in reserve, etc). 
• Black Guards corps: When forces are setup, 
roll a die:  
1-4 Black Guards on remains on Makhno side 
5-6 Black Guards flips to Green side. Any Makhno 
units stacked with are displaced to another space(s) 
in the region by WHITE 
Combat Surprise: The Makhno leader is the 
only Faction Leader capable of Cavalry 
Surprise (8.42) 
• CP restriction: Makhno is subject to the CP 
restriction (see CP Faction rules). 
• Faction Leader VP exemption: No VPs are 
lost for elimination of the Makhno leader 
(12.5). 
• RED AC#28 Reinforcements: This card 
generates the Makhno 3rd Army. 
• RED Only: Controlled forces restriction: 
Only RED may control the Makhno forces.  
• Supply/rebuild: Reinforcing and rebuilt 
armies arrive at ANY space within the 
Makhno region. While within the Makhno 
region, any Makhno unit is in supply. Any 
Makhno unit outside of the Makhno region 
draws supply from Yekaterinoslav or their 
controlling side’s supply resources. 
• WHITE AC#41: The Makhno Faction  
may switch sides for the turn (controlled by 
WHITE) or go GREEN permanently. 
 
OPTIONAL: When Makhno faction is conquered, do 
NOT remove Makhno forces. They go GREEN. Treat 
them as insurrection armies for the Wrap Up segment 
during Logistics Phase. 
 
 
 
 
 
 
 
 
 
 
 
15.36 Transcaucasia 
• W10/R15: A side must play an AC (WHITE 
AC#10, RED AC#15) to gain control of 
Transcaucasia during the Political Phase 
Khiva is one of the two Republics (Turkistan being the other) 
that are located in the lower right hand corner of the map. 
Khiva can be useful for WHITE in order to check a RED move 
from Turkistan on the Ural regions. Khiva loosely represents 
additional forces associated with the Basmachi movement. 
Nestor Makhno was a highly controversial Ukrainian 
anarchist and nationalist (?) who led an army (between 
15,000 and 60,000 angry peasants, irregulars and what 
not) under the black skull and crossbones flag, cutting a 
path of destruction thru Ukraine. He equally hated WHITE 
and RED, and switched sides (sort of) at will. Makhno is a 
classic example of the emergence of extreme personalities 
in any civil war. The Makhno region on the map depicts his 
primary field of operation and recruiting grounds.
```

### PDF page 19

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 19  
• CP restriction: Transcaucasia is subject to 
the CP restriction (see Central Powers). 
• French/British Arrival: French and British 
forces may enter the Transcaucasia Transit 
Box if WHITE controls Transcaucasia and 
WHITE AC#38. 
• RED Trans Cauc 2: If RED gains control 
of Transcaucasia, roll a die: 1-3: place this 
army immediately in BAKU, 4-6: no effect 
The unit is in supply while in Transcaucasia. 
 
15.37 Turkistan  
• AC#42: Play of AC$#42 permits friendly 
armies to move into the Southeast boxes. 
• RED AC#28: Red AC#28 generates forces 
if Turkistan is RED controlled. 
• Replacement Steps: Turkistan generates 2 
RS for use with its forces if its VC is 
friendly controlled. 
• RED: Replacement Step Bonus: Control of 
Turkistan by RED generates ONE RED RS 
per turn. 
• RED ONLY: Controlled forces restriction: 
Only RED may control Turkistan forces. 
• RED Turkistan: RED AC42 allows RED to 
place RED Turkistan army in Turkistan or 
any RED HOME Region VC that RED trace 
a friendly controlled rail line to Turkistan. 
 
 
 
 
 
15.38 UKRAINE 
Ukraine was striving for independence from 
both RED and WHITE, while fending off a 
Polish invasion and trying to subdue an 
anarchist movement. In order to reflect these 
historical realities, a number of rules have been 
devised to reflect the Ukrainian efforts. 
 
• CP restriction: Ukraine is subject to the CP 
restriction - see Central Powers rule. 
• Faction Leader VP exemption: No VPs are 
lost for elimination of the Ukrainian leader 
(rule 12.5). 
• Greens: The Variable Setup Chart can 
generate GREEN Ukrainian forces. See rule 
13.3 for rules governing GREEN forces. 
• Non-cooperation Restriction: Unless the 
Ukrainian PIT indicates cooperation, if 
WHITE activates a space containing 
Ukrainian forces, WHITE or RED may only 
activate Ukrainian forces that Action 
Round. 
• Peasant Armies: If Ukrainian Peasant 
Armies go Peasant Revolt, treat them like 
Insurrection Armies (IA) (rule 16.3). 
Additionally, they are not considered 
Ukrainian, but intrinsic RED or WHITE 
(depending on which side gained control during the 
Revolt).  
• Polish Response: Entry of RED forces  into 
Ukraine and/or RED control of Ukraine 
triggers the Polish Response Table. 
• Polish Ukraine Legion Army: If WHITE 
controls Ukraine and Poland, place the 
Polish Ukraine Legion army in a controlled 
space in Ukraine. The unit draws supply 
from any WHITE source. Placement of the 
army is delayed until CP withdrawal. 
 
• Political Phase Control:  
o R1/R24:  In order for RED to obtain 
control of Ukraine during the Political 
Phase, RED must first play either RED 
AC1 or AC24. 
o  W5/W17: In order for WHITE to obtain 
control of this Faction during the 
Political Phase, it must first play either 
WHITE AC5 or AC17. 
 
• Replacements (Faction): 2 RS (1 per VC) 
for use with Ukrainian forces 
• RED/ WHITE Replacement Bonus: A side 
that controls a Ukrainian VC receives a 1 
RS bonus per Ukrainian VC for use with 
that side’s forces. 
 
Strategically, RED control of Turkistan can collapse 
WHITE’s position in the Urals Central region. Turkistan 
can generate 3 armies and 3 corps and an additional 
Replacement Step bonus for the RED cause.
```

### PDF page 20

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 20  
 
 
 
 
 
15.39 West Ukraine 
 
Unfortunately for West Ukraine, Allied notions 
of self-determination did not extend to this 
independent country. West Ukraine was 
invaded by both RED and Polish forces; 
presenting another design challenge. 
 
• W10/R15: A side must play an AC (WHITE 
AC#10, RED AC#15) to gain control during 
the Political Phase 
• CP restriction: West Ukraine is subject to 
the CP restriction - see Central Powers rule. 
• Faction Leader VP exemption: No VPs are 
lost for elimination of the West Ukrainian 
leader  
• Neutral: Play of W#46 (Possible Polish – 
Soviet Peace) causes West Ukraine to go 
permanently neutral: its forces are removed, 
no force many enter and neither side 
receives any further VC credit for West 
Ukraine.  
• Polish Response: Entry of RED forces into 
West Ukraine or RED gaining control of 
West Ukraine triggers the Polish Response 
Table. Conduct a 1d6. 
• Polish Control Causes Switch: If a side 
(Side A) obtains control of Poland, the 
opposing side (Side B) gains immediate 
control of West Ukraine if West Ukraine is 
not already controlled. 
• Special Asset: If WHITE gains control of 
West Ukraine, roll a die: 1-2: Place Special 
Asset in South Special Asset box. 3-6: 
Special Asset does NOT enter the game. 
• Supply: Western Ukrainian forces are 
always in supply if they are within their 
region. 
 
Variable Ukrainian Setup 
Consult items below: in some cases, units may 
become GREEN or enemy controlled 
Forces Setup? 
Petliura 1d6:  
If WHITE controls: 1-4 
place, otherwise no 
If RED controls: 1-2 place, 
otherwise no 
Armies: Republic, 
Pavlenko, Sich Rifle 
and Patriotic Army 1 
and 2 
Always place, regardless of 
side 
Peasant Armies 1,2,3 
(Green, RED or 
WHITE – type 
depends on 1d6 to the 
right) 
1d6 
1-3: Become Friendly armies 
4-5: Become Enemy armies:  
Peasant Revolt (note 1) 
6: Become Green armies:  
Green Revolt (note 2) 
Corps 1 Place in Strategic Reserve 
Corps 2 – 6 1d6. Result is the number of 
corps placed on map or 
Strategic Reserve (eliminate 
others from the game) 
RED CPBu Army If Ukraine RED controlled, 
roll a die: 1-3 Place army, 4-
6: No effect 
Archduke Wilhelm 
Leader & Ukraine 
Intervention Army 
If Ukraine WHITE 
controlled, roll a die: 1-2 
Place forces, 3-6: No effect 
Note 1: The armies become enemy units (to the 
controlling side of Ukraine – use the appropriate army 
counters).  Place the units in the Peasant Army 
revolt spaces (ex: 225) indicated on the game map 
for Ukraine. Setup peasant armies prior to 
controlled Ukraine forces. 
Note 2: Enemy place these armies (1 per space) in 
the Ukraine Green spaces {210, 218, 221}. Setup 
“Green” armies in Ukraine (except 218) prior to 
setting up controlled Ukraine forces. See 13.31 for 
information on Green forces.
```

### PDF page 21

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 21  
15.4 Faction: Countries 
15.41 General rules 
• Gaining Control: A side gains control of a 
Country via the Political Phase (when the 
Faction Control Marker moves to its control box) or the 
Action Phase (an AC pushes a FCM to control).  
• Replacement Steps: During each turn of 
control and friendly control of the 
associated VC(s), a country receives 1 RS 
per VC for use with that Faction’s forces. 
Exceptions: Finland & Poland. Finland and 
Poland both receive 2 RS per VC. 
• Conquering: When an enemy side occupies 
all the VC(s) of a friendly controlled 
Country during the Logistics Phase, that 
Country is conquered and its forces are 
eliminated from the game. NO VPs are 
awarded. 
• Geographic Restriction regarding Forces: 
Country forces may NOT leave their home 
region if it is enemy occupied. However, 
any forces outside their region when enemy 
occupied are not affected. 
 
 
 
 
15.42 The Baltics 
Estonia/Latvia/Lithuania: While Estonia, 
Latvia and Lithuania are separate countries, 
they are “grouped” here since essentially the 
same rules cover all three: 
• Bermondt Army: WHITE receives if it 
controls a Baltic Faction. See 13.1 
• CP restriction: All three Factions are 
subject to the CP restriction - see Central 
Powers rule. 
• Extra armies: Each Baltic has an additional 
army. These units enter upon play of W#37 
(so, only WHITE may gain these armies).  
• Neutrality (Lithuania only): Play of W#46 
(Possible Polish – Soviet Peace) can cause 
Lithuania to go permanently neutral: its 
forces are removed, no force many enter and 
neither side receives any further VC credit 
for Lithuania. 
• Polish Response (Lithuania only): Entry of 
RED forces or RED gaining control of 
Lithuania triggers the Polish Response 
Table. Conduct 1d6 on the Polish Response 
Table.  
• R3: Playing RED AC#3 allows RED to gain 
control of Estonia, Latvia and Lithuania 
during the Political Phase. 
• Setup: Each faction sets up its army in its 
Victory City. Corps may be set up in the VC 
or the Strategic Reserve. 
• Yudenich: WHITE:  AC#27: Yudenich 
forces may enter play thru friendly Baltic 
ports. 
 
15.43 Finland 
• Fin 3 & 4 armies: Appear via W24 
• Movement Restrictions to/from Finland: 
At the beginning of the game, neither side 
may cross the Finnish/North Russia border. 
WHITE AC#34 lifts this restriction on the 
WHITE, while the restriction is lifted on 
RED if RED gains control of Finland. Once 
the restriction is lifted on either side, it is 
permanently lifted on both sides. Also note 
that supply may not be traced across the 
border until play of W#43. 
• Special Road 2 capabilities. Unlike other 
units in the game, Finnish units are exempt 
from the Rule 7.12: Road 2  (hooray!); 
indicated by a R2 symbol on their counters. 
• R20: RED must play R#20 to gain control 
of Finland during the Political Phase. 
• R34: Play of R#34 prevents play of W#34 
• Replacement Step: Finland generates 2 RS 
per turn for use with its forces if its VC is 
friendly controlled. 
• W4: WHITE must play W#4 to gain control 
of Finland during the Political Phase. 
• W24: Generates Finland 3 & 4 armies. 
• W34: WHITE W#34 enables the opening of 
the Finnish & Russian border: units may 
now cross (prior to that, crossing the border 
is prohibited). 
 
The Baltics can be an important diversion to thwarting RED 
from exclusively concentrating on WHITE forces in the South 
or the East.
```

### PDF page 22

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 22  
 
 
15.44 Poland  
If I ever develop a 3-player version of ToC, 
Poland will be the 3rd side. Poland pursued a 
strategy that attempted to neutralize Russian 
power: they wanted RED & WHITE to both 
lose. During Denikin’s WHITE offensive 
towards Moskva, Poland decided not to 
cooperate in the attack. Poland’s interest was in 
a long, costly civil war that would weaken 
Russia. Additionally, Poland was attempting to 
build and lead a confederation of bordering 
countries (Ukraine, Belarus, the Baltics) that would 
serve as a buffer zone to either a RED or 
WHITE Russia. 
 
Poland has the largest army of any Faction. 
Historically, Poland was able to fight RED to a 
draw. Trying to simulate this war and the 
related political dynamics within the context of 
a two player Russian Civil War is a significant 
design challenge; hence, the rather extensive 
Polish Faction specific rules. 
 
• Controlled forces restriction: WHITE: 
Only WHITE may use Polish forces.  
• CP restriction: Poland is subject to the CP 
restriction (see CP Faction rules). 
• Faction Leader VP exemption: No VPs are 
lost for elimination of Polish leaders. 
• FCM: (Faction Control Marker) The Polish 
Faction Control Marker (FCM) does NOT lock, 
ever, while in RED Control. (Note: since RED 
may never control Polish forces, no RED forces 
are set up. Hence, the army occupation rule 
preventing loss of faction control does NOT 
apply. However, while under RED control, RED 
receives credit for control of the 2 Victory Cities 
with the exception of the Central Powers 
Restriction 15.53. NOTE: If RED has Control of 
Poland, RED forces may NOT enter Poland. 
The ONLY way RED may enter Poland is if it is 
WHITE Controlled (i.e. invading Poland...The 
Polish-Soviet War). 
• Operational Restrictions:  
o No WHITE forces may enter Poland. 
o WHITE may never stack nor attack with 
Polish Forces (including multiple hex combat). If 
forced to stack together, WHITE units are 
eliminated. 
o Non-cooperation Restriction: Unless the 
Polish PIT indicates cooperation, if 
WHITE activates a space containing 
Polish forces, WHITE may only activate 
Polish forces that Action Round. 
 
PEACE: Peace with Poland occurs in two ways: 
RED Polish VC Control or play of WHITE AC#46. 
 
Peace: WHITE Triggered 
 
Play of WHITE AC46: WHITE rolls a die during each 
Logistics Phase - Polish Peace (“Peace”) Segment. If die 
roll is less than or equal to the number of VCs outside of 
Poland currently occupied by Polish forces, WHITE has 
triggered Polish Peace. Poland, West Ukraine, Belarus 
and Lithuania all go permanently neutral for the 
remainder of the game (may not be entered by ANY 
forces). Any forces in these areas are moved (by 
controlling player) to the closest friendly supplied spaces 
that would not result in over-stacking. 
 
If Peace, WHITE receives a one-time VP bonus equal to 
the amount of VCs Polish controlled in Poland, Belarus, 
Lithuania, Makhno, Ukraine, West Ukraine doubled (so, a 
maximum of 16 VPs) at the time of peace. After that, the 
VCs do NOT count for the reminder of the game.  
 
Peace: RED Triggered 
 
RED may trigger Peace with Poland during the Polish 
Peace segment of the Logistics Phase if: 
• RED controls 1 Polish VC. Roll a die. On a “1”, 
RED triggers Polish Peace. Modify by 1 for each 
consecutive turn RED controls a Polish VC. 
• RED controls both Polish VCs 
 
Once RED has triggered Polish Peace 
• Remove Poland from the game (its forces and its 
region is permanently neutral {may not be 
entered}. RED forces are moved by RED to 
closest friendly RED spaces outside of Poland. 
• Roll a die: The result is the number of RS 
(minimum three) that RED may immediately 
spend repairing supplied units.
```

### PDF page 23

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 23  
• RED triggers immediate withdrawal of the 
Western Allies 
• WHITE may NOT use any port Resource Center 
capacity for remainder of the game 
• RED gains 4 VPs per turn 
 
• Political Phase: Obtaining control: RED: RED 
must play AC#2 to obtain control of Poland via 
the Political Phase. 
• RED Polish Levy: If a Polish unit enters a RED 
home region, rolls a die: the result is the number 
of RS RED immediately receives. 
• RED Polish Corps:  RED receives the Red 
Polish corps during its first Action Round 
following the Round it is at war with Poland. 
Place the corps in any non VC unoccupied space 
(not box) in Poland. The corps is considered to 
be in full supply during the Action Phase of its 
placement. 
• Replacements: 1 RS per friendly polish VC for 
use with Poland’s forces. 2 RS per polish VC if 
Poland is enemy occupied. 3 per polish VC if an 
enemy is adjacent to Warszawa.  
• West Ukraine Switches Sides: If a side obtains 
control of Poland, the opposing side gains 
immediate control of an uncontrolled West 
Ukraine 
 
Polish Setup Chart 
Leaders Pilsudski. Haller (W#45) 
Army 
1-6 Place in Poland 
Pol Legion Place in Poland 
Pol Cav Place in Poland 
Corps 
1-7, E1-3, Priest, 
Mountain, Cav 1 & 2 
Place in Poland or Strategic 
Reserve 
 
Additional Polish Forces 
Force Comment 
Haller 1, Haller 
2, Haller 3 & 
Haller Cav, 3 
Special Assets 
WHITE AC43 & AC45 
Pol Gar 1 & 2 When an enemy controlled army enters 
Poland, place these two armies during the 
Logistics Phase in any VC or Dead Box. 
These armies may not leave Poland. 
Pol Ukraine  If WHITE controls Ukraine and Poland, 
deploy these armies in Poland at a VC. CP 
restriction delays entry. 
 
 
 
Polish Response 
Poland attempted to establish a loose 
confederation of the Baltics, Belarus and 
Ukraine as a counter-weight to Russia. 
Additionally, Poland fought independence 
minded forces throughout the area, beginning in 
West Ukraine.  To reflect this historical context, 
whenever one of these events occurs, roll a die: 
 
• Entry: A RED unit or leader (not RED 
controlled Faction) enters either Belarus, 
Lithuania, Ukraine or West Ukraine  (a separate 
roll is made for EACH Faction’s region the 
game turn a RED unit or leader enters the 
Faction’s territory – one roll for the entire game 
turn per faction)  
• RED Control: RED gains control of either 
Belarus, Lithuania, Ukraine or West Ukraine  (a 
separate roll is made for EACH time one of 
these FACTIONs becomes RED controlled) 
 
Polish Response Table 
 Belarus Lithuania West 
Ukraine 
Ukraine 
1d6 FCM PIT FCM PIT FCM PIT FCM PIT 
0 1R 2R 1R 2R 1R 2R 2R 2R 
1  1R 1R 2R 1R 2R 1R 2R 
2    1R 1R 2R 1R 1R 
3    1R  1R  1R 
4    1R  1R   
5         
6         
Key: FCM: shift FCM for POLAND X box(es) to the 
right. PIT: shift Polish Involvement Track X box(es) to 
the right. 
DRMs: -1 for if RED controls at least two of Bel, Lith, W 
Ukr, Ukr 
 
 
Polish Troops Enter Kyiv
```

### PDF page 24

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 24  
15.5 Faction: Major Powers 
15.51 General 
A few rules cover all Major Powers: 
 
WHITE Controlled Forces Restriction: Only 
WHITE may utilize MP Faction forces 
 
Western Allies FCM LOCK: WHITE AC#8 
“Appeal for Foreign Intervention”: When 
played as an event, none of the Western Allies 
may move from WHITE Control during the 
Political Phase for the reminder of the game. 
(note: WHITE AC#4 may “lock” the Czech 
Legion’s FCM. The Central Powers FCM may 
never be locked). 
 
Major Power Withdrawal: During the 
Logistics Phase, a die is rolled for each Major 
Power Faction subject to withdrawal for that 
turn.  Consult the following: 
 
Major Power Withdrawal 
Turn Major Power (x) x=if die roll is less or equal 
to, Major Power withdraws. A=Automatic 
1 None 
2 Central Powers (2) 
3 Central Powers (4) 
4 Central Powers (6), France (2) 
5 Central Powers (A), France (4) 
6 France (A), USA (2) 
7 France (A), USA (3) 
8 Czech (4), USA (4), Britain (4) 
9 Czech (A), USA (A), Britain (A) 
DRMs:  
• The controlling side of the Faction may choose to 
affect the withdrawal die roll by either adding 1 or 
subtracting 1 from the roll.  
• Additionally, if WHITE AC#8 has been played, +1 
for a WHITE controlled Major Power.  
• If RED AC34 played, -1for each Major Power  
 
Effects of Major Power Withdrawal 
• Removal: Remove all forces from the game 
and ignore the Faction during the Political 
Phase. 
• Major Power VP Penalty: For each Major 
Power (MP) army currently eliminated at 
the time of MP withdrawal, the non-
controlling side receives 1 VP. If neither 
side controls, no VPs are generated. See 14 
 
W8: WHITE AC#8 adds one to withdrawal 
rolls for Britain, France and USA 
R34: RED AC#34 subtracts one from any 
Major Powers withdrawal die roll. 
 
Losing control of Major Power: Occasionally, 
WHITE will lose control of a Major Power. 
Leave these forces on the game map, with 
WHITE displacing their forces to the closet 
friendly spaces. Players may NOT enter these 
uncontrolled Major Power spaces. WHITE may 
trace supply thru such a space: RED may not. A 
player may attack these spaces, but that will 
give control to the enemy. 
 
Western Allies: Refers to Britain, France and 
USA. 
 
Major Power army loss VP penalty: see 14.3 
 
15.52 Great Britain (“Britain”) 
 
 
 
• Activation Restriction: WHITE may not 
activate a space containing British forces 
until WHITE AC#1 or AC#8 is played as an 
event. 
 
• W8: WHITE AC#8 “Appeal for Foreign 
Intervention”. When played as an event by 
WHITE, Britain may NOT move from 
WHITE Control: their FCM becomes 
“locked” in WHITE control.
```

### PDF page 25

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 25  
• Greek/Serb Forces: When WHITE plays 
W#38, roll a die: 
o 1: WHITE places Greek and Serb 
forces 
o 2: Place Serb forces 
o 3: Place Greek forces 
o 4-6: Sadly, no Greeks or Serbs 
 
Place armies in controlled Black Sea ports; 
any corps are placed in Strategic Reserve 
 
• Political Phase FCM Movement: CP: The 
British FCM may not move closer to the 
side controlling the CP at the beginning of 
the Political Phase. 
 
• Rebuilding Armies: The RBEF 1 & 2 may 
be rebuilt at any friendly controlled port in 
the Baltics, Kuban or Transcaucasia. A 
rebuilt Slav British Legion or NRBF army 
(WHITE AC#5) appears at either Murmansk 
(717) or Archangel (732).  
 
• Replacements blocked: If WHITE does not 
control Sevastopol and Omsk (528), it may 
not spend replacements or take 
reinforcements for Britain. 
• RS Bonus: Control of Britain by WHITE 
generates +1 RS, if WHITE AC#1 (Kolchak’s 
Coup) has been played as an event and Kolchak 
on board. 
• R38: Play of RED AC#38 eliminates the RS 
bonus for control of Britain, but not the RS 
bonus from WHITE AC#31. 
• W#31: Generates additional +1 RS (to the RS 
bonus above) for WHITE if Britain controlled,  
• Setup: 1 British corps is placed in 
Murmansk, Archangel and Vladivostok. 
• Southern Front: Play of WHITE AC#38 
enables British forces to appear in friendly 
Black Sea or Caspian Sea ports.  
• Supply: Supply for British forces is traced 
from a friendly port or a controlling side’s 
supply source. 
• WHITE Controlled forces restriction: Only 
WHITE may use this faction’s forces. 
• Withdrawal: This Faction is subject to 
Major Power (MP) Withdrawal and MP VP 
Penalty. See rule 15.4 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
15.53 The Central Powers (CP) 
 
 
 
• Overview: Austria, Germany and Turkey 
comprise the Central Powers. They are 
considered one Faction for all game 
purposes. 
• Attrition Supply: Neutral CP forces are 
always considered in Attrition supply 
• Non Cooperation: If WHITE activates a 
space containing the forces of the Central 
Powers, WHITE may only activate those 
forces that Action Round. 
• Control markers: CP forces do not place 
control markers 
• CP restriction: While the CP is still active 
(i.e. has not withdrawn), Belarus, Estonia, 
France, Latvia, Lithuania, Makhno, Poland, 
Transcaucasia, Ukraine and West Ukraine 
may not have their forces setup. These 
restricted Factions’ regions are considered 
neutral (even though their FCM may be in the 
Churchill drove British support for the WHITE cause. 
Great Britain committed troops throughout Russia 
(Murmansk, Archangel, Crimea, Siberia and the Far 
East). Coming on the heels of WWI, there was little 
appetite for significant intervention in Russia, but just 
enough to produce a debacle. In ToC, a number of 
“what ifs” have been baked into the game, including a 
greater British intervention if WHITE meets various 
conditions. 
Including the Central Powers within ToC presented a 
number of design challenges.  I included the CP, since 
they significantly impacted the opening position of the 
conflict. Essentially, the CP prevents either side from 
gaining control of various Factions until the CP 
withdraws (between Turn 2 & Turn 5). However, RED 
can gain control of their forces and wreck some havoc.
```

### PDF page 26

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 26  
RED or WHITE control space on the FCM) and 
may not be entered by either side. There is a 
line, the CP Restriction Line, on the game 
map to identify the area west of the line that 
is affected. So, while the FCM (Faction 
Control Marker) for these Factions may 
enter RED or WHITE’s Control Box (on the 
Faction Control Table), that side receives no 
benefit (use of forces, VC credit, etc). 
• German Mutiny Army: If WHITE gains 
control of the Central Powers, roll a die. 1-
3: RED Places the German Mutiny Army in 
a RED controlled space in the North or 
Central region. Treat German mutiny army 
as an Insurrection Army. 
• R9: Play of RED AC#9 causes the Central 
Powers to immediately withdraw. 
• Rebuild? No: Central Power units may not 
be rebuilt, but may be repaired 
• Replacements (Faction): CP receives 2 RS 
to repair any CP units (an exception to the 
rule that units with dots in upper righthand 
corner may NOT be repaired or rebuilt) 
during the Logistics Phase. None may be 
rebuilt. 
• Replacement Step Bonus/Penalty: WHITE 
Control of the CP generates 2 RS for 
WHITE. RED Control of the CP results in 
WHITE subtracting 2 RS from the WHITE 
RS total at the beginning of the Logistics 
Phase. 
• Setup: All Central Power units  (except the 
Central Powers Mutiny Army ) begin the 
game on the map. 
• Socialist Revolutionaries: Final resolution 
of the Social Revolutionaries is determined 
when the CP withdraws (assuming the Soc Rev’s 
have not already committed to either side: 15.27) 
• Supply: CP units trace supply to either East 
Prussia, Kyiv or Baku. In contrast to other 
forces in the game, they may trace thru 
neutral spaces (usually those in non-
committed Factions). 
• VC Credit: Neither side receives credit for 
any Victory City controlled by CP forces (if 
they are present in a space, CP controls the 
space – along with the controlling side).  
However, control of a VC by the Central 
Powers does deny the enemy side “credit” 
for that VC. 
• Withdrawal: This Faction is subject to 
Major Power (MP) Withdrawal and MP VP 
Penalty. See rule 8.4. Note: WHITE AC#8 
does NOT affect the CP Withdrawal die roll. 
RED AC#9 Withdrawal of Ober Ost causes 
the CP to immediately withdraws (besides 
other effects listed on the AC). 
 
Herr Heinzmann Effect: In order to provide 
a little more “juice” for WHITE early in the 
conflict, I’ve added the following rule: 
 
 
15.54 Czech Legion (CL) 
• Attrition Supply: Neutral CL forces are 
always considered in Attrition supply 
• Faction Control Table – Initial FCM 
position: The CL begins the game in the 
WHITE Influence Box. 
• Faction Leader VP exemption: No VPs are 
lost for elimination of the CL leader (rule 
12.5). 
• W4: White AC#4 gives WHITE Czech 
Legion’s control. FCM remains locked for 
game. 
• Gajda Putsch: Si Army 2, 3 and 4 are 
subject to the effects of the Gajda Putsch 
(not Si Army 1).
```

### PDF page 27

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 27  
• Imperial Gold and Silver Reserve (IGSR) 
(13.3). Neither side controls the IGSR if a 
non-controlled Czech Legion unit or Green 
unit occupies the IGSR space. 
• Neutrality – On Map: Czech Legion forces 
begin the game on the game map. Assuming 
neither side gains control of the CL, these 
forces are “neutral” to both sides. While 
neutral, supply may be traced through the 
forces by WHITE. If a side attacks a CL 
neutral unit, the other side gains immediate 
control of the CL Faction.  
• Non-cooperation: If WHITE plays AC#1, 
Czech Legion and WHITE non-cooperation 
(you can either activate WHITE OR CL in a 
particular Action Round, but not both) is 
triggered for the remainder of the game. 
• Political Phase FCM Movement: Allied 
FCMs may not move closer to the side 
controlling the CP at the beginning of the 
Political Phase. 
• RAIL: When a space is activated for 
movement, Czech Legion corps may move an 
unlimited number of friendly connected rail 
spaces 
• Replacement Steps: The Czech Legion 
receives 1 RS per turn. Additionally, 
conduct a 1d6 if WHITE controls the IGSR 
Train: on a roll of 1-3, CL receives an 
additional RS. 
• Supply/rebuild: The Czech Legion draws 
supply from its controlling side’s supply 
sources. While the Faction is uncontrolled, 
supply is ignored. Czech Legion armies 
arrive (rebuilt or reinforcements) at any 
controlled VC or any friendly VC in the 
Urals North or Urals Central. 
• W1: If WHITE plays AC#1 and activates a 
space with a Czech Legion unit or leader, 
WHITE may only activate spaces containing 
Czech Legion forces (and any other friendly 
forces that may be stacked with the CL) that 
Action Round; i.e. all or nothing (“Non-
cooperation”). 
• W4: WHITE automatically gains control of 
the CL Faction. Place the Czech Legion 
Army 4 and Gadja leader. 
• Withdrawal: CL is subject to Major Power 
(MP) Withdrawal and MP VP Penalty. See 
rule 15.4. 
 
15.55 France 
• Activation Restriction: WHITE may not 
activate a space containing French forces 
until WHITE AC#1 OR AC#8 is played as 
an event. 
• CP restriction: Until the Central Powers 
withdraw, no French Faction troops may 
enter the game. 
• Political Phase FCM Movement: Allied 
FCMs may not move closer to the side 
controlling the CP at the beginning of the 
Political Phase. 
• RS Bonus: Control of France by WHITE 
generates +1 RS, if WHITE AC#1 (Kolchak’s 
Coup) has been played as an event and Kolchak 
on board. 
• Supply/rebuild/setup: French units draw 
supply from any WHITE supply source. 
French armies enter play at any controlled 
port in the Black Sea. French corps are set 
up in the Strategic Reserve. French armies 
may not be rebuilt, but corps may be rebuilt. 
• R38: Play of RED AC#38 eliminates the RS 
bonus for control of France, but not the RS 
bonus from WHITE AC#31. 
• W8: Play of WHITE AC#8 means France 
may NOT move from WHITE Control: their 
FCM becomes “locked” when in WHITE 
control. 
 
 
 
15.56 USA 
• Activation Restriction: WHITE may not 
activate a space containing USA forces until 
WHITE AC#1 OR AC#8 is played as an 
event. 
• Political Phase FCM Movement: Allied 
FCMs may not move closer to the side 
controlling the CP at the beginning of the 
Political Phase. 
• RS Bonus: Control of USA by WHITE 
generates +1 RS, if WHITE AC#1 (Kolchak’s 
Coup) has been played as an event and Kolchak 
on board. 
French intervention, primarily in Ukraine, was a debacle.
```

### PDF page 28

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 28  
• R38: Play of RED AC#38 eliminates the RS 
bonus for control of USA, but not the RS 
bonus from WHITE AC#31. 
• Supply/rebuild/setup: USA units draw 
supply from any controlling side source. 
The army is rebuilt at Vladivostok.  Setup 
USA army and PB 1 corps in Vladivostok, 
PB 2 corps at Murmansk (717) and place the 
PB 3 corps in the Strategic Reserve. Place 
Graves in Vladivostok. 
• W8: Play of WHITE AC#8 means that the 
USA may NOT move from WHITE 
Control: their FCM becomes “locked” when 
in WHITE control. 
• W31: Play of WHITE AC#31 generates an 
additional +1 RS (to the RS bonus above) if USA 
is WHITE controlled. 
 
 
 
 
 
 
15.6 Optional Political Rules 
Random Political Cards: The Political Phase 
is somewhat time consuming. I developed it to 
better reflect the political dynamics surrounding 
the conflict and to allow players the opportunity 
to try to influence and understand these 
dynamics. In order to learn the basic game 
quicker, players may use the following rules: 
• Eliminate the Bluff and Influence Cards 
from play 
• Randomly deal 3 appropriate PCs (example: 
RED box – PCs 1-22) to each Political Box 
 
These two rules will almost eliminate the ability 
of each player “to drive” the Political Phase, but 
will shorten the game by about 2 hours 
(assuming each Political Phase takes about 15 
minutes). 
16.0 Example of Play  
Turn 1. Deal Action Cards (ACs). Each side receives 7 
ACs from their respective decks (the turn chart delineates 
the number of cards that constitute a “hand”).  
Additionally, each player takes their Bluff and Influence 
Cards and adds them to their hand. Each side will use 
three of these ACs to attempt to select Political Cards 
(PCs), which in turn affect the movement of Factions 
towards RED or WHITE control. 
 
 
 
First, each side selects an AC (placed face down) for each 
Political Box (RED, WHITE and OTHER) on the Game 
Map. Next, we reveal the Action Cards in the RED 
Political Box. RED allocated an AC with a Card Value 
(upper right hand corner of the Action Card) of 3, while 
WHITE allocated its Bluff Card (always a value of 1).  
The combined value is 4. We consult the PC Generation 
Chart above. 
 
 
 
Next, we subtract the higher Card Value from the lower 
value for a difference of 2, with RED getting the 
advantage. Consulting the Political Card Generation 
Chart, we determine that RED will select the two PCs.  
RED selects PC6, Self Determination, (from the RED 
group – cards 1-22 in a shared deck of 66). The card 
provides 2 free replacement steps {indicated on the card}, 
which RED immediately declares and indicates on the 
replacement track. Note, a side my declare the effects 
only one PC during any Political Phase. This does not 
interfere with the Influence Point impact of the card. RED 
also selects Red PC#10, Aid to Baltic Bolsheviks. Both 
PCs are placed face down. We move on to the WHITE 
Political Box. WHITE has placed AC with a value of 2, 
while RED placed its Bluff card. The combined value of 
3 will generate only 1 card (selected by WHITE). WHITE 
selects PC#29 “Ice March”. The PC is placed face down 
in the WHITE PB.  
 
That brings us to the OTHER Political Box. Both RED 
and WHITE allocated their Influence Cards. By utilizing 
both a Bluff and Influence Card, each side has insured 
that they will begin the Action Phase with 1 more card 
USA forces primarily operate in Siberia. They did 
provide some minimal assistance to the WHITE 
cause; essentially resisting Japanese presence in 
Siberia. 
Historically, little was achieved.
```

### PDF page 29

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 29  
than the number of rounds – thus preserving some 
operational flexibility. Either side could have gambled, 
and potentially utilized a higher value Action Card 
(assuming one was in their hand) in one of the Political 
Boxes. Returning to the Influence Cards, WHITE 
consults their modifiers listed on the card: behind in VCs 
(-1) {but this is not utilized on Turn 1}, 1918 (+1),  
Denikin on game map (-1)…for a net of 0. Neither side 
receives a modifier for VCs on Turn 1 (rule 8.153). A 2 is 
rolled. Consulting the Influence Card, we determine the 
Influence Card has a value of 1 for this phase. Same 
result occurs with the RED player. Given a combined PC 
Card Value of only 2, only 1 PC will be generated for the 
OTHER Political Pox (from PCs 45-66). We consult the 
PC Selection Chart, and determine since both sides placed 
the same card value, the PC is randomly selected. PC#54, 
The Chelyabinsk Incident, is drawn. 
 
Political Phase – The Results… 
Political Box resolution occurs. Reveal all 4 PCs in all the 
Political Boxes. We now calculate the effects of the 4 PCs 
(by netting out the Influence Points for each Faction):  
Estonia: 3R  Britain: 2W 
Latvia: 3R  France: 2W 
Lithuania: 1R  USA: 1W 
Ukraine: 0  Transcauc: 0 
Makhno: 1R  Cen Powers: 2W 
West Ukraine: 1R Khiva: 1R 
Belarus: 2R  Astrak: 1W 
Finland: 2W  Cz Leg: 2W 
Poland: 1W  Turkistan: 0 
 
Any Faction with 0 or 1x is ignored, since it takes at least 
2 IPs to shift the Faction Control Marker (FCM) a box on 
the Faction Control Chart. 
 
Estonia and Latvia are shifted 1 box to RED Influence. 
Belarus, which starts the game in the Red Influence Box, 
goes to RED Control. Finland, France and Central Powers 
shifts 1 to WHITE Influence. WHITE gains control of 
both Britain and the Czech Legion.  
The four PCs are placed in the PC discard pile and cannot 
be selected in a Political Phase until there is a reshuffle 
(generated by  PC#66 or running out of PCs). 
 
WHITE sets up the British forces per the Faction 
Guidelines. The Czech Legion forces begin the game on 
the map and WHITE will be able to use the forces this 
turn (beginning with their 2nd Action Round). 
 
Although RED gained control of Belarus, they do not set 
up the Belarus forces, due to the Central Power 
Restriction (as long as the Central Powers have not 
withdrawn from the game, neither side may use the forces 
of or receive VC credit for Belarus {in addition to any 
other Republics or Countries west of the CP restriction 
line on the map}).  
 
We are now ready to begin the Action Phase. 
 
Action Phase – Moving units on game map 
and taking territory 
 
Turn 1. Both RED and WHITE drew 7 Action Cards 
(ACs) from their 1918 deck. Each side used 1 AC in the 
Political Phase (along with their Bluff & Influence 
Cards), meaning that they begin the Action Phase with 6 
ACs. Either side could have used up to 3 ACs, in which 
case they would have a hand size of 4 ACs for the 5 
Action Rounds on Turn 1, resulting in the necessity of 
having to take at least one Special Action for an Action 
Round. 
 
WHITE always goes first. WHITE has the following 
Action Cards: 1, 2, 3, 7, 13 and 14. WHITE decides he 
must attempt to place the RED Armies 11 & 12 Out of 
Supply (OOS) by an attack and advance on Gashun (321). 
WHITE decides to play W2 (WHITE Action Card #2) as 
an Operations card. The AC has a Card Value of 4 (upper 
right hand corner). This allows WHITE to place an 
activation marker, activating a space for either movement 
or combat, on four spaces. WHITE places a combat 
marker on Velikokniazh (Space #322) and Skakhty (325). 
WHITE places a movement marker on Pyatigorsk (315) 
and Rostov (324). Movement is conducted first.  
 
All Rostov units move to Kamensk Shakhtinsky (329), 
not violating stacking (3 units+leaders, only 2 may be an 
army). It cost only 1 movement point to move the one 
space. The corps in Pyatigorsk moves one space to 
Stavropol (314), while the army moves to Petrovskoye 
(319), in order to maximize use of activations next round 
(by the ability to move three units from one space). 
 
Combat is now conducted. Given that WHITE has a 
leader present, Denikin, and an army from that space 
(322) will participate in the attack, WHITE declares a 
multi-space attack (322 & 325) vs. Balaya Kalitva (326). 
RED, with a leader (Trotsky) present now has the option 
to withdraw. Trotsky elects to stay. WHITE indicates all 
units in 325 & 322 will participate (2 armies and corps).  
 
First, we net all Combat Modifiers (CMs) for each side. 
The only applicable CMs in this case are for the side with 
the most elite steps. WHITE has 4 army elite steps and 
RED has 2 army elite steps, so WHITE receives a +1 CM. 
No other CMs are at play (which will probably be the 
case in the majority of the time). Second, we subtract the 
lower (RED with a zero) from higher (WHITE with a +1). 
This produces a +1 CDM (Combat Die Modifier) for 
WHITE. 
 
No column shifts to modify the combat since part of the 
attack is from space 325 (negating the effect of the river 
crossing from 322 to 326).
```

### PDF page 30

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 30  
Combat fire is simultaneous. RED fires on the Army 5 
column, rolls a 4 and produces 4 LFs to WHITE. WHITE 
fires on the Army 9 column, rolls a 5, adds a +1 to the die 
roll and produces 6 LFs to RED. After combat, the 
defender (RED) takes its losses first. RED must eliminate 
the RED 9 Army to satisfy the 6 LF loss. An elite Russian 
corps is taken from the reserve and placed in the space. 
To satisfy its losses, WHITE flips the Don Cossack North 
army (2 LFs) and eliminates the corps 4 (2 LFs).  
 
 RED must retreat 2 spaces (the difference in LFs), but 
could attempt to cancel since it has an elite unit. 
However, RED consults their hand, and begins to 
formulate a plan to deal with the current disaster and 
produce a credible threat to WHITE – the essence of any 
good strategic war-game. RED falls back to 335 and 
plays an AC… 
 
17.0 Designer Notes 
Paraphrasing a British attaché regarding the Russian Civil 
War,  “…with 2 or 3 divisions, we could take Moskva and 
crush the Communists…”. As Napoleon discovered, 
simply occupying a capital does not guarantee long term 
political victory.  And, another from Trotsky regarding a 
general, “…His was an excellent military plan, assuming 
politics were not involved – but politics are always 
involved in questions of war…”. And, finally a quote from 
Kolchak, the leader of the White cause, “…I have 
absolutely no political objectives…My chief aim is to 
eliminate Bolshevism…After that, it is up to God”. All 
three speak to the political dimension of war (or an 
ignorance of that dimension), versus the military 
component that most historical simulations (“wargames”) 
traditionally address. Triumph of Chaos v2 attempts to 
cross this divide and provide strategists and gamers with a 
political and military challenge, historically reflective of 
the strategic puzzle called the Russian Civil War (RCW). 
 
The complexity of the RCW strategic situation would be 
analogous to the American Civil War if the North were 
simultaneously fighting Canada, Mexico, a few foreign 
powers, and toss in a couple of other regional secession 
movements within the North. Add to this, witnessing a 
political revolution, while trying to defeat the South and 
still emerge as powerful nation. One would also have to 
add significant internal divisions within the “Northern” 
camp. Such was the RCW.  
 
Why this topic? First, the RCW is a rich drama: quite the 
story with a cast of thoroughly interesting characters 
(hence, the Leader Cards).  Second, while the topic has a 
few good RCW games (RCW, Reds!, Rossyia 1917, etc), 
these lack the game mechanism (card driven), scale 
(point-to-point strategic reflective of all the 
countries/interests involved) and conceptual mix (both a 
political and military game) that I enjoy gaming. Third, 
the RCW is reflective of the type of war we in the West 
will likely face for the foreseeable future. So, hopefully, 
ToC can provide insight into these types of strategic 
situations. 
 
At its core, I wanted an integrated political and military 
game. I selected two of my favorite “game engines” and 
game designers: Paths of Glory, GMT Games and Days 
of Decision., Australian Design Group. One of the key 
moments in playtesting ToC came when Charlie Hickok 
suggested that the Action Cards be utilized by players to 
“bid” for Political Cards.  Subsequently, Action Cards 
began to take on some of the characteristics of Political 
Cards and vice versa.  And progress, or a lack of it, in one 
sphere (military or political) translated into the other 
sphere. 
 
Besides an integrated game, I also wanted a “ton of 
flavor” baked into the game. The central design challenge 
was to reflect the political and military complexity while 
not adding so much “flavor” (“chrome”) to the design that 
it buckled under its own weight. Add to that a strong 
desire to make a fun/playable game that doesn’t teach 
“bad history” and sparks interest in the topic. Whether I 
succeeded or not will be left to the decision of each 
gamer.  
 
After publishing a Comrades Guide (a supplement to the 
first version), I was happy to close the book on designing 
games regarding the Russian Civil War. However, due to 
strong interest in the game and recent events (the 
Ukrainian revolution against their Moscow favored 
dictator in 2014), the subsequent invasion of Ukraine by 
Russia and events related to the USA presidential election 
in 2016, echoes of the conflict would not go away. So, 
with a second bite of the apple, what did I want to 
address? 
 
With ToCv2, I wanted to reflect subsequent learnings, 
attempt to streamline some mechanics, provide game 
design mechanics better reflective of historical dynamics, 
add more player decision angst and add a few characters 
that I may have missed with the initial version. Players 
will let me know whether or not it was worth the effort. 
 
Victory in ToCv2 will be determined by the player that 
can best handle the chaos of each turn, has an adaptable 
strategy and seizes/maintains the initiative. This conflict 
lacks “traditional nice and neat fronts” common in many 
other wars, and often our hobby’s simulations. 
Precipitous changes in the political situation will result in 
sudden changes of military fortune for both sides. 
Additionally, mutinies, Green forces, In-Fighting and 
propaganda attacks and a raft of other chaos can quickly 
destabilize any local position. In the midst of this, 
somehow, players will need to focus on that which is 
most important and disregard “the noise”.  
 
A few words regarding strategy:
```

### PDF page 31

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 31  
Basic RED Strategy 
Capitalize on your three strengths: numbers, a central 
position and relatively unified and coordinated action. 
Initially, you will find yourself parrying WHITE threats, 
building up your forces and developing a concentrated 
attack either in the East or South. Keep a careful eye on 
Ukraine and Poland. You have an ability to somewhat 
manage how those Factions enter the conflict; and if they 
enter at the wrong time (or way), you will find yourself 
stretched very thin.  Astrakhan and Makhno can be very 
useful thwarting WHITE offensive power operating out 
of the Don and Kuban Regions. Thwart, build, crush. 
 
Basic WHITE Strategy 
While initiative is important to both sides, your ability to 
develop multiple threats to the RED central position and 
then “flood the zone” at the proper time will be your key 
to success. While you possess some high quality and 
well-led forces, they are brittle and difficult to coordinate.  
Defensively, you need to distract RED and prevent them 
from steam-rolling any one “front”. Much of your fortune 
depends on management of the political realm (Ukraine, 
Czech Legion (CL), “the Baltics”, etc.). 
 
There is an indepth discussion of strategy on both ToC 
discussion boards (Consimworld & Boardgamegeek). 
Additionally, the ToC Comrades Guide (2007) also 
provides a comprehensive review of game strategy. 
 
And, with that, enjoy. 
 
18.0 References 
A partial list… 
A good place to start – check your local bookstore 
(assuming they still exist): 
Red Victory, W.Bruce Lincoln, 1989 (a fantastic read) 
The Russian Civil War, Evan Mawdsley, 1987 
 
Detailed regarding a particular aspect of the RCW 
The White Generals, Richard Luckett, 1971 
(the book that really sparked my interest) 
The White Armies of Russia, George Stewart, 1933 
(very good – detailed campaign maps) 
White Eagles Red Star, Norman Davies, 1972 (definitive 
piece regarding Polish-Soviet War) 
Civil War in Siberia, Jonathan D. Smele, 1996 
(definitive piece on politics & war in Siberia) 
Stillborn Crusade, Ilya Somin, 1996 
(interesting “what-ifs” related to the RCW) 
Intervention in Russia, Miles Hudson, 2004 
(concentrates on the British experience) 
The Ukrainian-Polish Defense Alliance, Michael Palij, 
1995 (outstanding work on this aspect of the RCW) 
The Day They Almost Bombed Moscow, C.Dobson and 
J.Miller, 1986  (which gave birth to Moskva bombing rule) 
Russian Nationalism and Ukraine, Anna Procyk, 1995  
(great piece on WHITE/Ukrainian struggles) 
Sovietization of Ukraine, Jurij Borys, 1980 
 
Since I published the ToCv1, quite a few good books (in 
English!) have appeared, including: 
 
White Terror: Cossack Warlords of the Trans-Siberian 
1918-1922: 'A Great Disobedience Against the People' (New 
Studies of Modern Japan) 
Churchill's Crusade: The British Invasion of Russia, 1918-1920 
by Clifford Kinvig 
The Czech and Slovak Legion in Siberia, 1917-1922 Joan 
Mcguire Mohr  
Captives of Revolution: The Socialist Revolutionaries and the 
Bolshevik Dictatorship, 1918–1923 (Pitt Russian East European) 
Smith, Scott B 
The French Army and Intervention in Southern Russia 1918-
1919, J. Kim Munholland  
 
Osprey Books/New Vanguard 
293: Russian Civil War, 1996 
305: RCW (2) White Armies, 1997 
83: Armored Units of RCW, 2003 
 
Recommended RCW games 
Russian Civil War, SPI, James Dunnigan, 1976: Start 
here… updated by Strategy & Tactics…Miranda in 2011 
Red Star/White Eagle, GDW, Dave Williams, 1979: An 
oldie, but goldie, being reprinted (Compass Games) 
Rossyia 1917, Azure Wish, F.S. Thomas, 1995: Quite a 
strategic will model 
REDS!, GMT, Ted Raicer, 2001: Fun game: played 
it…and thought, why not with cards and a heavy political 
subgame…talked to Ted… 
 
 
 
Echoes of the conflict today…revolutionary Ukraine 
2014… Putin’s Russia 2017: the new Young Pioneers
```

### PDF page 32

Extraction: `embedded_text`

```text
 
ToCv2 DELUXE! Supplement Version 2.3  MAY 20, 2020      Page: 32  
Rulebook and Supplement Index 
KEY: (# = rule number) 
Action Cards 3.5, 5.1, 6.2 
Action Phase 6.0 
Armies (Specific) 
  Bermondt 13.1 
  Chinese 13.1 
  Greeks 15.52 
  Insurrection Armies 13.2, 13.33 
  Peoples Armies 13.2 
  RED Mongolian 13.41 
  Serbs 15.52 
  Ungern 13.41 
Baltics 15.42 
Bluff/Influence Cards 15.11 
Camps 3.24, 13.52 
Card Value 6.22 
Cavalry 8.422 
Combat 8.0 
Connections between Spaces 7.12 
Control Markers 10.5 
Countries 15.4 
Definitions 4.0 
Don Caucasus 7.25, 13.72 
East Prussia 13.42 
Faction Control Table 15.13 
Faction Loss 15.26 
Faction Turn 9 Final Resolution 15.28 
Far East 7.25, 11.52, 13.41 
Green 7.35, 7.36, 13.31 
IGSR Train 13.73    
In-Fighting 5.13, 13.5     
Influence Points 11.52, 15.13 
Insurrection Armies 7.25  
Japan 13.41, 15.27 
Kerch-Taman 13.42  
Kronstadt 13.42 
Leaders:   
   Capabilities 12.1, 12.2, 12.3 
   General 3.21, 12.0   
   Movement 12.6 
   Losses 8.52   
   Purchase 11.51, 12.4  
   Removal/Elimination 10.6, 12.5   
Leaders: Specific 
   Bogaveysky12.71 
   Brusilov 12.71  
   Gajda 12.71, 13.71 
   Ghai-Khan  
   Kappel 12.71   
   Kolchak 12.71  
   Krasnov 12.71  
   Lenin 11.3, 12.6, 12.71  
   Mai-Maevski 12.71  
   Stalin 13.51   
   Trotsky 7.32, 11.3, 12.6, 13.51 
   Tsar 11.4, 12.6, 12.71, 13.1 
   Von Der Goltz 13.1   
   Wrangel 7.32 
Major Powers 15.5 
Moskva (bombing) 13.74 
Neutral Region 7.7 
Non-Cooperation 7.25 
Political Cards 3.4, 15.12 
Political Box 15.11, 15.12 
Political Involvement Tracks 5.4, 15.27 
Propaganda 7.33 
Road Two Rule (rejoice Bob H!)  7.12 
Reinforcements/Replacements 11.0 
Reinforcement Track 11.11 
Republics 15.3 
Sea Zone 13.42   
Seasonal Effects    
Set-up (for Campaign Game & scenarios) 14.0  
Socialist Revolutionaries 13.6, 15.27 
Spaces 3.11, 13.42  
Special Actions 7.3 
Special Assets 8.8, 8.421, 11.51 
Stacking 7.4    
Strategic Redeployment 9.0 
Supply/Attrition 7.6, 8.33, 8.9, 10.0 
Terrain 3.11, 8.31, 8.6 
Turn Sequence 5.0    
Units 3.22 
Victory Conditions 14.3 
Weather/Seasons 5.12, 7.5, 8.9  
WHITE Link up 7.25, 14.3   
 
Faction Specific: 
Astrakhan 15.32 
Belarus 15.32 
Central Powers 7.25, 10.6, 11.2, 11.3, 11.4, 15.53 
Czech Legion   7.12. 7.25, 10.6, 11.2, 11.52, 15.54 
Estonia 15.42   
Finland 11.2, 13.42, 15.43   
France 11.2, 15.55 
Great Britain 11.2, 11.52, 15.52    
Latvia 15.42     
Lithuania 15.42     
Khiva 15.34 
Makhno 7.25, 15.35 
Poland 7.25, 11.2, 13.42, 15.11, 15.44  
Transcaucasia 15.36  
Turkistan 11.2, 11.4, 15.37 
Ukraine 7.25, 11.2, 11.4, 15.11, 15.8 
USA 11.2, 11.52, 15.56   
West Ukraine 15.39 
Western Allies 7.25, 11.4, 11.52
```


## Source appendix: Errata and FAQ

# ToCv2 Errata FAQ MAY 2020 v2.3p.pdf

Source PDF: `sources/pdf/ToCv2 Errata FAQ MAY 2020 v2.3p.pdf`

Each `### PDF page N` heading gives the exact PDF page index (one-based).
Printed page numbers may differ. Text is mechanically extracted; tables and
two-column layout require comparison with the PDF before implementation.

### PDF page 1

Extraction: `embedded_text`

```text
Triumph of Chaos v2 DELUXE! Errata/Clarifications: MAY 20, 2020 1 
ToCv2 Errata & FAQ  
MAY 20, 2020 (reflects living rules 2.3) 
Herr Dr  
Changes in RED: From v2.2 
 
Q. 3.18 Resource Centers Text on top page 6 
indicates RED begins with 10 Resource Centers (RCs) 
and WHITE with 5? Should not that be 8 for RED and 
7 for WHITE ? 
 
A. You are correct: RED begins with 8 RCs, WHITE 
with 7 RCs. Some very late adjustments were made 
after final play testing. 
 
Q. 3.21 Leaders. Rule indicates that a die roll of a "5 
or 6" returns a leader to their normal state. 12.73 
indicates that a roll of "1 or 6". Which is correct? A. 
12.73: A "1 or 6" die roll during the appropriate step 
in the Logistic Phase returns a leared to their normal 
state. 
 
Q. 3.21 Leaders. Krasnov. Is Krasnov a cavalry 
leader: his leader card says yes, but nothing on this 
counter. A. He IS! 
 
Q. 3.22 Units...Far East (FE)...are there other units 
that may enter the Far East? A. Regarding Far East, 
see 13.41 for a few additional units that are allowed to 
operate in the Far East. 
 
Q. And, rules say Reduced Unit is indicated by "R" on 
the backside - it looks like either the word "reduced" 
or a diagonal line and small picture of Lenin or the 
Tsar denotes reduction. Correct? 
A. You are correct regarding denoting reduced units.  
 
Q. 3.24 WHITE Camps Are Baltic and BAF the same 
as NW (Northwest)? A. Yes. A few stray references to 
Baltic and BAF we missed in the editing. 
 
Q. 3.3 Factory & Port Capacity What are factories? 
A. Same as Resource Centers: the edit didn't catch all 
of those pesky factories.  
 
Q. 5.4 Logistic Phase: Wrap Up  
 
Corrections: Item 3. Conduct a 1d6. Beginning on the 
first 1920 turn, roll a die. On a “1”, remove the 
following far east forces from the game: Japanese, 
Chinese and RED Mongolian armies. 
 
Item 4. Roll a die for each green unit, green leader. If 
result is 1-2, eliminate. Roll a die for each Insurrection 
Army: eliminate on a 1, unless the IA currently 
occupies a VC. 
 
Q. 6.21 Text in 6.21 refers to AC#18, but card 
pictured is WHITE's AC#1 - what gives? 
 
A. You are correct. It should read: "6.21 Sample Card: 
Each side has its own deck of Action Cards (ACs). 
Below is AC#1 from the WHITE deck". 
 
Q. 7.25...Should first line under “WHITE: Multiple 
Regions” read “WHITE may *not* activate ...”? 
Adding “not”?  
 
A. Yes: Should be: 7.25 "Multiple Regions and 
WHITE Linkup: WHITE may NOT activate more 
than one space in more than one region until WHITE 
Linkup achieved." 
 
Q. 8.421 Special Asset Surprise...Combat Playaid 
indicates attacker may attempt surprise if attacker has 
more Special Assets than the defender...while 
rulebook indicates surprise is attacker has SA and 
defender does not. Which is correct?  Playaid: attacker 
needs more SAs than defender. 
Q. 10.1 Attrition Supply…What is the effect of 
attrition supply? A. A unit is NOT eliminated for 
being out of supply (if it has attrition supply). Players 
still check to see if these units have limited supply or 
are out of supply when activating or an instant prior to 
combat and suffer the related effects.  
11.1 Reinforcements: General Principles: Tula & 
Smolensk RED may also use Tula and Smolensk 
(marked on the map) for placement. And, a player can 
always place an army in the Causalities Box.
```

### PDF page 2

Extraction: `embedded_text`

```text
Triumph of Chaos v2 DELUXE! Errata/Clarifications: MAY 20, 2020 2 
WHITE camp restrictions: Siberian or Siberian 
Cossacks in Urals North or Urals Central, Don Cossacks 
in Don, AFSR in Don or Kuban. If White Linkup (7.25) 
occurs, these restrictions are ended. 
 
Q.11.2 Generating RS...Factions  
TWO RS for Central Powers may be spent to repair 
units containing dots in upper right hand corner, but 
not to rebuild units. Republic and Countries units may 
NOT be repaired outside of their home region. 
 
11.3 Constraining RS: CHANGE 
Home Region loss of control (optional): A side that 
does not control at least one VC in a friendlyhome 
region loses 1 RS PER such region. A nod to 
momentum. 
 
11.4 Bonus RS: CHANGES 
Bonus Western Allies RS: WHITE receives 1 RS per 
each of the USA, France and Britain controlled factions, 
if WHITE AC#1 (Kolchak’s Coup) has been played 
as an event. 
 
RED: Turkistan Bonus: 1 RS for RED if RED can trace 
a friendly rail line from Turkistan to a RED or WHITE 
HOME Region VC. 
 
Enemy Home Region (optional): A side that controls all 
VCs in an enemy home region gains 1 RS PER home 
region controlled. A nod to momentum. 
 
11:53 CHANGE: Resource Center Replacement Step 
Capacity. Friendly ports may be used by WHITE if: 
• Turn 9 or earlier: WHITE controls the Allied 
Faction in the Sea Zone of the port 
• Turn 10 or later: WHITE leads in Victory Points 
and WHITE played W1, W8 and W31 
 
Q.12.1 Basic Leaders Capabilities: Withdrawal If 
force successfully withdraws, may the attacker 
automatically advance? Yes. And, then if the 
advancing force contains a leader, that leader may 
attempt Pursuit. If successful, place a combat marker 
and attack adjacent enemy occupied space(s).  
Just once: A leader that has participated in a combat may not 
utilize leadership capabilities to participate in another combat 
that action round during the current phasing player. 
 
Q.12.1 Basic Leaders Capabilities: 
Exploitation Add cavalry as a perquisite for 
conducting exploitation. 
 
Q.12.3 Death? Alternative State? Inactivity? 15.71 is 
referenced. Shouldn't that be 12.71 Yes. 
Q.12.5 Removal of Leaders Regarding involuntary 
removal of leaders...does having a leader eliminated 
from death (rolling a "6" when attempting to use a 
leader capability per 12.3...and then being unlucky 
enough to roll a subsequent "6") cause a loss of VPs? 
 
A. No. Rule should read: Involuntary Removal: If a 
RED or WHITE leader (not Faction) is eliminated 
involuntarily due to OOS or failure to retreat (if an 
enemy unit enters its space), the controlling side loses 
a number of VPs equal to the leader’s rating (ex: 
Trotsky costs RED 4 VPs). Exception: Lenin: Cost is 
4 VPs.   
 
Q.12.73 WHITE Leaders WHITE leader roster table 
shows Red Prince Archduke Wilhelm as an 
insurrection leader. His counter shows him apart of 
Ukraine faction. Which is correct? A. Ukraine. 
Q.13.1 VDG...I've got a few questions about our 
friend Von Der Goltz (VDG): can you clarify the 
bugger for me? 
A. Sure. VDG is part of NW…but he may go 
green…and that’s how those 2 green armies would get 
into the game! And I'll add this to 13.1: “If VDG goes 
green as a result of a die roll on W29 or R25, flip 
VDG leader to green side, replace VDG armies with 
green armies and eliminate VDG corps from game. If 
green armies already in play, eliminate all VDG forces 
from the game.” 
Q.13.31 Far East Recruitment Table I can't find the 
bugger. A. Ignore it. Far East Recruitment Table was 
a very late kill and rests on the cutting room floor.  
 
Q.13.33 Insurrection Armies. Elimination during 
wrap up. IAs are eliminated on a die roll of "1": no die 
roll if IA occupies a VC.
```

### PDF page 3

Extraction: `embedded_text`

```text
Triumph of Chaos v2 DELUXE! Errata/Clarifications: MAY 20, 2020 3 
 
Q.13.41 Far East: Japanese Supplement and 13.41 
says Japanese Involvement Track begins in the 
WHITE space...but map shows that Japan begins on a 
GREEN setup space. So, is it WHITE or GREEN? A. 
GREEN 
 
Q.13.41 Far East...Activation Restrictions & 
Cost...indicates no VC credit until Central Power 
withdrawal. That doesn't seem to be match with the 
initial VC count for WHITE. Is that correct? 
 
A. NO. Control of VCs in the Far East counts 
beginning Turn 1. WHITE controls both Victory 
Cities (VCs) in the Far East at the beginning of the 
game. 
 
13.14 Far East Restricted Spaces Map and rules 
seem to conflict. Could you clarify? 
 
Entry to various FE spaces is restricted to the forces 
indicated: 
East & West Manchuria, East Mongolia: WHITE 
Far East 1,2,3: RED 
Sea of Japan: Japanese 
 
13.51 In-Fighting Political Phase Penalty: While in fighting 
is in effect, any Action Card used during the Political Phase, 
has one subtracted from its Card Value (ex: a "5" CV becomes 
a "4"). Exceptions: the Bluff and Influence card.   
 
13.52 In Fighting: NO VC counter Rulebook says -2 
VC penalty, counter indicates -4 VP. Which is 
correct? A. Counter 
 
13.6 Socialist Revolutionaries: First Round Delay after 
Social Revolutionaries become active. The controlling side 
may not activate the Socialist Revolutionaries immediately 
after becoming active: there is a one Action Round delay.  
 
13.73: Moving the Train: IGSR Train may be moved when 
the owning side would take replacements. 
 
SUPPLEMENT 
 
Q.14.1Victory Center and Resource Center initial 
counts...can you clarify? 
 
Correct Initial VC count: 
 
RED = 9: RED has 9 home region VCs, however two 
are WHITE controlled at start {630 Kazan & 623 
Samara}...and RED does control 333 Migulinskaya 
and 523 Perm) 
 
WHITE = 10: WHITE has 10 home region VCs, 
however RED controls 333 and 523 ...and WHITE 
controls 630 and 623 
 
Correct initial RC count:  
 
RED = 8: Petrograd and Moskva (both count as 2), 
Tula 817, Saratov 823, N.Novogorod 642, Perm 523 
 
WHITE = 7: Sevastopol 301, Novorossiysk 308, 
Taganrog 338, Izhevsk 635, Omsk 528 (and that 
counts as 2) and Vladivostok 901 
 
Where the hell is Kovrov? 14.1...under Place Info 
Markers...Resource Centers..."Kovrov". 
 
A. Kovrov should be TULA (just sw of Moskva). 
How the hell I missed that, given the number of times 
I set the game up myself using those rules, I'll never 
know.  
 
Related...Place Control Markers...in the 
example...Isn't 322 WHITE Controlled : it is WHITE 
occupied? And where is 327?  
 
A. Yes, 322 is WHITE Controlled. 327 does not exist. 
This rule line was lifted from ToCv1.5 rules; with a 
redesigned map for ToCv2, a few locations changed - 
hence the mistake. 
 
There seems to be some mismatch between map and 
information on the back of some of the Siberian 
WHITE corps regarding their set up locations...what 
is correct...map or counter backs? 
 
A. Counter backs (the setup space is indicated). 
Apologies for the needless confusion. To recap:  
 
226: Au 2A...space is Donetsk 
501: Si Cos Cav c1  
504: Si Cos c1  
526: Si c1 {along with Si A(1)} 
607: Si Cos3  
608: Si Cos2  
 
615: Red c7 should be placed here (the only counter 
with incorrect setup space on it)
```

### PDF page 4

Extraction: `embedded_text`

```text
Triumph of Chaos v2 DELUXE! Errata/Clarifications: MAY 20, 2020 4 
14.3 Victory Conditions: Victory: There are two 
possible paths to victory: “sudden death” or “end-
of-game”: 
 
Sudden Death Victory: Only Turns 1-15  
 
EITHER SIDE: 5-35: When a side gains control of 5 enemy 
home Victory Cities (VCs) or gains at least 35 Victory Points 
(VPs) that side rolls a die. On a result of 5 or 6, that side (with 
5 enemy home VCs or 35 VPs) immediately wins the game. 
Modify the die roll by 1 for each turn of meeting either victory 
condition (controlling 5 enemy home Victory Cities or having 
35 VPs). For example, WHITE has at least 35 VPs for two 
consecutive turns. WHITE only needs to roll a 4, 5 or 6 to 
win. One exception: a victory die roll of a natural “1” never 
results in victory. 
 
VC Control: WHITE must have control of all of its 10 home 
VCs. However, Polish control of VCs outside of Poland may 
count towards the 10 home VC requirement (or by the number 
Poland controlled at the time of WHITE triggering Polish 
Peace). For example, WHITE controls all of its home region 
VCs except Rostov. However, Poland controls Minsk. The 
condition is satisfied. RED must always have control of all of 
its home VCs AND control of both Ukrainian VCS to attempt 
a Sudden Death Victory. 
 
WHITE: Control of Moskva OR Petrograd: If WHITE 
controls of Moskva or Petrograd, roll a die. On a result of a 5 
or 6. WHITE wins. Modify the die roll by 1 for each turn of 
continuous control. For example, WHITE has controlled 
Moskva for two consecutive turns. WHITE only needs to roll 
a 4, 5 or 6 to win. One exception: a victory die roll of a natural 
“1” never results in victory. 
 
RED: Control all home region and all WHITE home region 
VCs (Far East not required). 
 
End of Game Victory: Only Turn 16 
 
RED wins at the end of turn 16 if: 
1) Polish Peace has been triggered OR Poland does NOT 
control any VC outside of Poland 
2) RED control of both Ukrainian VCs. 
3) RED control of Omsk and Sevastopol.  
Otherwise, WHITE wins. 
 
 
15.13: Army Occupation. Clarification: The Polish 
Faction Control Marker (FCM) does NOT lock, ever, 
while in Red Control. (Note: since RED may never 
control Polish forces, no RED forces are set up. 
Hence, the army occupation rule preventing loss of 
faction control does NOT apply) 
 
15.26 Losing Control of Factions: Effect on Friendly forces: 
The owning player simply places its forces in the closet 
friendly spaces (of course, not over-stacking). Effect on 
Faction forces: Remove all faction forces and place on 
Faction Control Table display. Losses remain in the Causality 
Box. Exception: Major Powers forces remain on the game 
map, with players displacing any of their friendly forces to the 
closest friendly spaces. Players may NOT enter these spaces 
containing uncontrolled Major Powers. WHITE may trace 
supply through these space; RED may not. A player may 
attack these spaces, but that will give control of that Faction to 
the enemy.  
 
Q.15.27 Socialist Revolutionaries PIT...Final 
Resolution...Roll a die for EACH SR unit to determine 
their permanent resolution: WHITE, RED or 
elimination...okay, so I roll a die, then what? 
 
A. Final Resolution: The SR Political involvement 
Track is removed from the game when: 
 
1) Central Powers withdraws OR 
2) SRs enter the RED or WHITE commit box 
 
In the case CP withdrawal;, roll a die for EACH SR 
unit to determine their permanent resolution: WHITE, 
RED or elimination. Apply the modifier listed (if any) 
in the SR (Socialist Revolutionary) PIT (Political 
Involvement Track) for each die roll: -2, -1, none, +1, 
+2. If result is "1", unit becomes RED. If result is "6", 
unit becomes WHITE. If "2>5", eliminate unit. 
 
In the case of #2, no die roll is required: they units are 
permanently RED or WHITE depending upon which 
commit box they occupy. 
 
One exception: Kappel. Kappel automatically goes 
WHITE. If he happens to be stacked with a unit that 
goes RED, place Kappel with the closet WHITE 
army. 
 
15.26 Rulebook refers to 8.13. Should be 15.13 
 
Q.15.27 Japan PIT Map (bottom right hand corner) 
says Japanese PIT becomes active after Kolchak's 
coup. Rule 15.27 says after play on AC36 by either 
side. Which is correct? 
 
Both. I'll update 15.27 to reflect. 
 
Q.15.27 Poland & Ukraine PIT Rules indicate “…if 
enemy forces enter either Poland or Ukraine…” , I 
assume this is not triggered during initial setup of 
Ukrainian forces when various enemy units can be 
triggered? 
 
A. Correct. Intent of the rule is to apply to enemy 
units that move into (“enters”) Ukraine or Poland.
```

### PDF page 5

Extraction: `embedded_text`

```text
Triumph of Chaos v2 DELUXE! Errata/Clarifications: MAY 20, 2020 5 
 
 
 
CHANGE: No Backsliding: Once a PIT has 
reached a higher level of involvement for Ukraine or 
Poland, it may NOT backslide (move to lower level of 
involvement). For example, if Poland reaches Limited, 
it may NOT move back to Poland Only. Same with 
Limited CO-OP; in that it may NOT move back to 
Limited. In the case of Ukraine, once the level of 
involvement is Ukraine Only, involvement may NOT 
move back to Ukraine NO ACT. 
 
Q. 15.31 General [Faction] Rules...Conquering 
Republics...what are subjugation armies? 
 
A. Apologies for the confusion: they were eliminated 
in ToCv2: the rule reference is a lost thread from 
ToCv1.5. 
 
Republics:  Keep Them Close to Home: If a unit from a 
Republic Faction is outside of its home territory during the 
Logistics Phase [Wrap up segment...same time as Greens and 
Insurrection Army die rolls], roll a die: if a "1", eliminate the 
unit. Exceptions: Makhno, Turkistan and Khiva. 
 
15.35 Rules refers to Katerynoslav. Should be 
Yekaterinoslav 
 
15.36 Transcaucasia: RED Trans Cau army is in 
supply while in Transcaucasia.  
 
Q.15.37 Turkistan Rules indicates R28 generate 
Turkistan c2 and c3. Is that correct? 
A. No; Turkistan has only has two corps. 
Additionally, RED Turkistan army: Generated via 
R42. 
 
Q.15.38 Ukraine Ukraine...non cooperation 
restriction. Although it only mentions WHITE, doesn't 
the restriction apply to both RED and WHITE? A. 
Yes.  
 
Q.15.38 Ukraine Rules indicate there are two Polish 
Ukraine Legion armies; I can only find one A. 
Reference is incorrect: only one.  
 
Q.15.38. Ukrainian Variable Setup. Can you walk me 
through it? 
 
A. Follow the table; begin with Petilura and work 
down the table. REB CPBu Army was replaced by 
Peasant Army 3 at the last moment. Resolve the fate 
of the Peasant Army 3 with Peasant Armies 1 & 2. 
Treat Peasant Armies as Insurrection Armies (see 
13.33). No Ukrainian Green army may be set up in 
218. 
 
15.39 West Ukraine indicates that W24 triggers the 
West Ukraine Special Asset. It is not indicated on the 
AC. Does it actually  
trigger the Special Asset? A. No. That was a late 
change. Instead, if WHITE gains control, roll a die: 1-
2: Place Special Asset in South SA box 3-6: Not used 
in game. 
 
Q.15.42 Extra Baltic armies WHITE Action Card#37 
indicates "Place Estonia, Latvia and Lithuania 2nd 
armies in each WHITE controlled Baltic faction". But 
15.42 indicates you roll for them. Which is correct?  
 
A. WHITE AC#37 applies when WHITE controls a 
Baltic Faction. I will eliminate rule reference in 15.42 
that indicates there is a die roll. Intent was that only 
WHITE could have access to these additional armies. 
 
Q.15.43 Finland ...what's that R2 indicator on the 
Finnish counters? A. They are blessed: Finnish units 
ignore the Road 2 rule. 
 
15.44 Poland  
15.44 refer to RED being able to play R46 to gain a 
separate peace with Poland. Is that correct? A. No. 
Remove it. 
 
RED Polish Levy: If a Polish unit enters a RED 
home region, rolls a die: the result is the number of 
RS RED immediately receives. 
 
Polish Setup Chart. Only 2 Polish elite corps are 
listed. Should there be 3? Yes.
```

### PDF page 6

Extraction: `embedded_text`

```text
Triumph of Chaos v2 DELUXE! Errata/Clarifications: MAY 20, 2020 6 
CHANGE: POLISH PEACE: Peace with Poland 
occurs in two ways: RED Polish VC Control or play of 
WHITE AC#46. 
 
Peace: WHITE Triggered 
 
Play of WHITE AC46: WHITE rolls a die during each 
Logistics Phase - Polish Peace (“Peace”) Segment. If die roll 
is less than or equal to the number of VCs outside of Poland 
currently occupied by Polish forces, WHITE has triggered 
Polish Peace. Poland, West Ukraine, Belarus and Lithuania all 
go permanently neutral for the remainder of the game (may 
not be entered by ANY forces). Any forces in these areas are 
moved (by controlling player) to the closest friendly supplied 
spaces that would not result in over-stacking. 
 
If Peace, WHITE receives a one-time VP bonus equal to the 
amount of VCs Polish controlled in Poland, Belarus, 
Lithuania, Makhno, Ukraine, West Ukraine doubled (so, a 
maximum of 16 VPs) at the time of peace. After that, the VCs 
do NOT count for the reminder of the game.  
 
Peace: RED Triggered 
 
RED may trigger Peace with Poland during the Polish Peace 
segment of the Logistics Phase if: 
• RED controls 1 Polish VC. Roll a die. On a “1”, RED 
triggers Polish Peace. Modify by 1 for each 
consecutive turn RED controls a Polish VC. 
• RED controls both Polish VCs 
 
Once RED has triggered Polish Peace 
• Remove Poland from the game (its forces and its 
region is permanently neutral {may not be entered}. 
RED forces are moved by RED to closest friendly 
RED spaces outside of Poland. 
• Roll a die: The result is the number of RS (minimum 
three) that RED may immediately spend repairing 
supplied units.  
• RED triggers immediate withdrawal of the Western 
Allies 
• WHITE may NOT use any port Resource Center 
capacity for remainder of the game 
• RED gains 4 VPs per turn 
 
 
Q.15.52 Britain In the reinforcement/ replacement 
section, Omsk is indicated as space 514. Shouldn't it 
be 528, knucklehead? And, setup says 5 corps, 
shouldn't it be 3 - since Slavo-Brit corps arrives via 
W28, RBEF RES c1 arrives via W38? 
 
A. Yes...Omsk is 528. And, Yes, only 3 set up: 
Murmansk, Archangel and Vladivostok. 
 
15.53 Central Powers Replacement (CP Faction). 
TWO RS for Central Powers may be spent to repair 
units containing dots in upper right hand corner (an 
exception), but not to rebuild units. Treat the Germany 
Mutiny army as an insurrection army. 
 
Since being published, I’ve decided (thank you Bob H), 
more juice to WHITE. Made a number of tweaks in 
tables (better modifiers for WHITE)…tweaked a few 
ACs (ex: dreaded Faction Inaction)…and developed a 
table to give WHITE a little more early “umph”. Add 
this table to the rules: 
 
 
 
Q.15.54 Czech Legion 15.54 indicates you make NOT 
trace supply thru neutral Czech units. However, 
10.1...Full Supply indicates you may trace supply thru 
neutral Czech units. Which is correct? A. 10.1: You 
MAY trace supply thru neutral Czech units. I will 
correct 15.54. 
 
15.55 France Despite the dot in the upper right hand 
corner, French corps may be rebuilt. 
 
15.56 USA Setup Substitute the PB 3 corps for the 
Siberian corps. Set up Graves in Vladivostok. 
 
Optional: Makhno: When Makhno faction is conquered, do 
NOT remove Makhno forces. They go GREEN. Treat them as 
insurrection armies for the Wrap Up Segment Item 4
```

### PDF page 7

Extraction: `embedded_text`

```text
Triumph of Chaos v2 DELUXE! Errata/Clarifications: MAY 20, 2020 7 
13.8 CARD CLARIFICATIONS 
and CHANGES 
 
Political Cards (PC) 
PC1...Kill the Whole Lot Playing this card does NOT kill 
the Tsar. See 13.1 regarding the Tsar's execution...or 
rescue. 
 
PC47 "Fear of German Expansion" has no effects of 
the card listed. Why? Well the “official reason” is that 
sometimes politics is all show and bluster ..."noise". As 
we know, PCs can be generated randomly; in this case, 
the event did not impact the political situation.  
 
Action Cards (AC) 
Last two Action Rounds restricted: Any ACs involving 
greens, insurrection armies, Faction Inaction, Treachery 
and Makhno or W41 may NOT be played during the last 
two Action Rounds of a turn. 
 
Offensive ACs: A side may only repair units that 
participated in an attack that Action Round. 
 
Rule citation error (R22, R39, W23, W39) : These 
cards refer to a rule section 16. An error. Late change in 
structure of rules (renumbered Political Rules that had 
placed them into section 8 with ToCv1...was an inside). 
Consequently, R22 and W23 refers to 13.3, while W39 
and R39 refer to 13.5. 
 
Switch Side ACs (R4,R29,W15,W40) may be played on 
any adjacent enemy army EXCEPT Major Powers, 
Poland, Finland, Makhno, Green and RED's CHEKA.  
 
R30, W25 may NOT be used to force enemy to attacked 
an uncontrolled Czech Legion or Socialist 
Revolutionaries. 
 
R1,R2,R3  If any of these cards are played for the 
Peoples Armies, RED is NOT able to play the next 
action card in the sequence. For example, RED plays R1 
for Peoples Armies, RED may NOT play R24 as an 
event. 
 
R2: CHANGE: Die Roll on table indicated:  
1: POL FCM 1L, 2-4: No Effect, 5-6: UKR FCM 1R 
 
R10,R11 "Improved Training" Cards should be "Shift 
RED Reinforcement Track 1R (1 right) 
 
R34, R38, R40  CHANGE: WHITE may attempt to 
activate a space containing a faction subject to “no 
activation” indicated on the cards. Roll a die...1-2: 
WHITE may activate the desired space (and spends an 
activation) 3-6: may not active the space...and the 
activation is lost. Additionally, if RED attacks a faction (or 
enters its home region), the faction is released from the 
restrictions of the card. 
 
W1 Delete: “Remove Shift 1L Soc Rev’s and RED Far 
East Recruitment Table. Add: Enables 1 RS each per 
turn per WHITE controlled Britain, France and USA. 
 
W4 Once the Czech Legion FCM locks, it locks (nothing 
will move it; including W1) 
 
W6 Remove the "drm+1 of W2 played". 
 
W7 CHANGE: VDG WHITE does not need to only have 
the CP controlled; it meets the VDG prerequisite if the 
CP FCM is also in WHITE Influence or Neutral 
 
W24 CHANGE: PREREQ section: R34 NOT played and 
Kolchak eliminated or not in play (NOTE: I’ve removed W4 
as one of the perquisites). Additionally, the card will allow 
WHITE to gain control of Finland during the Political 
Phase. 
 
W29 Should be VDG armies 1, 2 plus VDG leader plus 
VDG c1 & c2 (no elite in counter mix)  
 
W38 Prerequisites to play are W28, Control of Britain 
and control of either Astrakhan or Transcaucasia, 
WHITE ahead in VCs and R38 NOT played. 
 
W45: Remove roll for Polish Levy from the card.
```


## Source appendix: Player aids (image OCR; verify visually)

# Triumph of Chaos Playaids v2.3p May 20 2020b.pdf

Source PDF: `sources/pdf/Triumph of Chaos Playaids v2.3p May 20 2020b.pdf`

Each `### PDF page N` heading gives the exact PDF page index (one-based).
Printed page numbers may differ. Text is mechanically extracted; tables and
two-column layout require comparison with the PDF before implementation.

### PDF page 1

Extraction: `ocr_unverified`

```text
ToCv2.3 May 20, 2020



Combat



OF CHAOS ¥.2



Mechanics



@ TRIUMPH



THE BOSSA CAL WIAE WS 08- 57)



Combat Sequence



Army Combat Table



Friendly firing combat strength & resulting enemy loss factors



1. Declaration



DIE 0



12



15



17+



(one space at a time)



2. Deploy Special Assets



3. Consult Leadership



Withdrawal



Pursuit



Reinforce



- aleader may only be



use leadership capabilities



Corps Combat Table



Friendly firing combat strength & resulting enemy loss factors



once ina side’s Action Round



4. Determine Combat DRMs



DIE



7+



(Die Roll Modifiers) by



.



consulting Combat Modifiers



Table below



5. Conduct Combat Fire



(simultaneously, unless



suprised achieved)



6. Resolution



Winner?



Cancel Retreat? ——>



Losses (defender first)



1d6



Result



Leader counter attack?



Must have elite unit and at



a5



1-3



Defender retreats



Defender may cancel retreat: lose one additional step



least two friendly steps.



6



Defender retreats AND loses one additional step



Retreat?



DRMs: (maximum of +2 or -2)



Advance?



Roll a die and consult table.



© -2 if fortresses



@ -/ ifmountain or swamp



Counterattack?



Column Shifts



e -/ if defending Cheka unit present



© -/ ifattempting stack has a leader with a 4 leader rating



1AL: Defender in Marsh, River,



© +/ if side is currently subject to In-Fighting



© +1 ifenemy captured friendly home region VC this turn



Combat Modifiers



Mountain, Desert or Fortress



* +2ifclear space



+1:



E: Superior Leadership



+1:



1AL: Attacker Limited Supply



E: Most elite step



(note: Limited Supply occurs in winter)



+1:



E: Most special assets



2AL: Attacker Out of Supply



-1:



E: If a side has more than one



1DL: Defender Out of Supply



Combat Surprise



camp or faction participating



1DR: Defender in a Fortress



Utlize one of two methods:



+1:



W: Kappel’s Coffin



+1:



A: if defender fails withdrawal



All shifts cumulative, except only



Assets



+1:



D: successful reinforcement



If attacker has more SAs, then:



+1:



D: Defender in forest



one negarive shift from terrain



Negative shifts occur if half or



1-4: Suprise achieved: fire first!



+2:



D: Defender in some Victory Cities



more of steps subject to that



5: No surprise & eliminate attacker SA



A=attacker, D=defender, E=either, W=White



6: Debacle! : Defender fires first



condition



Attacker subject to maximum of



Add all CMs for each side



2AL shift



Cavalry



Subtract lower from higher



If no mud, defender in clear and



attacker NOT subject to river crossing



Triggered Combat



If result is 0, no combat die roll modifier



If enemy forces find themselves



penalty...and attacker has more



cavalry steps and a cavarly leader, then:



If result is 1, Higher side receives a +1



in the same space, the side that



1-4: Suprise achieved: fire first!



If result is 2, Higher side may take a +1



triggered the combat (ex: a unit



or assign a-1 to lower side



switched sides), must win the



5: No surprise and attacker loses cav step



6: Debale!: Defender fires first



If result is 3, higher side receives a +1,



combat or it retreats one space.



DRMs: -1 if Wrangel or Budyenny attempts



while lower side receives a-1



NO CMs or Column Shifts.



-1 if attacker has a special asset deployed
```

### PDF page 2

Extraction: `ocr_unverified`

```text
Various Game



Mechanics



OF CHAOS ¥.2 ;



@ TRIUMPH



THE RUSSIA CHL WER oe G21



ToCv2.3 May 20, 2020b



Strategic Redeployment and CV



Leaders



If a“6" Is rolled, then:



Turn Sequence



cv



Maximum and type of forces



Multi-space attacks: No DR



1-2: flip leader to backside



2 comps



Capabilities below require



3-5: no effect



3 corps or | leader or | army



Political Phase (turns 1 > 9)



4 corps or | leader and army



a DR equal or lessto leader 6: Death: remove from game



5 corps or | leader, army and corps



rating



and requires stacked with a



AC Placement



friendly leader



(one Political Card {PC} to each



Result



Political Box {PC})



Roll



1



No Effe



Withdrawal: retreat space(s)



PC/PB Resolution



6



1 RS (the RS is lost)



Pursuit: if a withdrawal, attacker



7+



2 RS (the RS's are lost)



may enter vacated space & gain



IP/FCM Adjustment



! if port is Vladivostok (



if Kolchak is in drug addicted state)



a combat marker



(Influence Points/Faction



Stacking Limits



Reinforce: defender reinforces



Control Marker)



attacked space



Spaces: 3 units, no more than 2 armies



Counterattack: if defender



Setup (setup Factions)



Bones: 5 units, no more than 3 armies



No cost: Leaders, IGSR Train & info counters



inflicts more losses, may attack



Replacements



When: Post move, combat retreat & advance



Exploitation: may advance a



Action Phase



second space



Proceedures



WHITE first...alternate playing



Card Value = Replacement Steps (RS). Some Political



AC {Action Cards} or taking



Cards generate RS. Corps steps cost 1/2, army steps cost 1



WHITE In-Fighting



Special Actions per number of



Siberian (2), Don Cossacks (2)



APs indicated on turn chart



Reps run thru Resource Centers, which act like facuets, to



Siberian Cossacks (2), Baltic (1)



particular spaces on rail lines or ahome region VC.



Units may not attack. Leaders no capabilities



Constraints



(note: may still move)



Logistics Phase



Corruption (1)



Major Power Withdrawal



BOTH: OPTIONAL: -1 If enemy controls



DR divided by 2, round down = lost RS



all VCs in friendly home region



One Russia (3)



Attrition



DR equals # of RED IPs placed on



lics.



Factions Conquered



RED: if Trotsky or Lenin eliminated, DR



Limit of 2 per Republic



-2: -2 RS, 3-4:-1 RS, 5-6: No Effect



Desertion (1)



WHITE Link-up?



-2 RS for each of Petrograd or Moskva



If behind In VCs, determine random region



VPs



(Don, Kuban, Urals Central & North). DR.



enemy controlled



divide by 2 round down. Eliminate that



Auto Victory? 5 Home Vcs-35 VPs



WHITE: -2 RS for each of Sevastopol or Omsk



number of non elite steps.



NoVC (1)



Replacements



enemy controlled...some In-Fighting chits.



Capture an enemy VC or lose 4 VPs



Wrap UP



RED controlled Central Powers: -2 RS.



Port Corruption - if WHITE using a particular



-VC, -FCM (1)



End In-Fighting?



Lose a VC and RED may shift 2 FCMs 1 space



Resolve Political Involvement



port as a Resource Center, DR to determine



towards RED control (but not into control)



if RS lost



No Effect (1)



Tracks (PITs)



Chaos gods relent: no effect



Resolve Far East



Bonus



RED In-Fighting



Resolve Greens/lAs



Check leaders



BOTH: Capture enemy Home Region VC, 1 RS



Trotsky (2), Stalin (2)



plus 1 IP placed on a Faction or a Political



Only 1 space of that camp may be activated



Bomb Moskva?



per Action Round. No reinforcements for that



Peace with Poland?



Influence Track...Control of Ukraine VC, 1 RS



camp. If Trotskh In-Fighting, that Special Action



OPTIONAL: 1 RS if control all VCs in an



may not be selected.



Accusation & Show Trial? (2)



D



enemy home region



DR. 1-2 trial (3-6 No Effect). Random leader



RED: Controlled Turkistan, 1 RS if RED can



removed (Not Trotsky, Stalin or Lenin). No VP



tof Brae, Franc "4 USA Factions WHITE Controlled



penalty. RED only subject to 3 rolls a game.



Die Roll



vanalaila



ahs



E ial” |



trace trainline to home region VC. . Levy.. 1st turn



Bureaucracy (2)



NYET



18



28



RED at war with Poland, DR = # of RS



DR. Divide by 2, round down = lost RS.



18



18 1R



281k



Defeatism (2)



18



28



381R



WHITE: Controlled Western Allies...1 RS per



DR for each space after the first activated for



1B 1R



28 1R



3B 2R



each controlled Britain, France, USA. Increases



combat In Action Round. 1-3: attack proceeds.



1B 1R



28 2R



38 3R



to 2 RS for USA & Britain if W#31 AC played



4-4: it does not



18 2R



28 3R



3B 4R



Tsar rescued: DR: 1-4: 1 RS, 5-6: No Effect



Desertion (1)



key |



= WHITE may push 1 FCM on FCT 1 box: BUT.



Controlled Central Powers: 2 RS



If behind In VCs, determine random



than one box.



not into or out of control. A FOM may be pushed more



Rescued Tsar...DR 1-4: 1RS, 5-6: no effect



(Don, Kuban, Urals Central & North). DR.



1R = WHITE immediately gains 1 RS If Kolchak on map



divide by 2 round down. Eliminate that



ee



(and in supply) OR Tsar rescued (and in supply).



number of non elite steps.



FOM = Foction Control Marker



NoVC (1)



FCT = Foction Control Table



Factions



Capture an enemy VC or lose 2 VPs



RS = Replacement Step



If Faction’s home region VC friendly controlled,



Hand (1)



Die Modifiers



TSAR alive +1



During Logistics, roll a die. WHITE places that



|AC R9 “Deal with the Devil” played as event +1



All Factions 1 RS, except Finland, Turkistan &



number of IPs on Republics (limit of 2 per)



ye



if WHITE controls 3 or more RED home VCs +1



Central Powers (2 RS)...Czech Legion (if control



NO ACT (1)



+m



IGSR Train...DR: 1-3 adtl RS)...Ukraine (1 RS per



During Logistics, roll a die if RED behind in VCs



—_



f RED controls ANY Western Ally -1



if WHITE controlled CP when withdrew -1



3 NE, 4-6: WHITE place 1 NO ACT on RED w/o dr



Central Powers



if WHITE controls 2 or less RED home VCs -1



each VC)...Poland 2 per VC, unless enemy



adjacent to Warsaw (then 3 per VC)



No Effect (1)
```


## Numbered-section locator

| Source | Section | Extracted heading | PDF page |
|---|---|---|---:|
| rulebook | 3.1 | Game Map | 4 |
| rulebook | 3.11 | Spaces : The game map includes a series of | 5 |
| rulebook | 3.12 | Boxes: Boxes represent larger geographical areas. | 5 |
| rulebook | 3.13 | REGIONS | 5 |
| rulebook | 3.14 | Victory Cities (VC): Larger spaces marked with a | 5 |
| rulebook | 3.15 | Supply Sources: Spaces on the map surrounded by | 5 |
| rulebook | 3.16 | Sea Zones: Baltic, Black, Caspian and | 5 |
| rulebook | 3.17 | Ports: Ports permit limited naval operations and | 5 |
| rulebook | 3.18 | Resource Centers (RCs): | 5 |
| rulebook | 3.19 | Charts on the Game Map | 6 |
| rulebook | 3.2 | Forces: Leaders and Units | 6 |
| rulebook | 3.21 | Leaders: Leaders represent the key | 6 |
| rulebook | 3.22 | Units: represent armies (1 1/2” x ½ “ inch | 6 |
| rulebook | 13.41 | for other units that may enter the Far East. | 6 |
| rulebook | 3.23 | Types of Units | 7 |
| rulebook | 3.24 | RED and WHITE “Camps” | 7 |
| rulebook | 3.4 | Political Cards (PCs) | 8 |
| rulebook | 3.5 | Action Cards (ACs) | 8 |
| rulebook | 5.0 | Turn Sequence | 9 |
| rulebook | 5.1 | Preparation | 9 |
| rulebook | 5.11 | Deal Action Cards: ACs are dealt | 9 |
| rulebook | 5.12 | Weather Roll (Spring 2 Only). Roll a die | 10 |
| rulebook | 5.13 | Draw In-Fighting chits (if triggered). | 10 |
| rulebook | 5.2 | Political Phase (Turns 1-9 only) | 10 |
| rulebook | 5.3 | Action Phase | 10 |
| rulebook | 5.4 | Logistics Phase (Follow this order) | 11 |
| rulebook | 15.31 | (Republics) and 15.41 (Countries) | 11 |
| rulebook | 6.0 | Action Phase (AP) | 11 |
| rulebook | 6.1 | Action Phase (AP) Sequence | 11 |
| rulebook | 6.2 | Action Cards (ACs) | 12 |
| rulebook | 6.21 | Sample Card: Each side has its own deck of | 12 |
| rulebook | 6.22 | Card Value: The Card Value (CV) of each | 12 |
| rulebook | 6.23 | Event and the asterisk: If an AC is played | 12 |
| rulebook | 6.24 | Non-sequential: A player may NOT | 12 |
| rulebook | 7.0 | Movement | 12 |
| rulebook | 7.1 | General Movement Rules | 12 |
| rulebook | 7.11 | Utilizing Rail and Road Connections: | 12 |
| rulebook | 7.12 | Cost of Movement: | 12 |
| rulebook | 7.13 | Exceptions: | 13 |
| rulebook | 7.14 | Enemy prevents entry: Friendly forces may | 13 |
| rulebook | 7.15 | Entering an enemy space containing only | 13 |
| rulebook | 7.16 | Forces may ALWAYS move a minimum | 13 |
| rulebook | 7.2 | Activation of Spaces | 13 |
| rulebook | 7.21 | Overview: A side places a number of | 13 |
| rulebook | 7.22 | Supply state: Supply state for each unit in a | 13 |
| rulebook | 7.23 | Move thru combat: Units may move thru, | 13 |
| rulebook | 7.24 | NO ACT marker: Prevents activation of the | 13 |
| rulebook | 7.25 | Activation Restrictions | 13 |
| rulebook | 7.3 | Special Action (SA) | 14 |
| rulebook | 7.31 | One space Activation: (a “1 OPs”) A player | 14 |
| rulebook | 7.32 | Unit Repair: Wrangel & Trotsky | 14 |
| rulebook | 7.33 | Either Side: Propaganda | 14 |
| rulebook | 7.34 | RED Only: Politburo: RED may call for a | 15 |
| rulebook | 7.35 | Either: Greens! Activation: Roll a die: | 15 |
| rulebook | 7.36 | Either: Greens Eradication: Assuming a | 15 |
| rulebook | 7.4 | Stacking Limits (number of units that may | 15 |
| rulebook | 7.5 | Seasonal Movement Effect | 15 |
| rulebook | 7.6 | Supply State Movement | 15 |
| rulebook | 7.7 | Neutral Faction Regions | 15 |
| rulebook | 8.0 | Combat | 15 |
| rulebook | 8.1 | General Combat Rules | 15 |
| rulebook | 8.2 | Combat Sequence | 16 |
| rulebook | 8.3 | Combat Mods & Column Shifts | 16 |
| rulebook | 8.31 | Combat Modifiers (CMs) | 16 |
| rulebook | 8.311 | Combat Modifiers | 16 |
| rulebook | 8.312 | Combat die roll modifier (DRM) | 17 |
| rulebook | 8.32 | Generating column shifts for combat | 17 |
| rulebook | 8.33 | Supply State Check: The supply state of | 17 |
| rulebook | 8.4 | Combat Resolution | 17 |
| rulebook | 8.41 | Overview: Each side fires simultaneously, | 17 |
| rulebook | 8.42 | Combat Surprise! There are two | 17 |
| rulebook | 8.421 | Special Asset Surprise:  If an attacker has | 17 |
| rulebook | 8.422 | Cavalry Combat Surprise: An attacker | 17 |
| rulebook | 8.43 | Triggered Combat in Same Space: There | 17 |
| rulebook | 8.5 | Taking Losses | 18 |
| rulebook | 8.51 | Overview: LFs are satisfied by reducing | 18 |
| rulebook | 8.52 | Army Losses: The general rule of thumb is | 18 |
| rulebook | 8.53 | Leader Losses: If all of a leader’s | 18 |
| rulebook | 8.6 | Retreats | 18 |
| rulebook | 8.7 | Advance | 19 |
| rulebook | 8.8 | Special Assets | 19 |
| rulebook | 8.9 | Seasonal & Supply Combat Effects | 20 |
| rulebook | 9.0 | Strategic Redeployment (SR) | 20 |
| rulebook | 9.1 | General Rules | 20 |
| rulebook | 9.2 | On-Map SR: Forces may move an unlimited | 20 |
| rulebook | 9.3 | Off-Map SR – The Strategic Reserve | 20 |
| rulebook | 9.31 | Into the Strategic Reserve box | 20 |
| rulebook | 9.32 | Out of the Strategic Reserve box | 20 |
| rulebook | 10.0 | Supply/Attrition | 21 |
| rulebook | 10.1 | General Rules | 21 |
| rulebook | 10.2 | Supply Sources | 21 |
| rulebook | 10.3 | Limited Supply (LS) Effects | 21 |
| rulebook | 10.4 | Out of Supply (OOS) Effects | 21 |
| rulebook | 10.5 | Control Markers (CMs) | 21 |
| rulebook | 10.6 | Logistics Phase Attrition Step | 21 |
| rulebook | 11.0 | Reinforcements & Replacements | 22 |
| rulebook | 11.1 | Principles Governing Reinforcements | 22 |
| rulebook | 11.2 | Principles Governing Replacements | 22 |
| rulebook | 11.3 | Constraining RS | 23 |
| rulebook | 11.4 | Bonus RS | 23 |
| rulebook | 11.5 | Spending RS | 23 |
| rulebook | 11.51 | General Corruption: Before spending any RS | 23 |
| rulebook | 11.52 | Leaders, Special Assets & IPs: In contrast | 23 |
| rulebook | 11.53 | Rebuilding & Repairing Units: After | 24 |
| rulebook | 12.0 | Leaders | 25 |
| rulebook | 12.1 | Basic Leader Capabilities | 25 |
| rulebook | 12.2 | Special Capabilities | 25 |
| rulebook | 12.3 | Use of Leader Capabilities | 25 |
| rulebook | 12.4 | Leader Purchase & Placement | 26 |
| rulebook | 12.5 | Leader Elimination & Removal | 26 |
| rulebook | 12.6 | Leader Movement | 26 |
| rulebook | 10.32 | OR may move up to 4 spaces (if space is activated | 26 |
| rulebook | 12.7 | Leaders: Alternative States and Inactivity | 26 |
| rulebook | 12.71 | “Alternate States”: The following leaders’ | 26 |
| rulebook | 12.72 | Inactivity: Leaders lose ALL leadership | 26 |
| rulebook | 12.73 | Returning to Normal State (or the front side | 26 |
| rulebook | 12.8 | Leader Cards (Optional rule) | 27 |
| rulebook | 13.0 | Miscellaneous Rules | 27 |
| rulebook | 13.1 | Special WHITE Forces | 27 |
| rulebook | 13.2 | Special RED Forces | 28 |
| rulebook | 13.3 | Special Other Forces | 28 |
| rulebook | 13.31 | Green Units | 28 |
| rulebook | 13.32 | Green Peasant Army Revolt | 28 |
| rulebook | 13.33 | Insurrection Armies (IAs) | 28 |
| rulebook | 13.4 | Special Geography Rules | 29 |
| rulebook | 13.42 | Other | 29 |
| rulebook | 13.5 | In-Fighting | 30 |
| rulebook | 13.51 | General Rules | 30 |
| rulebook | 13.52 | IF Camps & Counters | 31 |
| rulebook | 13.6 | Socialist Revolutionaries | 32 |
| rulebook | 13.7 | Miscellaneous Game Mechanics | 32 |
| rulebook | 13.71 | Gajda Putsch: When a Gajda Putsch is | 32 |
| rulebook | 13.72 | Don Cossack Restriction: Area of | 32 |
| rulebook | 13.73 | Imperial Gold & Silver Reserve (IGSR) | 32 |
| rulebook | 13.74 | Bombing Moskva | 32 |
| rulebook | 13.8 | CARD CLARIFICATIONS | 33 |
| rulebook | 13.9 | Optional Rules | 33 |
| supplement | 14.0 | Campaign, Scenarios, | 3 |
| supplement | 14.1 | Campaign Game | 3 |
| supplement | 14.2 | Intro Scenario: 1918 | 5 |
| supplement | 14.3 | Victory Conditions (Campaign Game) | 6 |
| supplement | 15.0 | Political Phase/Factions | 7 |
| supplement | 15.1 | Political Phase | 7 |
| supplement | 15.12 | Political Box Resolution | 8 |
| supplement | 15.13 | Faction Control Marker (FCM) | 9 |
| supplement | 15.14 | Concluding the Political Phase | 11 |
| supplement | 15.15 | Putting It All Together! | 12 |
| supplement | 15.2 | Factions | 12 |
| supplement | 15.21 | Overview | 12 |
| supplement | 15.22 | Faction Control Benefits | 13 |
| supplement | 15.23 | Using Factions | 13 |
| supplement | 15.24 | Gaining Control of Factions | 14 |
| supplement | 15.25 | Deploying Newly Controlled | 14 |
| supplement | 15.26 | Losing Control of Factions: | 15 |
| supplement | 15.27 | Political Involvement Tracks | 15 |
| supplement | 15.28 | Turn 9 Uncontrolled Faction | 16 |
| supplement | 15.3 | Faction: Republics | 17 |
| supplement | 15.31 | General rules | 17 |
| supplement | 15.32 | Astrakhan | 17 |
| supplement | 15.33 | Belarus | 17 |
| supplement | 15.34 | Khiva | 18 |
| supplement | 15.35 | Makhno | 18 |
| supplement | 15.36 | Transcaucasia | 18 |
| supplement | 15.37 | Turkistan | 19 |
| supplement | 15.38 | UKRAINE | 19 |
| supplement | 13.3 | for rules governing GREEN forces. | 19 |
| supplement | 15.39 | West Ukraine | 20 |
| supplement | 15.4 | Faction: Countries | 21 |
| supplement | 15.41 | General rules | 21 |
| supplement | 15.42 | The Baltics | 21 |
| supplement | 15.43 | Finland | 21 |
| supplement | 15.44 | Poland | 22 |
| supplement | 15.5 | Faction: Major Powers | 24 |
| supplement | 15.51 | General | 24 |
| supplement | 15.52 | Great Britain (“Britain”) | 24 |
| supplement | 15.53 | The Central Powers (CP) | 25 |
| supplement | 15.54 | Czech Legion (CL) | 26 |
| supplement | 15.55 | France | 27 |
| supplement | 15.56 | USA | 27 |
| supplement | 15.6 | Optional Political Rules | 28 |
| supplement | 16.0 | Example of Play | 28 |
| supplement | 17.0 | Designer Notes | 30 |
| supplement | 18.0 | References | 31 |