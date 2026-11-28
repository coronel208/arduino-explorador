// Arduino Explorador — navegación, simulador, comprobación y tours
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("arduinoKids2." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("arduinoKids2." + k, JSON.stringify(v)); } catch {} },
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2300); }
function say(m) { $("#chispiMsg").textContent = m; }
const doneList = () => store.get("done", []);
const toursDone = () => store.get("tours", []);
const level2Open = () => doneList().filter(id => !EXPERIMENTS.find(x => x.id === id)?.level).length >= UNLOCK_LEVEL2;

const state = {
  view: "home", mode: "experiments", exp: null, invento: null, comps: [],
  pins: {}, servo: {}, pressed: {}, light: {}, sounding: {},
  running: false, token: 0, speed: 1, lastCheckOk: null,
};

/* ======================= Navegación ======================= */
const STEPS = ["board", "sim", "project"];
const STEP_NAME = { board: "1. Conoce la tarjeta", sim: "2. Cómo funciona el simulador", project: "3. Tu primer proyecto guiado" };
const nextStep = () => STEPS.find(k => !toursDone().includes(k));
const labOpen = () => !nextStep();
function lockedMsg() {
  const k = nextStep();
  modal("🔒 ¡Todavía no!", `<p style="font-size:18px">Antes de entrar al laboratorio tienes que completar los 3 pasos del camino del inventor.</p><p style="font-size:18px">Te falta: <b>${STEP_NAME[k]}</b></p>`, [[`Ir a ${STEP_NAME[k]} →`, "go", () => startTour(k)]]);
}
function go(view, force) {
  if (view === "lab" && !labOpen() && !force) { if (state.view !== "home") go("home"); lockedMsg(); return; }
  state.view = view;
  if (location.hash !== "#/" + view) history.replaceState(null, "", "#/" + view);
  $$(".nav [data-go=lab]").forEach(b => b.textContent = labOpen() ? "🧪 Laboratorio" : "🔒 Laboratorio");
  $$(".view").forEach(v => v.hidden = v.id !== "view-" + view);
  $$(".nav [data-go]").forEach(b => b.classList.toggle("on", b.dataset.go === view));
  if (view === "home") renderHome();
  if (view === "lab") { if (!ws) initBlockly(); else Blockly.svgResize(ws); if (!state.exp && !state.invento) setMode("experiments"); }
  if (view !== "lab") stop();
  window.scrollTo(0, 0);
}
document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) go(g.dataset.go); });

/* ======================= Inicio ======================= */
function renderHome() {
  const done = doneList(), tours = toursDone(), total = EXPERIMENTS.length;
  $("#heroImg").src = PHOTOS.uno3d.src;
  const pct = Math.round((done.length + tours.filter(t => ["board", "sim", "project"].includes(t)).length) / (total + 3) * 100);
  $("#homeBar").style.width = pct + "%"; $("#homeProg").textContent = `Tu progreso: ${pct}%`;
  const lv1 = EXPERIMENTS.filter(x => !x.level), lv2 = EXPERIMENTS.filter(x => x.level === 2);
  const cards = [
    { n: "Paso 1", ic: "🔌", bg: "#E6F1FB", t: "Conoce la tarjeta", p: "Descubre las partes de un Arduino UNO real con fotos.", go: "Ver recorrido →", act: "tour:board", done: tours.includes("board") },
    { n: "Paso 2", ic: "🕹️", bg: "#EEEDFE", t: "Cómo funciona el simulador", p: "Aprende a usar los bloques, la tarjeta y los botones.", go: "Ver tutorial →", act: "tour:sim", done: tours.includes("sim"), locked: !tours.includes("board") },
    { n: "Paso 3", ic: "🚀", bg: "#E1F5EE", t: "Tu primer proyecto guiado", p: "Haz parpadear un LED paso a paso con Chispi.", go: "Empezar →", act: "tour:project", done: tours.includes("project"), locked: !tours.includes("sim") },
    { n: `${lv1.filter(x => done.includes(x.id)).length}/${lv1.length}`, ic: "🧪", bg: "#FFE3E0", t: "Misiones", p: "Semáforos, alarmas, música y robots. ¡Comprueba si lo lograste!", go: labOpen() ? "Ir a las misiones →" : "🔒 Termina los 3 pasos", act: "missions", locked: !labOpen() },
    { n: level2Open() ? `${lv2.filter(x => done.includes(x.id)).length}/${lv2.length}` : "🔒", ic: "📦", bg: "#FFF1CC", t: "Nivel 2: Variables", p: level2Open() ? "Aprende a guardar números en cajitas con nombre." : `Se abre al completar ${UNLOCK_LEVEL2} misiones.`, go: level2Open() ? "Aprender variables →" : "Bloqueado", act: "level2", locked: !labOpen() || !level2Open() },
    { n: "Libre", ic: "🎨", bg: "#FBEAF0", t: "Mis inventos", p: "Elige tus componentes y crea lo que imagines.", go: labOpen() ? "Crear →" : "🔒 Termina los 3 pasos", act: "free", locked: !labOpen() },
  ];
  $("#homeCards").innerHTML = cards.map(c => `<button class="card ${c.done ? "done" : ""} ${c.locked ? "locked" : ""}" data-act="${c.act}">
    <span class="num">${c.n}</span><span class="ic" style="background:${c.bg}">${c.ic}</span><h3>${c.t}</h3><p>${c.p}</p><span class="go-txt">${c.go}</span></button>`).join("");
  $("#credits").innerHTML = "Fotos reales de Wikimedia Commons: " + Object.values(PHOTOS).map(p => `<a href="${p.page}" target="_blank" rel="noopener">${esc(p.author)} (${p.lic})</a>`).join(" · ");
}
$("#homeCards").addEventListener("click", e => {
  const a = e.target.closest("[data-act]")?.dataset.act; if (!a) return;
  if (a.startsWith("tour:") && STEPS.indexOf(a.slice(5)) > STEPS.indexOf(nextStep() ?? "project")) return toast(`Primero completa: ${STEP_NAME[nextStep()]} 🔒`);
  if (!a.startsWith("tour:") && !labOpen()) return lockedMsg();
  if (a.startsWith("tour:")) startTour(a.slice(5));
  if (a === "missions") { go("lab"); setMode("experiments"); }
  if (a === "free") { go("lab"); setMode("free"); }
  if (a === "level2") { if (!level2Open()) return toast(`Completa ${UNLOCK_LEVEL2} misiones primero 🔒`); go("lab"); setMode("experiments"); openMission("contador"); }
});

/* ======================= La tarjeta ======================= */
function renderArduino(sel) {
  $("#partsPhoto").innerHTML = `<img src="${PHOTOS.uno.src}" alt="Tarjeta Arduino UNO real">` +
    PARTS.map((p, i) => `<button class="hotspot ${sel === p.id ? "on" : ""}" data-part="${p.id}" style="left:${p.x}%;top:${p.y}%" title="${p.name}">${i + 1}</button>`).join("");
  const p = PARTS.find(x => x.id === sel);
  $("#partInfo").innerHTML = p
    ? `<div class="big">${p.icon}</div><h2>${p.name}</h2><p>${p.text}</p><div class="part-list">${PARTS.map((q, i) => `<button data-part="${q.id}">${i + 1}. ${q.name}</button>`).join("")}</div>`
    : `<div class="big">🔍</div><h2>Explora la tarjeta</h2><p>Esta es una foto de un Arduino UNO de verdad. Toca los círculos con números o presiona «Recorrido guiado».</p><div class="part-list">${PARTS.map((q, i) => `<button data-part="${q.id}">${i + 1}. ${q.name}</button>`).join("")}</div>`;
  $("#compGallery").innerHTML = Object.values(COMPONENTS).map(c => `<div class="comp-card"><div class="ph">${c.photo ? `<img src="${PHOTOS[c.photo].src}" alt="${c.name} real">` : c.icon}</div><h3>${c.icon} ${c.name}</h3><p>${c.info}</p></div>`).join("");
}
$("#view-arduino").addEventListener("click", e => { const p = e.target.closest("[data-part]"); if (p) renderArduino(p.dataset.part); });
$("#boardTourBtn").onclick = () => startTour("board");

/* ======================= Tarjeta del simulador (foto real) ======================= */
const IMG_Y = 40;
const pinPos = {};
[13, 12, 11, 10, 9, 8].forEach((p, i) => pinPos[p] = { x: 465 + i * 31.5, y: IMG_Y + 36 });
[7, 6, 5, 4, 3, 2, 1, 0].forEach((p, i) => pinPos[p] = { x: 676 + i * 31.5, y: IMG_Y + 36 });
ANALOG.forEach((a, i) => pinPos[a] = { x: 745 + i * 32, y: IMG_Y + 643 });
const L_LED = { x: 425, y: IMG_Y + 176 };
const SLOTS = [[1095, 140], [1330, 140], [1095, 405], [1330, 405], [1095, 670], [1330, 670]];
const K = 1.3, scaleAt = (cx, cy, inner) => `<g transform="translate(${cx} ${cy}) scale(${K}) translate(${-cx} ${-cy})">${inner}</g>`;
const WIRE = ["#FF6B57", "#FFC93C", "#5BC85B", "#8E6CEF", "#FF7EB6", "#3B8BFF"];

function drawStatic() {
  let s = `<defs><radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="currentColor" stop-opacity=".8"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
    <clipPath id="clipBoard"><rect x="0" y="${IMG_Y}" width="960" height="685" rx="22"/></clipPath></defs>
    <image href="${PHOTOS.uno.src}" x="0" y="${IMG_Y}" width="960" height="685" clip-path="url(#clipBoard)"/>`;
  state.comps.forEach((c, i) => {
    const [cx, cy] = SLOTS[i], p = pinPos[c.pin], col = WIRE[i]; if (!p) return;
    const analog = typeof c.pin === "string", lane = analog ? 800 - i * 5 : 8 + i * 5, vx = cx - 75 * K - 12 - i * 2, ey = cy - 40;
    const d = `M${p.x} ${p.y} V${lane} H${vx} V${ey} H${cx - 75 * K}`;
    s += `<path d="${d}" fill="none" stroke="#0004" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="6.5" stroke-linejoin="round"/>
      <circle cx="${p.x}" cy="${p.y}" r="8" fill="${col}" stroke="#fff" stroke-width="2"/>`;
  });
  let out = "";
  state.comps.forEach((c, i) => {
    const [cx, cy] = SLOTS[i], info = COMPONENTS[c.type];
    let s = "";
    s += `<rect x="${cx - 75}" y="${cy - 100}" width="150" height="200" rx="20" fill="#fff" stroke="${WIRE[i]}" stroke-width="5"/>
      <clipPath id="cp${i}"><rect x="${cx - 65}" y="${cy - 90}" width="130" height="135" rx="14"/></clipPath>`;
    if (info.photo) {
      const f = c.type === "led" ? `filter:hue-rotate(${LED_COLORS[c.color]?.hue || 0}deg) saturate(1.2)` : "";
      s += `<rect x="${cx - 65}" y="${cy - 90}" width="130" height="135" rx="14" fill="#f4f1ea"/><image href="${PHOTOS[info.photo].src}" x="${cx - 65}" y="${cy - 90}" width="130" height="135" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp${i})" style="${f}"/>`;
    }
    s += `<text x="${cx}" y="${cy + 68}" font-size="19" font-weight="800" fill="#22313F" text-anchor="middle" font-family="Nunito">${info.name}${c.type === "led" ? " " + c.color : ""}</text>
      <text x="${cx}" y="${cy + 90}" font-size="17" font-weight="800" fill="${WIRE[i]}" text-anchor="middle" font-family="Nunito">pin ${c.pin}</text>`;
    out += scaleAt(cx, cy, s);
  });
  s += out;
  if (!state.comps.length) s += `<text x="1210" y="380" font-size="26" fill="#5f6b76" text-anchor="middle" font-family="Nunito" font-weight="800">${state.mode === "free" ? "Agrega componentes ⬇" : ""}</text>`;
  $("#board").innerHTML = s + `<g id="dyn"></g>`;
  drawDyn();
}
function drawDyn() {
  const g = $("#dyn"); if (!g) return;
  let s = "";
  Object.entries(state.pins).forEach(([p, v]) => { const q = pinPos[p]; if (v && q) s += `<circle cx="${q.x}" cy="${q.y}" r="15" fill="#FFE66B" opacity=".9" stroke="#FFB703" stroke-width="4"/>`; });
  if (state.pins[13]) s += `<circle cx="${L_LED.x}" cy="${L_LED.y}" r="30" fill="#FFC93C" opacity=".35"/><circle cx="${L_LED.x}" cy="${L_LED.y}" r="11" fill="#FFE66B" stroke="#FFB703" stroke-width="3"/>`;
  const pre = s; s = ""; let out = "";
  state.comps.forEach((c, i) => {
    const [cx, cy] = SLOTS[i], on = !!state.pins[c.pin];
    s = "";
    if (c.type === "led") {
      const col = LED_COLORS[c.color]?.c || "#f33";
      s += on ? `<circle cx="${cx}" cy="${cy - 40}" r="80" fill="url(#glow)" style="color:${col};mix-blend-mode:screen"/>
        <rect x="${cx - 52}" y="${cy + 22}" width="104" height="24" rx="12" fill="${col}"/><text x="${cx}" y="${cy + 39}" font-size="14" font-weight="800" fill="#fff" text-anchor="middle" font-family="Nunito">ENCENDIDO</text>`
        : `<rect x="${cx - 65}" y="${cy - 90}" width="130" height="135" rx="14" fill="#22313F" opacity=".38"/>`;
    }
    if (c.type === "button") {
      const pr = state.pressed[c.pin];
      s += `<g class="comp" data-press="${c.pin}"><rect x="${cx - 65}" y="${cy - 90}" width="130" height="135" rx="14" fill="#f4f1ea"/>
        ${[[-46, -70], [36, -70], [-46, 14], [36, 14]].map(([a, b]) => `<rect x="${cx + a}" y="${cy + b}" width="10" height="20" fill="#B4B2A9"/>`).join("")}
        <rect x="${cx - 42}" y="${cy - 72}" width="84" height="84" rx="8" fill="#2b2b2b"/><circle cx="${cx}" cy="${cy - 30}" r="${pr ? 25 : 29}" fill="${pr ? "#B42F22" : "#E24B4A"}" stroke="#111" stroke-width="5"/>
        <circle cx="${cx - 9}" cy="${cy - 40}" r="7" fill="#fff" opacity="${pr ? .2 : .45}"/></g>
        <text x="${cx}" y="${cy + 38}" font-size="13" fill="#5f6b76" text-anchor="middle" font-family="Nunito" font-weight="800">${pr ? "¡presionado!" : "mantén presionado"}</text>`;
    }
    if (c.type === "buzzer" && state.sounding[c.pin]) {
      s += [22, 40].map(r => `<path d="M${cx + 70} ${cy - 22 - r} a${r + 8} ${r + 8} 0 0 1 0 ${2 * r}" fill="none" stroke="#E5559A" stroke-width="5"/><path d="M${cx - 70} ${cy - 22 - r} a${r + 8} ${r + 8} 0 0 0 0 ${2 * r}" fill="none" stroke="#E5559A" stroke-width="5"/>`).join("")
        + `<rect x="${cx - 40}" y="${cy + 18}" width="80" height="26" rx="13" fill="#E5559A"/><text x="${cx}" y="${cy + 37}" font-size="16" font-weight="800" fill="#fff" text-anchor="middle" font-family="Nunito">♪ ${state.sounding[c.pin]}</text>`;
    }
    if (c.type === "servo") {
      const deg = state.servo[c.pin] ?? 90, a = (180 - deg) * Math.PI / 180, gx = cx + 30, gy = cy + 32;
      s += `<path d="M${gx - 32} ${gy} A32 32 0 0 1 ${gx + 32} ${gy} Z" fill="#fff" stroke="#3B7DD8" stroke-width="3"/>
        <line x1="${gx}" y1="${gy}" x2="${gx + 28 * Math.cos(a)}" y2="${gy - 28 * Math.sin(a)}" stroke="#E24B4A" stroke-width="6" stroke-linecap="round" style="transition:all .3s"/>
        <circle cx="${gx}" cy="${gy}" r="5" fill="#22313F"/><rect x="${cx - 66}" y="${cy + 14}" width="58" height="26" rx="13" fill="#3B7DD8"/><text x="${cx - 37}" y="${cy + 33}" font-size="15" font-weight="800" fill="#fff" text-anchor="middle" font-family="Nunito">${deg}°</text>`;
    }
    if (c.type === "ldr") {
      const l = state.light[c.pin] ?? 90, isDark = l < 40;
      s += `${isDark ? `<rect x="${cx - 65}" y="${cy - 90}" width="130" height="135" rx="14" fill="#1a1550" opacity=".6"/>` : ""}
        <g class="comp" data-light="${c.pin}"><circle cx="${cx + 42}" cy="${cy - 66}" r="26" fill="${isDark ? "#26215C" : "#FFF1CC"}" stroke="#fff" stroke-width="4"/>
        <text x="${cx + 42}" y="${cy - 56}" font-size="28" text-anchor="middle">${isDark ? "🌙" : "🌞"}</text></g>
        <rect x="${cx - 60}" y="${cy + 16}" width="78" height="26" rx="13" fill="${isDark ? "#26215C" : "#F29E26"}"/><text x="${cx - 21}" y="${cy + 34}" font-size="14" font-weight="800" fill="#fff" text-anchor="middle" font-family="Nunito">luz ${l}%</text>`;
    }
    out += scaleAt(cx, cy, s);
  });
  g.innerHTML = pre + out;
}
$("#board").addEventListener("pointerdown", e => {
  const p = e.target.closest("[data-press]"), l = e.target.closest("[data-light]");
  if (p) { state.pressed[p.dataset.press] = true; drawDyn(); }
  if (l) { const k = l.dataset.light; state.light[k] = (state.light[k] ?? 90) < 40 ? 90 : 15; drawDyn(); }
});
window.addEventListener("pointerup", () => { if (Object.values(state.pressed).some(Boolean)) { state.pressed = {}; drawDyn(); } });

/* ======================= Blockly ======================= */
let ws = null, loading = false;
function initBlockly() {
  ws = Blockly.inject("blockly", {
    toolbox: TOOLBOX, theme: KIDS_THEME, renderer: "zelos", media: "https://unpkg.com/blockly@10.4.3/media/", trashcan: true, sounds: true,
    zoom: { controls: true, wheel: true, startScale: 1, maxScale: 1.6, minScale: 0.4 },
    grid: { spacing: 28, length: 3, colour: "#EFE6D2", snap: true }, move: { scrollbars: true, drag: true, wheel: false },
  });
  ws.addChangeListener(e => {
    if (loading || e.isUiEvent) return;
    saveCurrent();
  });
  new ResizeObserver(() => Blockly.svgResize(ws)).observe($("#blockly"));
}
function loadProgram(json) {
  loading = true; ws.clear();
  try { Blockly.serialization.workspaces.load(clone(json), ws); } catch { Blockly.serialization.workspaces.load(program(), ws); }
  ["arduino_setup", "arduino_loop"].forEach((t, i) => { if (!ws.getTopBlocks().some(b => b.type === t)) { const b = ws.newBlock(t); b.initSvg(); b.render(); b.moveBy(30, 30 + i * 200); } });
  ws.cleanUp(); ws.scrollCenter(); loading = false;
}
const saveProgram = () => Blockly.serialization.workspaces.save(ws);
function saveCurrent() {
  if (state.mode === "experiments" && state.exp) store.set("prog." + state.exp.id, saveProgram());
  if (state.mode === "free" && state.invento) { state.invento.program = saveProgram(); store.set("draftInvento", state.invento); }
}

/* ======================= Ejecución ======================= */
const STOP = { stop: true };
let audio;
function beep(freq, ms) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = "square"; o.frequency.value = freq; g.gain.value = 0.05;
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + ms / 1000);
  } catch {}
}
function liveApi(tok) {
  const alive = () => { if (tok !== state.token) throw STOP; };
  const pause = async ms => { await sleep(Math.max(0, ms) / state.speed); alive(); };
  return {
    stopped: () => tok !== state.token,
    hl: async id => { alive(); ws.highlightBlock(id); await pause(110); },
    tick: async () => { alive(); await sleep(16); },
    on: async p => { state.pins[p] = 1; drawDyn(); },
    off: async p => { state.pins[p] = 0; drawDyn(); },
    wait: async s => pause(s * 1000),
    tone: async (n, p, s) => { state.sounding[p] = n; drawDyn(); if (state.comps.some(c => c.type === "buzzer" && c.pin == p)) beep(NOTES[n], s * 1000 / state.speed); await pause(s * 1000); delete state.sounding[p]; drawDyn(); },
    servo: async (p, d) => { state.servo[p] = Math.max(0, Math.min(180, Math.round(d))); drawDyn(); await pause(150); },
    btn: p => !!state.pressed[p], dark: s => (state.light[s] ?? 90) < 40, light: s => state.light[s] ?? 90,
  };
}
async function run() {
  if (!ws) return;
  const prog = compileProgram(ws);
  if (prog.empty) return say("Tu programa está vacío. ¡Arrastra bloques dentro de «Al iniciar» o «Repetir siempre»! 🧩");
  stop(); const tok = ++state.token; state.running = true; $("#runBtn").disabled = true;
  say(state.mode === "free" ? "¡Tu invento está funcionando! ⚡" : "¡Ejecutando! Cuando termines, toca ✅ Comprobar.");
  try { await prog.fn(liveApi(tok)); }
  catch (err) { if (err !== STOP) { console.error(err); say("Ups, algo no funcionó. Revisa que todos los huecos de los bloques estén llenos 🔧"); } }
  if (tok === state.token) stop();
}
function stop() {
  state.token++; state.running = false; state.pins = {}; state.sounding = {};
  if (ws) ws.highlightBlock(null);
  $("#runBtn").disabled = false; drawDyn();
}
$("#runBtn").onclick = run;
$("#stopBtn").onclick = () => { stop(); say("Programa detenido. Cambia tus bloques y vuelve a probar."); };
$("#speed").oninput = e => state.speed = +e.target.value;
$("#codeBtn").onclick = () => modal("💻 Tu programa en código Arduino", `<p class="hint">Así se escribe tu programa en el lenguaje real del Arduino:</p><pre class="code">${esc(arduinoCode(ws))}</pre>`);

/* ---------- Simulación de prueba (tiempo virtual) para Comprobar ---------- */
async function simulate(test) {
  const ev = [], pins = {}, inRange = (r, t) => (r || []).some(([a, b]) => t >= a && t < b);
  let t = 0, steps = 0;
  const DONE = { done: true };
  const adv = d => { t += d; if (t > test.time || ++steps > 300000) throw DONE; };
  const rec = (p, v) => { ev.push({ t, k: "pin", pin: p, v, prev: pins[p] || 0 }); pins[p] = v; };
  const api = {
    stopped: () => false, hl: async () => adv(0.0005), tick: async () => adv(0.001),
    on: async p => rec(p, 1), off: async p => rec(p, 0), wait: async s => adv(Math.max(0, s)),
    tone: async (n, p, s) => { ev.push({ t, k: "tone", pin: p, note: n }); adv(Math.max(0, s)); },
    servo: async (p, d) => { ev.push({ t, k: "servo", pin: p, deg: d }); adv(0.001); },
    btn: p => inRange(test.btn?.[p], t), dark: s => inRange(test.dark?.[s], t), light: s => inRange(test.dark?.[s], t) ? 10 : 90,
  };
  try { await compileProgram(ws).fn(api); } catch (e) { if (e !== DONE) return { ev, error: true }; }
  return { ev };
}
async function checkMission() {
  const x = state.exp; if (!x) return;
  stop();
  if (compileProgram(ws).empty) return modal("🤔 Aún no hay programa", "<p>Arrastra bloques dentro de «Al iniciar» o «Repetir siempre» y luego comprueba.</p>");
  const { ev, error } = await simulate(x.test);
  if (error) return modal("🔧 Hay un bloque incompleto", "<p>Revisa que todos los huecos de los bloques tengan algo encajado.</p>");
  const res = x.check(ev, ws), ok = res.filter(r => r[0]).length, all = ok === res.length;
  const body = `<div class="score">${"⭐".repeat(Math.max(1, Math.round(ok / res.length * 3)))}</div>
    <ul class="result">${res.map(([good, msg, hint]) => `<li class="${good ? "ok" : "bad"}">${good ? "✅" : "❌"} ${msg}${good ? "" : `<small>💡 ${hint}</small>`}</li>`).join("")}</ul>
    ${all ? `<div class="challenge">🏆 <b>Reto extra:</b> ${x.challenge}</div>` : ""}`;
  if (all) {
    const d = doneList(); if (!d.includes(x.id)) { d.push(x.id); store.set("done", d); }
    state.lastCheckOk = x.id; say("¡Misión cumplida! ⭐ Eres un gran inventor."); renderLabbar();
  } else say(`Vas bien: ${ok} de ${res.length}. Lee las pistas 💡 y arréglalo.`);
  const next = EXPERIMENTS[EXPERIMENTS.indexOf(x) + 1];
  modal(all ? "🎉 ¡Lo lograste!" : "🔍 Casi lo tienes", body, all && next && (!next.level || level2Open()) ? [["Siguiente misión →", "go", () => openMission(next.id)]] : []);
}

/* ======================= Laboratorio ======================= */
function setMode(m) {
  stop(); state.mode = m; state.exp = null; state.invento = null;
  $$(".mode-switch button").forEach(b => b.classList.toggle("on", b.dataset.mode === m));
  if (!ws) initBlockly();
  if (m === "experiments") openMission(store.get("lastMission", "blink"));
  else openInvento(store.get("draftInvento", null) || newInvento());
}
$$(".mode-switch button").forEach(b => b.onclick = () => setMode(b.dataset.mode));

function resetSim() { stop(); state.servo = {}; state.light = {}; state.pressed = {}; }
function openMission(id, fresh) {
  let x = EXPERIMENTS.find(e => e.id === id) || EXPERIMENTS[0];
  if (x.level === 2 && !level2Open()) { toast(`Se abre al completar ${UNLOCK_LEVEL2} misiones 🔒`); x = EXPERIMENTS[0]; }
  if (state.mode !== "experiments") { state.mode = "experiments"; $$(".mode-switch button").forEach(b => b.classList.toggle("on", b.dataset.mode === "experiments")); }
  resetSim(); state.exp = x; state.invento = null; state.comps = clone(x.comps); store.set("lastMission", x.id);
  loadProgram(fresh ? program() : store.get("prog." + x.id, program()));
  renderLabbar(); $("#freeTools").innerHTML = ""; drawStatic();
  say(`Misión: ${x.title}. Toca 📋 Pasos si necesitas ayuda.`);
  if (x.level === 2 && !toursDone().includes("variables")) setTimeout(() => startTour("variables"), 300);
}
function renderLabbar() {
  if (state.mode === "experiments") {
    const d = doneList(), open2 = level2Open(), x = state.exp;
    const opt = e => `<option value="${e.id}" ${e.id === x.id ? "selected" : ""} ${e.level === 2 && !open2 ? "disabled" : ""}>${d.includes(e.id) ? "✅" : e.level === 2 && !open2 ? "🔒" : e.icon} ${e.title}</option>`;
    $("#missionPick").innerHTML = `<select id="missionSel" aria-label="Misión"><optgroup label="Nivel 1">${EXPERIMENTS.filter(e => !e.level).map(opt).join("")}</optgroup>
      <optgroup label="Nivel 2 · Variables${open2 ? "" : " 🔒"}">${EXPERIMENTS.filter(e => e.level === 2).map(opt).join("")}</optgroup></select><span class="goal">${x.goal}</span>`;
    $("#missionSel").onchange = e => openMission(e.target.value);
    $("#labActions").innerHTML = `<button class="btn yellow sm" id="stepsBtn">📋 Pasos</button><button class="btn go sm" id="checkBtn">✅ Comprobar</button>
      <button class="btn ghost sm" id="solBtn">💡 Solución</button><button class="btn ghost sm" id="resetBtn">🔄 Reiniciar</button>`;
    $("#stepsBtn").onclick = showSteps; $("#checkBtn").onclick = checkMission;
    $("#solBtn").onclick = () => modal("💡 ¿Ver la solución?", "<p>Intenta primero tú solo. Si de verdad lo necesitas, puedes cargar la solución.</p>", [["Sí, mostrarla", "yellow", () => { stop(); loadProgram(x.solution()); saveCurrent(); }]]);
    $("#resetBtn").onclick = () => modal("🔄 ¿Empezar de nuevo?", "<p>Se borrarán los bloques de esta misión.</p>", [["Sí, borrar", "stop", () => { stop(); loadProgram(program()); saveCurrent(); }]]);
  } else {
    const inv = store.get("inventos", []);
    $("#missionPick").innerHTML = `<input id="invName" value="${esc(state.invento.name)}" maxlength="30" aria-label="Nombre del invento">
      ${inv.length ? `<select id="invSel" aria-label="Mis inventos guardados"><option value="">📂 Abrir guardado…</option>${inv.map(v => `<option value="${v.id}">${esc(v.name)}</option>`).join("")}</select>` : ""}`;
    $("#invName").oninput = e => { state.invento.name = e.target.value; saveCurrent(); };
    if ($("#invSel")) $("#invSel").onchange = e => { const v = inv.find(z => z.id === e.target.value); if (v) openInvento(v); };
    $("#labActions").innerHTML = `<button class="btn go sm" id="saveInv">💾 Guardar</button><button class="btn ghost sm" id="newInv">➕ Nuevo</button>
      <button class="btn ghost sm" id="expInv">⬇ Exportar</button><label class="btn ghost sm">⬆ Importar<input type="file" id="impInv" accept=".json" hidden></label>
      <button class="btn ghost sm" id="delInv">🗑️</button>`;
    $("#saveInv").onclick = () => { saveCurrent(); const l = store.get("inventos", []).filter(z => z.id !== state.invento.id); l.unshift(clone(state.invento)); store.set("inventos", l); renderLabbar(); toast("Invento guardado 💾"); };
    $("#newInv").onclick = () => openInvento(newInvento());
    $("#expInv").onclick = () => { saveCurrent(); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(state.invento, null, 2)], { type: "application/json" })); a.download = (state.invento.name || "invento").replace(/\s+/g, "_") + ".json"; a.click(); };
    $("#impInv").onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(d.comps) || !d.program) throw 0; d.id = "inv" + Date.now(); openInvento(d); toast("Invento importado 🎉"); } catch { toast("Ese archivo no es un invento válido"); } };
    $("#delInv").onclick = () => modal("🗑️ ¿Eliminar este invento?", "<p>Se borrará de tus inventos guardados.</p>", [["Eliminar", "stop", () => { store.set("inventos", store.get("inventos", []).filter(z => z.id !== state.invento.id)); openInvento(newInvento()); }]]);
  }
}
function showSteps() {
  const x = state.exp;
  modal(`${x.icon} ${x.title}`, `<p><b>Misión:</b> ${x.goal}</p><ol>${x.steps.map(s => `<li>${s}</li>`).join("")}</ol><div class="challenge">🏆 <b>Reto:</b> ${x.challenge}</div>`);
}
const newInvento = () => ({ id: "inv" + Date.now(), name: "Mi invento", comps: [], program: program() });
function openInvento(v) {
  resetSim(); state.mode = "free"; state.exp = null; state.invento = clone(v); state.comps = state.invento.comps;
  $$(".mode-switch button").forEach(b => b.classList.toggle("on", b.dataset.mode === "free"));
  loadProgram(state.invento.program); renderLabbar(); renderFreeTools(); drawStatic(); saveCurrent();
  say("¡Modo inventor! Agrega componentes abajo y crea lo que imagines 🎨");
}
function renderFreeTools() {
  const used = state.comps.map(c => String(c.pin));
  $("#freeTools").innerHTML = `<select id="cType" aria-label="Componente">${Object.entries(COMPONENTS).map(([k, c]) => `<option value="${k}">${c.icon} ${c.name}</option>`).join("")}</select>
    <select id="cPin" aria-label="Pin"></select><select id="cColor" aria-label="Color">${Object.keys(LED_COLORS).map(c => `<option>${c}</option>`).join("")}</select>
    <button class="btn go sm" id="addComp">➕ Agregar</button>
    ${state.comps.map((c, i) => `<span class="chip" style="border:2px solid ${WIRE[i]}">${COMPONENTS[c.type].icon} ${c.pin}<button data-rm="${i}" title="Quitar">✖</button></span>`).join("")}`;
  const fill = () => { const t = $("#cType").value; $("#cPin").innerHTML = (COMPONENTS[t].pins === "analog" ? ANALOG : DIGITAL).filter(p => !used.includes(String(p))).map(p => `<option>${p}</option>`).join(""); $("#cColor").style.display = t === "led" ? "" : "none"; };
  $("#cType").onchange = fill; fill();
  $("#addComp").onclick = () => {
    if (state.comps.length >= 6) return toast("Máximo 6 componentes");
    const t = $("#cType").value, pv = $("#cPin").value;
    if (!pv) return toast("No quedan pines libres"); if (used.includes(pv)) return toast("Ese pin ya está ocupado");
    state.comps.push({ type: t, pin: COMPONENTS[t].pins === "analog" ? pv : Number(pv), ...(t === "led" ? { color: $("#cColor").value } : {}) });
    renderFreeTools(); drawStatic(); saveCurrent();
  };
  $$("#freeTools [data-rm]").forEach(b => b.onclick = () => { state.comps.splice(+b.dataset.rm, 1); renderFreeTools(); drawStatic(); saveCurrent(); });
}

/* ======================= Modal ======================= */
function modal(title, html, actions = []) {
  $("#mTitle").textContent = title; $("#mBody").innerHTML = html;
  $("#mActions").innerHTML = actions.map((a, i) => `<button class="btn ${a[1]}" data-i="${i}">${a[0]}</button>`).join("") + `<button class="btn ghost" data-i="close">Cerrar</button>`;
  $("#mActions").onclick = e => { const i = e.target.dataset.i; if (i === undefined) return; $("#modal").hidden = true; if (i !== "close") actions[+i][2](); };
  $("#modal").hidden = false;
}

/* ======================= Tours (pop-ups obligatorios) ======================= */
const loopTypes = () => { const h = ws?.getTopBlocks().find(b => b.type === "arduino_loop"); const out = []; for (let b = h?.getInputTargetBlock("DO"); b; b = b.getNextBlock()) out.push(b); return out; };
const pinOf = b => Number(b.getInputTargetBlock("PIN")?.getFieldValue("NUM"));
const WAITS = {
  hasOn: () => loopTypes().some(b => b.type === "led_on" && pinOf(b) === 13),
  hasWait1: () => { const l = loopTypes(); const i = l.findIndex(b => b.type === "led_on"); return i >= 0 && l[i + 1]?.type === "wait_sec"; },
  hasOff: () => loopTypes().some(b => b.type === "led_off" && pinOf(b) === 13),
  blinkDone: () => loopTypes().map(b => b.type).join() === "led_on,wait_sec,led_off,wait_sec",
  running: () => state.running,
  checkedOk: () => state.lastCheckOk === "blink",
};
const WAIT_MSG = { hasOn: "Arrastra «encender LED pin 13» dentro de «Repetir siempre»", hasWait1: "Pon «esperar» debajo de encender", hasOff: "Agrega «apagar LED pin 13»", blinkDone: "Debe quedar: encender, esperar, apagar, esperar", running: "Presiona ▶ Ejecutar", checkedOk: "Toca ✅ Comprobar y logra todo en verde" };
const tour = { key: null, i: 0, seen: new Set(), timer: null, poll: null };
function startTour(key) {
  const t = TOURS[key]; stop();
  if (t.view) go(t.view, true);
  document.body.classList.add("touring");
  if (t.view === "arduino") renderArduino();
  if (t.view === "lab") { if (t.mission) { state.mode = "experiments"; openMission(t.mission, t.fresh); } else if (state.mode !== "experiments") setMode("experiments"); }
  if (key === "project") state.lastCheckOk = null;
  Object.assign(tour, { key, i: 0, seen: new Set() });
  $("#tour").hidden = false; setTimeout(renderTour, 120);
}
function renderTour() {
  const t = TOURS[tour.key], s = t.steps[tour.i], last = tour.i === t.steps.length - 1;
  const pop = $("#tourPop"), spot = $("#tourSpot"), el = s.target && $(s.target);
  clearInterval(tour.timer); clearInterval(tour.poll);
  $("#tour").classList.toggle("blocking", !s.wait);
  pop.classList.toggle("big", !el);
  $("#tourArt").innerHTML = s.photo ? `<img src="${PHOTOS[s.photo].src}" alt="">` : (s.art || "🤖");
  $("#tourStep").textContent = `${t.name} · ${tour.i + 1} de ${t.steps.length}`;
  $("#tourTitle").textContent = s.title;
  $("#tourText").innerHTML = esc(s.text) + (s.wait ? `<div class="tour-wait">👉 ${WAIT_MSG[s.wait]}</div>` : "");
  $("#tourDots").innerHTML = t.steps.map((_, k) => `<span class="${k === tour.i ? "on" : tour.seen.has(k) ? "seen" : ""}"></span>`).join("");
  $("#tourPrev").style.visibility = tour.i ? "visible" : "hidden";
  if (el) { if (state.view !== "lab") el.scrollIntoView({ block: "center" }); if (s.target.startsWith(".hotspot")) renderArduino(el.dataset.part); }
  placeTour();
  const next = $("#tourNext"), label = last ? "¡Terminar! 🎉" : "Siguiente →";
  if (s.wait) {
    const upd = () => { const ok = WAITS[s.wait](); next.disabled = !ok; next.textContent = ok ? "¡Bien hecho! Siguiente →" : "Hazlo para seguir…"; if (ok) tour.seen.add(tour.i); };
    upd(); tour.poll = setInterval(upd, 400);
  } else if (tour.seen.has(tour.i)) { next.disabled = false; next.textContent = label; }
  else {
    let n = 3; next.disabled = true; next.textContent = `Lee con calma… ${n}`;
    tour.timer = setInterval(() => { if (--n <= 0) { clearInterval(tour.timer); tour.seen.add(tour.i); next.disabled = false; next.textContent = label; } else next.textContent = `Lee con calma… ${n}`; }, 1000);
  }
}
function placeTour() {
  if ($("#tour").hidden) return;
  const s = TOURS[tour.key].steps[tour.i], el = s.target && $(s.target), pop = $("#tourPop"), spot = $("#tourSpot");
  if (!el) { spot.classList.add("none"); pop.style.left = (innerWidth - pop.offsetWidth) / 2 + "px"; pop.style.top = Math.max(12, (innerHeight - pop.offsetHeight) / 2) + "px"; return; }
  const r = el.getBoundingClientRect(), pad = 8; spot.classList.remove("none");
  Object.assign(spot.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
  const W = pop.offsetWidth, H = pop.offsetHeight, m = 16;
  let x, y;
  if (r.bottom + H + m < innerHeight) { y = r.bottom + m; x = r.left + r.width / 2 - W / 2; }
  else if (r.top - H - m > 0) { y = r.top - H - m; x = r.left + r.width / 2 - W / 2; }
  else if (r.right + W + m < innerWidth) { x = r.right + m; y = r.top + r.height / 2 - H / 2; }
  else if (r.left - W - m > 0) { x = r.left - W - m; y = r.top + r.height / 2 - H / 2; }
  else { x = innerWidth - W - 12; y = innerHeight - H - 12; }
  pop.style.left = Math.min(Math.max(12, x), innerWidth - W - 12) + "px";
  pop.style.top = Math.min(Math.max(12, y), innerHeight - H - 12) + "px";
}
addEventListener("resize", placeTour); addEventListener("scroll", placeTour, true);
$("#tourNext").onclick = () => {
  const t = TOURS[tour.key];
  if (tour.i === t.steps.length - 1) {
    clearInterval(tour.poll); clearInterval(tour.timer); $("#tour").hidden = true; document.body.classList.remove("touring");
    const d = toursDone(); if (!d.includes(tour.key)) { d.push(tour.key); store.set("tours", d); }
    toast(`¡Completaste: ${t.name}! ✅`);
    const nk = nextStep();
    if (STEPS.includes(tour.key)) {
      if (nk) { go("home"); modal("🎉 ¡Paso completado!", `<p style="font-size:18px">Siguiente paso: <b>${STEP_NAME[nk]}</b></p>`, [[`Ir al paso ${STEP_NAME[nk]} →`, "go", () => startTour(nk)]]); }
      else if (tour.key === "project") { go("lab"); modal("🔓 ¡Laboratorio desbloqueado!", '<p style="font-size:18px">Ya puedes hacer todas las misiones y tus propios inventos.</p>'); }
    }
    if (state.view === "home") renderHome(); return;
  }
  tour.i++; renderTour();
};
$("#tourPrev").onclick = () => { if (tour.i > 0) { tour.i--; renderTour(); } };
document.addEventListener("keydown", e => { if (!$("#tour").hidden && e.key === "Escape") e.preventDefault(); });
$("#helpBtn").onclick = () => startTour(toursDone().includes("board") ? "sim" : "board");
addEventListener("hashchange", () => { const v = location.hash.replace("#/", ""); if (["home", "arduino", "lab"].includes(v) && v !== state.view) go(v); });

/* ======================= Inicio ======================= */
const startView = location.hash.replace("#/", "");
go(["arduino", "lab"].includes(startView) ? startView : "home");
if (!toursDone().includes("welcome")) startTour("welcome");
