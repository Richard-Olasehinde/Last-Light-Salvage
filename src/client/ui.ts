import {
  componentNames,
  districtById,
  districts,
  nextOperation,
  operationById,
  operations,
} from "../content/operations";
import {
  gadgetById,
  gadgets,
  itemById,
  modules,
  rigs,
  tools,
  toolById,
} from "../content/catalog";
import type { Receipt, SaveDocument } from "../game/types";
import type { RunState } from "../sim/simulation";
import type { Reward } from "../platform/ads";
import { flags } from "../platform/sdk";

export const esc = (value: unknown) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export const icon = (text: string) =>
  `<span class="glyph" aria-hidden="true">${text}</span>`;
const button = (action: string, label: string, cls = "button", extra = "") =>
  `<button class="${cls}" data-action="${action}" ${extra}>${label}</button>`;
const engineeringFlavor = () =>
  flags.flavor === "local" || flags.flavor === "qa";

/** One first-visit guide card per screen. Saved once dismissed. */
export function coach(
  save: SaveDocument,
  key: string,
  title: string,
  lines: [string, string][],
): string {
  if (save.preferences.hintsDismissed.includes(`tour:${key}`)) return "";
  return `<aside class="coach" data-tour="${key}" aria-label="First visit guide">
    <div class="coach-head"><span class="eyebrow">FIRST VISIT</span><button class="coach-x" data-action="dismiss-tour" aria-label="Dismiss guide">×</button></div>
    <h4>${esc(title)}</h4>
    <ul>${lines
      .map(
        ([part, use]) =>
          `<li><strong>${esc(part)}</strong><span>${esc(use)}</span></li>`,
      )
      .join("")}</ul>
    <button class="button primary small" data-action="dismiss-tour">Got it</button>
  </aside>`;
}
export function shell(
  content: string,
  save: SaveDocument,
  persistence: string,
  screen: string,
): string {
  const eng = engineeringFlavor();
  return `<div class="shell"><header class="topbar" data-screen="${screen}"><button class="brand" data-action="home" aria-label="Last Light Breach home"><span>LAST LIGHT<br><strong>BREACH</strong></span></button><div class="top-right"><button class="icon-button" data-action="settings" aria-label="Settings"><svg class="icon-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button><button class="icon-button" data-action="help" aria-label="Help">${icon("?")}</button></div></header><main id="main">${content}</main>${eng ? `<footer class="footer"><span><i></i> ${esc(persistence)}</span>${flags.flavor === "qa" ? `<span>BUILD ${esc(flags.buildId)} <b>·</b> SAVE v${save.schemaVersion}</span>` : ""}<span>${flags.flavor === "crazygames-full" ? (flags.adsEnabled ? "FULL / ADS ON" : "FULL / ADS OFF") : flags.flavor === "crazygames-basic" ? "BASIC / NO ADS" : flags.flavor === "qa" ? "QA / NO LIVE ADS" : "LOCAL / NO ADS"}</span></footer>` : ""}<div id="toasts" class="toasts" aria-live="polite" aria-atomic="false"></div><div id="orientation" class="orientation" hidden><div class="orientation-card"><span class="eyebrow">LANDSCAPE REQUIRED</span><h2>Give the city some room.</h2><p>Rotate your device to landscape. The run is safely paused.</p><span class="rotate-symbol" aria-hidden="true"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></span></div></div></div>`;
}
export function home(save: SaveDocument): string {
  const parked = save.checkpoint;
  const next = save.lastSettledGate
    ? nextOperation(save.lastSettledGate.operationId)
    : operationById.LB01;
  const op = parked
    ? operationById[parked.operationId]
    : (next ?? operationById.LB01);
  const eng = engineeringFlavor();
  const mapIsPrimary = !!save.lastSettledGate && !next && !parked;
  const label = parked
    ? "Continue run"
    : save.lastSettledGate && next
      ? `Continue to ${next.name}`
      : save.lastSettledGate
        ? "Open district map"
        : "Deploy";
  const homeCoach = coach(save, "home", "This is your base.", [
    ["Play", "deploy or continue your current breach"],
    ["Map", "replay any cleared operation"],
    ["Workshop", "spend scrap on rigs and weapons"],
    ["Keys", "WASD move · mouse aims · click fires"],
  ]);
  return `<section class="home"><div class="home-copy"><div class="eyebrow"><i></i> CITY BREACH</div><h1>LAST LIGHT<br><span>BREACH.</span></h1><p class="home-lede">Aim, dash and gun through the machines of five shuttered districts — then extract the salvage.</p>${homeCoach}<div class="mission-card"><div class="mission-card-top"><span>${esc(districtById[op.district].name.toUpperCase())} <b>/</b> OPERATION ${op.id.slice(-2)}</span>${eng ? `<span class="tag">PLAYABLE</span>` : ""}</div><h2>${esc(op.name)}</h2><p>${esc(op.objective)}</p><div class="mission-meta"><span>03–04 HOSTILES</span><span>WREN / BREACH FRAME</span><span>${op.baseScrap}+ SCRAP</span></div></div><div class="home-actions">${button(
    mapIsPrimary ? "map" : "start",
    `${label}`,
    "button primary",
  )}${mapIsPrimary ? "" : button("map", `District map`, "button secondary")}${button("workshop", `Workshop`, "button secondary")}</div><div class="home-controls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> MOVE</span><span><kbd>MOUSE</kbd> AIM · <kbd>LMB</kbd> FIRE</span><span><kbd>SPACE</kbd> DASH</span><span><kbd>Q</kbd> GADGET</span><span><kbd>E</kbd> EXTRACT</span></div></div><div class="home-visual"><div class="visual-heading"><span><i></i> THE WREN</span><span>BREACH FRAME</span></div><div class="rig-showcase"><div class="rig-showcase-art" role="img" aria-label="Wren breach rig, top-down view"></div></div><div class="rig-stats"><div><span>HULL</span><strong>100</strong></div><div><span>SPEED</span><strong>6.4 M/S</strong></div><div><span>DASH</span><strong>2.4 S</strong></div></div><div class="decision"><div><span class="eyebrow">TACTICAL EDGE</span><h3>Aim. Dash. Breach.</h3><p>Every shot is yours. Line up behind cover, dash through telegraphs, gadget when they crowd you.</p></div><div class="decision-values"><div><strong>01</strong><span>MANUAL AIM · YOUR SHOTS</span></div><div><strong>02</strong><span>EMP · FRAG · BARRIER</span></div></div></div></div></section>`;
}
export function active(run: RunState, save: SaveDocument): string {
  const op = operationById[run.operationId];
  const survival = run.mode === "survival";
  const district = districtById[op.district];
  const gadget = gadgetById[run.loadout.gadget ?? "emp-pulse"];
  const eng = engineeringFlavor();
  const wide =
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1101px)").matches;
  const tool = toolById[run.loadout.tool];
  const premiseDone = save.preferences.hintsDismissed.includes(
    survival ? "tour:survival" : "tour:premise",
  );
  const premiseCard = premiseDone
    ? ""
    : survival
      ? `<div class="hint tour-card premise-card" id="premise-card" data-tour="survival"><span class="hint-index">01</span><div><strong>Survive and bank</strong><span class="tour-lines">Waves keep coming. Clear them, then hold E at the gate during a supply window to bank the haul.</span></div><button class="button primary small" data-action="dismiss-tour">Got it</button></div>`
      : `<div class="hint tour-card premise-card" id="premise-card" data-tour="premise"><span class="hint-index">01</span><div><strong>Breach the district</strong><span class="tour-lines">Aim with the mouse, hold left click to fire. Disable every machine, then hold E at the gate to extract.</span></div><button class="button primary small" data-action="dismiss-tour">Got it</button></div>`;
  const tourDone =
    save.preferences.hintsDismissed.includes("tour:hud") || !premiseDone;
  const tourCard = `<div class="hint tour-card" id="tour-card" data-tour="hud" ${
    tourDone ? "hidden" : ""
  }><span class="hint-index">01</span><div><strong>Know your HUD</strong><span class="tour-lines\">Objective — hostiles left and gate status<br>Hull — your health<br>Scrap — salvaged this run<br>Buttons — Dash, Gadget, Extract. You fire with the mouse.${
    wide ? "<br>Side panel — live weapon and tactic numbers" : ""
  }</span></div><button class="button primary small" data-action="dismiss-tour">Got it</button></div>`;
  return `<section class="game-layout"><div class="mission-strip"><div><span class="eyebrow">${survival ? "SURVIVAL" : `OPERATION ${op.id.slice(-2)}`} / ${esc(district.name.toUpperCase())}</span><h2>${esc(survival ? `${district.name} Survival` : op.name)}</h2></div><div class="mission-strip-right"><span class="live-dot"></span><span>RUNNING</span>${button("pause", "Pause <kbd>P</kbd>", "button small")}</div></div><div class="arena-layout"><div class="arena-wrap"><canvas id="arena-canvas" tabindex="0" aria-label="Playable top-down breach arena. WASD to move, mouse to aim, left click to fire, Q for EMP, E to extract."></canvas><div id="stick" class="stick" hidden><div id="stick-knob" class="stick-knob"></div></div><div class="hud-top"><div class="objective-hud"><span class="eyebrow">OBJECTIVE</span><strong id="objective-text">${esc(
    run.objective.text,
  )}</strong><span id="objective-progress"></span></div><div class="status-hud"><div><span>HULL</span><strong id="hp-value">${run.rig.hp} / ${run.rig.maxHp}</strong></div><div><span>SCRAP</span><strong id="scrap-value">0</strong></div><div><span>HOSTILES</span><strong id="hostiles-value">${run.objective.total}</strong></div></div></div><div class="hud-bottom">${premiseCard}${tourCard}<div class="hint" id="hint"><span class="hint-index" id="hint-index">01</span><div><strong id="hint-title">Move and fire</strong><span id="hint-text">WASD to move, mouse to aim, hold left click to fire.</span></div><button data-action="dismiss-hint" aria-label="Dismiss tutorial hint">×</button></div><div class="action-bar"><button id="dash-btn" class="action" data-action="dash"><strong>Dash</strong><small>SPACE</small></button><button id="gadget-btn" class="action primary-action" data-action="gadget"><span>◉</span><strong>${esc(gadget.name)}</strong><small>Q</small></button><button id="interact-btn" class="action" data-action="interact"><strong>Interact</strong><small>E</small></button></div></div></div><aside class="field-panel"><div class="panel-block"><span class="eyebrow">01 / WEAPON</span><h3>${esc(tool.name)}</h3><p>${esc(tool.note)}</p><div class="stat-line"><span>Fire cycle</span><strong id="weapon-rate">${tool.interval.toFixed(2)} s</strong></div><p class="muted">Hold left click to fire. Aim assist lives in Settings.</p></div><div class="panel-block"><span class="eyebrow">02 / TACTICAL</span><div class="stat-line"><span>${esc(gadget.name)}</span><strong id="gadget-value">READY</strong></div><div class="stat-line"><span>Dash recharge</span><strong id="dash-value">2.40 s</strong></div><p class="muted">Q or F: ${esc(gadget.note)}</p></div><div class="panel-block"><span class="eyebrow">03 / MISSION</span><div class="stat-line"><span>${survival ? "Wave status" : "Hostiles down"}</span><strong id="kills-value">${survival ? "WAVE 0 · BANKED 0" : `0 / ${run.objective.total}`}</strong></div><div class="stat-line"><span>Field scrap</span><strong id="field-scrap-value">0</strong></div><div class="stat-line"><span>${survival ? "Banking" : "Extraction"}</span><strong id="extract-value">LOCKED</strong></div><p class="muted">Machines drop scrap and parts where they fall.</p></div>${
    eng
      ? `<div class="panel-block engineering"><span class="eyebrow">ENGINEERING VIEW</span><p>Circles are collision bodies, not production sprites. Native warning geometry remains visible with effects off.</p></div>`
      : ""
  }</aside></div></section>`;
}
export function results(
  save: SaveDocument,
  receipt: Receipt,
  reward: Reward | null,
  adStatus: string,
): string {
  const op = operationById[receipt.operationId],
    survival = receipt.mode === "survival",
    next = survival ? undefined : nextOperation(receipt.operationId),
    names = receipt.unlocks.map(
      (id) =>
        operationById[id]?.name ?? districtById[id as keyof typeof districtById]?.name ?? id,
    ),
    nextLabel = next ? `Continue to ${next.name}` : "Return home";
  const kills = receipt.cargo.length;
  return `<section class="results">${coach(save, "results", "Your haul is saved.", [
    ["Haul", "scrap and parts are banked now"],
    ["Unlocks", "new gear is yours right away"],
    ["Next", "continue straight into the next breach"],
  ])}<div class="result-heading"><span class="eyebrow"><i></i> ${
    survival ? "SURVIVAL BANKED" : "EXTRACTION PAID"
  }</span><h1>${
    survival
      ? "The haul is secured."
      : receipt.operationId === "LB01"
        ? "The yard has a pulse."
        : "A little more light."
  }</h1><p>${
    survival
      ? `${esc(districtById[op.district].name)} Survival <b>·</b> WAVE ${receipt.waves ?? 0} BANKED`
      : `${esc(op.name)} / ${esc(
          districtById[op.district].name,
        )} <b>·</b> ${receipt.firstClear ? "FIRST CLEAR" : "REPLAY"}`
  }</p></div><div class="result-grid"><article class="receipt"><div class="card-title"><span>01 / BANKED HAUL</span><span class="tag">SAVED</span></div><div class="receipt-total"><strong>+${receipt.baseScrap + receipt.optionalScrap}</strong><span>SCRAP</span></div><div class="receipt-row"><span>${survival ? "Wave payout" : "Operation payout"}</span><strong>+${receipt.baseScrap}</strong></div><div class="receipt-row"><span>Field scrap recovered</span><strong>${
    receipt.optionalScrap ? `+${receipt.optionalScrap}` : "—"
  }</strong></div><div class="receipt-row"><span>${componentNames[receipt.component]}</span><strong>+${receipt.componentCount}</strong></div><div class="receipt-row"><span>${survival ? "Waves banked" : "District Trust"}</span><strong>${
    survival ? (receipt.waves ?? 0) : receipt.trust ? `+${receipt.trust}` : "—"
  }</strong></div><div class="receipt-wallet"><span>WALLET</span><strong>${save.wallet.scrap} scrap</strong></div></article><article class="receipt"><div class="card-title"><span>02 / FIELD REPORT</span><span>${kills} DISABLED</span></div><div class="report-line"><span>Hostiles disabled</span><strong>${kills}</strong></div><div class="report-line"><span>Active time</span><strong>${Math.floor(
    receipt.activeSeconds / 60,
  )}:${String(Math.floor(receipt.activeSeconds % 60)).padStart(2, "0")}</strong></div><div class="report-line"><span>Field score</span><strong>${receipt.score}</strong></div><div class="report-line"><span>Damage taken</span><strong>${receipt.damageTaken}</strong></div><div class="report-line"><span>Flawless run</span><strong>${
    receipt.optionalPerfect ? "YES" : "—"
  }</strong></div><div class="unlock-box"><span>STATUS</span><strong>${
    names.length ? names.join(", ") : survival ? "Haul banked" : "Loadout unchanged"
  }</strong><small>${
    names.length
      ? "Unlocks are saved immediately."
      : survival
        ? "Survival never touches operation records."
        : "Owned gear is saved immediately."
  }</small></div></article></div>${
    reward
      ? `<div class="reward-card"><div><span class="eyebrow">MISSION SALVAGE BONUS</span><strong>${
          reward.variant === "targeted" && reward.recipe
            ? `Enough for ${esc(itemById[reward.recipe]?.name ?? reward.recipe)}`
            : `+${reward.scrap} scrap and a ${componentNames[reward.component]}`
        }</strong></div><div class="reward-actions">${button(
          "continue",
          nextLabel,
          "button secondary",
        )}${
          adStatus === "unavailable"
            ? '<span class="ad-unavailable">Ad unavailable</span>'
            : adStatus === "granted"
              ? `<span class="ad-unavailable">Bonus saved · +${reward.scrap} scrap</span>`
              : adStatus === "pending"
                ? '<span class="ad-unavailable">Ad pending</span>'
                : button("reward", esc(reward.label), "button secondary")
        }</div></div>`
      : ""
  }<div class="result-next"><div><span class="eyebrow">${
    survival
      ? "SURVIVAL RECORD"
      : next
        ? "NEXT OPERATION"
        : "DISTRICT SECURED"
  }</span><h3>${
    survival
      ? `${esc(districtById[op.district].name)} holds the line.`
      : next
        ? esc(next.name)
        : `${esc(districtById[op.district].name)} is back on the grid.`
  }</h3><p>${
    survival
      ? "Wave records and scrap are saved. Run it again from the district map."
      : next
        ? esc(next.objective)
        : "Replay any cleared operation from the map."
  }</p></div><div class="result-actions">${button(
    "workshop",
    `Workshop`,
    "button secondary",
  )}${
    reward
      ? ""
      : next
        ? button("continue", `${nextLabel}`, "button primary")
        : survival
          ? button("map", "District map", "button primary")
          : button("home", "Return home", "button primary")
  }</div></div></section>`;
}
export function failure(
  reason: string,
  salvage: number,
  save: SaveDocument,
  canRevive: boolean,
  survival = false,
): string {
  return `<section class="results failure">${coach(save, "failure", "Run ended.", [
    ["Gear", "owned gear survives"],
    ["Salvage", "field drops are lost"],
    ["Next", "retry, repair or return home"],
  ])}<div class="result-heading"><span class="eyebrow danger">RIG OFFLINE / NO PAYOUT</span><h1>The machines got the last shot.</h1><p>${esc(reason)}</p></div><article class="receipt"><div class="card-title"><span>FIELD REPORT</span><span>RUN ENDED</span></div><p>${
    salvage > 0
      ? `${salvage} scrap stayed on the floor. Next run: shoot from cover and dash across telegraphed lanes.`
      : "Keep moving, dash across telegraphed lanes, and fire from cover — the EMP buys breathing room."
  }</p><p class="muted">Field salvage and unbanked components are lost. Kept chassis and unlocked gear survive.</p><div class="result-actions">${
    canRevive
      ? button(
          "revive",
          "Field Repair · Watch Ad · Restore 50% HP",
          "button primary",
        )
      : ""
  }${button(
    "retry",
    survival ? "Retry survival" : "Retry operation",
    "button primary",
  )}${button("workshop", "Armory", "button secondary")}${button(
    "home",
    "Return home",
    "text-button",
  )}</div></article></section>`;
}
export function map(save: SaveDocument, selected: string): string {
  const district =
    districtById[selected as keyof typeof districtById] ?? districts[0];
  const list = operations.filter((o) => o.district === district.id);
  return `<section class="map-screen">${coach(save, "map", "How the map works.", [
    ["Districts", "clear one to open the next"],
    ["Jobs", "tap an open job to play it"],
    ["Locked", "shows the job to clear first"],
    ["Rewards", "scrap and part on every card"],
  ])}<div class="section-heading"><div><span class="eyebrow">CITY BREACH / ${operations.length} OPERATIONS</span><h1>Five districts.<br><span>One last light.</span></h1></div><p>Clear each district to open the next. Trust is earned through play, never ads.</p></div><div class="district-tabs" role="tablist" aria-label="Districts">${districts
    .map(
      (d) =>
        `<button role="tab" aria-selected="${d.id === district.id}" data-action="district:${d.id}" class="${d.id === district.id ? "selected" : ""}"><span>0${d.index}</span>${d.name}<small>${save.districts[d.id]?.unlocked ? "OPEN" : "LOCKED"}</small></button>`,
    )
    .join("")}</div><div class="operation-list">${
      list.length
        ? list
            .map((o) => {
              const index = operations.findIndex((x) => x.id === o.id),
                prev = operations[index - 1],
                unlocked = save.unlocks.includes(o.id),
                cleared = save.firstClearKeys.includes(o.id);
              const status = cleared
                ? "CLEARED"
                : unlocked
                  ? "PLAYABLE"
                  : prev
                    ? `Clear ${prev.name}`
                    : "Locked";
              return `<article class="operation-card ${unlocked ? "available" : "locked"}"><div class="operation-number">${o.id.slice(-2)}</div><div><span class="eyebrow">OPERATION ${o.id.slice(-2)}${
                o.finale ? " / DISTRICT FINALE" : ""
              }</span><h3>${esc(o.name)}</h3><p>${esc(o.objective)}</p><small>${esc(
                o.encounter,
              )}</small></div><div class="operation-reward"><strong>${o.baseScrap} scrap</strong><span>1 ${componentNames[o.component]}</span><small>${status}</small>${
                unlocked
                  ? button(`operation:${o.id}`, `Open`, "button small")
                  : ""
              }</div></article>`;
            })
            .join("")
        : `<div class="empty-district"><strong>Zone sealed.</strong><p>Clear the previous district to breach this zone.</p></div>`
    }</div>${
      save.firstClearKeys.includes(district.operations[district.operations.length - 1])
        ? (() => {
            const rec = save.survivalRecords[district.id] as
              | { bestWave?: number; banked?: number }
              | undefined;
            return `<article class="operation-card available survival-card"><div class="operation-number">S</div><div><span class="eyebrow">DISTRICT SURVIVAL</span><h3>${esc(district.name)} Survival</h3><p>Endless waves on the finale floor. Bank during supply windows — records only, never the campaign.</p><small>Best wave ${rec?.bestWave ?? 0} · ${rec?.banked ?? 0} scrap banked</small></div><div class="operation-reward"><strong>+20 scrap / wave</strong><span>1 part / 2 waves</span><small>PLAYABLE</small>${button(
              `survival:${district.id}`,
              "Run survival",
              "button small",
            )}</div></article>`;
          })()
        : ""
    }</section>`;
}
export function workshop(save: SaveDocument, returnLabel: string): string {
  const equipped = save.equipped;
  const shopTools = tools.filter((t) => !t.retired);
  const hiddenModules = new Set(["tether-guide", "compact-axle", "recycler"]);
  const visibleModules = modules.filter((m) => !hiddenModules.has(m.id));
  const itemCard = (
    id: string,
    name: string,
    note: string,
    cost: number,
    unlock: string,
    kind: string,
  ) => {
    const owned =
      kind === "module" ? !!save.workshopGrades[id] : save.owned.includes(id);
    const isEquipped =
      equipped.rig === id ||
      equipped.tool === id ||
      equipped.module === id ||
      equipped.gadget === id;
    const unlockKnown =
      unlock === "Start" || operations.some((o) => o.id === unlock);
    const unlocked = save.unlocks.includes(id) || unlock === "Start";
    const status = isEquipped
      ? "EQUIPPED"
      : owned
        ? "OWNED"
        : unlocked
          ? cost > save.wallet.scrap
            ? "INSUFFICIENT SCRAP"
            : "AVAILABLE"
          : "LOCKED";
    return `<article class="gear-card"><div class="gear-top"><span class="gear-symbol">${
      kind === "rig" ? "R" : kind === "tool" ? "T" : kind === "gadget" ? "G" : "M"
    } / ${id.slice(0, 2).toUpperCase()}</span><span class="tag ${
      isEquipped ? "teal" : ""
    }">${status}</span></div><h3>${esc(name)}</h3><p>${esc(
      note,
    )}</p><div class="gear-bottom"><span>${
      cost ? `${cost} scrap` : "FREE"
    } <small>${
      unlock === "Start"
        ? "STARTER"
        : unlockKnown
          ? `UNLOCK · OP ${unlock.slice(-2)}`
          : "UNLOCKED BY PLAY"
    }</small></span>${
      owned
        ? button(
            `equip:${kind}:${id}`,
            isEquipped ? "Equipped" : "Equip",
            "button small",
            isEquipped ? "disabled" : "",
          )
        : unlocked
          ? button(
              `buy:${id}`,
              "Buy",
              "button small",
              cost > save.wallet.scrap ? "disabled" : "",
            )
          : `<span class="locked-label">${
              unlock === "Start"
                ? "Start"
                : unlockKnown
                  ? `Clear ${operationById[unlock]?.name ?? `OP ${unlock.slice(-2)}`}`
                  : "Locked"
            }</span>`
    }</div></article>`;
  };
  return `<section class="workshop">${coach(save, "workshop", "How the workshop works.", [
    ["Scrap", "earned from runs, spent here"],
    ["Gear", "equip what you own"],
    ["Weapons", "each fires on its own cadence"],
    ["Presets", "save three loadouts"],
  ])}<div class="section-heading"><div><span class="eyebrow">ARMORY / FIELD EQUIPMENT</span><h1>Kit out the<br><span>next breach.</span></h1></div><div class="wallet"><span>SCRAP</span><strong>${save.wallet.scrap}</strong><small>${(
    Object.entries(save.components)
      .filter(([, n]) => n > 0)
      .map(
        ([k, n]) =>
          `${n} ${componentNames[k as keyof typeof componentNames]}`,
      )
      .join(" · ") || "No components banked yet"
  )}</small></div></div><div class="workshop-toolbar"><div class="presets"><span class="eyebrow">LOADOUT PRESETS</span>${[0, 1, 2]
    .map(
      (i) =>
        `<div>${button(`preset-load:${i}`, `0${i + 1}`, "button small")}${button(
          `preset-save:${i}`,
          "Save",
          "text-button",
        )}</div>`,
    )
    .join("")}</div>${button(
      "back",
      `Back to ${returnLabel}`,
      "button secondary",
    )}</div><div class="gear-section"><h2>Rigs <span>${rigs.length}</span></h2><div class="gear-grid">${rigs
    .map((r) =>
      itemCard(
        r.id,
        r.name,
        `${r.hp} HP · ${r.speed} m/s. ${r.note}`,
        r.cost,
        r.unlock,
        "rig",
      ),
    )
    .join("")}</div></div><div class="gear-section"><h2>Primary weapons <span>${shopTools.length}</span></h2><div class="gear-grid">${shopTools
    .map((t) => itemCard(t.id, t.name, t.note, t.cost, t.unlock, "tool"))
    .join("")}</div></div><div class="gear-section"><h2>Gadgets <span>${gadgets.length}</span></h2><div class="gear-grid">${gadgets
    .map((g) => itemCard(g.id, g.name, g.note, g.cost, g.unlock, "gadget"))
    .join("")}</div></div><div class="gear-section"><h2>Workshop modules <span>${visibleModules.length}</span></h2><div class="gear-grid">${visibleModules
    .map((m) =>
      itemCard(m.id, m.name, `${m.note} ${m.tradeoff}`, m.cost, m.unlock, "module"),
    )
    .join("")}</div></div><p class="engineering-note">All gear is earnable through play. Loadout presets save three full kits.</p></section>`;
}
export function pause(): string {
  return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="eyebrow">RUN PARKED</span><h2 id="modal-title">Take a breath.</h2><p>Time and hostiles are frozen. Your checkpoint is kept.</p><div class="modal-actions">${button(
    "resume",
    "Resume",
    "button primary",
  )}${button("park", "Park and return home", "button secondary")}${button(
    "abandon",
    "Abandon run",
    "text-button danger",
  )}${button("settings", "Settings", "text-button")}${button(
    "help",
    "Help and controls",
    "text-button",
  )}</div></section></div>`;
}
export function settings(save: SaveDocument, persistence: string): string {
  const p = save.preferences;
  const eng = engineeringFlavor();
  const row = (key: string, title: string, note: string, value: boolean) =>
    `<label class="setting-row"><span><strong>${title}</strong><small>${note}</small></span><input type="checkbox" data-setting="${key}" ${
      value ? "checked" : ""
    }><span class="toggle" aria-hidden="true"></span></label>`;
  return `<div class="modal-backdrop"><section class="modal settings-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="eyebrow">SETTINGS / ACCESS</span><h2 id="modal-title">Your field setup.</h2>${row(
    "aimAssist",
    "Aim assist",
    "Soft target pull while you fire.",
    p.aimAssist,
  )}${row(
    "reducedMotion",
    "Reduced motion",
    "Instant state changes; system preference is also respected.",
    p.reducedMotion,
  )}${row(
    "reducedEffects",
    "Reduced effects",
    "Keep warning geometry; suppress optional effects.",
    p.reducedEffects,
  )}${row("musicMuted", "Mute music", "Saved with your profile.", p.musicMuted)}${row(
    "soundMuted",
    "Mute sound",
    "Saved with your profile.",
    p.soundMuted,
  )}${row(
    "masterMuted",
    "Master mute",
    "Also respects the platform mute.",
    p.masterMuted,
  )}${row(
    "leftHanded",
    "Left-handed controls",
    "Mirror touch controls only.",
    p.leftHanded,
  )}${
    eng
      ? `<div class="diagnostics"><strong>DIAGNOSTICS</strong><span>${esc(
          flags.buildId,
        )} · ${flags.flavor} · schema ${save.schemaVersion}</span><span>${esc(
          persistence,
        )}</span></div>`
      : ""
  }<div class="modal-actions">${button(
    "replay-hints",
    "Replay tutorials",
    "button secondary",
  )}${button("close-modal", "Done", "button primary")}</div></section></div>`;
}
export function help(): string {
  return `<div class="modal-backdrop"><section class="modal help-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="eyebrow">FIELD MANUAL / 01</span><h2 id="modal-title">Breach. Fire. Get out.</h2><div class="help-grid"><div><kbd>W A S D</kbd><strong>Move</strong><p>Arrows work too. Strafe around cover.</p></div><div><kbd>MOUSE</kbd><strong>Aim &amp; fire</strong><p>Point to aim, hold left click to shoot. Aim assist is in Settings.</p></div><div><kbd>Q / F</kbd><strong>Gadget</strong><p>EMP stuns, Frag blasts, Barrier soaks — equip one in the armory.</p></div><div><kbd>E</kbd><strong>Extract</strong><p>Inside a ready gate, E starts a 3-second hold.</p></div><div><kbd>SPACE</kbd><strong>Dash</strong><p>0.19 s, 2.4 s base cooldown, +50% damage reduction.</p></div></div><p>Cover blocks rivet lines — flank through the breach lanes. Machines drop scrap and parts where they fall; walk over them to bank.</p><div class="modal-actions">${button(
    "close-modal",
    "Got it",
    "button primary",
  )}</div></section></div>`;
}
export function confirmAbandon(): string {
  return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="eyebrow danger">CONFIRM ABANDON</span><h2 id="modal-title">Leave the salvage behind?</h2><p>The run will be marked ended. Field salvage and unbanked components are lost. Owned gear remains.</p><div class="modal-actions">${button(
    "confirm-abandon",
    "Abandon run",
    "button danger-button",
  )}${button("close-modal", "Keep running", "button secondary")}</div></section></div>`;
}
export function recovery(): string {
  return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="eyebrow danger">SAVE RECOVERY</span><h2 id="modal-title">We found an unreadable save.</h2><p>Nothing was overwritten. Retry loading, or deliberately start a new local profile. This removes access to the unreadable save from normal play.</p><div class="modal-actions">${button(
    "retry-load",
    "Retry loading",
    "button primary",
  )}${button("confirm-reset", "Start new profile", "button secondary")}</div></section></div>`;
}
