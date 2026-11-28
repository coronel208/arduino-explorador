// Arduino Explorador — lógica principal
const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("arduinoKids." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("arduinoKids." + k, JSON.stringify(v)); } catch {} },
};

const state = {
  mode: "experiments", exp: null, invento: null,
  comps: [], program: { setup: [], loop: [] }, activeSec: "loop",
  pins: {}, servo: {}, pressed: {}, light: {}, sounding: {},
  running: false, token: 0, speed: 1, current: null,
};

/* ---------------- Utilidades ---------------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clone = o => JSON.parse(JSON.stringify(o));
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2200); }
function say(msg) { $("#chispiMsg").textContent = msg; }

/* ---------------- Placa SVG ---------------- */
const TOP_PINS = ["AREF", "GND", 13, 12, 11, 10, 9, 8, null, 7, 6, 5, 4, 3, 2, 1, 0];
const PWM = [3, 5, 6, 9, 10, 11];
const pinPos = {};
(function layoutPins() {
  let x = 162;
  TOP_PINS.forEach(p => { if (p === null) { x += 10; return; } pinPos[p] = { x, y: 59 }; x += 17; });
  ANALOG.forEach((a, i) => pinPos[a] = { x: 318 + i * 17, y: 351 });
})();
const SLOTS = [[575, 165], [705, 165], [835, 165], [575, 320], [705, 320], [835, 320]];
const WIRE_COLORS = ["#FF6B57", "#FFC93C", "#5BC85B", "#8E6CEF", "#FF7EB6", "#3B8BFF"];

function boardSVG() {
  const p13 = state.pins[13];
  let s = `
  <rect x="20" y="40" width="440" height="330" rx="18" fill="#1E5BA8" stroke="#16467F" stroke-width="4"/>
  <rect x="0" y="85" width="78" height="62" rx="5" fill="#C9CED6" stroke="#8C949E" stroke-width="3"/>
  <rect x="10" y="97" width="58" height="38" rx="3" fill="#A6ADB7"/>
  <rect x="6" y="280" width="62" height="56" rx="8" fill="#2A2A2A"/><circle cx="37" cy="308" r="12" fill="#555"/>
  <rect x="150" y="47" width="305" height="24" rx="3" fill="#1d1d1d"/>
  <rect x="160" y="340" width="120" height="24" rx="3" fill="#1d1d1d"/>
  <rect x="306" y="340" width="110" height="24" rx="3" fill="#1d1d1d"/>
  <rect x="100" y="60" width="26" height="26" rx="4" fill="#ddd"/><circle cx="113" cy="73" r="8" fill="#E24B4A"/>
  <text x="113" y="100" font-size="9" fill="#fff" text-anchor="middle">RESET</text>
  <ellipse cx="170" cy="250" rx="22" ry="9" fill="#C9CED6" stroke="#8C949E"/>
  <rect x="225" y="245" width="210" height="52" rx="4" fill="#1b1b1b"/>
  ${Array.from({ length: 14 }, (_, i) => `<rect x="${231 + i * 14.7}" y="238" width="6" height="8" fill="#B4B2A9"/><rect x="${231 + i * 14.7}" y="296" width="6" height="8" fill="#B4B2A9"/>`).join("")}
  <text x="330" y="276" font-size="12" fill="#888" text-anchor="middle" font-family="monospace">ATMEGA328P</text>
  <circle cx="232" cy="252" r="3" fill="#444"/>
  <rect x="100" y="200" width="40" height="22" rx="3" fill="#333"/>
  <text x="300" y="160" font-size="46" font-weight="800" fill="#fff" font-style="italic" text-anchor="middle" font-family="'Baloo 2',sans-serif">UNO</text>
  <text x="300" y="190" font-size="16" fill="#fff" text-anchor="middle" letter-spacing="4">ARDUINO</text>
  <text x="300" y="120" font-size="30" fill="#fff" text-anchor="middle">∞</text>
  ${statusLed(130, 125, "L", p13 ? "#FFC93C" : "#6b5a20", p13)}
  ${statusLed(130, 150, "TX", state.running ? "#FFC93C" : "#6b5a20", false)}
  ${statusLed(130, 175, "RX", "#6b5a20", false)}
  ${statusLed(420, 120, "ON", "#5BC85B", true)}
  <text x="300" y="90" font-size="10" fill="#cfe0f5" text-anchor="middle">DIGITAL (PWM ~)</text>
  <text x="365" y="384" font-size="10" fill="#cfe0f5" text-anchor="middle">ANALOG IN</text>
  <text x="220" y="384" font-size="10" fill="#cfe0f5" text-anchor="middle">POWER</text>`;
  TOP_PINS.forEach(p => {
    if (p === null) return;
    const { x, y } = pinPos[p], on = state.pins[p];
    s += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="2" fill="${on ? "#FFE66B" : "#0b0b0b"}" ${on ? 'stroke="#FFC93C" stroke-width="3"' : ""}/>
    <text x="${x}" y="${y + 23}" font-size="${typeof p === "number" ? 10 : 7}" fill="#fff" text-anchor="middle" font-weight="700">${PWM.includes(p) ? "~" : ""}${p}</text>`;
  });
  ["IOREF", "RST", "3V3", "5V", "GND", "GND", "VIN"].forEach((l, i) => {
    const x = 170 + i * 16.5;
    s += `<rect x="${x - 5}" y="346" width="10" height="10" rx="2" fill="#0b0b0b"/><text x="${x}" y="335" font-size="6" fill="#fff" text-anchor="middle">${l}</text>`;
  });
  ANALOG.forEach(a => { const { x, y } = pinPos[a]; s += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="2" fill="#0b0b0b"/><text x="${x}" y="335" font-size="9" fill="#fff" text-anchor="middle" font-weight="700">${a}</text>`; });
  return s;
}
function statusLed(x, y, l, c, glow) {
  return `${glow ? `<circle cx="${x}" cy="${y}" r="10" fill="${c}" opacity=".45"/>` : ""}<rect x="${x - 6}" y="${y - 4}" width="12" height="8" rx="2" fill="${c}"/><text x="${x + 12}" y="${y + 4}" font-size="10" fill="#fff" font-weight="700">${l}</text>`;
}

function wiresSVG() {
  return state.comps.map((c, i) => {
    const [cx, cy] = SLOTS[i], p = pinPos[c.pin], col = WIRE_COLORS[i];
    if (!p) return "";
    const analog = typeof c.pin === "string";
    const lane = analog ? 425 - i * 5 : 8 + i * 6;
    const ex = cx - 52, ey = analog ? cy + 30 : cy - 30;
    const d = `M${p.x} ${p.y} L${p.x} ${lane} L${ex} ${lane} L${ex} ${ey} L${cx - 30} ${ey}`;
    return `<path d="${d}" fill="none" stroke="#0003" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="4.5" stroke-linejoin="round"/>
    <circle cx="${p.x}" cy="${p.y}" r="4" fill="${col}"/>`;
  }).join("");
}

function compSVG(c, i) {
  const [x, y] = SLOTS[i], on = !!state.pins[c.pin];
  let g = `<rect x="${x - 58}" y="${y - 62}" width="116" height="124" rx="16" fill="#fff" stroke="${WIRE_COLORS[i]}" stroke-width="3"/>`;
  const label = `<text x="${x}" y="${y + 52}" font-size="12" font-weight="800" fill="#22313F" text-anchor="middle">${COMPONENTS[c.type].name} · ${c.pin}</text>`;
  if (c.type === "led") {
    const col = LED_COLORS[c.color] || "#FF3B3B";
    g += `<circle cx="${x}" cy="${y - 12}" r="36" fill="${col}" opacity="${on ? .35 : 0}"/>
    <line x1="${x - 7}" y1="${y + 8}" x2="${x - 7}" y2="${y + 36}" stroke="#9aa" stroke-width="3"/><line x1="${x + 7}" y1="${y + 8}" x2="${x + 7}" y2="${y + 30}" stroke="#9aa" stroke-width="3"/>
    <rect x="${x - 18}" y="${y + 2}" width="36" height="7" rx="2" fill="${col}" opacity="${on ? 1 : .55}"/>
    <path d="M${x - 15} ${y + 3} L${x - 15} ${y - 20} A15 15 0 0 1 ${x + 15} ${y - 20} L${x + 15} ${y + 3} Z" fill="${col}" opacity="${on ? 1 : .4}" stroke="#0002" stroke-width="2"/>
    <ellipse cx="${x - 6}" cy="${y - 22}" rx="4" ry="7" fill="#fff" opacity=".6"/>`;
  } else if (c.type === "button") {
    const pr = state.pressed[c.pin];
    g += `<g class="comp" data-press="${c.pin}"><rect x="${x - 30}" y="${y - 40}" width="60" height="60" rx="6" fill="#444"/>
    ${[[-24, -34], [18, -34], [-24, 8], [18, 8]].map(([a, b2]) => `<circle cx="${x + a + 3}" cy="${y + b2 + 3}" r="3" fill="#777"/>`).join("")}
    <circle cx="${x}" cy="${y - 10}" r="${pr ? 15 : 18}" fill="${pr ? "#c93e2e" : "#FF6B57"}" stroke="#0003" stroke-width="3"/></g>
    <text x="${x}" y="${y + 36}" font-size="10" fill="#5f6b76" text-anchor="middle">${pr ? "¡presionado!" : "mantén presionado"}</text>`;
  } else if (c.type === "buzzer") {
    const snd = state.sounding[c.pin];
    g += `<circle cx="${x}" cy="${y - 10}" r="28" fill="#1d1d1d"/><circle cx="${x}" cy="${y - 10}" r="6" fill="#555"/>
    <text x="${x}" y="${y - 30}" font-size="9" fill="#888" text-anchor="middle">+</text>
    ${snd ? [12, 22].map(r => `<path d="M${x + 32} ${y - 10 - r} A${r + 10} ${r + 10} 0 0 1 ${x + 32} ${y - 10 + r}" fill="none" stroke="#FF7EB6" stroke-width="3"/><path d="M${x - 32} ${y - 10 - r} A${r + 10} ${r + 10} 0 0 0 ${x - 32} ${y - 10 + r}" fill="none" stroke="#FF7EB6" stroke-width="3"/>`).join("") + `<text x="${x}" y="${y + 34}" font-size="12" text-anchor="middle" fill="#FF7EB6" font-weight="800">♪ ${snd}</text>` : ""}`;
  } else if (c.type === "servo") {
    const deg = state.servo[c.pin] ?? 90;
    g += `<rect x="${x - 36}" y="${y - 22}" width="72" height="44" rx="6" fill="#3B8BFF"/><rect x="${x - 46}" y="${y - 6}" width="92" height="10" rx="3" fill="#2a6fd6"/>
    <g style="transition:transform .35s" transform="rotate(${deg - 90} ${x - 12} ${y - 18})"><rect x="${x - 17}" y="${y - 58}" width="10" height="44" rx="5" fill="#fff" stroke="#22313F" stroke-width="2"/></g>
    <circle cx="${x - 12}" cy="${y - 18}" r="8" fill="#fff" stroke="#22313F" stroke-width="2"/>
    <text x="${x + 20}" y="${y + 14}" font-size="11" fill="#fff" font-weight="800">${deg}°</text>`;
  } else if (c.type === "ldr") {
    const l = state.light[c.pin] ?? 90, dark = l < 40;
    g += `<rect x="${x - 58}" y="${y - 62}" width="116" height="124" rx="16" fill="${dark ? "#26215C" : "#FFF8EC"}" opacity=".9"/>
    <g class="comp" data-light="${c.pin}"><text x="${x + 26}" y="${y - 28}" font-size="26" text-anchor="middle">${dark ? "🌙" : "🌞"}</text></g>
    <circle cx="${x - 8}" cy="${y - 2}" r="20" fill="#E24B4A" stroke="#a32d2d" stroke-width="3"/>
    <path d="M${x - 20} ${y - 8} h8 v8 h8 v-8 h8 v8" fill="none" stroke="#fff" stroke-width="2.5"/>
    <text x="${x}" y="${y + 36}" font-size="10" fill="${dark ? "#fff" : "#5f6b76"}" text-anchor="middle">toca ${dark ? "la luna" : "el sol"} · luz ${l}%</text>`;
  }
  return g + label.replace('fill="#22313F"', `fill="${c.type === "ldr" && (state.light[c.pin] ?? 90) < 40 ? "#fff" : "#22313F"}"`);
}

function drawBoard() {
  const empty = !state.comps.length ? `<text x="705" y="245" font-size="16" fill="#5f6b76" text-anchor="middle">${state.mode === "free" ? "Agrega componentes abajo ⬇" : "Elige un experimento"}</text>` : "";
  $("#board").innerHTML = wiresSVG() + boardSVG() + state.comps.map(compSVG).join("") + empty;
}

$("#board").addEventListener("pointerdown", e => {
  const p = e.target.closest("[data-press]"), l = e.target.closest("[data-light]");
  if (p) { state.pressed[p.dataset.press] = true; drawBoard(); }
  if (l) { const k = l.dataset.light; state.light[k] = (state.light[k] ?? 90) < 40 ? 90 : 15; drawBoard(); }
});
window.addEventListener("pointerup", () => { if (Object.values(state.pressed).some(Boolean)) { state.pressed = {}; drawBoard(); } });

/* ---------------- Bloques ---------------- */
const OPTS = {
  pin: DIGITAL, led: DIGITAL, btn: DIGITAL, sensor: ANALOG,
  s: [0.1, 0.2, 0.3, 0.4, 0.5, 1, 2, 3], note: Object.keys(NOTES), deg: [0, 45, 90, 135, 180],
};
const TEMPLATES = {
  on: ["💡 Encender LED pin", "pin"], off: ["🌑 Apagar LED pin", "pin"], wait: ["⏳ Esperar", "s", "seg"],
  tone: ["🎵 Sonar", "note", "pin", "pin", "por", "s", "s"], servo: ["🦾 Servo pin", "pin", "a", "deg", "°"],
  ifBtn: ["🔘 Si botón", "btn", "presionado → LED", "led"], ifDark: ["🌙 Si", "sensor", "está oscuro → LED", "led"],
};

function renderPalette() {
  $("#palette").innerHTML = Object.entries(BLOCKS).map(([k, d]) => `<button class="block ${d.cls}" data-add="${k}">${d.label}</button>`).join("");
}
$("#palette").addEventListener("click", e => {
  const k = e.target.closest("[data-add]")?.dataset.add; if (!k) return;
  const params = clone(BLOCKS[k].params);
  // Sugerir el pin del componente adecuado si existe
  const find = t => state.comps.find(c => c.type === t)?.pin;
  if ((k === "on" || k === "off") && find("led") !== undefined) params.pin = find("led");
  if (k === "tone" && find("buzzer") !== undefined) params.pin = find("buzzer");
  if (k === "servo" && find("servo") !== undefined) params.pin = find("servo");
  if (k === "ifBtn") { if (find("button") !== undefined) params.btn = find("button"); if (find("led") !== undefined) params.led = find("led"); }
  if (k === "ifDark") { if (find("ldr") !== undefined) params.sensor = find("ldr"); if (find("led") !== undefined) params.led = find("led"); }
  state.program[state.activeSec].push({ type: k, params });
  renderProgram(); toast("Bloque agregado en «" + (state.activeSec === "setup" ? "Al iniciar" : "Repetir siempre") + "»");
});

document.querySelectorAll(".section").forEach(sec => sec.addEventListener("click", e => {
  if (e.target.closest(".prog-block")) return;
  state.activeSec = sec.dataset.sec;
  document.querySelectorAll(".section").forEach(s => s.classList.toggle("active", s === sec));
}));

function blockHTML(bk, sec, i) {
  const parts = TEMPLATES[bk.type].map(t => OPTS[t] && t in bk.params
    ? `<select data-k="${t}">${OPTS[t].map(o => `<option ${o == bk.params[t] ? "selected" : ""}>${o}</option>`).join("")}</select>`
    : `<span>${t}</span>`).join(" ");
  const run = state.current && state.current.sec === sec && state.current.i === i ? " running" : "";
  return `<div class="block prog-block ${BLOCKS[bk.type].cls}${run}" data-sec="${sec}" data-i="${i}">${parts}
    <span class="tools"><button data-act="up" title="Subir">⬆</button><button data-act="down" title="Bajar">⬇</button><button data-act="del" title="Borrar">✖</button></span></div>`;
}
function renderProgram() {
  ["setup", "loop"].forEach(sec => $("#" + sec + "List").innerHTML = state.program[sec].map((bk, i) => blockHTML(bk, sec, i)).join(""));
  if (!$("#code").hidden) $("#code").textContent = genCode();
  autosave();
}
document.querySelector(".program-panel").addEventListener("change", e => {
  const el = e.target.closest(".prog-block"); if (!el || !e.target.dataset.k) return;
  const bk = state.program[el.dataset.sec][+el.dataset.i], k = e.target.dataset.k, v = e.target.value;
  bk.params[k] = (k === "note" || k === "sensor") ? v : Number(v);
  renderProgram();
});
document.querySelector(".program-panel").addEventListener("click", e => {
  const act = e.target.dataset.act, el = e.target.closest(".prog-block"); if (!act || !el) return;
  const list = state.program[el.dataset.sec], i = +el.dataset.i;
  if (act === "del") list.splice(i, 1);
  if (act === "up" && i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
  if (act === "down" && i < list.length - 1) [list[i + 1], list[i]] = [list[i], list[i + 1]];
  renderProgram();
});
$("#clearBtn").onclick = () => { if (confirm("¿Borrar todos los bloques?")) { stop(); state.program = { setup: [], loop: [] }; renderProgram(); } };

/* ---------------- Código Arduino ---------------- */
function genCode() {
  const all = [...state.program.setup, ...state.program.loop];
  const outs = new Set(), ins = new Set(), servos = new Set();
  all.forEach(({ type: t, params: p }) => {
    if (t === "on" || t === "off" || t === "tone") outs.add(p.pin);
    if (t === "servo") servos.add(p.pin);
    if (t === "ifBtn") { ins.add(p.btn); outs.add(p.led); }
    if (t === "ifDark") outs.add(p.led);
  });
  const line = ({ type: t, params: p }) => ({
    on: `digitalWrite(${p.pin}, HIGH);   // encender`,
    off: `digitalWrite(${p.pin}, LOW);    // apagar`,
    wait: `delay(${Math.round(p.s * 1000)});`,
    tone: `tone(${p.pin}, ${NOTES[p.note]}, ${Math.round(p.s * 1000)}); delay(${Math.round(p.s * 1000)}); // ${p.note}`,
    servo: `servo${p.pin}.write(${p.deg});`,
    ifBtn: `if (digitalRead(${p.btn}) == HIGH) {\n    digitalWrite(${p.led}, HIGH);\n  } else {\n    digitalWrite(${p.led}, LOW);\n  }`,
    ifDark: `if (analogRead(${p.sensor}) < 400) {   // poca luz\n    digitalWrite(${p.led}, HIGH);\n  } else {\n    digitalWrite(${p.led}, LOW);\n  }`,
  })[t];
  const head = servos.size ? `#include <Servo.h>\n${[...servos].map(p => `Servo servo${p};`).join("\n")}\n\n` : "";
  const setupLines = [...[...outs].map(p => `pinMode(${p}, OUTPUT);`), ...[...ins].map(p => `pinMode(${p}, INPUT);`),
    ...[...servos].map(p => `servo${p}.attach(${p});`), ...state.program.setup.map(line)];
  return `${head}void setup() {\n${setupLines.map(l => "  " + l).join("\n")}\n}\n\nvoid loop() {\n${state.program.loop.map(l => "  " + line(l)).join("\n")}\n}`;
}
$("#codeBtn").onclick = () => { const c = $("#code"); c.hidden = !c.hidden; c.textContent = genCode(); };

/* ---------------- Simulador ---------------- */
let audio;
function beep(freq, ms) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = "square"; o.frequency.value = freq; g.gain.value = 0.06;
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + ms / 1000);
  } catch {}
}
const hasComp = (type, pin) => state.comps.some(c => c.type === type && c.pin == pin);

async function execList(sec, tok) {
  const list = state.program[sec];
  for (let i = 0; i < list.length; i++) {
    if (tok !== state.token) return;
    const { type: t, params: p } = list[i];
    state.current = { sec, i };
    let wait = 150;
    if (t === "on") state.pins[p.pin] = 1;
    if (t === "off") state.pins[p.pin] = 0;
    if (t === "wait") wait = p.s * 1000;
    if (t === "servo") { state.servo[p.pin] = p.deg; wait = 300; }
    if (t === "tone") { wait = p.s * 1000; state.sounding[p.pin] = p.note; if (hasComp("buzzer", p.pin)) beep(NOTES[p.note], wait / state.speed); }
    if (t === "ifBtn") state.pins[p.led] = state.pressed[p.btn] ? 1 : 0;
    if (t === "ifDark") state.pins[p.led] = (state.light[p.sensor] ?? 90) < 40 ? 1 : 0;
    renderProgram(); drawBoard();
    await sleep(wait / state.speed);
    if (t === "tone") { delete state.sounding[p.pin]; drawBoard(); }
  }
}
async function run() {
  if (!state.program.setup.length && !state.program.loop.length) { say("Tu programa está vacío. ¡Agrega bloques primero! 🧩"); return; }
  stop(); const tok = ++state.token; state.running = true;
  $("#runBtn").disabled = true;
  checkSuccess();
  await execList("setup", tok);
  while (tok === state.token) {
    if (!state.program.loop.length) { await sleep(200); continue; }
    await execList("loop", tok);
  }
}
function stop() {
  state.token++; state.running = false; state.current = null;
  state.pins = {}; state.sounding = {};
  $("#runBtn").disabled = false;
  renderProgram(); drawBoard();
}
$("#runBtn").onclick = run;
$("#stopBtn").onclick = () => { stop(); say("Programa detenido. ¡Puedes cambiar los bloques y volver a ejecutar!"); };
$("#speed").oninput = e => state.speed = +e.target.value;

function checkSuccess() {
  if (state.mode !== "experiments" || !state.exp) { say("¡Tu invento está funcionando! ⚡"); return; }
  const norm = p => JSON.stringify({ s: p.setup.map(x => [x.type, x.params]), l: p.loop.map(x => [x.type, x.params]) });
  if (norm(state.program) === norm(state.exp.solution)) {
    const done = store.get("done", []); if (!done.includes(state.exp.id)) { done.push(state.exp.id); store.set("done", done); }
    say("¡Lo lograste! ⭐ Misión cumplida. Ahora intenta el reto 🏆"); renderSide();
  } else say("¡Ejecutando! Mira la placa. Si no hace lo que pide la misión, revisa los pasos 🔍");
}

/* ---------------- Experimentos y modo libre ---------------- */
function renderSide() {
  const side = $("#side");
  if (state.mode === "experiments") {
    const done = store.get("done", []);
    side.innerHTML = EXPERIMENTS.map((x, i) => `<button class="exp-card ${state.exp?.id === x.id ? "active" : ""}" data-exp="${x.id}">
      <span class="ico" style="background:${x.color}">${x.icon}</span><span><small>Misión ${i + 1}</small><b>${x.title}</b>
      <span class="stars">${"★".repeat(x.stars)}${"☆".repeat(3 - x.stars)}</span> ${done.includes(x.id) ? "✅" : ""}</span></button>`).join("");
  } else {
    const inv = store.get("inventos", []);
    side.innerHTML = `<button class="btn go" id="newInv">➕ Nuevo invento</button>` + inv.map(v => `<button class="exp-card ${state.invento?.id === v.id ? "active" : ""}" data-inv="${v.id}">
      <span class="ico" style="background:#FFF1CC">🎨</span><span><b>${esc(v.name)}</b><small>${v.comps.length} componentes</small></span></button>`).join("")
      + (inv.length ? "" : `<p class="hint">Aún no tienes inventos guardados.</p>`);
  }
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

$("#side").addEventListener("click", e => {
  const x = e.target.closest("[data-exp]"), v = e.target.closest("[data-inv]");
  if (x) openExperiment(EXPERIMENTS.find(z => z.id === x.dataset.exp));
  if (v) openInvento(store.get("inventos", []).find(z => z.id === v.dataset.inv));
  if (e.target.id === "newInv") openInvento({ id: "inv" + Date.now(), name: "Mi invento", comps: [], program: { setup: [], loop: [] } });
});

function resetSim() { stop(); state.servo = {}; state.light = {}; state.pressed = {}; state.activeSec = "loop";
  document.querySelectorAll(".section").forEach(s => s.classList.toggle("active", s.dataset.sec === "loop")); }

function openExperiment(x) {
  resetSim(); state.exp = x; state.comps = clone(x.comps);
  state.program = store.get("prog." + x.id, { setup: [], loop: [] });
  $("#mission").innerHTML = `<h2>${x.icon} ${x.title}</h2><p><b>Misión:</b> ${x.goal}</p>
    <ol>${x.steps.map(s => `<li>${s}</li>`).join("")}</ol>
    <div class="challenge">🏆 <b>Reto:</b> ${x.challenge}</div>
    <div class="row"><button class="btn yellow small" id="solBtn">💡 Ver solución</button><button class="btn ghost small" id="restartBtn">🔄 Empezar de nuevo</button></div>`;
  $("#solBtn").onclick = () => { if (confirm("¿Seguro? Intenta primero tú solo 😉")) { stop(); state.program = clone(x.solution); renderProgram(); } };
  $("#restartBtn").onclick = () => { stop(); state.program = { setup: [], loop: [] }; renderProgram(); };
  $("#freeTools").innerHTML = "";
  say(`Misión: ${x.title}. Lee los pasos y arma tu programa con los bloques 🧩`);
  renderSide(); renderProgram(); drawBoard();
}

function openInvento(v) {
  resetSim(); state.invento = clone(v); state.comps = state.invento.comps; state.program = state.invento.program;
  $("#mission").innerHTML = `<h2>🎨 Mis inventos</h2><p>Agrega componentes, conéctalos a un pin y crea tu propio programa.</p>
    <div class="row"><input id="invName" value="${esc(v.name)}" maxlength="30" style="font:inherit;padding:8px 12px;border-radius:12px;border:2px solid #d5dde3">
    <button class="btn go small" id="saveInv">💾 Guardar</button><button class="btn ghost small" id="expInv">⬇ Exportar</button>
    <label class="btn ghost small">⬆ Importar<input type="file" id="impInv" accept=".json" hidden></label>
    <button class="btn stop small" id="delInv">🗑️ Eliminar</button></div>`;
  $("#saveInv").onclick = saveInvento;
  $("#expInv").onclick = () => {
    state.invento.name = $("#invName").value || "Mi invento";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state.invento, null, 2)], { type: "application/json" }));
    a.download = state.invento.name.replace(/\s+/g, "_") + ".json"; a.click();
  };
  $("#impInv").onchange = async e => {
    try { const d = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(d.comps) || !d.program) throw 0;
      d.id = "inv" + Date.now(); openInvento(d); toast("Invento importado 🎉"); } catch { toast("Ese archivo no es un invento válido"); }
  };
  $("#delInv").onclick = () => { if (!confirm("¿Eliminar este invento?")) return;
    store.set("inventos", store.get("inventos", []).filter(z => z.id !== state.invento.id)); setMode("free"); };
  renderFreeTools(); say("¡Modo inventor! Agrega componentes y crea lo que imagines 🎨");
  renderSide(); renderProgram(); drawBoard();
}
function saveInvento() {
  state.invento.name = $("#invName").value.trim() || "Mi invento";
  const inv = store.get("inventos", []).filter(z => z.id !== state.invento.id);
  inv.unshift(state.invento); store.set("inventos", inv); renderSide(); toast("Invento guardado 💾");
}
function autosave() {
  if (state.mode === "experiments" && state.exp) store.set("prog." + state.exp.id, state.program);
}

function renderFreeTools() {
  const used = state.comps.map(c => String(c.pin));
  $("#freeTools").innerHTML = `<select id="cType">${Object.entries(COMPONENTS).map(([k, c]) => `<option value="${k}">${c.icon} ${c.name}</option>`).join("")}</select>
    <select id="cPin"></select><select id="cColor">${Object.keys(LED_COLORS).map(c => `<option>${c}</option>`).join("")}</select>
    <button class="btn go small" style="margin:0" id="addComp">➕ Agregar</button>
    ${state.comps.map((c, i) => `<span class="chip" style="border:2px solid ${WIRE_COLORS[i]}">${COMPONENTS[c.type].icon} ${COMPONENTS[c.type].name} · ${c.pin}<button data-rm="${i}" title="Quitar">✖</button></span>`).join("")}`;
  const fillPins = () => {
    const t = $("#cType").value, list = COMPONENTS[t].pins === "analog" ? ANALOG : DIGITAL;
    $("#cPin").innerHTML = list.filter(p => !used.includes(String(p))).map(p => `<option>${p}</option>`).join("");
    $("#cColor").style.display = t === "led" ? "" : "none";
  };
  $("#cType").onchange = fillPins; fillPins();
  $("#addComp").onclick = () => {
    if (state.comps.length >= 6) return toast("Máximo 6 componentes");
    const t = $("#cType").value, pv = $("#cPin").value; if (!pv) return toast("No quedan pines libres");
    if (used.includes(pv)) return toast("Ese pin ya está ocupado");
    state.comps.push({ type: t, pin: COMPONENTS[t].pins === "analog" ? pv : Number(pv), ...(t === "led" ? { color: $("#cColor").value } : {}) });
    renderFreeTools(); drawBoard();
  };
  $("#freeTools").querySelectorAll("[data-rm]").forEach(bt => bt.onclick = () => { state.comps.splice(+bt.dataset.rm, 1); renderFreeTools(); drawBoard(); });
}

function setMode(m) {
  stop(); state.mode = m; state.exp = null; state.invento = null; state.comps = []; state.program = { setup: [], loop: [] };
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.view === m));
  if (m === "experiments") openExperiment(EXPERIMENTS[0]);
  else { const inv = store.get("inventos", []); openInvento(inv[0] || { id: "inv" + Date.now(), name: "Mi invento", comps: [], program: { setup: [], loop: [] } }); }
}
document.querySelectorAll(".tab").forEach(t => t.onclick = () => setMode(t.dataset.view));

/* ---------------- Tutorial obligatorio ---------------- */
const tut = { i: 0, seen: new Set(), timer: null };
function showTutorial() { tut.i = 0; tut.seen = new Set(); $("#tutorial").hidden = false; renderTut(); }
function renderTut() {
  const s = TUTORIAL[tut.i], last = tut.i === TUTORIAL.length - 1;
  $("#tutArt").style.background = s.bg;
  $("#tutArt").innerHTML = `<div style="font-size:${s.art.length > 3 ? 70 : 110}px;animation:pop .4s">${s.art}</div>`;
  $("#tutStep").textContent = `Paso ${tut.i + 1} de ${TUTORIAL.length}`;
  $("#tutTitle").textContent = s.title; $("#tutText").textContent = s.text;
  $("#tutDots").innerHTML = TUTORIAL.map((_, k) => `<span class="${k === tut.i ? "on" : tut.seen.has(k) ? "seen" : ""}"></span>`).join("");
  $("#tutPrev").style.visibility = tut.i ? "visible" : "hidden";
  const next = $("#tutNext"), label = last ? "¡A experimentar! 🚀" : "Siguiente →";
  clearInterval(tut.timer);
  if (tut.seen.has(tut.i)) { next.disabled = false; next.textContent = label; }
  else {
    let n = 4; next.disabled = true; next.textContent = `Lee con calma… ${n}`;
    tut.timer = setInterval(() => { n--; if (n <= 0) { clearInterval(tut.timer); tut.seen.add(tut.i); next.disabled = false; next.textContent = label; } else next.textContent = `Lee con calma… ${n}`; }, 1000);
  }
  setTimeout(() => next.focus(), 50);
}
$("#tutNext").onclick = () => {
  if (tut.i === TUTORIAL.length - 1) { $("#tutorial").hidden = true; store.set("tutorialDone", true); say("¡Listo! Empieza con la Misión 1: El LED que parpadea 💡"); return; }
  tut.i++; renderTut();
};
$("#tutPrev").onclick = () => { if (tut.i > 0) { tut.i--; renderTut(); } };
document.addEventListener("keydown", e => { if (!$("#tutorial").hidden && e.key === "Escape") e.preventDefault(); });
$("#helpBtn").onclick = showTutorial;

/* ---------------- Inicio ---------------- */
renderPalette();
setMode("experiments");
if (!store.get("tutorialDone", false)) showTutorial();
