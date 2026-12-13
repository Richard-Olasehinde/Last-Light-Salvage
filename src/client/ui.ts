import {
  componentNames,
  districtById,
  districts,
  nextOperation,
  operationById,
  operations,
} from "../content/operations";
import { devices, itemById, modules, rigs, tools } from "../content/catalog";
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
  return `<div class="shell"><header class="topbar"><button class="brand" data-action="home" aria-label="Last Light Salvage home"><span class="brand-mark">LL<span>_</span></span><span>LAST LIGHT<br><strong>SALVAGE</strong></span></button><nav aria-label="Main navigation"><button data-action="home" class="${screen === "HOME" ? "selected" : ""}">Recovery</button><button data-action="map" class="${screen === "MAP" ? "selected" : ""}">District map</button><button data-action="workshop" class="${screen === "EQUIPMENT" ? "selected" : ""}">Workshop</button></nav><div class="top-right">${eng ? '<span class="build-pill"><i></i> MILESTONE 01</span>' : ""}<button class="icon-button" data-action="settings" aria-label="Settings"><svg class="icon-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button><button class="icon-button" data-action="help" aria-label="Help">${icon("?")}</button></div></header><main id="main">${content}</main>${eng ? `<footer class="footer"><span><i></i> ${esc(persistence)}</span><span>ENGINEERING VIEW / FLOW ASSETS PENDING <b>·</b> ${esc(flags.buildId)} <b>·</b> SAVE v${save.schemaVersion}</span><span>${flags.flavor === "crazygames-full" ? "FULL / FLAGS" : flags.flavor === "crazygames-basic" ? "BASIC / NO ADS" : flags.flavor === "qa" ? "QA / NO LIVE ADS" : "LOCAL / NO ADS"}</span></footer>` : ""}<div id="toasts" class="toasts" aria-live="polite" aria-atomic="false"></div><div id="orientation" class="orientation" hidden><div class="orientation-card"><span class="eyebrow">LANDSCAPE REQUIRED</span><h2>Give the city some room.</h2><p>Rotate your device to landscape. The run is safely paused.</p><span class="rotate-symbol" aria-hidden="true"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></span></div></div></div>`;
}
export function home(save: SaveDocument): string {
  const parked = save.checkpoint;
  const next = save.lastSettledGate
    ? nextOperation(save.lastSettledGate.operationId)
    : operationById.LL01;
  const op = parked
    ? operationById[parked.operationId]
    : (next ?? operationById.LL01);
  const eng = engineeringFlavor();
  const mapIsPrimary = !!save.lastSettledGate && !next?.implemented && !parked;
  const label = parked
    ? "Continue recovery"
    : save.lastSettledGate && next?.implemented
      ? `Continue to ${next.id}`
      : save.lastSettledGate
        ? "Open district map"
        : "Start recovery";
  const homeCoach = coach(save, "home", "This is your base.", [
    ["Play", "start or continue your current job"],
    ["Map", "replay any cleared job"],
    ["Workshop", "spend scrap on rigs and tools"],
    ["Keys", "WASD drive · E hook · Space dash"],
  ]);
  return `<section class="home"><div class="home-copy"><div class="eyebrow"><i></i> CITY RECOVERY</div><h1>LAST LIGHT<br><span>SALVAGE.</span></h1><p class="lead">Tow the power. Fight the machines.<br>Decide what you can carry.</p>${homeCoach}<div class="mission-card"><div class="mission-card-top"><span>${esc(districtById[op.district].name.toUpperCase())} <b>/</b> OPERATION ${op.id.slice(-2)}</span>${eng ? `<span class="tag">${op.implemented ? "PLAYABLE" : "PLANNED"}</span>` : ""}</div><h2>${esc(op.name)} <span>${op.id}</span></h2><p>${esc(op.objective)}</p><div class="mission-meta"><span>01–02 CELLS</span><span>WREN / STARTER RIG</span><span>${op.baseScrap}+ SCRAP</span></div></div><div class="home-actions">${button(
    mapIsPrimary ? "map" : "start",
    `${label} <span>↗</span>`,
    "button primary",
  )}${mapIsPrimary ? "" : button("map", `District map <span>↗</span>`, "button secondary")}${button("workshop", `Workshop <span>↗</span>`, "button secondary")}</div><div class="home-controls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> DRIVE</span><span><kbd>E</kbd> HOOK / EXTRACT</span><span><kbd>SPACE</kbd> DASH</span></div>${
    eng && !homeCoach
      ? `<p class="engineering-note">Native collision geometry only. Production art, VFX and audio are pending Google Flow; this build is intentionally silent.</p>`
      : ""
  }</div><div class="home-visual"><div class="visual-heading"><span><i></i> FOUNDRY YARD${eng ? " / ROUTE SCHEMATIC" : ""}</span><span>01 / 05</span></div><div class="preview-wrap"><canvas id="preview-canvas" aria-label="Static engineering schematic of Foundry Yard, showing the rig, batteries, service gap and wide bypass"></canvas>${
    eng
      ? `<div class="preview-coordinate">GRID 42 × 28 M<br>TOP-DOWN / 90°</div>`
      : ""
  }<div class="preview-caption"><span class="marker teal"></span> WREN <span class="marker amber"></span> OPTIONAL CELL <span class="marker outline"></span> GATE</div></div><div class="decision"><div><span class="eyebrow">THE CARGO DECISION</span><h3>More power. Less room.</h3><p>One cell fits the tight gap. Two wake more tools, but your turns widen.</p></div><div class="decision-values"><div><strong>01</strong><span>CELL · LIGHT AND QUICK</span></div><div><strong>02</strong><span>CELLS · POWERED AND WIDE</span></div></div></div></div></section>`;
}
export function active(run: RunState, save: SaveDocument): string {
  const op = operationById[run.operationId];
  const eng = engineeringFlavor();
  const wide =
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1101px)").matches;
  const devName = (slot: "A" | "B"): string => {
    const id = slot === "A" ? run.loadout.deviceA : run.loadout.deviceB;
    if (id) return itemById[id]?.name ?? "Empty slot";
    if (run.trainingLoans) return slot === "A" ? "Sweep Drone" : "Beacon Lance";
    return "Empty slot";
  };
  const tourDone = save.preferences.hintsDismissed.includes("tour:hud");
  const tourCard = `<div class="hint tour-card" id="tour-card" data-tour="hud" ${
    tourDone ? "hidden" : ""
  }><span class="hint-index">01</span><div><strong>Know your HUD</strong><span class="tour-lines">Objective — what to do now<br>Hull — your health<br>Cargo and power — cells carried, tools running<br>Buttons — Dash dodges, Hook grabs, Drop releases. Tools fire alone.${
    wide ? "<br>Side panel — live numbers and routes" : ""
  }</span></div><button class="button primary small" data-action="dismiss-tour">Got it</button></div>`;
  return `<section class="game-layout"><div class="mission-strip"><div><span class="eyebrow">${op.id} / ${esc(districtById[op.district].name.toUpperCase())}</span><h2>${esc(op.name)}</h2></div><div class="mission-strip-right"><span class="live-dot"></span><span>RUNNING</span>${button("pause", "Pause <kbd>P</kbd>", "button small")}</div></div><div class="arena-layout"><div class="arena-wrap"><canvas id="arena-canvas" tabindex="0" aria-label="Playable top-down engineering arena. WASD to move, E to hook or extract, Q to drop, Space to dash."></canvas><div id="stick" class="stick" hidden><div id="stick-knob" class="stick-knob"></div></div><div class="hud-top"><div class="objective-hud"><span class="eyebrow">OBJECTIVE</span><strong id="objective-text">${esc(
    run.objective.text,
  )}</strong><span id="objective-progress"></span></div><div class="status-hud"><div><span>HULL</span><strong id="hp-value">${run.rig.hp} / ${run.rig.maxHp}</strong></div><div><span>CARGO</span><strong id="cargo-value">0 / 2</strong></div><div><span>POWER</span><strong id="power-value">0 / 5</strong></div></div></div><div class="hud-bottom">${tourCard}<div class="hint" id="hint"><span class="hint-index" id="hint-index">01</span><div><strong id="hint-title">Drive the rig</strong><span id="hint-text">WASD or arrows. The tool fires automatically.</span></div><button data-action="dismiss-hint" aria-label="Dismiss tutorial hint">×</button></div><div class="action-bar"><button id="dash-btn" class="action" data-action="dash"><span>↗</span><strong>Dash</strong><small>SPACE</small></button><button id="hook-btn" class="action primary-action" data-action="interact"><span>+</span><strong>Hook</strong><small>E</small></button><button id="drop-btn" class="action" data-action="drop"><span>−</span><strong>Drop rear</strong><small>Q / HOLD</small></button></div></div></div><aside class="field-panel"><div class="panel-block"><span class="eyebrow">01 / POWER</span><h3>Power is a choice.</h3><p>Each cell gives 2 power. A needs 2. B needs 3.</p><div class="device-row"><span>A / ${esc(devName("A"))}</span><strong id="device-a">OFFLINE</strong></div><div class="device-row"><span>B / ${esc(devName("B"))}</span><strong id="device-b">OFFLINE</strong></div><div class="priority"><span>PRIORITY</span><strong>${
    run.loadout.priority === "A-first" ? "A first" : "B first"
  }</strong></div>${
    run.trainingLoans ? `<p class="muted">Loan gear for LL01 only.</p>` : ""
  }</div><div class="panel-block"><span class="eyebrow">02 / CARGO WEIGHT</span><div class="stat-line"><span>Speed</span><strong id="speed-value">6.40 m/s</strong></div><div class="stat-line"><span>Steering</span><strong id="turn-value">130 ms</strong></div><div class="stat-line"><span>Dash recharge</span><strong id="dash-value">2.40 s</strong></div><p class="muted">Every cell slows you 9% and widens your turns.</p></div><div class="panel-block route-key"><span class="eyebrow">03 / EXIT ROUTES</span><div><i class="route-line amber"></i><span>Service gap <small>short / tight</small></span></div><div><i class="route-line teal"></i><span>Wide bypass <small>long / safe</small></span></div><p class="muted">Optional cell pays +70 scrap if you extract it.</p></div>${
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
    next = nextOperation(receipt.operationId),
    names = receipt.unlocks.map((id) =>
      id === "sweep-drone"
        ? "Sweep Drone"
        : (districtById[id as keyof typeof districtById]?.name ?? id),
    ),
    nextLabel =
      receipt.operationId === "LL05"
        ? "Continue to Canal Works"
        : `Continue to ${next?.id ?? ""}`;
  return `<section class="results">${coach(save, "results", "Your haul is saved.", [
    ["Haul", "scrap and parts are saved now"],
    ["Unlocks", "new gear is yours right away"],
    ["Next", "continue straight into the next job"],
  ])}<div class="result-heading"><span class="eyebrow"><i></i> EXTRACTION PAID</span><h1>${
    receipt.operationId === "LL01" ? "The yard has a pulse." : "A little more light."
  }</h1><p>${esc(op.name)} / ${esc(
    districtById[op.district].name,
  )} <b>·</b> ${receipt.firstClear ? "FIRST CLEAR" : "REPLAY"}</p></div><div class="result-grid"><article class="receipt"><div class="card-title"><span>01 / BANKED HAUL</span><span class="tag">SAVED</span></div><div class="receipt-total"><strong>+${receipt.baseScrap + receipt.optionalScrap}</strong><span>SCRAP</span></div><div class="receipt-row"><span>Operation payout</span><strong>+${receipt.baseScrap}</strong></div><div class="receipt-row"><span>Optional cargo delivered</span><strong>${
    receipt.optionalScrap ? `+${receipt.optionalScrap}` : "—"
  }</strong></div><div class="receipt-row"><span>${componentNames[receipt.component]}</span><strong>+${receipt.componentCount}</strong></div><div class="receipt-row"><span>District Trust</span><strong>${
    receipt.trust ? `+${receipt.trust}` : "—"
  }</strong></div><div class="receipt-wallet"><span>WALLET</span><strong>${save.wallet.scrap} scrap</strong></div></article><article class="receipt"><div class="card-title"><span>02 / FIELD REPORT</span><span>${receipt.cargo.length} CARGO</span></div><div class="report-line"><span>Retained</span><strong>${
    receipt.cargo.length
      ? receipt.cargo.map((x) => x.slice(-3)).join(" + ")
      : "No cargo"
  }</strong></div><div class="report-line"><span>Active time</span><strong>${Math.floor(
    receipt.activeSeconds / 60,
  )}:${String(Math.floor(receipt.activeSeconds % 60)).padStart(2, "0")}</strong></div><div class="report-line"><span>Field score</span><strong>${receipt.score}</strong></div><div class="report-line"><span>Damage taken</span><strong>${receipt.damageTaken}</strong></div><div class="report-line"><span>Perfect optional delivery</span><strong>${
    receipt.optionalPerfect ? "YES" : "—"
  }</strong></div><div class="unlock-box"><span>NEW EQUIPMENT</span><strong>${
    names.length ? names.join(", ") : "Wren + Riveter remain owned"
  }</strong><small>${
    receipt.operationId === "LL01"
      ? "Sweep Drone unlocks after LL02. Training loans are not permanent."
      : "Free unlocks are saved immediately."
  }</small></div></article></div>${
    reward
      ? `<div class="reward-card"><div><span class="eyebrow">WORKSHOP SALVAGE BONUS</span><strong>${
          reward.variant === "targeted" && reward.recipe
            ? `Enough for ${esc(itemById[reward.recipe]?.name ?? reward.recipe)}`
            : `+${reward.scrap} scrap and a ${componentNames[reward.component]}`
        }</strong></div><div class="reward-actions">${button(
          "continue",
          receipt.operationId === "LL05"
            ? "Continue to Canal Works"
            : "Continue",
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
  }<div class="result-next"><div><span class="eyebrow">NEXT OPERATION</span><h3>${
    next ? `${next.id} / ${esc(next.name)}` : "Campaign complete"
  }</h3><p>${next ? esc(next.objective) : "The network is restored."}</p></div><div class="result-actions">${button(
    "workshop",
    `Workshop <span>↗</span>`,
    "button secondary",
  )}${
    reward
      ? ""
      : next?.implemented || receipt.operationId === "LL05"
        ? button("continue", `${nextLabel} <span>↗</span>`, "button primary")
        : button("map", `District map <span>↗</span>`, "button primary")
  }</div></div></section>`;
}
export function failure(reason: string, cargo: number): string {
  return `<section class="results failure"><div class="result-heading"><span class="eyebrow danger">RIG OFFLINE / NO PAYOUT</span><h1>Power is lost. Progress isn’t.</h1><p>${esc(reason)}</p></div><article class="receipt"><div class="card-title"><span>FIELD REPORT</span><span>RUN ENDED</span></div><p>${
    cargo >= 2
      ? "The second battery slowed the turn. Try the wider gate or extract with one."
      : "Keep moving, use Dash across a warning lane, and let the Riveter fire automatically."
  }</p><p class="muted">Field cargo and unbanked components are lost. Kept chassis and unlocked gear survive.</p><div class="result-actions">${button(
    "retry",
    "Retry operation <span>↗</span>",
    "button primary",
  )}${button("home", "Return home", "button secondary")}</div></article></section>`;
}
export function map(save: SaveDocument, selected: string): string {
  const district =
    districtById[selected as keyof typeof districtById] ?? districts[0];
  const eng = engineeringFlavor();
  return `<section class="map-screen">${coach(save, "map", "How the map works.", [
    ["Districts", "clear one to open the next"],
    ["Jobs", "tap an open job to play it"],
    ["Locked", "shows the job to clear first"],
    ["Rewards", "scrap and part on every card"],
  ])}<div class="section-heading"><div><span class="eyebrow">CITY RECOVERY / 25 OPERATIONS</span><h1>Five districts.<br><span>One last light.</span></h1></div><p>Clear each district to open its Survival board and the next region. Trust is earned through play, never ads.</p></div><div class="district-tabs" role="tablist" aria-label="Districts">${districts
    .map(
      (d) =>
        `<button role="tab" aria-selected="${d.id === district.id}" data-action="district:${d.id}" class="${d.id === district.id ? "selected" : ""}"><span>0${d.index}</span>${d.name}<small>${save.districts[d.id]?.unlocked ? "OPEN" : "LOCKED"}</small></button>`,
    )
    .join("")}</div><div class="operation-list">${operations
    .filter((o) => o.district === district.id)
    .map((o) => {
      const index = operations.findIndex((x) => x.id === o.id),
        prev = operations[index - 1],
        unlocked = save.unlocks.includes(o.id),
        cleared = save.firstClearKeys.includes(o.id);
      const status = cleared
        ? "CLEARED"
        : unlocked
          ? o.implemented
            ? "PLAYABLE"
            : eng
              ? "LATER MILESTONE"
              : "COMING SOON"
          : prev
            ? `Clear ${prev.id} first`
            : "Locked";
      return `<article class="operation-card ${unlocked ? "available" : "locked"}"><div class="operation-number">${o.id.slice(-2)}</div><div><span class="eyebrow">${o.id} ${
        o.finale ? "/ DISTRICT FINALE" : ""
      }</span><h3>${esc(o.name)}</h3><p>${esc(o.objective)}</p><small>${esc(
        o.encounter,
      )}</small></div><div class="operation-reward"><strong>${o.baseScrap} scrap</strong><span>1 ${componentNames[o.component]}</span><small>${status}</small>${
        unlocked && o.implemented
          ? button(`operation:${o.id}`, `Open <span>↗</span>`, "button small")
          : ""
      }</div></article>`;
    })
    .join("")}</div></section>`;
}
export function workshop(save: SaveDocument, returnLabel: string): string {
  const equipped = save.equipped;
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
      equipped.deviceA === id ||
      equipped.deviceB === id ||
      equipped.module === id;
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
      kind === "rig" ? "R" : kind === "tool" ? "T" : kind === "device" ? "D" : "M"
    } / ${id.slice(0, 2).toUpperCase()}</span><span class="tag ${
      isEquipped ? "teal" : ""
    }">${status}</span></div><h3>${esc(name)}</h3><p>${esc(
      note,
    )}</p><div class="gear-bottom"><span>${
      cost ? `${cost} scrap` : "FREE"
    } <small>${
      unlock === "Start" ? "STARTER" : `UNLOCK ${unlock}`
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
              unlock === "Start" ? "Start" : "Clear " + unlock
            }</span>`
    }</div></article>`;
  };
  return `<section class="workshop">${coach(save, "workshop", "How the workshop works.", [
    ["Scrap", "earned from runs, spent here"],
    ["Gear", "equip what you own"],
    ["Power order", "which device gets power first"],
    ["Presets", "save three loadouts"],
  ])}<div class="section-heading"><div><span class="eyebrow">WORKSHOP / FIELD EQUIPMENT</span><h1>Make the next<br><span>run easier.</span></h1></div><div class="wallet"><span>SCRAP</span><strong>${save.wallet.scrap}</strong><small>${(
    Object.entries(save.components)
      .filter(([, n]) => n > 0)
      .map(
        ([k, n]) =>
          `${n} ${componentNames[k as keyof typeof componentNames]}`,
      )
      .join(" · ") || "No components banked yet"
  )}</small></div></div><div class="workshop-toolbar"><div><span class="eyebrow">POWER PRIORITY</span><div class="segmented">${button(
    "priority:A-first",
    "A first",
    `button small ${equipped.priority === "A-first" ? "selected" : ""}`,
  )}${button(
    "priority:B-first",
    "B first",
    `button small ${equipped.priority === "B-first" ? "selected" : ""}`,
  )}</div></div><div class="presets"><span class="eyebrow">LOADOUT PRESETS</span>${[0, 1, 2]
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
    )}</div><div class="gear-section"><h2>Rigs <span>04</span></h2><div class="gear-grid">${rigs
    .map((r) =>
      itemCard(
        r.id,
        r.name,
        `${r.hp} HP · ${r.speed} m/s · ${r.capacity} cells. ${r.note}`,
        r.cost,
        r.unlock,
        "rig",
      ),
    )
    .join("")}</div></div><div class="gear-section"><h2>Primary tools <span>06</span></h2><div class="gear-grid">${tools
    .map((t) => itemCard(t.id, t.name, t.note, t.cost, t.unlock, "tool"))
    .join("")}</div></div><div class="gear-section"><h2>Powered devices <span>05</span></h2><div class="gear-grid">${devices
    .map((d) => itemCard(d.id, d.name, d.note, d.cost, d.unlock, "device"))
    .join("")}</div></div><div class="gear-section"><h2>Workshop modules <span>05</span></h2><div class="gear-grid">${modules
    .map((m) =>
      itemCard(m.id, m.name, `${m.note} ${m.tradeoff}`, m.cost, m.unlock, "module"),
    )
    .join("")}</div></div><p class="engineering-note">Loan gear on LL01 is free for that job only. B-first: two cells wake B, one cell runs A.</p></section>`;
}
export function pause(): string {
  return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="eyebrow">RUN PARKED</span><h2 id="modal-title">Take a breath.</h2><p>Time, cargo and warnings are frozen. Your checkpoint is kept.</p><div class="modal-actions">${button(
    "resume",
    "Resume <span>↗</span>",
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
  const row = (key: string, title: string, note: string, value: boolean) =>
    `<label class="setting-row"><span><strong>${title}</strong><small>${note}</small></span><input type="checkbox" data-setting="${key}" ${
      value ? "checked" : ""
    }><span class="toggle" aria-hidden="true"></span></label>`;
  return `<div class="modal-backdrop"><section class="modal settings-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="eyebrow">SETTINGS / ACCESS</span><h2 id="modal-title">Your field setup.</h2>${row(
    "reducedMotion",
    "Reduced motion",
    "Instant state changes; system preference is also respected.",
    p.reducedMotion,
  )}${row(
    "reducedEffects",
    "Reduced effects",
    "Keep warning geometry; suppress optional effects.",
    p.reducedEffects,
  )}${row(
    "musicMuted",
    "Mute music",
    "Approved Flow music is not loaded yet.",
    p.musicMuted,
  )}${row(
    "soundMuted",
    "Mute sound",
    "Temporary silence in this engineering build.",
    p.soundMuted,
  )}${row("masterMuted", "Master mute", "Preserved across ads and host mute.", p.masterMuted)}${row(
    "leftHanded",
    "Left-handed controls",
    "Mirror touch controls only.",
    p.leftHanded,
  )}<div class="diagnostics"><strong>DIAGNOSTICS</strong><span>${esc(
    flags.buildId,
  )} · ${flags.flavor} · schema ${save.schemaVersion}</span><span>${esc(
    persistence,
  )}</span></div><div class="modal-actions">${button(
    "replay-hints",
    "Replay tutorials",
    "button secondary",
  )}${button("close-modal", "Done", "button primary")}</div></section></div>`;
}
export function help(): string {
  return `<div class="modal-backdrop"><section class="modal help-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="eyebrow">FIELD MANUAL / 01</span><h2 id="modal-title">Drive. Hook. Get out.</h2><div class="help-grid"><div><kbd>W A S D</kbd><strong>Drive</strong><p>Arrows work too. The primary tool fires automatically.</p></div><div><kbd>E</kbd><strong>Hook / Extract</strong><p>Hook within 2.2 m. Inside a ready gate, E starts a 3-second hold.</p></div><div><kbd>SPACE</kbd><strong>Dash</strong><p>0.19 s, 2.4 s base cooldown, +50% damage reduction.</p></div><div><kbd>Q</kbd><strong>Drop rear cargo</strong><p>Touch: hold Drop for 180 ms. Cargo stays where it was released.</p></div></div><p>One cell powers A. Two cells can power B when B-first is selected. A battery costs 9% speed and 10% turn response; the wide bypass is not decoration.</p><div class="modal-actions">${button(
    "close-modal",
    "Got it",
    "button primary",
  )}</div></section></div>`;
}
export function confirmAbandon(): string {
  return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="eyebrow danger">CONFIRM ABANDON</span><h2 id="modal-title">Leave the haul behind?</h2><p>The run will be marked ended. Field cargo and unbanked components are lost. Owned gear remains.</p><div class="modal-actions">${button(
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
