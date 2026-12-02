/* ============ Circuito con cables (nivel 2 en adelante y Mis inventos), estilo Tinkercad ============
   Cada componente tiene patas. Las patas se meten en los huecos de la protoboard o se unen con cables.
   Por dentro: cada columna de 5 huecos (a-e y f-j) está unida; cada fila + y − está unida a lo largo.
   Un componente funciona cuando: su pata de señal llega a un pin, su pata − llega a GND y (si tiene) su pata + llega a 5V. */
const LEGS = {
  led: [["sig", -9, "+"], ["gnd", 9, "−"]],
  buzzer: [["sig", -9, "+"], ["gnd", 9, "−"]],
  button: [["sig", -27, "pin"], ["vcc", 27, "5V"]],
  servo: [["sig", -18, "S"], ["vcc", 0, "+"], ["gnd", 18, "−"]],
  ldr: [["vcc", -9, "5V"], ["sig", 9, "A"]],
  switch: [["sig", -27, "pin"], ["vcc", 27, "5V"]],
  motor: [["sig", -9, "+"], ["gnd", 9, "−"]],
  rgb: [["r", -27, "R"], ["g", -9, "G"], ["b", 9, "B"], ["gnd", 27, "−"]],
  seg7: [["a", -63, "a"], ["b", -45, "b"], ["c", -27, "c"], ["d", -9, "d"], ["e", 9, "e"], ["f", 27, "f"], ["g", 45, "g"], ["gnd", 63, "−"]],
  sonar: [["vcc", -27, "5V"], ["trig", -9, "T"], ["echo", 9, "E"], ["gnd", 27, "−"]],
  pot: [["vcc", -18, "5V"], ["sig", 0, "A"], ["gnd", 18, "−"]],
  resistor: [["r1", -36, ""], ["r2", 36, ""]],
};
const LEG_DY = 54;
// Componentes con varias patas que van a pines del Arduino (c.pins = {pata: pin})
const IO_LEGS = { rgb: ["r", "g", "b"], sonar: ["trig", "echo"], seg7: ["a", "b", "c", "d", "e", "f", "g"] };
const pinLabel = c => c.pins && IO_LEGS[c.type] ? "pines " + Object.values(c.pins).join(", ") : "pin " + c.pin;
// Posición real de una pata (el componente puede estar girado en pasos de 45° alrededor de su centro)
const legPos = (c, dx) => { const a = (c.rot || 0) * Math.PI / 4, s = Math.sin(a), co = Math.cos(a); return { x: Math.round((c.x + dx * co - 27 * s) * 100) / 100, y: Math.round((c.y + 27 + dx * s + 27 * co) * 100) / 100 }; };
// Valores de resistencia (colores de sus bandas)
const OHMS = { 220: { t: "220 Ω", bands: ["#D33", "#D33", "#7A4A1E"] }, 1000: { t: "1 kΩ", bands: ["#7A4A1E", "#222", "#D33"] }, 10000: { t: "10 kΩ", bands: ["#7A4A1E", "#222", "#F28C28"] } };
const POWER_PINS = ["IOREF", "RST", "3V3", "5V", "GND", "GND", "VIN"];
const WIRE_COLS = ["#FF6B57", "#FFC93C", "#5BC85B", "#B28DFF", "#FF7EB6", "#4FA3FF", "#F29E26"];
const wiringMode = () => state.mode === "free" || (state.exp?.level ?? 1) >= 2;
// Protoboards: lista de {id, x, y}. La del id 0 usa los huecos "H:fila:col"; las demás "H<id>:fila:col"
const bbList = () => { const o = state.bbAt ||= { x: 0, y: 0 }; return o.list ||= o.off ? [] : [{ id: 0, x: o.x, y: o.y }]; };
const bbOn = () => bbList().length > 0;
const hid = bd => bd.id ? "H" + bd.id : "H";
const hk = (x, y) => Math.round(x) + "," + Math.round(y);
let wireTmp = null, selWire = null, selComp = null, act = null, drag = null, wdrag = null;

// La protoboard (dibujo). Huecos cada 18 px; cada 6.ª columna de las filas + y − no tiene hueco
const bbX = c => 46 + c * 18;
function bbArt() {
  const hole = (x, y) => `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" rx="1" fill="#6b6459"/>`;
  let s = `<rect x="20" y="600" width="960" height="340" rx="14" fill="#F4F1EA" stroke="#d4cdbd" stroke-width="3"/><rect x="30" y="760" width="940" height="20" rx="4" fill="#e3dccd"/>`;
  [[620, "#E24B4A", "+"], [638, "#3B7DD8", "−"], [902, "#E24B4A", "+"], [920, "#3B7DD8", "−"]].forEach(([y, c, t]) => {
    const ly = t === "+" ? y - 9 : y + 9;
    s += `<line x1="40" y1="${ly}" x2="960" y2="${ly}" stroke="${c}" stroke-width="3"/><text x="966" y="${y + 6}" font-size="18" fill="${c}" ${F}>${t}</text>`;
    for (let c2 = 0; c2 < 51; c2++) if (c2 % 6 !== 5) s += hole(bbX(c2), y);
  });
  [...[676, 694, 712, 730, 748].map((y, i) => [y, "abcde"[i]]), ...[792, 810, 828, 846, 864].map((y, i) => [y, "fghij"[i]])].forEach(([y, l]) => {
    s += `<text x="30" y="${y + 4}" font-size="11" fill="#9a917f" text-anchor="middle" ${F}>${l}</text>`;
    for (let c2 = 0; c2 < 51; c2++) s += hole(bbX(c2), y);
  });
  return s;
}

// Todos los puntos donde se puede conectar algo
function circPoints() {
  const P = {};
  Object.entries(pinPos).forEach(([p, q]) => P["P:" + p] = { x: q.x, y: q.y, pin: p });
  POWER_PINS.forEach((l, i) => P["P:" + l + (l === "GND" ? i : "")] = { x: 210 + i * 20, y: 451, pin: l });
  bbList().forEach(o => {
    const h = hid(o) + ":", id = o.id;
    [[620, "+t"], [638, "-t"], [902, "+b"], [920, "-b"]].forEach(([y, r]) => { for (let c = 0; c < 51; c++) if (c % 6 !== 5) P[`${h}${r}:${c}`] = { x: bbX(c) + o.x, y: y + o.y, g: id + "R" + r }; });
    [676, 694, 712, 730, 748].forEach((y, k) => { for (let c = 0; c < 51; c++) P[`${h}${"abcde"[k]}:${c}`] = { x: bbX(c) + o.x, y: y + o.y, g: id + "T" + c }; });
    [792, 810, 828, 846, 864].forEach((y, k) => { for (let c = 0; c < 51; c++) P[`${h}${"fghij"[k]}:${c}`] = { x: bbX(c) + o.x, y: y + o.y, g: id + "B" + c }; });
  });
  state.comps.forEach(c => (LEGS[c.type] || []).forEach(([k, dx, lab]) => P[`C:${c.id}:${k}`] = { ...legPos(c, dx), comp: c, leg: k, lab }));
  return P;
}
const holeMap = P => { const m = new Map(); Object.entries(P).forEach(([id, p]) => { if (p.g) m.set(hk(p.x, p.y), id); }); return m; };

// Une todo lo que está conectado (cables, columnas de la protoboard, patas metidas en huecos)
function analyzeCirc() {
  const P = circPoints(), par = {}, H = holeMap(P);
  const f = a => { if (par[a] === undefined) par[a] = a; return par[a] === a ? a : (par[a] = f(par[a])); };
  const u = (a, b) => { par[f(a)] = f(b); };
  Object.entries(P).forEach(([id, p]) => { f(id); if (p.g) u(id, "G:" + p.g); if (p.pin === "GND") u(id, "N:GND"); if (p.comp) { const h = H.get(hk(p.x, p.y)); if (h) u(id, h); } });
  state.wires = (state.wires || []).filter(w => P[w.a] && P[w.b]);
  state.wires.forEach(w => u(w.a, w.b));
  const base = {}; Object.keys(P).forEach(id => (base[f(id)] ||= new Set()).add(P[id].pin));
  const basePins = id => base[f(id)] || new Set();
  const short = Object.values(base).some(s => s.has("GND") && (s.has("5V") || s.has("3V3") || s.has("VIN")));
  const before = Object.fromEntries(state.comps.filter(c => c.type === "led").map(c => [c.id, [basePins(`C:${c.id}:sig`), basePins(`C:${c.id}:gnd`)]]));
  // dos patas del mismo componente unidas entre sí (misma columna o misma fila + / −): no funciona
  const joined = Object.fromEntries(state.comps.filter(c => c.type !== "resistor").map(c => { const L = LEGS[c.type] || []; const pr = L.flatMap((a, i) => L.slice(i + 1).filter(b => f(`C:${c.id}:${a[0]}`) === f(`C:${c.id}:${b[0]}`)).map(b => `las patas ${a[2]} y ${b[2]} quedaron unidas (están en la misma columna o en la misma fila + / −): muévelo para que cada pata quede en una columna distinta`)); return [c.id, pr]; }));
  state.comps.filter(c => c.type === "resistor").forEach(c => u(`C:${c.id}:r1`, `C:${c.id}:r2`));
  const groups = {}; Object.keys(P).forEach(id => (groups[f(id)] ||= []).push(id));
  const pinsOf = id => [...new Set(groups[f(id)].map(k => P[k].pin).filter(Boolean))];
  const info = {}, warn = {};
  state.comps.forEach(c => {
    const prob = []; let pin = "";
    const pins = {};
    (LEGS[c.type] || []).forEach(([k, , lab]) => {
      const id = `C:${c.id}:${k}`, ps = pinsOf(id);
      if (!H.get(hk(P[id].x, P[id].y)) && !state.wires.some(w => w.a === id || w.b === id)) { if (c.type !== "resistor" && !(c.type === "rgb" && "rgb".includes(k)) && !(c.type === "seg7" && k !== "gnd")) prob.push(`la pata ${lab} está en el aire: métela en un hueco de la protoboard o ponle un cable`); return; }
      if ((IO_LEGS[c.type] || []).includes(k)) { const io = ps.filter(p => ALL_PINS.includes(p)); if (io.length === 1) pins[k] = io[0]; else if (io.length > 1) prob.push(`la pata ${lab} está unida a dos pines a la vez (${io.join(" y ")})`); else if (c.type === "sonar") prob.push(`la pata ${lab} no llega a ningún pin`); }
      if (k === "sig") {
        const io = ps.filter(p => (COMPONENTS[c.type].pins === "analog" ? ANALOG : ALL_PINS).includes(p));
        if (io.length === 1) pin = io[0];
        else if (io.length > 1) prob.push(`la pata ${lab} está unida a dos pines a la vez (${io.join(" y ")})`);
        else if (ps.includes("0") || ps.includes("1")) prob.push("los pines 0 y 1 están ocupados por el USB");
        else prob.push(`la pata ${lab} no llega a ningún pin${COMPONENTS[c.type].pins === "analog" ? " analógico (A0 a A5)" : ""}`);
      }
      if (k === "gnd" && !ps.includes("GND")) prob.push(`la pata ${lab} no llega a GND`);
      if (k === "vcc" && !ps.includes("5V") && !ps.includes("3V3")) prob.push(`la pata ${lab} no llega a 5V`);
    });
    if (c.type === "rgb" && !Object.keys(pins).length) prob.push("ninguna pata de color (R, G o B) llega a un pin del Arduino");
    if (c.type === "seg7" && !Object.keys(pins).length) prob.push("ninguna rayita (a a g) llega a un pin del Arduino");
    if (IO_LEGS[c.type]) { pin = pins.r || pins.g || pins.b || pins.trig || pins.a || Object.values(pins)[0] || ""; c.pins = pins; }
    prob.push(...(joined[c.id] || []));
    c.pin = prob.length ? "" : pin; info[c.id] = prob;
    if (c.pin && c.type === "led" && [...before[c.id][0]].some(p => ALL_PINS.includes(p)) && before[c.id][1].has("GND")) warn[c.id] = "No tiene resistencia: en la vida real el LED se quemaría. Pon una resistencia entre el pin y la pata + del LED.";
  });
  return { P, H, f, info, warn, short };
}

// Componentes que vienen con pin (solución, retos con componentes puestos): se ponen en la protoboard con sus cables
function normalizeComps() {
  bbList(); state.wires ||= [];
  state.comps.forEach((c, i) => {
    if (c.id) return;
    c.id = "c" + Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5);
    const legs = LEGS[c.type] || [];
    if (c.pin && legs.length && !bbOn()) bbList().push({ id: 0, x: 0, y: 0 });
    const o = bbList()[0] || { x: 0, y: 0 }, H = hid(o);
    if (!c.pin || !legs.length) { c.x ??= 680 + (i % 3) * 130; c.y ??= 100 + Math.floor(i / 3) * 190; return; }
    let col = 6 + i * 8; if (col > 46) col = 6 + (i % 5) * 8;
    c.x = bbX(col) + o.x - legs[0][1]; c.y = 792 + o.y - LEG_DY;
    const add = (a, b, color) => { if (!state.wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a))) state.wires.push({ a, b, color }); };
    const rail = (r, x) => { let k = Math.round((x - o.x - 46) / 18); if (k % 6 === 5) k--; return `${H}:${r}:${Math.max(0, Math.min(49, k))}`; };
    legs.forEach(([k, dx]) => {
      const lc = Math.round((c.x + dx - o.x - 46) / 18);
      if (k === "sig" && c.type === "led") {
        state.comps.push({ id: c.id + "r", type: "resistor", x: bbX(lc - 2) + o.x, y: 810 + o.y - LEG_DY, pin: "" });
        add("P:" + c.pin, `${H}:h:${lc - 4}`, WIRE[i % WIRE.length]);
      } else if (k === "sig") add("P:" + c.pin, `${H}:h:${lc}`, WIRE[i % WIRE.length]);
      if (k === "gnd") { add(`${H}:j:${lc}`, rail("-b", c.x + dx), "#2b2b2b"); add("P:GND4", `${H}:-b:0`, "#2b2b2b"); }
      if (k === "vcc") { add(`${H}:i:${lc}`, rail("+b", c.x + dx), "#E24B4A"); add("P:5V", `${H}:+b:1`, "#E24B4A"); }
    });
  });
}

function drawCircuit() {
  normalizeComps();
  const A = state.circ = analyzeCirc(), ed = editing();
  let s = `<defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
  bbList().forEach(o => { s += `<g transform="translate(${o.x} ${o.y})"><g${ed ? ` data-drag="bb${o.id}" class="drag-art"` : ""}>${bbArt()}</g>${ed && selComp === "bb" + o.id ? `<rect x="12" y="592" width="976" height="356" rx="18" fill="none" stroke="#3B7DD8" stroke-width="3" stroke-dasharray="10 8" pointer-events="none"/>` : ""}</g>`; });
  s += boardArt();
  if (ed) Object.entries(A.P).forEach(([id, p]) => { if (!p.comp) s += `<circle class="term" data-t="${id}"${p.g ? ` data-g="${p.g}"` : ""} cx="${p.x}" cy="${p.y}" r="${p.g ? 7 : 8}"/>`; });
  state.comps.forEach((c, i) => {
    if (c.type === "resistor") return;
    const ok = !!c.pin, w = A.warn[c.id], info = COMPONENTS[c.type];
    const t = ok ? `${info.icon} ${pinLabel(c)}${w ? " · ⚠" : ""}` : `⚠ ${info.name}: toca aquí`, wd = Math.max(110, [...t].length * 10.5 + 30);
    const fill = !ok ? "#FFF1E6" : w ? "#F29E26" : WIRE[i % WIRE.length];
    s += `<g data-why="${c.id}" class="why"><rect x="${c.x - wd / 2}" y="${c.y - 124}" width="${wd}" height="38" rx="19" fill="${fill}" stroke="${ok ? "#fff" : "#FF6B57"}" stroke-width="3"/>
      <text x="${c.x}" y="${c.y - 98}" font-size="${ok ? 21 : 17}" fill="${ok ? "#fff" : "#C0392B"}" text-anchor="middle" ${F}>${esc(t)}</text></g>`;
  });
  if (!state.dragging) {
    let x0 = 0, y0 = 0, x1 = 620, y1 = 500;
    bbList().forEach(o => { x1 = Math.max(x1, 1000 + o.x); y1 = Math.max(y1, 950 + o.y); x0 = Math.min(x0, o.x); y0 = Math.min(y0, o.y + 580); });
    state.comps.forEach(c => { x0 = Math.min(x0, c.x - 100); x1 = Math.max(x1, c.x + 100); y0 = Math.min(y0, c.y - 140); y1 = Math.max(y1, c.y + 90); });
    applyVB({ x: x0 - 10, y: y0 - 10, w: x1 - x0 + 20, h: y1 - y0 + 20 });
  }
  $("#board").innerHTML = s + `<g id="dyn"></g><g id="wires"></g>`;
  drawDyn(); drawWires(); if (hist.owner !== state.comps) histCheck();
}
// Patas de los componentes (se dibujan encima del componente)
function legsArt(c) {
  const long = (c.type === "led" || c.type === "buzzer"), top = c.type === "resistor" ? 44 : 30;
  return (LEGS[c.type] || []).map(([k, dx, lab]) => `${long && k === "sig" ? `<path d="M${c.x + dx} ${c.y + 30} v8 l-6 5 l6 5 v6" fill="none" stroke="#A8B0B8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : `<line x1="${c.x + dx}" y1="${c.y + top}" x2="${c.x + dx}" y2="${c.y + LEG_DY}" stroke="#A8B0B8" stroke-width="4" stroke-linecap="round"/>`}
    <circle class="term leg" data-t="C:${c.id}:${k}" cx="${c.x + dx}" cy="${c.y + LEG_DY}" r="6"/><text x="${c.x + dx}" y="${c.y + 26}" font-size="11" fill="#5f6b76" text-anchor="middle" ${F} pointer-events="none">${lab}</text>`).join("");
}
// Cables doblados en 90°: salen del Arduino hacia afuera (arriba o abajo), rodean la tarjeta por la derecha
// y cada cable usa su propio carril (k) para no quedar encima de otro. off = ajuste a mano (arrastrando el cable)
const BOARD = { x0: 0, y0: 62, x1: 578, y1: 478 };
const inBoard = p => p.x > BOARD.x0 && p.x < BOARD.x1 && p.y > BOARD.y0 && p.y < BOARD.y1;
// Ruta automática: de todas las rutas en ángulo recto posibles se elige la más corta que no atraviesa la tarjeta
// (así los cables no dan vueltas innecesarias). Siempre empieza en a y termina en b.
const plen = pts => pts.slice(1).reduce((n, p, j) => n + Math.abs(p.x - pts[j].x) + Math.abs(p.y - pts[j].y), 0);
function wireRoute(a0, b0, k, off = 0, offX = 0) {
  const sw = inBoard(b0) && !inBoard(a0), a = sw ? b0 : a0, b = sw ? a0 : b0, lane = ((k % 4) - 1.5) * 5;
  const clean = pts => pts.filter((p, i) => !i || Math.abs(p.x - pts[i - 1].x) + Math.abs(p.y - pts[i - 1].y) > .5).filter((p, i, r) => !i || i === r.length - 1 || !((r[i - 1].x === p.x && p.x === r[i + 1].x) || (r[i - 1].y === p.y && p.y === r[i + 1].y)));
  const inside = p => p.x > BOARD.x0 + 2 && p.x < BOARD.x1 - 2 && p.y > BOARD.y0 + 2 && p.y < BOARD.y1 - 2;
  const cost = pts => {
    let c = plen(pts) + 25 * (pts.length - 2);
    for (let i = 0; i < pts.length - 1; i++) {
      const u = pts[i], v = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(v.x - u.x, v.y - u.y) / 6)); let inn = 0;
      for (let j = 1; j < n; j++) if (inside({ x: u.x + (v.x - u.x) * j / n, y: u.y + (v.y - u.y) * j / n })) inn++;
      if (inn && !((i === 0 && inBoard(a)) || (i === pts.length - 2 && inBoard(b)))) return Infinity; // cruza la tarjeta
      c += inn * 6 * 2; // salir de la tarjeta por el camino más corto
    }
    return c;
  };
  const L = (k % 10) * 9, xr = BOARD.x1 + 14 + L, xl = BOARD.x0 - 14 - L, yT = BOARD.y0 - 14 - L, yB = BOARD.y1 + 14 + L;
  const cands = [routeBase(a, b, k, off, offX)];
  [a.x, b.x, (a.x + b.x) / 2 + lane, xr, xl].forEach(x => cands.push([a, { x, y: a.y }, { x, y: b.y }, b]));
  [a.y, b.y, (a.y + b.y) / 2 + lane, yT, yB].forEach(y => cands.push([a, { x: a.x, y }, { x: b.x, y }, b]));
  let best = null, bc = Infinity;
  cands.map(clean).forEach(p => { const c = cost(p); if (c < bc) { bc = c; best = p; } });
  best = best || clean(cands[0]);
  return sw ? best.slice().reverse() : best;
}
function routeBase(a, b, k, off = 0, offX = 0) {
  const L = (k % 10) * 9, xr = Math.max(BOARD.x1 + 6, BOARD.x1 + 14 + L + offX), top = p => p.y < 280;
  const yT = BOARD.y0 - 14 - L + off, yB = BOARD.y1 + 14 + L + off;
  let pts;
  if (inBoard(a) && inBoard(b)) pts = top(a) === top(b) ? [a, { x: a.x, y: top(a) ? yT : yB }, { x: b.x, y: top(a) ? yT : yB }, b]
    : [a, { x: a.x, y: top(a) ? yT : yB }, { x: xr, y: top(a) ? yT : yB }, { x: xr, y: top(b) ? yT : yB }, { x: b.x, y: top(b) ? yT : yB }, b];
  else if (inBoard(a) && top(a)) pts = b.x > xr ? [a, { x: a.x, y: yT }, { x: b.x, y: yT }, b] : [a, { x: a.x, y: yT }, { x: xr, y: yT }, { x: xr, y: yB }, { x: b.x, y: yB }, b];
  else if (inBoard(a)) pts = b.y > BOARD.y1 ? [a, { x: a.x, y: yB }, { x: b.x, y: yB }, b] : [a, { x: a.x, y: yB }, { x: xr, y: yB }, { x: xr, y: b.y }, b];
  else { const m = Math.abs(a.y - b.y) < 2 ? a.y - 12 - (k % 4) * 4 + off : (a.y + b.y) / 2 + ((k % 4) - 1.5) * 4 + off; pts = [a, { x: a.x, y: m }, { x: b.x, y: m }, b]; }
  return pts.filter((p, i) => !i || Math.abs(p.x - pts[i - 1].x) + Math.abs(p.y - pts[i - 1].y) > .5);
}
// Cable acomodado a mano: guarda sus esquinas; las puntas se reajustan para seguir en 90° si se mueve algo
function manualPts(a, b, w) {
  const m = w.pts.map(p => ({ ...p })); if (!m.length) return [a, b];
  if (w.v0) m[0].x = a.x; else m[0].y = a.y;
  const l = m[m.length - 1]; if (w.v1) l.x = b.x; else l.y = b.y;
  return [a, ...m, b];
}
const ptsPath = pts => "M" + pts.map(p => `${Math.round(p.x * 10) / 10} ${Math.round(p.y * 10) / 10}`).join(" L");
const wirePts = [];
const wirePath = (a, b) => `M${a.x} ${a.y} L${b.x} ${b.y}`;
function drawWires() {
  const g = $("#wires"); if (!g || !state.circ) return;
  const P = state.circ.P, ed = editing();
  let s = state.wires.map((w, i) => {
    const a = P[w.a], b = P[w.b]; if (!a || !b) return "";
    if (w.pts && !(wdrag && wdrag.o === w) && plen(manualPts(a, b, w)) > 2.5 * plen(wireRoute(a, b, i)) + 80) { delete w.pts; delete w.v0; delete w.v1; }
    const pts = w.pts ? manualPts(a, b, w) : wireRoute(a, b, i, w.off || 0, w.offX || 0), d = ptsPath(pts), on = selWire === i; wirePts[i] = pts;
    return `<g data-w="${i}" class="wire${on ? " sel" : ""}"><path d="${d}" fill="none" stroke="${on ? "#3B7DD8" : "#0004"}" stroke-width="${on ? 12 : 8.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${w.color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="transparent" stroke-width="16"/><circle cx="${a.x}" cy="${a.y}" r="4.5" fill="${w.color}" stroke="#fff" stroke-width="1.5"/><circle cx="${b.x}" cy="${b.y}" r="4.5" fill="${w.color}" stroke="#fff" stroke-width="1.5"/></g>`;
  }).join("");
  if (ed && selWire !== null && state.wires[selWire]) {
    const pts = wirePts[selWire] || [], seg = pts.slice(1).map((p, j) => [pts[j], p]).sort((u, v) => Math.hypot(v[1].x - v[0].x, v[1].y - v[0].y) - Math.hypot(u[1].x - u[0].x, u[1].y - u[0].y))[0];
    if (!seg) { g.innerHTML = s; return; }
    const mx = (seg[0].x + seg[1].x) / 2, my = (seg[0].y + seg[1].y) / 2 - 22;
    s += WIRE_COLS.concat(["#2b2b2b", "#E24B4A"]).map((col, j) => `<circle data-wcol="${col}" cx="${mx + 30 + j * 26}" cy="${my}" r="10" fill="${col}" stroke="${state.wires[selWire].color === col ? "#22313F" : "#fff"}" stroke-width="3" style="cursor:pointer"/>`).join("");
    if (state.wires[selWire].pts) s += `<g data-wauto="1" style="cursor:pointer"><circle cx="${mx - 40}" cy="${my}" r="14" fill="#fff" stroke="#3B7DD8" stroke-width="3"/><text x="${mx - 40}" y="${my + 6}" font-size="16" fill="#3B7DD8" text-anchor="middle" ${F}>↺</text><title>Ordenar solo</title></g>`;
    s += `<g data-wdel="${selWire}" style="cursor:pointer">`;
    s += `<circle cx="${mx}" cy="${my}" r="16" fill="#E24B4A" stroke="#fff" stroke-width="3"/><text x="${mx}" y="${my + 6}" font-size="17" fill="#fff" text-anchor="middle" ${F}>✖</text></g>`;
  }
  if (wireTmp && P[wireTmp.from]) { const a = P[wireTmp.from]; s += `<path d="${wirePath(a, wireTmp)}" fill="none" stroke="#3B7DD8" stroke-width="5" stroke-dasharray="10 6" stroke-linecap="round" pointer-events="none"/><circle cx="${a.x}" cy="${a.y}" r="8" fill="#3B7DD8" pointer-events="none"/>`; }
  g.innerHTML = s;
}
function addWire(a, b) {
  if (a === b || state.wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a))) return;
  const P = state.circ.P, pins = new Set([a, b].map(k => P[k]?.pin));
  const f = state.circ.f, net = new Set(Object.keys(P).filter(k => f(k) === f(a) || f(k) === f(b)).map(k => P[k].pin));
  const color = pins.has("GND") || (net.has("GND") && !net.has("5V")) ? "#2b2b2b" : pins.has("5V") || pins.has("3V3") ? "#E24B4A" : WIRE_COLS[state.wires.length % WIRE_COLS.length];
  state.wires.push({ a, b, color }); afterCircuitChange();
  if (state.circ.short) { toast("⚠️ ¡Cortocircuito! Uniste 5V con GND. Borra ese cable."); say("⚠️ ¡Cuidado! 5V y GND quedaron unidos: eso es un cortocircuito y en la vida real puede dañar el Arduino."); }
}
// Paleta de colores del LED seleccionado (se dibuja sobre el componente)
function ledPalette(c) {
  const ks = Object.keys(LED_COLORS);
  return ks.map((k, j) => `<circle data-ccol="${k}" cx="${c.x - (ks.length - 1) * 13 + j * 26}" cy="${c.y + 84}" r="10" fill="${LED_COLORS[k]}" stroke="${(c.color || "rojo") === k ? "#22313F" : "#fff"}" stroke-width="3" style="cursor:pointer"/>`).join("");
}
// Al tocar la etiqueta de un componente: qué le falta y cómo se conecta
function showWhy(id) {
  const c = state.comps.find(z => z.id === id); if (!c) return;
  const info = COMPONENTS[c.type], prob = state.circ?.info[id] || [], w = state.circ?.warn[id];
  modal(`${info.icon} ${info.name}`, (prob.length ? `<p class="big-p">Todavía no funciona porque:</p><ul class="result">${prob.map(p => `<li class="bad">❌ ${esc(p[0].toUpperCase() + p.slice(1))}.</li>`).join("")}</ul>` : `<p class="big-p">✅ Está conectado al <b>pin ${c.pin}</b>.</p>`)
    + (w ? `<div class="clue">⚠ ${w}</div>` : "") + `<p class="howto">🔌 <b>Cómo se conecta:</b> ${COMP_HOWTO[c.type] || ""}</p>`, [["Ver la clase", "yellow", () => startTour("lesson:comp_" + c.type)]]);
}
// Al empezar a arrastrar un tramo, el cable pasa a "acomodado a mano". Si el tramo toca una punta,
// se le agrega un codo corto para que la punta siga en su lugar y todo quede en 90°
function prepWireDrag(wd) {
  const o = wd.o, full = wd.pts.map(q => ({ ...q })); let j = wd.best;
  if (full.length < 3) { wd.ready = true; wd.j = -9; return; }
  const stub = (from, to) => { const L = Math.min(14, Math.hypot(to.x - from.x, to.y - from.y) / 3); return { x: from.x + Math.sign(to.x - from.x) * L, y: from.y + Math.sign(to.y - from.y) * L }; };
  if (j === full.length - 2) { const q = stub(full[j + 1], full[j]); full.splice(j + 1, 0, q, { ...q }); }
  if (j === 0) { const q = stub(full[0], full[1]); full.splice(1, 0, q, { ...q }); j = 2; }
  o.pts = full.slice(1, -1); o.v0 = Math.abs(full[0].x - full[1].x) < 1; o.v1 = Math.abs(full.at(-1).x - full.at(-2).x) < 1; delete o.off; delete o.offX;
  Object.assign(wd, { ready: true, j: j - 1, vert: Math.abs(full[j].x - full[j + 1].x) < 1, orig: o.pts.map(q => ({ ...q })) });
}
// Copiar y pegar piezas (Ctrl+C / Ctrl+V o clic derecho)
let clip = null;
function copySel() {
  const bd = bbList().find(z => "bb" + z.id === selComp), c = state.comps.find(z => z.id === selComp);
  if (bd) clip = { bb: true }; else if (c) clip = { comp: JSON.parse(JSON.stringify(c)) }; else return false;
  toast("Copiado. Pega con Ctrl+V o clic derecho"); return true;
}
function pasteClip(at) {
  if (!clip) return;
  if (clip.bb) { const l = bbList(), n = { id: Math.max(-1, ...l.map(z => z.id)) + 1, x: at ? Math.round(at.x - 500) : (l.at(-1)?.x || 0) + 40, y: at ? Math.round(at.y - 770) : (l.at(-1)?.y || 0) + 40 }; l.push(n); selComp = "bb" + n.id; }
  else {
    if (state.comps.length >= 12) return toast("Máximo 12 componentes");
    const c = { ...clip.comp, id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), pin: "" };
    c.x = at ? Math.round(at.x) : clip.comp.x + 36; c.y = at ? Math.round(at.y - LEG_DY) : clip.comp.y + 36;
    clip.comp = { ...clip.comp, x: c.x, y: c.y }; state.comps.push(c); selComp = c.id;
  }
  selWire = null; afterCircuitChange();
}
// Borrar la pieza o protoboard seleccionada (se puede deshacer con Ctrl+Z)
function delSel() {
  const c = state.comps.find(z => z.id === selComp);
  if (c) { state.wires = state.wires.filter(z => !z.a.startsWith(`C:${c.id}:`) && !z.b.startsWith(`C:${c.id}:`)); state.comps.splice(state.comps.indexOf(c), 1); }
  else state.bbAt.list = bbList().filter(z => "bb" + z.id !== selComp);
  selComp = null; afterCircuitChange();
}
// Menú flotante: items = [texto, acción] o [texto, [[html, acción], ...]] (fila de opciones)
function ctxMenu(x, y, items) {
  $("#ctxMenu")?.remove();
  const m = document.createElement("div"); m.id = "ctxMenu"; const fns = [];
  const btn = (html, fn) => { fns.push(fn); return `<button data-k="${fns.length - 1}"${fn ? "" : " disabled"}>${html}</button>`; };
  m.innerHTML = items.map(([t, a]) => Array.isArray(a) ? `<div class="ctx-row"><span>${t}</span>${a.map(([h, fn]) => btn(h, fn)).join("")}</div>` : btn(t, a)).join("");
  m.onclick = e => { const b = e.target.closest("[data-k]"); if (!b || b.disabled) return; m.remove(); fns[+b.dataset.k]?.(); };
  document.body.appendChild(m);
  m.style.left = Math.min(x, innerWidth - m.offsetWidth - 8) + "px"; m.style.top = Math.min(y, innerHeight - m.offsetHeight - 8) + "px";
}
function deleteWire(i) { state.wires.splice(i, 1); selWire = null; afterCircuitChange(); }
function afterCircuitChange() { drawStatic(); renderCompTools(); saveCurrent(); histCheck(); }
// Deshacer / rehacer (Ctrl+Z / Ctrl+Y): se guarda una foto del circuito después de cada cambio
const hist = { owner: null, undo: [], redo: [], last: "" };
const snap = () => JSON.stringify({ comps: state.comps, wires: state.wires, bbAt: state.bbAt });
function histCheck() {
  if (hist.owner !== state.comps) { Object.assign(hist, { owner: state.comps, undo: [], redo: [], last: snap() }); return; }
  const cur = snap(); if (cur === hist.last) return;
  hist.undo.push(hist.last); if (hist.undo.length > 60) hist.undo.shift(); hist.redo = []; hist.last = cur;
}
function histGo(from, to) {
  if (!from.length) return toast("No hay nada más para " + (from === hist.undo ? "deshacer" : "rehacer"));
  to.push(hist.last); const o = JSON.parse(from.pop()); hist.last = JSON.stringify(o);
  state.comps.splice(0, state.comps.length, ...o.comps); state.wires = o.wires; state.bbAt = o.bbAt; selWire = selComp = null;
  drawStatic(); renderCompTools(); saveCurrent();
}
function applyVB(auto) {
  const v = state.vb || auto; if (!v) return;
  state.vbNow = v; $("#board").setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
}
function zoomAt(factor, p) {
  const v = { ...(state.vb || state.vbNow) }; if (!v.w) return;
  const nw = Math.max(250, Math.min(5000, v.w * factor)), k = nw / v.w;
  p ||= { x: v.x + v.w / 2, y: v.y + v.h / 2 };
  state.vb = { x: p.x - (p.x - v.x) * k, y: p.y - (p.y - v.y) * k, w: nw, h: v.h * k };
  applyVB();
}
const svgPt = e => { const sv = $("#board"), p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sv.getScreenCTM().inverse()); };
const inField = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.closest?.(".CodeMirror,.blocklyWidgetDiv");

function initCircuit() {
  const sv = $("#board"); initParts();
  // Arrastrar componentes y protoboard (modo editar). Si la protoboard se mueve, sus componentes se van con ella
  sv.addEventListener("pointerdown", e => {
    const h = e.button === 0 && editing() && e.target.closest("[data-drag]"); if (!h) return;
    const p = svgPt(e), isBB = h.dataset.drag.startsWith("bb"), main = isBB ? bbList().find(z => "bb" + z.id === h.dataset.drag) : state.comps[+h.dataset.drag], items = [main];
    if (!state.vb && state.vbNow) state.vb = { ...state.vbNow };
    if (isBB && state.circ) state.comps.forEach(c => { if ((LEGS[c.type] || []).some(([, dx]) => state.circ.H.get(hk(legPos(c, dx).x, legPos(c, dx).y))?.split(":")[0] === hid(main))) items.push(c); });
    drag = { items: items.map(o => ({ o, x: o.x, y: o.y })), px: p.x, py: p.y, comp: isBB ? null : main }; state.dragging = true; e.preventDefault();
    selComp = isBB ? "bb" + main.id : main.id; selWire = null;
  });
  addEventListener("pointermove", e => { if (!drag) return; const p = svgPt(e); drag.items.forEach(it => { it.o.x = Math.round(it.x + p.x - drag.px); it.o.y = Math.round(it.y + p.y - drag.py); }); drawStatic(); });
  addEventListener("pointerup", () => { if (!drag) return; if (drag.comp && wiringMode()) snapComp(drag.comp); drag = null; state.dragging = false; drawStatic(); if (wiringMode()) renderCompTools(); saveCurrent(); histCheck(); });
  sv.addEventListener("wheel", e => { e.preventDefault(); zoomAt(Math.min(1.2, Math.max(1 / 1.2, Math.exp(e.deltaY * .0022))), svgPt(e)); }, { passive: false });
  $("#zIn").onclick = () => zoomAt(1 / 1.25); $("#zOut").onclick = () => zoomAt(1.25);
  $("#zFit").onclick = () => { state.vb = null; drawStatic(); };
  sv.addEventListener("pointerover", e => { const g = e.target.dataset?.g; if (g) sv.querySelectorAll(`[data-g="${g}"]`).forEach(n => n.classList.add("hl")); });
  sv.addEventListener("pointerout", e => { const g = e.target.dataset?.g; if (g) sv.querySelectorAll(".hl").forEach(n => n.classList.remove("hl")); });
  sv.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    try { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); Blockly.common?.getSelected?.()?.unselect?.(); } catch {}
    const t = e.target, ed = editing() && wiringMode();
    const why = t.closest("[data-why]");
    if (why && !wireTmp) { showWhy(why.dataset.why); e.stopImmediatePropagation(); return; }
    if (ed) {
      if (t.closest("[data-wauto]") && selWire !== null) { const o = state.wires[selWire]; delete o.pts; delete o.v0; delete o.v1; afterCircuitChange(); e.stopImmediatePropagation(); return; }
      const wc = t.closest("[data-wcol]");
      if (wc && selWire !== null) { state.wires[selWire].color = wc.dataset.wcol; afterCircuitChange(); e.stopImmediatePropagation(); return; }
      const cc = t.closest("[data-ccol]");
      if (cc) { const c = state.comps.find(z => z.id === selComp); if (c) { c.color = cc.dataset.ccol; afterCircuitChange(); } e.stopImmediatePropagation(); return; }
      const del = t.closest("[data-wdel]");
      if (del) { deleteWire(+del.dataset.wdel); e.stopImmediatePropagation(); return; }
      const term = t.closest("[data-t]");
      if (wireTmp) { if (term && term.dataset.t !== wireTmp.from) addWire(wireTmp.from, term.dataset.t); wireTmp = null; drawWires(); e.stopImmediatePropagation(); return; }
      if (term) { const p = svgPt(e); wireTmp = { from: term.dataset.t, x: p.x, y: p.y, sx: e.clientX, sy: e.clientY, down: true, moved: false }; selWire = null; drawWires(); e.stopImmediatePropagation(); return; }
      const w = t.closest("[data-w]");
      if (w) { selWire = +w.dataset.w; selComp = null; const p = svgPt(e), o = state.wires[selWire]; const pts = wirePts[selWire] || [];
        let best = 0, bd = 1e9; pts.slice(1).forEach((q, j) => { const a = pts[j], h = Math.abs(a.y - q.y) < 1, d = h ? Math.abs(p.y - a.y) + Math.max(0, Math.min(a.x, q.x) - p.x, p.x - Math.max(a.x, q.x)) : Math.abs(p.x - a.x) + Math.max(0, Math.min(a.y, q.y) - p.y, p.y - Math.max(a.y, q.y)); if (d < bd) { bd = d; best = j; } });
        wdrag = { o, pts, best, x0: p.x, y0: p.y, ready: false }; drawStatic(); e.stopImmediatePropagation(); return; }
      if (!t.closest("[data-drag]") && (selWire !== null || selComp !== null)) { selWire = null; selComp = null; drawStatic(); }
    }
    if (t.closest("[data-drag],[data-press],[data-light]")) return;
    if (!state.vbNow) return;
    act = { sx: e.clientX, sy: e.clientY, v: { ...(state.vb || state.vbNow) } };
  });
  addEventListener("pointermove", e => {
    if (wdrag && !wdrag.ready) { const p = svgPt(e); if (Math.hypot(p.x - wdrag.x0, p.y - wdrag.y0) > 4) prepWireDrag(wdrag); }
    if (wdrag && wdrag.ready && wdrag.orig) { const p = svgPt(e), { j, orig, vert } = wdrag, d = Math.round(((vert ? p.x - wdrag.x0 : p.y - wdrag.y0)) / 3) * 3;
      [j, j + 1].forEach(k => { if (wdrag.o.pts[k]) wdrag.o.pts[k] = vert ? { ...orig[k], x: orig[k].x + d } : { ...orig[k], y: orig[k].y + d }; }); drawWires(); }
    if (wireTmp) { const p = svgPt(e); wireTmp.x = p.x; wireTmp.y = p.y; if (Math.hypot(e.clientX - wireTmp.sx, e.clientY - wireTmp.sy) > 6) wireTmp.moved = true; drawWires(); }
    if (act) {
      const r = sv.getBoundingClientRect(), k = Math.max(act.v.w / r.width, act.v.h / r.height);
      state.vb = { ...act.v, x: act.v.x - (e.clientX - act.sx) * k, y: act.v.y - (e.clientY - act.sy) * k }; applyVB();
      sv.style.cursor = "grabbing";
    }
  });
  addEventListener("pointerup", e => {
    act = null; sv.style.cursor = "";
    if (wdrag) { wdrag = null; saveCurrent(); histCheck(); }
    if (wireTmp && wireTmp.down) {
      wireTmp.down = false;
      if (wireTmp.moved) { // arrastró: se une donde soltó, o desaparece si soltó en la nada
        const term = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-t]");
        const from = wireTmp.from; wireTmp = null;
        if (term && term.dataset.t !== from) addWire(from, term.dataset.t); else drawWires();
      }
    }
  });
  // Clic derecho: menú del cable o componente (borrar, cambiar color o valor, cómo se conecta)
  sv.addEventListener("contextmenu", e => {
    if (!wiringMode()) return;
    const t = e.target, w = t.closest("[data-w]"), dg = t.closest("[data-drag]"), wy = t.closest("[data-why]");
    const c = dg ? (dg.dataset.drag.startsWith("bb") ? null : state.comps[+dg.dataset.drag]) : wy ? state.comps.find(z => z.id === wy.dataset.why) : null;
    const bb = dg?.dataset.drag.startsWith("bb") ? bbList().find(z => "bb" + z.id === dg.dataset.drag) : null;
    if (!w && !c && !bb) { if (!(editing() && clip)) return; e.preventDefault(); const at = svgPt(e); drawStatic(); return ctxMenu(e.clientX, e.clientY, [["Pegar aquí", () => pasteClip(at)]]); }
    e.preventDefault();
    const ed = editing(), items = [], sw = (col, on, fn) => [`<span class="ctx-dot" style="background:${col}${on ? ";outline:3px solid #22313F" : ""}"></span>`, fn];
    if (w) {
      const i = +w.dataset.w, o = state.wires[i]; selWire = i; selComp = null;
      if (ed) {
        items.push(["🎨 Color", WIRE_COLS.concat(["#2b2b2b", "#E24B4A"]).map(col => sw(col, o.color === col, () => { o.color = col; afterCircuitChange(); }))]);
        if (o.pts) items.push(["↺ Ordenar solo", () => { delete o.pts; delete o.v0; delete o.v1; afterCircuitChange(); }]);
        items.push(["🗑 Borrar cable", () => deleteWire(i)]);
      }
    } else if (bb) {
      selComp = "bb" + bb.id; selWire = null;
      if (ed) items.push(["Copiar", copySel], ["Duplicar", () => { copySel(); pasteClip(); }]);
      items.push(["Ver la clase", () => startTour("lesson:protoboard")]);
      if (ed) items.push(["🗑 Quitar protoboard", () => { state.bbAt.list = bbList().filter(z => z !== bb); selComp = null; afterCircuitChange(); }]);
    } else {
      selComp = c.id; selWire = null;
      if (c.type !== "resistor") items.push(["ℹ️ ¿Qué le falta? / Cómo se conecta", () => showWhy(c.id)]);
      if (ed) items.push(["Copiar", copySel], ["Duplicar", () => { copySel(); pasteClip(); }]);
      if (ed) items.push(["↻ Girar 45°", () => { c.rot = ((c.rot || 0) + 1) % 8; afterCircuitChange(); }], ["↺ Girar al otro lado", () => { c.rot = ((c.rot || 0) + 7) % 8; afterCircuitChange(); }]);
      if (ed && c.type === "led") items.push(["🎨 Color", Object.keys(LED_COLORS).map(k => sw(LED_COLORS[k], (c.color || "rojo") === k, () => { c.color = k; afterCircuitChange(); }))]);
      if (ed && c.type === "resistor") items.push(["Ω Valor", Object.entries(OHMS).map(([v, r]) => [`<b class="ctx-chip${+v === (c.ohms || 220) ? " on" : ""}">${r.t}</b>`, () => { c.ohms = +v; afterCircuitChange(); }])]);
      items.push(["Ver la clase", () => startTour("lesson:comp_" + c.type)]);
      if (ed) items.push(["🗑 Borrar " + COMPONENTS[c.type].name.toLowerCase(), () => { state.wires = state.wires.filter(z => !z.a.startsWith(`C:${c.id}:`) && !z.b.startsWith(`C:${c.id}:`)); state.comps.splice(state.comps.indexOf(c), 1); selComp = null; afterCircuitChange(); }]);
    }
    if (!ed) items.push(["✏️ Para borrar o cambiar, entra a «Editar circuito»", null]);
    drawStatic(); ctxMenu(e.clientX, e.clientY, items);
  });
  addEventListener("pointerdown", e => { if (!e.target.closest?.("#ctxMenu")) $("#ctxMenu")?.remove(); }, true);
  addEventListener("keydown", e => {
    if (e.key === "Escape") $("#ctxMenu")?.remove();
    if (!wiringMode() || !editing() || inField()) return;
    if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) { e.preventDefault(); const k = e.key.toLowerCase(); if (k === "y" || e.shiftKey) histGo(hist.redo, hist.undo); else histGo(hist.undo, hist.redo); return; }
    if ((e.ctrlKey || e.metaKey) && /^[cvd]$/i.test(e.key)) { const k = e.key.toLowerCase(); if (k === "v") { e.preventDefault(); pasteClip(); } else if (selComp && copySel()) { e.preventDefault(); if (k === "d") pasteClip(); } return; }
    if ((e.key === "Delete" || e.key === "Backspace") && selWire === null && selComp) { e.preventDefault(); delSel(); return; }
    if ((e.key === "r" || e.key === "R") && selComp && !e.ctrlKey && !e.metaKey) { const c = state.comps.find(z => z.id === selComp); if (c) { c.rot = ((c.rot || 0) + (e.shiftKey ? 7 : 1)) % 8; afterCircuitChange(); } }
    if (e.key === "Escape") { wireTmp = null; selWire = null; selComp = null; drawStatic(); }
    if ((e.key === "Delete" || e.key === "Backspace") && selWire !== null) { e.preventDefault(); deleteWire(selWire); }
  });
}
// Al soltar un componente cerca de la protoboard, sus patas se meten en los huecos
function snapComp(c) {
  const legs = LEGS[c.type] || []; if (!legs.length || !state.circ) return;
  const holes = Object.values(state.circ.P).filter(p => p.g), { x: lx, y: ly } = legPos(c, legs[0][1]);
  // el hueco más cercano donde TODAS las patas quedan metidas (si una cae en un espacio sin hueco, busca el siguiente)
  const H = state.circ.H;
  const fit = holes.map(h => [Math.hypot(h.x - lx, h.y - ly), h]).filter(([d]) => d < 40).sort((a, b) => a[0] - b[0])
    .find(([, h]) => legs.every(([, dx]) => H.has(hk(legPos({ ...c, x: c.x + h.x - lx, y: c.y + h.y - ly }, dx).x, legPos({ ...c, x: c.x + h.x - lx, y: c.y + h.y - ly }, dx).y))));
  if (fit) { c.x += fit[1].x - lx; c.y += fit[1].y - ly; }
}
// Panel del modo con cables: agregar componentes (sin pin: el pin lo dan los cables)
function renderWireTools() {
  $("#freeTools").innerHTML = "";
  $("#parts").innerHTML = `<b>🧰 Piezas</b><small>Arrástralas al tablero</small>` + TRAY.map(([k, ic, n]) => `<div class="part" data-part="${k}">${partThumb(k)}<b>${n}</b></div>`).join("") + (state.wires.length ? '<button class="btn ghost sm" id="wClear">Quitar cables</button>' : "");
  if ($("#wClear")) $("#wClear").onclick = () => modal("🧹 ¿Quitar todos los cables?", "<p class='big-p'>Los componentes se quedan donde están.</p>", [["Sí, quitarlos", "stop", () => { state.wires = []; selWire = null; afterCircuitChange(); }]]);
}
// Panel de piezas: se arrastran al tablero (estilo Tinkercad)
const TRAY = [["bb", "🔲", "Protoboard"], ...Object.entries(COMPONENTS).map(([k, c]) => [k, c.icon, c.name])];
// Dibujo en miniatura de cada pieza del panel (el mismo que aparece en el tablero)
const thumbs = {};
function partThumb(k) {
  if (thumbs[k]) return thumbs[k];
  if (k === "bb") return thumbs[k] = `<svg viewBox="20 600 960 340" aria-hidden="true">${bbArt()}</svg>`;
  const c = { id: "t", type: k, x: 0, y: 0, pin: "", color: "rojo" };
  return thumbs[k] = `<svg viewBox="-75 -80 150 150" aria-hidden="true" style="pointer-events:none">${compArt(c, 0, -4, false)}${legsArt(c).replace(/class="term leg"/g, "")}</svg>`;
}
function initParts() {
  let pd = null;
  $("#parts").addEventListener("pointerdown", e => {
    const el = e.target.closest("[data-part]"); if (!el || e.button !== 0) return; e.preventDefault();
    const g = document.createElement("div"); g.className = "part ghost"; g.innerHTML = el.innerHTML; document.body.appendChild(g);
    pd = { k: el.dataset.part, g }; move(e);
  });
  const move = e => { if (pd) { pd.g.style.left = e.clientX + "px"; pd.g.style.top = e.clientY + "px"; } };
  addEventListener("pointermove", move);
  addEventListener("pointerup", e => {
    if (!pd) return; const { k, g } = pd; pd = null; g.remove();
    const sv = $("#board"), r = sv.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    const p = svgPt(e);
    if (k === "bb") { const first = !bbOn(); bbList().push({ id: Math.max(-1, ...bbList().map(z => z.id)) + 1, x: Math.round(p.x - 500), y: Math.round(p.y - 770) }); afterCircuitChange(); if (first && !toursDone().includes("lesson:protoboard") && $("#tour").hidden) startTour("lesson:protoboard"); return; }
    if (state.comps.length >= 12) return toast("Máximo 12 componentes");
    const c = { id: "c" + Date.now().toString(36), type: k, ...(k === "led" ? { color: "rojo" } : {}), x: Math.round(p.x), y: Math.round(p.y - LEG_DY), pin: "" };
    state.comps.push(c); selComp = c.id; selWire = null; drawStatic(); snapComp(c); afterCircuitChange();
    if (!toursDone().includes("lesson:comp_" + k) && $("#tour").hidden) startTour("lesson:comp_" + k);
  });
}
