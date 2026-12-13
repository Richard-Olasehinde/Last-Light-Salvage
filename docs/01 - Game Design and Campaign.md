# Last Light Salvage — game design and campaign

Release design for Arena AI, 13 December 2026. Follow [02 — production](02%20-%20Google%20Flow%20Production.md) for asset and presentation specifications and [03 — build and launch](03%20-%20Implementation%20QA%20and%20Launch.md) for the work order. Exact values are starting release baselines. A measured playtest can justify up to 10% changes to tuning. Scope, feature list and content counts require owner approval to change.

## The full game and what the player sees

Single-player, landscape, top-down 2D action and extraction. Drive a small salvage rig with a thumb or WASD while its tool fires on nearby malfunctioning maintenance machines. Drive into range of a battery and tap Hook. The visibly heavy battery powers a second tool and makes the rig wider and slower to turn. Carry two batteries and the best fighting route may become a poor escape route. Save the city's power network across five districts, complete its final recovery operation, then run high-risk contracts or Survival with the rig builds earned across the campaign.

Poncle reported over 27 million players for Vampire Survivors in an interview with The Game Business. Study how readily a player understands move-and-auto-fire in Vampire Survivors. Create original systems, world, art, enemies, layouts, economy and names. The cargo affects steering, available power, traversal, and the end-of-run decision. [Poncle player milestone](https://www.thegamebusiness.com/p/the-vampire-survivors-developer-is)

**Launch scope:** Five districts × five Campaign operations, each ending in a signature machine encounter. Four playable rigs, six primary tools, five powered devices, five workshop modules, 10 authored high-risk contracts, a reusable district route system, five district Survival maps, and a Cross-City Survival unlock. Complete scripted ending, local bests, three loadout presets, settings and help. English only. Campaign target is 5–8 hours for ordinary play with retries. No multiplayer, live-service calendar, external login or user-generated map editor. Machines comprise the combat roster and all impacts are stylized mechanical effects.

## First boot and onboarding

Home opens with **Start recovery**. Pressing it drops the Wren rig into Foundry Yard practice lane. Use one moving cue to steer. A weak sweeping machine enters from a visible gate. The rig fires automatically in range. The workshop voice appears as short text only. After the first machine is disabled, the first battery glows and Hook becomes active. Connecting and taking weight activates the second tool and changes handling at the same moment the tether straightens. A wider bridge and a narrow service gap make the weight meaningful before the first extraction. The extraction marker shows a three-second hold and clears the lane for first-timers. A short results panel shows exactly what was banked, which new equipment is unlocked, and the next operation. Opening Workshop returns to Results. Tutorial hints are local to a mechanic, can be dismissed and replayed, and are saved once cleared. Advance the story while enabling the next operation on first clear.

## Input, visibility, and movement

| Action | Keyboard / mouse | Touch, interruption, and accessibility |
|---|---|---|
| Drive | WASD or arrows. Mouse click/hold on the arena is an optional direction input relative to the rig. Normalize the diagonal. | Floating stick on the left half of the arena, fixed once touched. 12% dead zone. Move up to 48 CSS px for full magnitude. Drag remains captured outside the starting region. |
| Dash | Space while the playfield has focus. Direction is the current movement input, then last facing if idle. | 56 CSS px Dash button on the right. 0.19 s standard dash, 2.4 s standard cooldown, +50% damage reduction while dashing. Normal walls and cargo clearance apply. |
| Hook / drop | E taps to attach nearest eligible battery inside 2.2 m. Q drops the rear cargo. | Contextual Hook and Drop buttons use different icons and labels. Hold Drop for 180 ms to prevent a stray tap. Cancel the hold on menu entry, blur or pointer cancel. |
| Extraction and pause | E prioritizes Extract inside an eligible gate, even if a battery is within hookup range. Outside a usable gate, E hooks the nearest eligible battery. Use the Pause button or P. | Entering a gate ring shows **Extract** with duration and remaining cargo. Pause clears input vectors immediately and preserves remaining commit time. Left-handed layout mirrors controls only. |
| Targeting | Continuous auto-fire selects a visible machine in range. Hold right mouse button or tap a machine to prioritize it for 3 s where the target is valid. | Optional target selection is never needed for basic completion. Restore automatic targeting when target leaves range, goes out of sight, or the player pauses. |

Top-down world units are metres. Wren speed 6.4 m/s, acceleration 24 m/s², braking 35 m/s², steering response 130 ms to settle toward input. Chassis collision radius 0.55 m and typical corridor clearance at least 2.8 m, with authored 1.65–2.2 m shortcuts for an empty rig. Render long straight lights to identify exits. The view keeps the rig near the centre, with a small velocity lead of at most 12% viewport width and 110 ms damping. Towing camera shows both rig and last battery whenever space permits. If a tether reaches the frame boundary at a narrow size, clamp camera lead before shrinking critical HUD.

## Towing, power, combat and extraction

**Towing.** Batteries are numbered on capture for reliable identity. A single rear socket permits a chain of up to two for Wren and up to the rig's cap for other frames. Hook selects the closest battery, breaking ties by stable ID. Short attachment has 1.2 m of resting slack; constraint length per link is 1.9 m. Collision resolves against world geometry, with no teleport to the socket. A link under 85% extension is slack, 85–98% reads taut, and strain above 120% of resting distance for 450 ms triggers an emergency release of that link. Retry constraint projection four times per 60 Hz step before accumulating strain. Keep angular inertia on each body. Dropping leaves its world state and power offline for 350 ms before any rig can hook it again. Display a textual warning plus a patterned tether at 250 ms of sustained strain. Preserve accessibility with sound muted. Battery collision must consume time and turning room rather than adding unavoidable damage.

**Power.** Each connected battery supplies 2 units. Primary tool always draws internal power and stays active. Device A costs 2, Device B costs 3. With one battery Device A may run. Two batteries provide enough for one of the two devices, depending on the file's A-first/B-first priority. Both can run with three batteries on Atlas or two on Relay, which grants an extra unit. The workshop power-priority switch sets A-first/B-first. If the first device is unaffordable, try the other. Greyed devices do not fire while underpowered. Switching assignment in the field is disabled, so the extraction choice is clear. Battery frame upgrades can change handling, chain attachment, and safety. Capacity cannot come from ads. Battery IDs and state persist in a resumable checkpoint or are abandoned with the run if the player chooses.

**Combat.** Automatic fire uses `threat rank`, then distance, then ID. Ranks are imminent active charge, machine inside 3 m, other exposed within tool range. No fire through cover unless the tool explicitly arcs. Projectiles use swept collision with stable IDs. A projectile can hit once per target unless marked repeatable; repeated area damage ticks a single instance at its named interval. Damage number display is optional; machine windups always read through pose, silhouettes, and two-tone indicator shapes. Player HP starts at 100 on Wren. Touching an enemy deals 8 damage with 600 ms contact invulnerability. Visible ranged hits have their own damage and brief hit response. Trickle recovery at extraction belongs to the next operation; no automatic heal from merely opening Workshop in a run.

**Extraction.** The gate becomes available once the objective is achieved and the first arrival has seated. Press inside its radius 2.25 m. Hold position for 3 active seconds. Leaving, taking hostile damage, or pressing Cancel resets the timer. If extraction completes and the player is hit on the same tick, resolve damage first; surviving players keep the in-progress eligibility according to the reset rule. Death always prevents settlement. Upon successful completion snapshot carried vectors, currency gains and outcomes. Commit once using run ID and operation ID, then show Results. Kept chassis and unlocked gear survive failure. The field cargo and unbanked components are lost after a total defeat. When abandoning a run, confirm once and mark it ended so a reload cannot reopen it. Parked runs restore at the newest certified checkpoint, preserving health, objective items and chain state, not the boss's exact sub-frame pose. Warm resume restores boss phase and full HP for that phase while retaining credits only from already banked operations.

## Rigs, tools, and economy

| Rig | Unlock | HP / speed / tow capacity | Reason to use it |
|---|---|---|---|
| Wren | Starts owned | 100 / 6.4 m/s / 2 | Balanced. Can complete entire campaign with free unlocks. |
| Dart | LL08 clear, 440 scrap | 75 / 8.0 m/s / 1 | +15% dash travel, reaches side caches while keeping a single battery. |
| Relay | LL13 clear, 650 scrap | 105 / 5.8 m/s / 2 | +1 device power when one or more batteries attach, wider automatic device target range by 0.75 m. |
| Atlas | LL18 clear, 820 scrap | 145 / 4.8 m/s / 3 | Can run both slots with all 3 batteries. Higher turning inertia, body radius 0.68 m. |

Each attached battery reduces max speed by 9% and turn response by 10% relative, with a combined speed floor of 70%. Dash recharge is +0.25 s per battery. Add effective cargo radius at the link body rather than inflating the player's colliders. This makes turning around narrow pillars a genuine choice.

| Primary tool | Unlock / price | Baseline rule |
|---|---|---|
| Riveter | Start / free | 14 damage at 0.48 s intervals, 6.2 m range, one target. |
| Pulse Cutter | LL05 / free | 9 damage every 0.21 s, 3.8 m arc, hits up to two. Strong close coverage. |
| Bolt Driver | LL08 / 240 | 28 damage every 0.95 s, 8.5 m range, penetrates the first small target for 50% damage on the second. |
| Arc Tap | LL11 / 340 | 18 damage every 0.76 s, 5.5 m range, chains once within 2 m at 60% damage. |
| Foam Lance | LL15 / 450 | 11 damage every 0.55 s, 5.2 m range, adds drag for 1.3 s. Slow caps at 28%. |
| Hammer Coil | LL20 / 600 | 42 damage every 1.35 s, 4.0 m frontal pulse, short small-machine stagger. |

Powered devices: **Sweep Drone** A, free LL02, 8 damage every 0.42 s within 5 m. **Guard Ring** A, free LL10, reduces front-facing damage by 20% while charged and waits 3 s after three blocked hits. **Arc Sentry** A, 330 scrap after LL12, pulse every 1.6 s for 17 damage across up to three targets within 2.5 m. **Beacon Lance** B, free LL15, 25 damage at 1.1 s intervals within 7 m. **Decoy Cell** B, 470 scrap after LL19, draws nearby machines for 2.0 s every 8 s, remains visible with a distinct pulse. A or B devices follow their assigned slot rules; one of each max.

Workshop modules each have up to two grades and one mounted module slot. **Tether Guide** free after LL03 trims speed loss per battery by 2 points then 4 at grade two. **Hull Plating** LL06 180 gives +12 then +24 max HP. **Compact Axle** LL09 240 reduces steering response time 12% then 20% and increases contact damage received by 5% while hauling. **Field Capacitor** LL14 320 shortens Dash cooldown by 0.25 then 0.45 s. **Recycler** LL17 380 adds one component on the first extract of every third contract, then every second at grade two; keeps scores unchanged. Grade-two cost is 1.5× rounded up to next 10, with Tether Guide at 250. Show both effects and tradeoffs in comparisons and remember three presets.

Carry **scrap**, authored components and district Trust medals. Base scrap comes from each operation clear plus 70 per successfully delivered optional battery, first-clear Trust 1 plus optional perfect delivery Trust 1; Trust opens mastery variants and never gates the main track. Replays pay 45% base scrap rounded down and the optional battery bonus. No payout for defeat or abandon. Random component rewards are avoided: display the operation-specific listed component and award one on each successful recovery. Workshop crafting recipes are the listed grade-one costs plus two matching components after LL15 for optional advanced purchases, and grade two adds one component of any type. Required components by item: Foam Lance coolant, Hammer Coil condenser, Decoy Cell relay, Recycler bearing. Achievements award decals rather than essential resources. Survival pays at capped settlements, below. First eight base clears yield ~1140 scrap before optional loot, enough for a frame and one lower-cost tool. Progression must work entirely ad-free and with the free starting frame.

### Workshop salvage bonus

Scrap buys rigs, weapons, devices and workshop upgrades. Listed components supply optional craft recipes. Trust medals unlock mastery access through play. In Full only, a qualifying first-clear Campaign extraction offers **Watch ad · Get +{scrap} scrap and 1 {component}** after base loot is banked. Use `min(180, floor(0.45 × listedBaseScrap))` and one additional unit of the exact common component already listed for that operation. This is the same bundle an ordinary replay can earn without an ad. LL02 adds 49 scrap and 1 Relay component. LL15 adds 139 scrap and 1 Coolant, useful toward Foam Lance. The result explains an already-unlocked crafting recipe when the reward makes measurable progress toward it. The player keeps the base haul on Skip and can visit the Workshop at any time after the save. Bonuses cannot satisfy a story objective, give Trust, change scores, grant exclusive parts, or restore lost cargo. Existing prices, upgrade unlocks and outfit decisions continue to apply.

### Full Launch ad experiments
Start the midgame test at the **LL05 Stamp Press district debrief** after 12 active Campaign minutes in the play. Bank the core, standard haul, Trust and district unlock first. The player continues toward Canal Works from the debrief. If the first debrief is too early, a later eligible district clear has the same opportunity. Other extractions are left to their ordinary settlement and eligible opt-in rewards.
An optional **Finish your workshop order** test replaces an eligible bonus card only when the player has pinned an unlocked recipe and the current operation supplies its missing common component. The offer names the part and the exact additional scrap and component and uses regular stored resources. A matching operation replay earns the equivalent. See File 03 for limits and QA.

## Enemy cast and encounters

Enemy stats are for the first district where the type appears. Health scales by `1 + 0.12 × (districtIndex - 1)` unless it is a boss. Charge damage and projectile speed use authored variations and telegraphs stay consistent.

| Machine | HP / action | Readable response |
|---|---|---|
| Sweeper | 38 HP, follows at 3.0 m/s, feints, then 0.32 s close swipe for 12 | Raised brush silhouette and amber stripe. The player can drive around it or break line of approach. |
| Snapjaw | 46 HP, two-step rush for 16 after 0.68 s wind-up | Two front jaws close into distinct triangle. Dash across its line. |
| Rivet Sentry | 62 HP, remains planted, bolts for 14 every 1.9 s | Tracks for 0.56 s, projects a thin lane, then fires. Cover works. |
| Haul Jack | 80 HP, attempts to latch exposed rear cargo and drags toward a service pad | Crank telegraph 0.7 s, visible link. Pushing away, severing, or breaking its chassis frees the cargo. It cannot steal a settled battery. |
| Beacon Moth | 52 HP, skims a wide arc, stuns for 0.5 s and does 10 damage | Fan lights converge during 0.9 s warning. Lower arc lights in Reduced Effects remain visible. |
| Dock Warden | 135 HP, plate opens after its 1.2 s ground pound, distance drop-off damage up to 23 | Expanding boundary and clear core exposure. The vulnerable window stays open 1.4 s. |

Every regular quest arena uses clear open retreat space around its first battery socket. Arena entry gates mark spawn origins at least 600 ms before spawning and prohibit spawning within 4.5 m or outside visual affordance. Avoid stacking several opaque machines directly on the active quest battery unless a specific encounter intentionally asks the player to clear its blockers. A dropped battery always remains recoverable. At most one Haul Jack targets each chain end concurrently.

## Entire campaign — 25 operations

All rows use the gate rule. Optional battery means a clearly marked spare beyond the required objectives. Time estimates are authored around 6–14 minutes of action plus exploration and retries. Conclude each district with a voice-free, skippable dispatch panel, one reusable rendered scene and a play-readable finale.

| ID / district | Operation and distinguishing encounter | Objective and finish | Base scrap / component |
|---|---|---|---|
| LL01 Foundry Yard | First Power, tutorial lane with one Sweeper, visible lift | Carry one battery to Gate A | 95 / bearing |
| LL02 Foundry Yard | The Side Gate, Sweeper pair and side pocket | Restore two sockets with one battery each, then leave. Unlock Sweep Drone | 110 / relay |
| LL03 Foundry Yard | Heavy Pull, tight gap and marked wider escape | Extract a charged two-link chain, spare optional. Free Tether Guide | 125 / bearing |
| LL04 Foundry Yard | Broken Crane, pivoting crane and distinct rush lane | Rescue two power pods via staging markers and extract | 140 / casing |
| LL05 Foundry Yard | The Stamp Press, duel at a broken production line | Disable press controller and bank its core. Free Pulse Cutter and unlock Canal Works | 200 / casing |
| LL06 Canal Works | Low Head, visible rising water in the lowest lane | Switch on two sluice nodes and tow one spare clear of the rising water. Unlock Hull Plating | 150 / coolant |
| LL07 Canal Works | The Lock Pair, crossfire and high cover | Recover two pump cells without pushing either into drainage; optional spare | 170 / coolant |
| LL08 Canal Works | Tidal Gap, route changes after a gate cycle | Tow a cell through a marked bypass and dock at the north gate. Unlock Dart and Bolt Driver | 185 / relay |
| LL09 Canal Works | Channel Runner, first Haul Jack with safe sidetrack | Drop and reclaim cargo once, then bank it. Unlock Compact Axle | 195 / bearing |
| LL10 Canal Works | Floodgate Engine, breaker-machines and two valve cycles | Recover engine core and leave from upper dock. Free Guard Ring, unlock Signal Ward | 245 / coolant |
| LL11 Signal Ward | Find the Antenna, alternating relay flares and Moths | Bring two unpowered relays back, one at a time. Unlock Arc Tap | 205 / relay |
| LL12 Signal Ward | Split Current, two socket circuits, Sentry attacks | Power north and south towers in either order and extract. Unlock Arc Sentry | 225 / relay |
| LL13 Signal Ward | Silent Verge, short lights-out lane with readable silhouettes | Bank two sight beacons, then turn on marked exit. Unlock Relay rig | 245 / casing |
| LL14 Signal Ward | The Fork, battery route opens alternate gate | Link a backup signal and reach own extraction. Unlock Field Capacitor | 265 / condenser |
| LL15 Signal Ward | The Relay Crown, three transmitting phases | Recover transmitting core. Free Beacon Lance, unlock Ash Depot and Foam Lance | 310 / coolant |
| LL16 Ash Depot | Ash Fence, smoke fronts and yard breakers | Restore a damaged maintenance station and extract one charged cell | 275 / bearing |
| LL17 Ash Depot | Cargo Storm, two timed machine swarms with protected side flat | Load two repair units and recover charges. Unlock Recycler | 295 / bearing |
| LL18 Ash Depot | Dead Siding, rail-side machinery opens and closes paths | Recover large joint assembly and extract. Unlock Atlas | 325 / condenser |
| LL19 Ash Depot | The Narrow Exit, heavy and light routes split late | Choose light gate or carry two batteries through yard gate. Unlock Decoy Cell | 345 / relay |
| LL20 Ash Depot | Boiler Keeper, open cores between marked pressure sweeps | Destroy regulator and recover its safe core. Unlock Hammer Coil and Central Crown | 405 / condenser |
| LL21 Central Crown | City Switch, mixed enemy cast and dual-route entry | Restore two initial isolation keys and bank any spare | 365 / relay |
| LL22 Central Crown | The Spare Line, labyrinthine rail yard with two clearly navigable parallel routes | Bring three power signatures to relay nodes, one at a time | 385 / condenser |
| LL23 Central Crown | Distant Lamps, low-lit ward with side routes and narrow bridge | Secure dispatch beacons and reopen the old path to Gate A | 410 / bearing |
| LL24 Central Crown | Two Powers, test split device priority and pressure | Bank two batteries in either dedicated socket or the two-cell gate. Prepare finale forecourt | 440 / casing |
| LL25 Central Crown | Last Light, three-phase Grid Keeper after a safe checkpoint | Link city core, survive final channel and extract. Network relights in five shots | 560 / legendary core |

Signature machines use the enemy visual grammar plus a readable health tier bar. **Stamp Press** 260 HP, lanes pound 0.75 s after a piston shadow and expose core 2.2 s. **Floodgate Engine** 340 HP, water lanes marked before each 1.2 s valve opening, two low safe causeways in each rotation, and a 2.0 s core window. **Relay Crown** 420 HP, disable one transmitting node each phase, warning arrows and pulses at 1.1 s, two sidestep lanes. **Boiler Keeper** 510 HP, compresses a vent 1.2 s before sweep, avoid using a picture of a real industrial device, then 1.8 s core opening. **Grid Keeper** 750 HP, phases at 70% and 35%. First launches marked slow bolts, second changes which lane is powered at 0.9 s warning, third pulses two distinct lane sweeps with a stable recovery window. After defeat, tow the core through a cooperative cooldown corridor, bank it, then show the lit network. No credits or progression disappear on the ending screen. Allow skipping ending only after save succeeds, show Credits and choose Continue Career, Contracts, or Survival.

## High-risk contracts and Survival

**High-risk:** Two authored contracts per district, applying to operation 2 and 4 of that district. A turns off one charging pad, adds a machine from the next district's roster already introduced via a dossier, and gives 1.4× base scrap plus one specified component. B requires two cargo end state, increases active machine soft cap from 15 to 20, telegraphs long lane warnings, and gives 1.6× base scrap plus two components. Unlock A at the district clear, B after its A completion. Haul Jack and Warden never spawn simultaneously in the same choke on a high-risk attempt. District-capstone reward is one cosmetic finish for clearing both. All boards show gear recommendations, saved clears and optional score goals.

**Survival:** Unlock district boards after each district clear and Cross-City after final extraction. Local records separate map, seeded or fixed, difficulty and assist. Start with the selected owned rig and earned slots; field devices still require batteries. Wave 1 opens with three Sweepers and a side-zone cell. Each next wave adds `2 + floor(wave / 3)` enemies, capped 30 live, small machine speed grows 4% every 4 waves capped +24%, health grows 6% each wave capped +90%. New families enter on waves 3, 5, 7 and 9, signature encounter at 10, then every fifth wave. Every third wave opens a 12-second safe service window with a choice of restoring 22 HP or swapping one owned module. One actual extraction door opens per five waves, stays reachable via two lanes for 25 active seconds, and offers **Bank and finish** or continue. No hostile spawn in the service ring until its next telegraph completes. End on defeat or voluntary bank. Score is `100 × wavesCleared + 14 × machinesDisabled + 22 × carriedCellsAtExit + floor(activeSeconds / 5)`. For a defeat use no carry bonus and mark the result defeated. Grant 45 scrap for each 3 full waves, capped at 180 per run and paid on result; leaderboard uses unboosted score. Survival reward ad placement is omitted at release. Compact record state saves best score and chosen preset. No network leaderboard needed at launch.

## UI and acceptance anchors

- **Home:** Continue selects parked operation if recoverable, else next campaign. From survival, a return selects the exact Survival card. Activity input stays blocked while a rotation or modal gate covers the stage.
- **District map:** Scrolling restores the selected card. Each card shows objectives, machine dossier, battery expectations, mode, and rewards with labels. Locked cards show the preceding objective, not an ad CTA.
- **Workshop:** Fixed centred labels separate from art. Show owned, equipped, loan, locked, insufficient scrap, maximum grade, and complete preset. Purchased confirmation and currency change commit atomically.
- **HUD:** HP, battery count, power budget, device assignment and readiness, Dash availability, objective, and extraction countdown only when relevant. Critical HP and dangerously taut cargo have independent shapes and colours. Overlay clears for the same state on desktop, mobile and during resizes.
- **Results:** Display cargo retained, tool unlocks, score, performance and safe next action. Failure explains the one decisive reason and offers a rig or route suggestion, e.g. `The second battery slowed the turn. Try the wider gate or extract with one.` Avoid repeated tutorials on later defeats. Dark background and vital machines meet high legibility in all supported viewports.
