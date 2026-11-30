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
};
const LEG_DY = 54;
const POWER_PINS = ["IOREF", "RST", "3V3", "5V", "GND", "GND", "VIN"];
const WIRE_COLS = ["#FF6B57", "#FFC93C", "#5BC85B", "#B28DFF", "#FF7EB6", "#4FA3FF", "#F29E26"];
const wiringMode = () => state.mode === "free" || (state.exp?.level ?? 1) >= 2;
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
  const P = {}, o = state.bbAt || { x: 0, y: 0 };
  Object.entries(pinPos).forEach(([p, q]) => P["P:" + p] = { x: q.x, y: q.y, pin: p });
  POWER_PINS.forEach((l, i) => P["P:" + l + (l === "GND" ? i : "")] = { x: 210 + i * 20, y: 451, pin: l });
  [[620, "+t"], [638, "-t"], [902, "+b"], [920, "-b"]].forEach(([y, r]) => { for (let c = 0; c < 51; c++) if (c % 6 !== 5) P[`H:${r}:${c}`] = { x: bbX(c) + o.x, y: y + o.y, g: "R" + r }; });
  [676, 694, 712, 730, 748].forEach((y, k) => { for (let c = 0; c < 51; c++) P[`H:${"abcde"[k]}:${c}`] = { x: bbX(c) + o.x, y: y + o.y, g: "T" + c }; });
  [792, 810, 828, 846, 864].forEach((y, k) => { for (let c = 0; c < 51; c++) P[`H:${"fghij"[k]}:${c}`] = { x: bbX(c) + o.x, y: y + o.y, g: "B" + c }; });
  state.comps.forEach(c => (LEGS[c.type] || []).forEach(([k, dx, lab]) => P[`C:${c.id}:${k}`] = { x: c.x + dx, y: c.y + LEG_DY, comp: c, leg: k, lab }));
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
  const groups = {}; Object.keys(P).forEach(id => (groups[f(id)] ||= []).push(id));
  const pinsOf = id => [...new Set(groups[f(id)].map(k => P[k].pin).filter(Boolean))];
  let short = Object.values(groups).some(g => { const s = new Set(g.map(k => P[k].pin)); return s.has("GND") && (s.has("5V") || s.has("3V3") || s.has("VIN")); });
  const info = {};
  state.comps.forEach(c => {
    const prob = []; let pin = "";
    (LEGS[c.type] || []).forEach(([k, , lab]) => {
      const ps = pinsOf(`C:${c.id}:${k}`);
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
    c.pin = prob.length ? "" : pin; info[c.id] = prob;
  });
  return { P, H, f, info, short };
}

// Componentes que vienen con pin (solución, retos con componentes puestos): se ponen en la protoboard con sus cables
function normalizeComps() {
  state.bbAt ||= { x: 0, y: 0 }; state.wires ||= [];
  const o = state.bbAt;
  state.comps.forEach((c, i) => {
    if (c.id) return;
    c.id = "c" + Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5);
    const legs = LEGS[c.type] || [];
    if (!c.pin || !legs.length) { c.x ??= 680 + (i % 3) * 130; c.y ??= 100 + Math.floor(i / 3) * 190; return; }
    let col = 2 + i * 8; if (col > 44) col = 2 + (i % 6) * 8;
    c.x = bbX(col) + o.x - legs[0][1]; c.y = 792 + o.y - LEG_DY;
    const add = (a, b, color) => { if (!state.wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a))) state.wires.push({ a, b, color }); };
    const rail = (r, x) => { let k = Math.round((x - o.x - 46) / 18); if (k % 6 === 5) k--; return `H:${r}:${Math.max(0, Math.min(49, k))}`; };
    legs.forEach(([k, dx]) => {
      const lc = Math.round((c.x + dx - o.x - 46) / 18);
      if (k === "sig") add("P:" + c.pin, `H:h:${lc}`, WIRE[i % WIRE.length]);
      if (k === "gnd") { add(`H:j:${lc}`, rail("-b", c.x + dx), "#2b2b2b"); add("P:GND4", "H:-b:0", "#2b2b2b"); }
      if (k === "vcc") { add(`H:i:${lc}`, rail("+b", c.x + dx), "#E24B4A"); add("P:5V", "H:+b:1", "#E24B4A"); }
    });
  });
}

function drawCircuit() {
  normalizeComps();
  const A = state.circ = analyzeCirc(), ed = editing();
  let s = `<defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
  s += `<g transform="translate(${state.bbAt.x} ${state.bbAt.y})"><g${ed ? ' data-drag="bb" class="drag-art"' : ""}>${bbArt()}</g>${ed && selComp === "bb" ? `<rect x="12" y="592" width="976" height="356" rx="18" fill="none" stroke="#3B7DD8" stroke-width="3" stroke-dasharray="10 8" pointer-events="none"/>` : ""}</g>`;
  s += boardArt();
  if (ed) Object.entries(A.P).forEach(([id, p]) => { if (!p.comp) s += `<circle class="term" data-t="${id}"${p.g ? ` data-g="${p.g}"` : ""} cx="${p.x}" cy="${p.y}" r="${p.g ? 7 : 8}"/>`; });
  state.comps.forEach((c, i) => {
    const ok = !!c.pin, info = COMPONENTS[c.type], prob = A.info[c.id] || [];
    s += `<g><title>${ok ? "" : esc(prob.join(". "))}</title><rect x="${c.x - 70}" y="${c.y - 122}" width="140" height="36" rx="18" fill="${ok ? WIRE[i % WIRE.length] : "#FFF1E6"}" stroke="${ok ? "#fff" : "#FF6B57"}" stroke-width="3"/>
      <text x="${c.x}" y="${c.y - 97}" font-size="${ok ? 21 : 14}" fill="${ok ? "#fff" : "#C0392B"}" text-anchor="middle" ${F}>${ok ? `${info.icon} pin ${c.pin}` : `⚠ ${info.name} sin conectar`}</text></g>`;
  });
  if (!state.dragging) {
    let x0 = 0, y0 = 0, x1 = 1000 + Math.max(0, state.bbAt.x), y1 = 950 + state.bbAt.y;
    x0 = Math.min(x0, state.bbAt.x); y0 = Math.min(y0, state.bbAt.y + 580);
    state.comps.forEach(c => { x0 = Math.min(x0, c.x - 100); x1 = Math.max(x1, c.x + 100); y0 = Math.min(y0, c.y - 140); y1 = Math.max(y1, c.y + 90); });
    applyVB({ x: x0 - 10, y: y0 - 10, w: x1 - x0 + 20, h: y1 - y0 + 20 });
  }
  $("#board").innerHTML = s + `<g id="dyn"></g><g id="wires"></g>`;
  drawDyn(); drawWires();
}
// Patas de los componentes (se dibujan encima del componente)
function legsArt(c) {
  const long = (c.type === "led" || c.type === "buzzer");
  return (LEGS[c.type] || []).map(([k, dx, lab]) => `${long && k === "sig" ? `<path d="M${c.x + dx} ${c.y + 30} v8 l-6 5 l6 5 v6" fill="none" stroke="#A8B0B8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : `<line x1="${c.x + dx}" y1="${c.y + 30}" x2="${c.x + dx}" y2="${c.y + LEG_DY}" stroke="#A8B0B8" stroke-width="4" stroke-linecap="round"/>`}
    <circle class="term leg" data-t="C:${c.id}:${k}" cx="${c.x + dx}" cy="${c.y + LEG_DY}" r="6"/><text x="${c.x + dx}" y="${c.y + 26}" font-size="11" fill="#5f6b76" text-anchor="middle" ${F} pointer-events="none">${lab}</text>`).join("");
}
// Cables doblados en 90°: salen del Arduino hacia afuera (arriba o abajo), rodean la tarjeta por la derecha
// y cada cable usa su propio carril (k) para no quedar encima de otro. off = ajuste a mano (arrastrando el cable)
const BOARD = { x0: 0, y0: 62, x1: 578, y1: 478 };
const inBoard = p => p.x > BOARD.x0 && p.x < BOARD.x1 && p.y > BOARD.y0 && p.y < BOARD.y1;
function wireRoute(a, b, k, off = 0) {
  if (inBoard(b) && !inBoard(a)) [a, b] = [b, a];
  const L = (k % 10) * 9, xr = BOARD.x1 + 14 + L, top = p => p.y < 280;
  const yT = BOARD.y0 - 14 - L + off, yB = BOARD.y1 + 14 + L + off;
  let pts;
  if (inBoard(a) && inBoard(b)) pts = top(a) === top(b) ? [a, { x: a.x, y: top(a) ? yT : yB }, { x: b.x, y: top(a) ? yT : yB }, b]
    : [a, { x: a.x, y: top(a) ? yT : yB }, { x: xr, y: top(a) ? yT : yB }, { x: xr, y: top(b) ? yT : yB }, { x: b.x, y: top(b) ? yT : yB }, b];
  else if (inBoard(a) && top(a)) pts = b.x > xr ? [a, { x: a.x, y: yT }, { x: b.x, y: yT }, b] : [a, { x: a.x, y: yT }, { x: xr, y: yT }, { x: xr, y: yB }, { x: b.x, y: yB }, b];
  else if (inBoard(a)) pts = b.y > BOARD.y1 ? [a, { x: a.x, y: yB }, { x: b.x, y: yB }, b] : [a, { x: a.x, y: yB }, { x: xr, y: yB }, { x: xr, y: b.y }, b];
  else { const m = Math.abs(a.y - b.y) < 2 ? a.y - 12 - (k % 4) * 4 + off : (a.y + b.y) / 2 + ((k % 4) - 1.5) * 4 + off; pts = [a, { x: a.x, y: m }, { x: b.x, y: m }, b]; }
  return pts.filter((p, i) => !i || Math.abs(p.x - pts[i - 1].x) + Math.abs(p.y - pts[i - 1].y) > .5);
}
const ptsPath = pts => "M" + pts.map(p => `${Math.round(p.x * 10) / 10} ${Math.round(p.y * 10) / 10}`).join(" L");
const wirePts = [];
const wirePath = (a, b) => `M${a.x} ${a.y} L${b.x} ${b.y}`;
function drawWires() {
  const g = $("#wires"); if (!g || !state.circ) return;
  const P = state.circ.P, ed = editing();
  let s = state.wires.map((w, i) => {
    const a = P[w.a], b = P[w.b]; if (!a || !b) return "";
    const pts = wireRoute(a, b, i, w.off || 0), d = ptsPath(pts), on = selWire === i; wirePts[i] = pts;
    return `<g data-w="${i}" class="wire${on ? " sel" : ""}"><path d="${d}" fill="none" stroke="${on ? "#3B7DD8" : "#0004"}" stroke-width="${on ? 12 : 8.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${w.color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="transparent" stroke-width="16"/><circle cx="${a.x}" cy="${a.y}" r="4.5" fill="${w.color}" stroke="#fff" stroke-width="1.5"/><circle cx="${b.x}" cy="${b.y}" r="4.5" fill="${w.color}" stroke="#fff" stroke-width="1.5"/></g>`;
  }).join("");
  if (ed && selWire !== null && state.wires[selWire]) {
    const pts = wirePts[selWire] || [], seg = pts.slice(1).map((p, j) => [pts[j], p]).sort((u, v) => Math.hypot(v[1].x - v[0].x, v[1].y - v[0].y) - Math.hypot(u[1].x - u[0].x, u[1].y - u[0].y))[0];
    if (!seg) { g.innerHTML = s; return; }
    const mx = (seg[0].x + seg[1].x) / 2, my = (seg[0].y + seg[1].y) / 2 - 22;
    s += `<g data-wdel="${selWire}" style="cursor:pointer"><circle cx="${mx}" cy="${my}" r="16" fill="#E24B4A" stroke="#fff" stroke-width="3"/><text x="${mx}" y="${my + 6}" font-size="17" fill="#fff" text-anchor="middle" ${F}>✖</text></g>`;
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
function deleteWire(i) { state.wires.splice(i, 1); selWire = null; afterCircuitChange(); }
function afterCircuitChange() { drawStatic(); renderCompTools(); saveCurrent(); }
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
  const sv = $("#board");
  // Arrastrar componentes y protoboard (modo editar). Si la protoboard se mueve, sus componentes se van con ella
  sv.addEventListener("pointerdown", e => {
    const h = editing() && e.target.closest("[data-drag]"); if (!h) return;
    const p = svgPt(e), isBB = h.dataset.drag === "bb", main = isBB ? state.bbAt : state.comps[+h.dataset.drag], items = [main];
    if (!state.vb && state.vbNow) state.vb = { ...state.vbNow };
    if (isBB && state.circ) state.comps.forEach(c => { if ((LEGS[c.type] || []).some(([, dx]) => state.circ.H.has(hk(c.x + dx, c.y + LEG_DY)))) items.push(c); });
    drag = { items: items.map(o => ({ o, x: o.x, y: o.y })), px: p.x, py: p.y, comp: isBB ? null : main }; state.dragging = true; e.preventDefault();
    selComp = isBB ? "bb" : main.id; selWire = null;
  });
  addEventListener("pointermove", e => { if (!drag) return; const p = svgPt(e); drag.items.forEach(it => { it.o.x = Math.round(it.x + p.x - drag.px); it.o.y = Math.round(it.y + p.y - drag.py); }); drawStatic(); });
  addEventListener("pointerup", () => { if (!drag) return; if (drag.comp && wiringMode()) snapComp(drag.comp); drag = null; state.dragging = false; drawStatic(); if (wiringMode()) renderCompTools(); saveCurrent(); });
  sv.addEventListener("wheel", e => { e.preventDefault(); zoomAt(Math.min(1.12, Math.max(1 / 1.12, Math.exp(e.deltaY * .0010))), svgPt(e)); }, { passive: false });
  $("#zIn").onclick = () => zoomAt(1 / 1.25); $("#zOut").onclick = () => zoomAt(1.25);
  $("#zFit").onclick = () => { state.vb = null; drawStatic(); };
  sv.addEventListener("pointerover", e => { const g = e.target.dataset?.g; if (g) sv.querySelectorAll(`[data-g="${g}"]`).forEach(n => n.classList.add("hl")); });
  sv.addEventListener("pointerout", e => { const g = e.target.dataset?.g; if (g) sv.querySelectorAll(".hl").forEach(n => n.classList.remove("hl")); });
  sv.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    try { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); Blockly.common?.getSelected?.()?.unselect?.(); } catch {}
    const t = e.target, ed = editing() && wiringMode();
    if (ed) {
      const del = t.closest("[data-wdel]");
      if (del) { deleteWire(+del.dataset.wdel); e.stopImmediatePropagation(); return; }
      const term = t.closest("[data-t]");
      if (wireTmp) { if (term && term.dataset.t !== wireTmp.from) addWire(wireTmp.from, term.dataset.t); wireTmp = null; drawWires(); e.stopImmediatePropagation(); return; }
      if (term) { const p = svgPt(e); wireTmp = { from: term.dataset.t, x: p.x, y: p.y, sx: e.clientX, sy: e.clientY, down: true, moved: false }; selWire = null; drawWires(); e.stopImmediatePropagation(); return; }
      const w = t.closest("[data-w]");
      if (w) { selWire = +w.dataset.w; selComp = null; const p = svgPt(e), o = state.wires[selWire]; wdrag = { o, y0: p.y, off0: o.off || 0 }; drawStatic(); e.stopImmediatePropagation(); return; }
      if (!t.closest("[data-drag]") && (selWire !== null || selComp !== null)) { selWire = null; selComp = null; drawStatic(); }
    }
    if (t.closest("[data-drag],[data-press],[data-light]")) return;
    if (!state.vbNow) return;
    act = { sx: e.clientX, sy: e.clientY, v: { ...(state.vb || state.vbNow) } };
  });
  addEventListener("pointermove", e => {
    if (wdrag) { const p = svgPt(e); wdrag.o.off = Math.round((wdrag.off0 + p.y - wdrag.y0) / 3) * 3; drawWires(); }
    if (wireTmp) { const p = svgPt(e); wireTmp.x = p.x; wireTmp.y = p.y; if (Math.hypot(e.clientX - wireTmp.sx, e.clientY - wireTmp.sy) > 6) wireTmp.moved = true; drawWires(); }
    if (act) {
      const r = sv.getBoundingClientRect(), k = Math.max(act.v.w / r.width, act.v.h / r.height);
      state.vb = { ...act.v, x: act.v.x - (e.clientX - act.sx) * k, y: act.v.y - (e.clientY - act.sy) * k }; applyVB();
      sv.style.cursor = "grabbing";
    }
  });
  addEventListener("pointerup", e => {
    act = null; sv.style.cursor = "";
    if (wdrag) { wdrag = null; saveCurrent(); }
    if (wireTmp && wireTmp.down) {
      wireTmp.down = false;
      if (wireTmp.moved) { // arrastró: se une donde soltó, o desaparece si soltó en la nada
        const term = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-t]");
        const from = wireTmp.from; wireTmp = null;
        if (term && term.dataset.t !== from) addWire(from, term.dataset.t); else drawWires();
      }
    }
  });
  addEventListener("keydown", e => {
    if (!wiringMode() || !editing() || inField()) return;
    if (e.key === "Escape") { wireTmp = null; selWire = null; selComp = null; drawStatic(); }
    if ((e.key === "Delete" || e.key === "Backspace") && selWire !== null) { e.preventDefault(); deleteWire(selWire); }
  });
}
// Al soltar un componente cerca de la protoboard, sus patas se meten en los huecos
function snapComp(c) {
  const legs = LEGS[c.type] || []; if (!legs.length || !state.circ) return;
  const holes = Object.values(state.circ.P).filter(p => p.g), lx = c.x + legs[0][1], ly = c.y + LEG_DY;
  let best = null, bd = 14;
  holes.forEach(h => { const d = Math.hypot(h.x - lx, h.y - ly); if (d < bd) { bd = d; best = h; } });
  if (!best) return;
  const nx = c.x + best.x - lx, ny = c.y + best.y - ly, H = state.circ.H;
  if (legs.every(([, dx]) => H.has(hk(nx + dx, ny + LEG_DY)))) { c.x = nx; c.y = ny; }
}
// Panel del modo con cables: agregar componentes (sin pin: el pin lo dan los cables)
function renderWireTools() {
  const I = state.circ?.info || {};
  $("#freeTools").innerHTML = `<span class="tools-label">➕ Agregar:</span><select id="cType" aria-label="Componente">${Object.entries(COMPONENTS).map(([k, c]) => `<option value="${k}">${c.icon} ${c.name}</option>`).join("")}</select>
    <select id="cColor" aria-label="Color">${Object.keys(LED_COLORS).map(c => `<option>${c}</option>`).join("")}</select><button class="btn go sm" id="addComp">➕ Agregar</button>
    ${state.comps.map((c, i) => `<span class="chip" style="border-color:${c.pin ? WIRE[i % WIRE.length] : "#FF6B57"}" title="${esc((I[c.id] || []).join(". "))}">${COMPONENTS[c.type].icon} ${c.pin ? "pin " + c.pin : "⚠"}<button data-info="${c.type}" title="¿Cómo se conecta?">❓</button><button data-rm="${i}" title="Quitar">✖</button></span>`).join("")}
    <button class="btn ghost sm" id="wHelp">❓ Cables</button><button class="btn ghost sm" id="bbHelp">❓ Protoboard</button>${state.wires.length ? '<button class="btn ghost sm" id="wClear">🧹 Quitar cables</button>' : ""}`;
  const col = () => $("#cColor").style.display = $("#cType").value === "led" ? "" : "none";
  $("#cType").onchange = col; col();
  $("#addComp").onclick = () => {
    if (state.comps.length >= 6) return toast("Máximo 6 componentes");
    const t = $("#cType").value, n = state.comps.length;
    state.comps.push({ id: "c" + Date.now().toString(36), type: t, ...(t === "led" ? { color: $("#cColor").value } : {}), x: 660 + (n % 3) * 160, y: 130 + Math.floor(n / 3) * 190, pin: "" });
    afterCircuitChange(); toast("Arrástralo a la protoboard y conéctalo con cables 🔌");
    if (!toursDone().includes("lesson:comp_" + t) && $("#tour").hidden) startTour("lesson:comp_" + t);
  };
  $$("#freeTools [data-rm]").forEach(b => b.onclick = () => { const c = state.comps[+b.dataset.rm]; state.wires = state.wires.filter(w => !w.a.startsWith(`C:${c.id}:`) && !w.b.startsWith(`C:${c.id}:`)); state.comps.splice(+b.dataset.rm, 1); selWire = null; afterCircuitChange(); });
  $$("#freeTools [data-info]").forEach(b => b.onclick = () => startTour("lesson:comp_" + b.dataset.info));
  $("#wHelp").onclick = () => { if (!editing()) setEditing(true); startTour("wiring"); };
  $("#bbHelp").onclick = () => startTour("lesson:protoboard");
  if ($("#wClear")) $("#wClear").onclick = () => modal("🧹 ¿Quitar todos los cables?", "<p class='big-p'>Los componentes se quedan donde están.</p>", [["Sí, quitarlos", "stop", () => { state.wires = []; selWire = null; afterCircuitChange(); }]]);
}
