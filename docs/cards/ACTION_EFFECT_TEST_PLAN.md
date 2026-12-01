# Action-card effect hypotheses and executable test contracts

This is the card-by-card prediction for all **110 AC faces**. The linked
Vassal image is the source; the [Rulebook](../rules/source-text/rulebook.md)
defines the operations, and the [Rule FAQ](../rules/source-text/errata-faq.md)
is the sole amendment authority. The predictions are deliberately
independent of production code in `test/fixtures/action-event-contracts.txt`.
Each row has one core state change to verify; multi-effect events
also have branch and rule-specific behavior tests in `test/action-events.test.cjs`.

The contract expects a PoG-like card-specific event object with
`canPlay` and `apply`. Each card test applies its deterministic branch
and die result to a game fixture, then checks the changed domain state.
Political-only R54–R55/W54–W55 expose `politicalValue` instead of an
Action Phase event. Metadata-only event registration cannot satisfy
the suite.

## Interpretation decisions and remaining uncertainty

- The FAQ says **W25** in its forced-attack exclusion. The W25 image
  is Far East Recruitment; [W26](../../assets/cards/action/AC-White-26.png)
  is the forced-attack card. Tests apply the exclusion to W26 as the
  contextually matching card and assert W25 is a partisan event. This is
  an explicit inference from the card faces and FAQ wording.
- [R39](../../assets/cards/action/AC-Red-39.png) is titled “End of RED
  In Fighting?” but its printed operative text attempts to end **WHITE**
  In Fighting. The effect test follows operative text.
- R1–R3, R24, W4–W5, W7, W17 and R35 have branch selection; only the
  selected branch may execute. Deterministic d6 inputs cover the named
  outcome; boundary and alternative tests are added for critical cards.
- R54–R55 and W54–W55 are Political Phase cards. Influence's printed
  base values are 1 on 1–3, 2 on 4–5 and 3 on 6, before card-specific
  DRMs. They cannot be action events.
- Event text beyond the image-checked R1–R3, R45 and W1 remains a
  **most likely reading** from segmented OCR and targeted image review.
  The tests are intentionally red until each event is implemented and
  checked against its full image. Ambiguous unit abbreviations must be
  matched to counter IDs before an event can become fully verified.

## Second review of test completeness

`npm run test:audit` confirms 110/110 numbered AC contracts and 31/31
effect families with state assertions. The action-event suite has 110
card-specific checks plus 42 multi-branch, timing, prerequisite and
FAQ checks; its initial run is 152/152 failing because the event module
does not exist yet. No test is skipped or marked TODO.

The suite does not yet prove every secondary effect or every d6
outcome on every card. Exact counter identity, map placement and
multi-turn persistence need further checks when handlers are built.
A passing per-card test will establish the primary state effect, not
by itself certify the full printed event. The five fully image-checked
events remain distinguished from the other event hypotheses.

## RED action cards

| Card | Predicted executable effect | Core test assertion |
| --- | --- | --- |
| [R01](../../assets/cards/action/AC-Red-1.png) | Choose People's Armies 1 and 2 rather than the Ukraine FCM branch; R24 cannot be next event. | `place_unit` → People's Army 1; branch `armies` |
| [R02](../../assets/cards/action/AC-Red-2.png) | Choose People's Armies 3 and 4; FAQ replaces the alternative Poland FCM die table and bars R44 next event. | `place_unit` → People's Army 3; branch `armies` |
| [R03](../../assets/cards/action/AC-Red-3.png) | Choose People's Armies 5 and 6 rather than separate Baltic FCM rolls; R20 cannot be next event. | `place_unit` → People's Army 5; branch `armies` |
| [R04](../../assets/cards/action/AC-Red-4.png) | One adjacent eligible enemy army becomes Switch Side army and corps; exclude FAQ protected factions. | `switch_side` → enemy army |
| [R05](../../assets/cards/action/AC-Red-5.png) | Roll to shift Soc Rev involvement; on 1 move one box right. | `shift_pit` → Socialist Revolutionaries |
| [R06](../../assets/cards/action/AC-Red-6.png) | Place four Greens in the chosen region on a roll of 1. | `place_green` → selected region |
| [R07](../../assets/cards/action/AC-Red-7.png) | Place RED cavalry corps 1 and 2 and South Urals insurrection army; roll for insurrection leader. | `place_unit` → Cavalry corps 1 |
| [R08](../../assets/cards/action/AC-Red-8.png) | Immediately flip two fully supplied units to full. | `repair_unit` → fully supplied unit |
| [R09](../../assets/cards/action/AC-Red-9.png) | Move Soc Rev involvement right; trigger CP withdrawal at turn end and roll FCM/IP/RS effects. | `shift_pit` → Socialist Revolutionaries |
| [R10](../../assets/cards/action/AC-Red-10.png) | FAQ changes printed WHITE track to RED 1R; place Army 13 and roll Soc Rev, add Trotsky IF chit. | `shift_reinforcement_track` → RED |
| [R11](../../assets/cards/action/AC-Red-11.png) | FAQ changes printed WHITE track to RED 1R; place Army 16 and roll Soc Rev, add Stalin IF chit. | `shift_reinforcement_track` → RED |
| [R12](../../assets/cards/action/AC-Red-12.png) | WHITE in-fighting begins next turn and RED takes one activation. | `start_in_fighting` → WHITE |
| [R13](../../assets/cards/action/AC-Red-13.png) | Place RED corps 24-26, CHEKA corps 1 and leaders; shift Soc Rev and add No Effect IF chit. | `place_unit` → CHEKA corps 1 |
| [R14](../../assets/cards/action/AC-Red-14.png) | Choose die branch: place three RED Far East partisans on 1, or instead activate three Far East spaces. | `place_partisan` → RED Far East |
| [R15](../../assets/cards/action/AC-Red-15.png) | West Ukraine, Astrakhan and Transcaucasia FCMs may move to RED control in Political Phase; take one activation. | `permit_fcm_control` → West Ukraine |
| [R16](../../assets/cards/action/AC-Red-16.png) | Place Konarmiia Army 1, corps 1, 51st Division and Budyenny. | `place_unit` → Konarmiia Army 1 |
| [R17](../../assets/cards/action/AC-Red-17.png) | Place Konarmiia Army 2, infantry brigade and cavalry corps 2 and 3. | `place_unit` → Konarmiia Army 2 |
| [R18](../../assets/cards/action/AC-Red-18.png) | After R7 place Cavalry Armies 3 and 4, Cavalry corps 3 and Ghai-Khan. | `place_unit` → Cavalry Army 3 |
| [R19](../../assets/cards/action/AC-Red-19.png) | WHITE discards a card, then must attack from two marked spaces on die 1-2; RED receives two activations. | `force_attack` → WHITE |
| [R20](../../assets/cards/action/AC-Red-20.png) | After R3 place Zhukov, Steel Division and eligible Baltic armies; allow Finland FCM political control. | `place_unit` → Zhukov |
| [R21](../../assets/cards/action/AC-Red-21.png) | Place one Republic Army per RED-controlled republic and one extra if Ukraine is RED. | `place_unit` → Republic Army |
| [R22](../../assets/cards/action/AC-Red-22.png) | After R13 place CHEKA RES, 14th Army and CHEKA corps 2/3; peasant revolt uses corrected §13.3. | `place_unit` → CHEKA RES |
| [R23](../../assets/cards/action/AC-Red-23.png) | Place Kuban insurrection army in Kuban and roll for RED insurrection leader. | `place_insurrection` → Kuban army |
| [R24](../../assets/cards/action/AC-Red-24.png) | After R1's Ukraine branch and RED Ukraine control place three Ukraine armies, or choose political FCM/PIT shifts. | `place_unit` → RED Ukraine Army 1; branch `armies` |
| [R25](../../assets/cards/action/AC-Red-25.png) | After R9 flip in-play VDG forces Green; if absent roll for Green placement. | `change_control` → von der Goltz forces |
| [R26](../../assets/cards/action/AC-Red-26.png) | Roll 1-3 to discard one random WHITE action card; other rolls reveal or add IF draw. | `discard_random` → WHITE hand |
| [R27](../../assets/cards/action/AC-Red-27.png) | Place Moskva and Petrograd armies; RED may place armies within three spaces of either city. | `place_unit` → Moskva Army |
| [R28](../../assets/cards/action/AC-Red-28.png) | If Turkistan is RED-controlled place Turkistan Armies 3 and 4. | `place_unit` → Turkistan Army 3 |
| [R29](../../assets/cards/action/AC-Red-29.png) | Switch an adjacent eligible enemy army; FAQ protected faction exclusions apply. | `switch_side` → enemy army |
| [R30](../../assets/cards/action/AC-Red-30.png) | After WHITE random discard force attack from two marked spaces on die 1-2; exclude uncontrolled Czech/Soc Rev. | `force_attack` → WHITE |
| [R31](../../assets/cards/action/AC-Red-31.png) | Activate up to four adjacent spaces with +1 combat modifier; repair one attacker after combat. | `grant_activation` → RED |
| [R32](../../assets/cards/action/AC-Red-32.png) | Take five activations, pay one RS at Action Phase end, +1 combat modifier and repair one attacker. | `grant_activation` → RED |
| [R33](../../assets/cards/action/AC-Red-33.png) | Take five activations, pay two RS at Action Phase end, +2 combat modifier and repair two attackers. | `grant_activation` → RED |
| [R34](../../assets/cards/action/AC-Red-34.png) | Major Power spaces cannot be activated without FAQ 1-2 WHITE exception; -1 withdrawal and W31 bonus nullified. | `restrict_activation` → Major Powers |
| [R35](../../assets/cards/action/AC-Red-35.png) | Choose roll branch to flip three Far East WHITE units Green, or roll for Ungern to go Green. | `flip_green` → Far East WHITE unit; branch `partisans` |
| [R36](../../assets/cards/action/AC-Red-36.png) | Japan enters war under Rulebook §§13.41 and 15.27. | `enter_war` → Japan |
| [R37](../../assets/cards/action/AC-Red-37.png) | Roll asset multiplier and multiply by RED-controlled WHITE home-region VCs, capped at nine. | `gain_special_asset` → RED |
| [R38](../../assets/cards/action/AC-Red-38.png) | If W38 unplayed, block Major Power activation subject to FAQ exception and remove WHITE Western Allies RS bonus. | `restrict_activation` → Major Powers |
| [R39](../../assets/cards/action/AC-Red-39.png) | Despite title mentioning RED, printed effect attempts to end WHITE in-fighting; activation count uses relative VCs. | `end_in_fighting` → WHITE |
| [R40](../../assets/cards/action/AC-Red-40.png) | WHITE factions cannot activate outside home region, Major Powers cannot activate subject to FAQ exception, no faction RS. | `restrict_activation` → WHITE factions |
| [R41](../../assets/cards/action/AC-Red-41.png) | Place four Greens on die 1; possible Far East WHITE conversion if Bermondt in play. | `place_green` → selected region |
| [R42](../../assets/cards/action/AC-Red-42.png) | RED armies may enter Southeast and place a RED Turkistan army if Turkistan is RED-controlled. | `open_region` → Southeast |
| [R43](../../assets/cards/action/AC-Red-43.png) | Roll separately for each republic: die 1-2 grants two RED IPs; add IF draw next turn. | `gain_ip` → RED republics |
| [R44](../../assets/cards/action/AC-Red-44.png) | After Polish option and while Poland is not WHITE-controlled shift Polish FCM 1L and Ukraine FCM 1R. | `shift_fcm` → Poland |
| [R45](../../assets/cards/action/AC-Red-45.png) | Reduce all WHITE leader ratings by one for this turn and take one RED activation. | `modify_leader_rating` → WHITE |
| [R46](../../assets/cards/action/AC-Red-46.png) | Place Army 15 and RED Far East Army in eligible eastern VC; roll for insurrection leader. | `place_unit` → Army 15 |
| [R47](../../assets/cards/action/AC-Red-47.png) | Place Western Army and receive a die-roll number of replacement steps, maximum five. | `place_unit` → Western Army |
| [R48](../../assets/cards/action/AC-Red-48.png) | Place RED Mongolian Army, allow WHITE Chinese Army and roll additional Far East partisans. | `place_unit` → RED Mongolian Army |
| [R49](../../assets/cards/action/AC-Red-49.png) | Repair assets equal to RED-controlled republic count plus one. | `repair_special_asset` → RED |
| [R50](../../assets/cards/action/AC-Red-50.png) | Repair two supplied units and activate two different spaces. | `repair_unit` → fully supplied unit |
| [R51](../../assets/cards/action/AC-Red-51.png) | On die 1-3 every unit in one adjacent enemy space loses a step, with elite DRM. | `damage_unit` → adjacent WHITE stack |
| [R52](../../assets/cards/action/AC-Red-52.png) | Typhoid damages adjacent enemy space on low roll and may chain to another adjacent space. | `damage_unit` → adjacent WHITE stack |
| [R53](../../assets/cards/action/AC-Red-53.png) | WHITE cannot spend RS on replacements this turn; RED activation count comes from die with IF DRM. | `block_replacements` → WHITE |
| [R54](../../assets/cards/action/AC-Red-54.png) | Bluff may be used only in Political Phase and bids card value one. | `political_bid` → RED bluff |
| [R55](../../assets/cards/action/AC-Red-55.png) | Influence may be used only in Political Phase; die 1-3 gives base card value one plus printed DRMs. | `political_bid` → RED influence |

## WHITE action cards

| Card | Predicted executable effect | Core test assertion |
| --- | --- | --- |
| [W01](../../assets/cards/action/AC-White-1.png) | Kolchak coup places Siberian units and Kolchak, flips armies, changes IF and Allies; FAQ adds Allied RS and deletes printed left shift. | `place_unit` → Siberian Army 3 |
| [W02](../../assets/cards/action/AC-White-2.png) | Siberian Autonomy shifts Soc Rev right, places Siberian Cossacks, rolls Far East partisan Green and adds SIB IF chit. | `shift_pit` → Socialist Revolutionaries |
| [W03](../../assets/cards/action/AC-White-3.png) | Improved Training shifts WHITE reinforcement track one right. | `shift_reinforcement_track` → WHITE |
| [W04](../../assets/cards/action/AC-White-4.png) | Choose Finland branch to shift FCM right and allow WHITE political control; Czech branch locks Czech FCM instead. | `shift_fcm` → Finland; branch `finland` |
| [W05](../../assets/cards/action/AC-White-5.png) | Choose Kyiv branch to shift Ukraine FCM right and allow WHITE political control; Cossack branch places units. | `shift_fcm` → Ukraine; branch `kyiv` |
| [W06](../../assets/cards/action/AC-White-6.png) | Roll 1 to shift Soc Rev one left; FAQ deletes the printed W2 +1 DRM. | `shift_pit` → Socialist Revolutionaries |
| [W07](../../assets/cards/action/AC-White-7.png) | Yudenich branch shifts Estonia right; VDG branch shifts Lithuania left; Central Powers influence/neutral satisfies FAQ VDG gate. | `shift_fcm` → Estonia; branch `yudenich` |
| [W08](../../assets/cards/action/AC-White-8.png) | Foreign Intervention lets WHITE activate Western Allies and locks Allied FCMs; modifies withdrawal and RS/IP/IF. | `permit_activation` → Western Allies |
| [W09](../../assets/cards/action/AC-White-9.png) | Improved Training shifts WHITE reinforcement track one right. | `shift_reinforcement_track` → WHITE |
| [W10](../../assets/cards/action/AC-White-10.png) | West Ukraine, Astrakhan and Transcaucasia FCMs may move to WHITE control; take two activations. | `permit_fcm_control` → West Ukraine |
| [W11](../../assets/cards/action/AC-White-11.png) | If one listed southern city is WHITE-controlled place Wrangel; with two place VOL Army 4; all three add three RS. | `place_unit` → Wrangel |
| [W12](../../assets/cards/action/AC-White-12.png) | Immediately flip two fully supplied WHITE units to full. | `repair_unit` → fully supplied unit |
| [W13](../../assets/cards/action/AC-White-13.png) | Roll 1 to place four Greens; cannot use VC or occupied spaces. | `place_green` → selected region |
| [W14](../../assets/cards/action/AC-White-14.png) | RED in-fighting begins next turn; WHITE activations depend on relative VC count. | `start_in_fighting` → RED |
| [W15](../../assets/cards/action/AC-White-15.png) | Switch an adjacent eligible RED army; FAQ protected faction exclusions apply. | `switch_side` → enemy army |
| [W16](../../assets/cards/action/AC-White-16.png) | With Britain and USA under WHITE control place Khanzhin, Urals Army and West Army. | `place_unit` → Khanzhin |
| [W17](../../assets/cards/action/AC-White-17.png) | Choose Kyiv branch to shift Ukraine FCM right and PIT, or Cossack branch to place cavalry. | `shift_fcm` → Ukraine; branch `kyiv` |
| [W18](../../assets/cards/action/AC-White-18.png) | Place VOL Cavalry Army 2 and AFSR Cavalry Corps 2. | `place_unit` → VOL Cavalry Army 2 |
| [W19](../../assets/cards/action/AC-White-19.png) | Place Shock Division, Mai-Maevski and Shkuro Wolves cavalry corps. | `place_unit` → Shock Division |
| [W20](../../assets/cards/action/AC-White-20.png) | Buntarstvo 1 roll 1 places Izhevsk insurrection army at 635 or 636. | `place_insurrection` → Izhevsk Army |
| [W21](../../assets/cards/action/AC-White-21.png) | After W1 place Siberian Army 4, shift Soc Rev/Japanese tracks and add SIB COS IF chit. | `place_unit` → Siberian Army 4 |
| [W22](../../assets/cards/action/AC-White-22.png) | After W2 place Oren Armies 2 and 3; W1 precludes this event. | `place_unit` → Siberian Cossack Oren Army 2 |
| [W23](../../assets/cards/action/AC-White-23.png) | Buntarstvo 2 roll 1-5 places Prometheus 1 at 705 with IF/VC modifiers; printed §16.3 means §13.3. | `place_insurrection` → Prometheus 1 |
| [W24](../../assets/cards/action/AC-White-24.png) | FAQ gate is R34 unplayed and Kolchak absent, no W4 gate; place Finnish 3/4 and special assets, enable Finland control. | `place_unit` → Finnish Army 3 |
| [W25](../../assets/cards/action/AC-White-25.png) | Far East Recruitment roll 1-2 places three WHITE Far East partisans; the FAQ's W25 forced-attack reference appears misnumbered. | `place_partisan` → WHITE Far East |
| [W26](../../assets/cards/action/AC-White-26.png) | RED random discard then forced attack from marked spaces; inferred target of FAQ's misnumbered W25 restriction. | `force_attack` → RED |
| [W27](../../assets/cards/action/AC-White-27.png) | After W7 and Britain control place NW Armies 1/2, corps 1/2 and Yudenich via Baltic Sea. | `place_unit` → NW Army 1 |
| [W28](../../assets/cards/action/AC-White-28.png) | After W8 and Britain control place NREF/SBL armies, Ironside and air/tank assets; enables W38. | `place_unit` → NREF Army |
| [W29](../../assets/cards/action/AC-White-29.png) | After W7 or R9 place VDG armies 1/2, leader and corps 1/2; FAQ removes nonexistent elite unit. | `place_unit` → VDG Army 1 |
| [W30](../../assets/cards/action/AC-White-30.png) | Roll asset multiplier times WHITE-controlled Allied Major Powers, capped at nine and tied to controlled ports. | `gain_special_asset` → WHITE |
| [W31](../../assets/cards/action/AC-White-31.png) | After W1 or W8 grant one extra RS per phase per WHITE-controlled Britain and USA; R34 negates. | `resource_bonus` → WHITE Allied RS |
| [W32](../../assets/cards/action/AC-White-32.png) | Take five activations, pay one RS at Action Phase end, +1 combat modifier and repair one attacker. | `grant_activation` → WHITE |
| [W33](../../assets/cards/action/AC-White-33.png) | Take five activations, pay two RS at Action Phase end, +2 combat modifier and repair two attackers. | `grant_activation` → WHITE |
| [W34](../../assets/cards/action/AC-White-34.png) | After W24, WHITE Finland control and R34 unplayed open border and roll WHITE IPs for Baltic countries. | `open_border` → Finland-Russia |
| [W35](../../assets/cards/action/AC-White-35.png) | Roll 1-3 to discard one random RED action card; other rolls reveal hand or add IF draw. | `discard_random` → RED hand |
| [W36](../../assets/cards/action/AC-White-36.png) | Japan enters war under Rulebook §§13.41 and 15.27. | `enter_war` → Japan |
| [W37](../../assets/cards/action/AC-White-37.png) | After W27 and Britain control place second armies in each WHITE-controlled Baltic faction. | `place_unit` → Estonia 2nd Army |
| [W38](../../assets/cards/action/AC-White-38.png) | FAQ gates W28, Britain, Astrakhan or Transcaucasia, WHITE VC lead and R38 unplayed; place RBEF forces and assets. | `place_unit` → RBEF Army 1 |
| [W39](../../assets/cards/action/AC-White-39.png) | Possible end of WHITE in-fighting; activations depend on relative VCs. | `end_in_fighting` → WHITE |
| [W40](../../assets/cards/action/AC-White-40.png) | Switch an adjacent eligible enemy army; FAQ protected faction exclusions apply. | `switch_side` → enemy army |
| [W41](../../assets/cards/action/AC-White-41.png) | Roll 1-3 to make Makhno WHITE for this Action Phase; 4-5 Green; blocked in last two rounds. | `change_control` → Makhno forces |
| [W42](../../assets/cards/action/AC-White-42.png) | WHITE armies may enter Southeast and WHITE takes two activations. | `open_region` → Southeast |
| [W43](../../assets/cards/action/AC-White-43.png) | With Britain or France control take two activations and optionally shift Polish involvement; enables W45. | `grant_activation` → WHITE |
| [W44](../../assets/cards/action/AC-White-44.png) | Shift Polish FCM 1R and Ukraine FCM 1L; move Polish involvement one box. | `shift_fcm` → Poland |
| [W45](../../assets/cards/action/AC-White-45.png) | After W43 place Haller, three armies, cavalry and Polish assets; FAQ deletes Polish Levy roll. | `place_unit` → Haller Army 1 |
| [W46](../../assets/cards/action/AC-White-46.png) | If Polish units occupy two outside VCs trigger recurring Logistics Phase peace rolls. | `trigger_peace` → Soviet-Polish |
| [W47](../../assets/cards/action/AC-White-47.png) | Die 3-5 reduces RED leader ratings by one; die 1-2 triggers accusations, 6 both. | `modify_leader_rating` → RED; branch `rating`; d6=3 |
| [W48](../../assets/cards/action/AC-White-48.png) | Buntarstvo 3 roll 1-2 places Kronstadt Army 1, 3-4 Army 2, 5-6 both. | `place_insurrection` → Kronstadt Army 1 |
| [W49](../../assets/cards/action/AC-White-49.png) | RED cannot spend RS on replacements this turn; WHITE activation count uses die and IF DRM. | `block_replacements` → RED |
| [W50](../../assets/cards/action/AC-White-50.png) | Repair two supplied units and activate two different spaces. | `repair_unit` → fully supplied unit |
| [W51](../../assets/cards/action/AC-White-51.png) | Buntarstvo 4 roll 1-3 places Ungern Army at West Manchuria; higher rolls add partisans. | `place_insurrection` → Ungern Army |
| [W52](../../assets/cards/action/AC-White-52.png) | Buntarstvo 5 roll 1-2 places Antonov Army 1; higher rolls place Army 2 or both with Tokmakov. | `place_insurrection` → Antonov Army 1 |
| [W53](../../assets/cards/action/AC-White-53.png) | Repair assets equal to half of WHITE-controlled ports rounded up, matched to ports in their areas. | `repair_special_asset` → WHITE |
| [W54](../../assets/cards/action/AC-White-54.png) | Bluff may be used only in Political Phase and bids card value one. | `political_bid` → WHITE bluff |
| [W55](../../assets/cards/action/AC-White-55.png) | Influence may be used only in Political Phase; die 1-3 gives base card value one plus printed DRMs. | `political_bid` → WHITE influence |
