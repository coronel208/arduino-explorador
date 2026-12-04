// Chispi Lab — navegación, simulador, retos, estrellas, clases y tours
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
// Progreso que llega desde la dirección vieja (#migrar=…): se une con el de este navegador sin borrar nada
(() => {
  const m = location.hash.match(/^#migrar=([\w-]+)$/); if (!m) return;
  try {
    const P = "arduinoKids4.", old = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))));
    const cur = k => { try { return JSON.parse(localStorage.getItem(P + k)); } catch { return null; } }, put = (k, v) => localStorage.setItem(P + k, JSON.stringify(v));
    Object.entries(old).forEach(([k, raw]) => {
      let v; try { v = JSON.parse(raw); } catch { return; }
      const mine = cur(k);
      if (mine === null || mine === undefined) return put(k, v);
      if (k === "stars" || k === "solSeen") { const out = { ...mine }; Object.entries(v).forEach(([id, x]) => { if (typeof x === "object" && x) { const w = { ...x, ...(out[id] || {}) }; Object.keys(x).forEach(f => { if (x[f] === true) w[f] = true; }); out[id] = w; } else out[id] = out[id] ?? x; }); put(k, out); }
      else if (k === "tours" && Array.isArray(v)) put(k, [...new Set([...mine, ...v])]);
      else if (k === "inventos" && Array.isArray(v)) { const have = new Set(mine.map(x => JSON.stringify(x))); put(k, [...mine, ...v.filter(x => !have.has(JSON.stringify(x)))]); }
    });
  } catch {}
  history.replaceState(null, "", location.pathname + "#/home");
})();
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("arduinoKids4." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("arduinoKids4." + k, JSON.stringify(v)); window.onStoreChange?.(); } catch {} },
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), Math.max(2400, m.length * 70)); }
// Chispi: recortes de la hoja de imágenes (img/chispi.webp, 1376×768). [x, y, ancho, alto]
const FACES = { neutral: [70, 40, 240, 300], feliz: [365, 40, 320, 300], pensando: [760, 40, 240, 300], sorprendido: [1030, 40, 310, 300], pista: [200, 395, 270, 310], triste: [580, 395, 230, 310], guino: [925, 395, 260, 310] };
function faceHTML(name = "neutral", h = 56) { const [x, y, w, hh] = FACES[name] || FACES.neutral, k = h / hh; return `<span class="cface" style="width:${Math.round(w * k)}px;height:${h}px;background-size:${1376 * k}px ${768 * k}px;background-position:${-x * k}px ${-y * k}px"></span>`; }
function logoHTML(x, y, w, h, H) { const k = H / h; return `<span class="clogo" style="width:${Math.round(w * k)}px;height:${H}px;background-size:${1376 * k}px ${768 * k}px;background-position:${-x * k}px ${-y * k}px"></span>`; }
function say(m, face = "neutral") { $("#chispiMsg").textContent = m; $("#chispiFace").innerHTML = faceHTML(face, 64); $("#chispi").hidden = false; }
$("#chispiFace").innerHTML = faceHTML("neutral", 64); $("#pillFace").innerHTML = faceHTML("neutral", 22); $("#brandLogo").innerHTML = logoHTML(82, 203, 316, 316, 40);
// el logo y el ícono de la pestaña salen de la misma imagen, con las esquinas transparentes (sin fondo crema)
(() => { const im = new Image(); im.onload = () => { try {
  const cut = n => { const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"); g.drawImage(im, 82, 203, 316, 316, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n), px = d.data, bg = [px[0], px[1], px[2]], seen = new Uint8Array(n * n), q = [[0, 0], [n - 1, 0], [0, n - 1], [n - 1, n - 1]];
    while (q.length) { const [x, y] = q.pop(); if (x < 0 || y < 0 || x >= n || y >= n || seen[y * n + x]) continue; seen[y * n + x] = 1; const i = (y * n + x) * 4; if (Math.abs(px[i] - bg[0]) + Math.abs(px[i + 1] - bg[1]) + Math.abs(px[i + 2] - bg[2]) > 40) continue; px[i + 3] = 0; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    g.putImageData(d, 0, 0); return c.toDataURL("image/png"); };
  const l = $("#favicon"); l.type = "image/png"; l.href = cut(64);
  $("#brandLogo").innerHTML = `<img src="${cut(96)}" alt="" width="44" height="44">`;
} catch {} }; im.src = "img/logo.webp"; })();

/* ---------- Progreso: estrellas ---------- */
const stars = () => store.get("stars", {});
const gold = id => !!stars()[id]?.g, blue = id => !!stars()[id]?.b;
function award(id, kind) { const s = stars(); s[id] = { ...(s[id] || {}), [kind]: 1 }; store.set("stars", s); }
const toursDone = () => store.get("tours", []);
const levelOf = n => EXPERIMENTS.filter(x => x.level === n);
const levelOpen = n => n === 1 || levelOf(n - 1).filter(x => gold(x.id)).length >= UNLOCK_PER_LEVEL;
const STEPS = ["board", "project"];
const STEP_NAME = { board: "1. Conoce la tarjeta", project: "2. Tu primer experimento con Chispi" };
const nextStep = () => STEPS.find(k => !toursDone().includes(k));
const labOpen = () => !nextStep();

const state = {
  view: "home", mode: "experiments", exp: null, invento: null, comps: [], editor: "blocks",
  pins: {}, servo: {}, pressed: {}, light: {}, sounding: {}, modes: {},
  running: false, token: 0, speed: 1, lastCheckOk: null,
};

/* ======================= Navegación ======================= */
function lockedMsg() {
  const k = nextStep();
  modal("🔒 ¡Todavía no!", `<p class="big-p">Antes de entrar al laboratorio tienes que completar los 3 pasos del camino del inventor.</p><p class="big-p">Te falta: <b>${STEP_NAME[k]}</b></p>`, [[`Ir a ${STEP_NAME[k]} →`, "go", () => startTour(k)]]);
}
function go(view, force) {
  if (view === "lab" && !labOpen() && !force) { if (state.view !== "home") go("home"); lockedMsg(); return; }
  state.view = view; document.body.classList.toggle("in-lab", view === "lab"); // el menú de arriba solo se puede esconder dentro del laboratorio
  if (location.hash !== "#/" + view) history.replaceState(null, "", "#/" + view);
  $$(".view").forEach(v => v.hidden = v.id !== "view-" + view);
  $$(".nav [data-go]").forEach(b => b.classList.toggle("on", b.dataset.go === view));
  $$(".nav [data-go=lab]").forEach(b => b.textContent = labOpen() ? "🧪 Laboratorio" : "🔒 Laboratorio");
  if (view === "home") renderHome();
  if (view === "arduino") renderArduino();
  if (view === "guide") renderGuide();
  if (view === "lab") { initEditors(); if (!state.exp && !state.invento) setMode("experiments"); else refreshEditors(); }
  if (view !== "lab") stop();
  window.scrollTo(0, 0);
}
document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) go(g.dataset.go); });
addEventListener("hashchange", () => { const v = location.hash.replace("#/", ""); if (["home", "arduino", "guide", "lab"].includes(v) && v !== state.view) go(v); });

/* ======================= Inicio ======================= */
function renderHome() {
  const tours = toursDone(), total = EXPERIMENTS.length;
  const g = EXPERIMENTS.filter(x => gold(x.id)).length, bl = EXPERIMENTS.filter(x => blue(x.id)).length;
  $("#heroImg").src = PHOTOS.uno3d.src;
  const pct = Math.round((g + tours.filter(t => STEPS.includes(t)).length) / (total + 3) * 100);
  $("#homeBar").style.width = pct + "%"; $("#homeProg").textContent = `Tu progreso: ${pct}%`;
  $("#starShelf").innerHTML = `<span class="shelf-count">⭐ ${g}/${total}</span><span class="shelf-count blue">💙 ${bl}/${total}</span>
    <div class="shelf">${EXPERIMENTS.map(x => `<i class="${gold(x.id) ? "g" : ""} ${blue(x.id) ? "b" : ""}" title="${esc(x.title)}"></i>`).join("")}</div>`;
  const step = (k, n, ic, bg, t, p, goTxt, locked) => ({ n, ic, bg, t, p, go: goTxt, act: "tour:" + k, done: tours.includes(k), locked });
  const cards = [
    step("board", "Paso 1", "🔌", "#E6F1FB", "Conoce la tarjeta", "Descubre las partes de un Arduino UNO real con fotos.", "Ver recorrido →", false),
    step("project", "Paso 2", "🚀", "#E1F5EE", "Tu primer experimento con Chispi", "Haz parpadear un LED y aprende a usar todo el laboratorio.", "Empezar →", !tours.includes("board")),
    ...LEVELS.map(L => { const lv = levelOf(L.n), open = labOpen() && levelOpen(L.n);
      return { n: `${lv.filter(x => gold(x.id)).length}/${lv.length} ⭐`, ic: L.icon, bg: L.color + "22", t: `Nivel ${L.n}: ${L.name}`, p: open ? L.text : !labOpen() ? "Termina los 3 pasos primero." : `Se abre con ${UNLOCK_PER_LEVEL} ⭐ del nivel ${L.n - 1}.`, go: open ? (L.mode === "code" ? "⌨️ Retos en código →" : "🧩 Retos en bloques →") : "🔒 Bloqueado", act: "level:" + L.n, locked: !open }; }),
    { n: "Guía", ic: "📘", bg: "#E6F1FB", t: "Así funciona el código", p: "Aprende qué significa cada línea del código Arduino y su bloque.", go: "Leer la guía →", act: "guide" },
    { n: "Libre", ic: "🎨", bg: "#FBEAF0", t: "Mis inventos", p: "Elige tus componentes y crea lo que imagines, en bloques o en código.", go: labOpen() ? "Crear →" : "🔒 Termina los 3 pasos", act: "free", locked: !labOpen() },
  ];
  $("#homeCards").innerHTML = cards.map(c => `<button class="card ${c.done ? "done" : ""} ${c.locked ? "locked" : ""}" data-act="${c.act}">
    <span class="num">${c.n}</span><span class="ic" style="background:${c.bg}">${c.ic}</span><h3>${c.t}</h3><p>${c.p}</p><span class="go-txt">${c.go}</span></button>`).join("");
  $("#credits").innerHTML = "Fotos reales de Wikimedia Commons: " + Object.values(PHOTOS).map(p => `<a href="${p.page}" target="_blank" rel="noopener">${esc(p.author)} (${p.lic})</a>`).join(" · ");
}
$("#homeCards").addEventListener("click", e => {
  const a = e.target.closest("[data-act]")?.dataset.act; if (!a) return;
  if (a === "guide") return go("guide");
  if (a.startsWith("tour:")) { const k = a.slice(5); if (STEPS.indexOf(k) > STEPS.indexOf(nextStep() ?? "project")) return toast(`Primero completa: ${STEP_NAME[nextStep()]} 🔒`); return startTour(k); }
  if (!labOpen()) return lockedMsg();
  if (a === "free") { go("lab"); setMode("free"); }
  if (a.startsWith("level:")) { const n = +a.slice(6); if (!levelOpen(n)) return toast(`Consigue ${UNLOCK_PER_LEVEL} ⭐ del nivel ${n - 1} primero 🔒`); go("lab"); openMission((levelOf(n).find(x => !gold(x.id)) || levelOf(n)[0]).id); }
});

/* ======================= La tarjeta (foto real) ======================= */
function renderArduino(sel) {
  $("#partsPhoto").innerHTML = `<img src="${PHOTOS.uno.src}" alt="Tarjeta Arduino UNO real">` +
    PARTS.map((p, i) => `<button class="hotspot ${sel === p.id ? "on" : ""}" data-part="${p.id}" style="left:${p.x}%;top:${p.y}%" title="${p.name}">${i + 1}</button>`).join("");
  const p = PARTS.find(x => x.id === sel), list = `<div class="part-list">${PARTS.map((q, i) => `<button data-part="${q.id}">${i + 1}. ${q.name}</button>`).join("")}</div>`;
  $("#partInfo").innerHTML = p ? `<div class="big">${p.icon}</div><h2>${p.name}</h2><p>${p.text}</p>${list}`
    : `<div class="big">🔍</div><h2>Explora la tarjeta</h2><p>Esta es una foto de un Arduino UNO de verdad. Toca los círculos con números o presiona «Recorrido guiado».</p>${list}`;
  $("#compGallery").innerHTML = Object.entries(COMPONENTS).map(([k, c]) => `<div class="comp-card"><div class="ph">${c.photo ? `<img src="${PHOTOS[c.photo].src}" alt="${c.name} real">` : `<svg viewBox="560 0 240 150">${compArt({ type: k, pin: "2", color: "rojo" }, 680, 75, false)}</svg>`}</div><h3>${c.icon} ${c.name}</h3><p>${c.info}</p>${COMP_HOWTO[k] ? `<p class="howto">🔌 <b>+ y −:</b> ${COMP_HOWTO[k]}</p>` : ""}</div>`).join("");
}
$("#view-arduino").addEventListener("click", e => { const p = e.target.closest("[data-part]"); if (p) renderArduino(p.dataset.part); });
$("#boardTourBtn").onclick = () => startTour("board");

/* ======================= Guía del código ======================= */
function renderGuide() {
  const done = toursDone();
  const items = [["board", TOURS.board.name, "🔌"], ["project", TOURS.project.name, "🚀"], ["sim", "Repaso: las partes del laboratorio", "🕹️"], ["connect", TOURS.connect.name, "🔌"], ["editor", TOURS.editor.name, "⌨️"],
    ...Object.entries(LESSONS).map(([k, l]) => ["lesson:" + k, l.name.replace("Clase: ", ""), l.steps[0].art]),
    ...Object.entries(CAT_INTRO).map(([k, c]) => ["cat:" + k, c.title.replace("Caja nueva: ", "Caja "), ""])];
  $("#replayList").innerHTML = items.map(([k, name, ic]) => done.includes(k)
    ? `<button class="replay-item" data-replay="${k}"><span>${ic}</span>${esc(name)}<small>▶ Repetir</small></button>`
    : `<button class="replay-item locked" disabled><span>🔒</span>${esc(name)}<small>Aún no la ves</small></button>`).join("");
  $("#guideList").innerHTML = CODE_GUIDE.map(g => `<article class="guide-card"><h3>${g.icon} ${g.title}</h3><p>${g.text}</p>
    <div class="equiv">${g.block ? `${blockPic(g.block[0], g.block[1])}<span class="eq">=</span>` : ""}<pre class="code">${hl(g.code)}</pre></div></article>`).join("");
}
$("#replayList").addEventListener("click", e => { const k = e.target.closest("[data-replay]")?.dataset.replay; if (k) startTour(k); });
function hl(code) {
  const e = code.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  return e.replace(/(\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(void|int|float|bool|if|else|for|while|return|true|false|HIGH|LOW|OUTPUT|INPUT|#include|Servo)\b|\b(pinMode|digitalWrite|digitalRead|analogRead|delay|tone|noTone|Serial|println|print|begin|random|write|attach|setup|loop)\b|\b(\d+(?:\.\d+)?)\b/gm,
    (m, c, s, k, f, n) => c ? `<i class="t-c">${c}</i>` : s ? `<i class="t-s">${s}</i>` : k ? `<i class="t-k">${k}</i>` : f ? `<i class="t-f">${f}</i>` : `<i class="t-n">${n}</i>`);
}

/* ======================= Tarjeta ilustrada del simulador ======================= */
const TOP = ["AREF", "GND", "13", "12", "11", "10", "9", "8", null, "7", "6", "5", "4", "3", "2", "1", "0"];
const pinPos = {};
(() => { let x = 205; TOP.forEach(p => { if (p === null) { x += 12; return; } pinPos[p] = { x, y: 101 }; x += 20; }); ANALOG.forEach((a, i) => pinPos[a] = { x: 400 + i * 20, y: 451 }); })();
const SLOTS = [[680, 118], [880, 118], [680, 284], [880, 284], [680, 450], [880, 450]];
const WIRE = ["#FF6B57", "#FFC93C", "#5BC85B", "#B28DFF", "#FF7EB6", "#4FA3FF"];
const PWM = ["3", "5", "6", "9", "10", "11"];
const F = 'font-family="Nunito" font-weight="800"';

function boardArt() {
  let s = `<defs>
    <linearGradient id="pcbG" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#16AFC3"/><stop offset=".55" stop-color="#0C8EA0"/><stop offset="1" stop-color="#087789"/></linearGradient>
    <linearGradient id="metalG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6F8FA"/><stop offset=".45" stop-color="#C5CCD4"/><stop offset="1" stop-color="#8E98A3"/></linearGradient>
    <linearGradient id="chipG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3A3A"/><stop offset="1" stop-color="#141414"/></linearGradient>
    <radialGradient id="capG" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".6" stop-color="#2f2f2f"/><stop offset="1" stop-color="#1a1a1a"/></radialGradient>
    <filter id="ardShadow" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#04323a" flood-opacity=".45"/></filter>
  </defs>
  <rect x="20" y="70" width="540" height="400" rx="26" fill="url(#pcbG)" stroke="#07606D" stroke-width="6" filter="url(#ardShadow)"/>
  <rect x="34" y="84" width="512" height="372" rx="18" fill="none" stroke="#ffffff30" stroke-width="2" stroke-dasharray="3 6"/>
  <g fill="none" stroke="#ffffff1c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M108 175H150M196 183H236V232H300"/><path d="M226 275H250V336M196 207V250H160"/><path d="M140 128V150M154 128V160"/><path d="M500 262H528V318H470"/><path d="M300 300H250M330 300V326"/><circle cx="236" cy="232" r="3"/><circle cx="300" cy="232" r="3"/><circle cx="528" cy="318" r="3"/></g>
  ${[[60, 108], [522, 108], [60, 432], [522, 432]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#F2F5F8" stroke="#B9C1C9" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5.5" fill="#075F6C"/><circle cx="${x - 4}" cy="${y - 4}" r="3" fill="#ffffff90"/>`).join("")}
  <rect x="4" y="132" width="104" height="86" rx="8" fill="url(#metalG)" stroke="#7F8A96" stroke-width="3"/><rect x="18" y="148" width="76" height="54" rx="4" fill="#58636E"/><rect x="24" y="156" width="64" height="38" rx="3" fill="#2a3138"/><rect x="18" y="148" width="76" height="9" rx="4" fill="#ffffff44"/><rect x="4" y="132" width="104" height="10" rx="6" fill="#ffffff66"/>
  <rect x="4" y="356" width="96" height="84" rx="12" fill="#262626" stroke="#111" stroke-width="2"/><rect x="8" y="360" width="88" height="14" rx="8" fill="#ffffff14"/><circle cx="56" cy="400" r="22" fill="#383838" stroke="#4a4a4a" stroke-width="2"/><circle cx="56" cy="400" r="9" fill="#8a8a8a"/><circle cx="53" cy="397" r="3" fill="#ffffffaa"/>
  <rect x="118" y="92" width="36" height="36" rx="6" fill="url(#metalG)" stroke="#8E98A3" stroke-width="2"/><circle cx="136" cy="110" r="12" fill="#E24B4A" stroke="#a32d2d" stroke-width="2"/><circle cx="132" cy="106" r="4" fill="#ffffff88"/>
  <text x="136" y="144" font-size="10" fill="#fff" text-anchor="middle" ${F}>RESET</text>
  <rect x="150" y="160" width="46" height="46" rx="5" fill="url(#chipG)"/><circle cx="160" cy="170" r="2.5" fill="#ffffff55"/>${Array.from({ length: 5 }, (_, i) => `<rect x="${155 + i * 8}" y="155" width="4" height="5" fill="#C9CFD6"/><rect x="${155 + i * 8}" y="206" width="4" height="5" fill="#C9CFD6"/>`).join("")}
  <rect x="160" y="262" width="66" height="24" rx="12" fill="url(#metalG)" stroke="#8a939d" stroke-width="2"/><text x="193" y="279" font-size="11" fill="#4f5a65" text-anchor="middle" ${F}>16.000</text>
  ${[[120, 312], [120, 358]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="19" fill="url(#capG)" stroke="#111" stroke-width="2"/><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#ffffff22" stroke-width="2"/><path d="M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16" stroke="#7a7a7a" stroke-width="2"/><path d="M${x - 17} ${y - 5}a18 18 0 0 0 0 10z" fill="#d8d8d8"/>`).join("")}
  <rect x="250" y="336" width="250" height="62" rx="6" fill="url(#chipG)" stroke="#000" stroke-width="1.5"/><rect x="254" y="340" width="242" height="8" rx="3" fill="#ffffff12"/>${Array.from({ length: 14 }, (_, i) => `<rect x="${258 + i * 17.3}" y="327" width="7" height="10" rx="1" fill="#C9CFD6"/><rect x="${258 + i * 17.3}" y="397" width="7" height="10" rx="1" fill="#C9CFD6"/>`).join("")}
  <path d="M250 358 a9 9 0 0 1 0 18" fill="#4a4a4a"/><text x="380" y="373" font-size="15" fill="#9a9a9a" text-anchor="middle" font-family="monospace">ATMEGA328P</text>
  <g stroke="#fff" stroke-width="7" fill="none"><ellipse cx="318" cy="215" rx="28" ry="19"/><ellipse cx="370" cy="215" rx="28" ry="19"/></g>
  <path d="M306 215h14M366 215h10M371 210v10" stroke="#fff" stroke-width="4"/>
  <rect x="418" y="190" width="104" height="50" rx="25" fill="none" stroke="#fff" stroke-width="4"/><text x="470" y="227" font-size="34" fill="#fff" text-anchor="middle" font-style="italic" ${F}>UNO</text>
  <text x="344" y="266" font-size="20" fill="#fff" text-anchor="middle" letter-spacing="6" ${F}>ARDUINO</text>
  <rect x="190" y="86" width="345" height="30" rx="4" fill="#1B1B1B"/>
  <rect x="200" y="436" width="146" height="30" rx="4" fill="#1B1B1B"/><rect x="390" y="436" width="125" height="30" rx="4" fill="#1B1B1B"/>
  <text x="360" y="152" font-size="11" fill="#d8f3f6" text-anchor="middle" ${F}>DIGITAL (PWM ~)</text>
  <text x="452" y="420" font-size="11" fill="#d8f3f6" text-anchor="middle" ${F}>ANALOG IN</text><text x="272" y="420" font-size="11" fill="#d8f3f6" text-anchor="middle" ${F}>POWER</text>`;
  TOP.forEach(p => { if (p === null) return; const { x, y } = pinPos[p];
    s += `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="2" fill="#050505"/><rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="#B8962E"/>
    <text x="${x}" y="${y + 30}" font-size="${p.length > 2 ? 7 : 11}" fill="#fff" text-anchor="middle" ${F} transform="rotate(${p.length > 2 ? -90 : 0} ${x} ${y + 27})">${PWM.includes(p) ? "~" : ""}${p}</text>`; });
  ["IOREF", "RST", "3V3", "5V", "GND", "GND", "VIN"].forEach((l, i) => { const x = 210 + i * 20;
    s += `<rect x="${x - 6}" y="445" width="12" height="12" rx="2" fill="#050505"/><rect x="${x - 3}" y="448" width="6" height="6" fill="#B8962E"/><text x="${x}" y="${l.length > 3 ? 434 : 432}" font-size="${l.length > 3 ? 6 : 8}" fill="#fff" text-anchor="middle" ${F}>${l}</text>`; });
  ANALOG.forEach(a => { const { x, y } = pinPos[a]; s += `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="2" fill="#050505"/><rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="#B8962E"/><text x="${x}" y="432" font-size="9" fill="#fff" text-anchor="middle" ${F}>${a}</text>`; });
  [["L", 172], ["TX", 190], ["RX", 208]].forEach(([l, y]) => s += `<rect x="226" y="${y - 4}" width="16" height="8" rx="2" fill="#8a7a3c"/><text x="248" y="${y + 4}" font-size="10" fill="#fff" ${F}>${l}</text>`);
  s += `<rect x="508" y="160" width="16" height="8" rx="2" fill="#5BC85B"/><circle cx="516" cy="164" r="14" fill="#5BC85B" opacity=".35" filter="url(#blur)"/><text x="512" y="185" font-size="10" fill="#fff" ${F}>ON</text>`;
  return s;
}

const sonarDist = p => { const c = state.comps.find(z => z.type === "sonar" && (z.pins?.trig === String(p) || z.pins?.echo === String(p))); return c ? state.light["d:" + c.id] ?? 100 : 100; };
const analogOf = p => state.light[p] ?? (state.comps.some(c => c.pin === p && c.type === "pot") ? 512 : 900);
function compArt(c, cx, cy, interactive = true) {
  const on = !!state.pins[c.pin];
  if (c.type === "led") {
    const col = LED_COLORS[c.color] || LED_COLORS.rojo, id = "g" + c.pin;
    return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="${col}" stop-opacity=".9"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>
      ${on ? `<circle cx="${cx}" cy="${cy - 18}" r="62" fill="url(#${id})" class="led-halo"/>` : ""}
      <line x1="${cx - 8}" y1="${cy + 14}" x2="${cx - 8}" y2="${cy + 44}" stroke="#A8B0B8" stroke-width="4" stroke-linecap="round"/><line x1="${cx + 8}" y1="${cy + 14}" x2="${cx + 8}" y2="${cy + 36}" stroke="#A8B0B8" stroke-width="4" stroke-linecap="round"/>
      <rect x="${cx - 21}" y="${cy + 6}" width="42" height="9" rx="3" fill="${col}" opacity="${on ? 1 : .85}" stroke="#0002" stroke-width="2"/>
      <path d="M${cx - 17} ${cy + 7} V${cy - 22} A17 17 0 0 1 ${cx + 17} ${cy - 22} V${cy + 7} Z" fill="${col}" opacity="${on ? 1 : .85}" stroke="${on ? "#fff" : "#0003"}" stroke-width="2"/>
      <ellipse cx="${cx - 7}" cy="${cy - 22}" rx="4" ry="9" fill="#fff" opacity="${on ? .85 : .45}"/>`;
  }
  if (c.type === "button") {
    const pr = state.pressed[c.pin];
    return `<g class="${interactive ? "comp" : ""}" data-press="${c.pin}">
      ${[[-30, -30], [22, -30], [-30, 22], [22, 22]].map(([a, b]) => `<rect x="${cx + a}" y="${cy - 14 + b}" width="8" height="16" rx="2" fill="#B8BEC6"/>`).join("")}
      <rect x="${cx - 30}" y="${cy - 44}" width="60" height="60" rx="8" fill="#2b2b2b"/>
      <circle class="${pr ? "" : "btn-idle"}" cx="${cx}" cy="${cy - 14}" r="${pr ? 16 : 20}" style="transition:r .15s" fill="${pr ? "#B42F22" : "#E24B4A"}" stroke="#151515" stroke-width="4"/>
      ${pr ? `<circle class="press-ring" cx="${cx}" cy="${cy - 14}" r="24" fill="none" stroke="#FFC93C" stroke-width="4"/>` : ""}
      <circle cx="${cx - 6}" cy="${cy - 21}" r="5" fill="#fff" opacity="${pr ? .2 : .5}"/></g>`;
  }
  if (c.type === "rgb") {
    const p = c.pins || {}, v = k => state.pins[p[k]] ? 255 : 0, on = v("r") || v("g") || v("b"), col = on ? `rgb(${v("r")},${v("g")},${v("b")})` : "#E8EEF3";
    return `${on ? `<circle cx="${cx}" cy="${cy - 18}" r="62" fill="${col}" opacity=".35" filter="url(#blur)"/>` : ""}<rect x="${cx - 36}" y="${cy + 6}" width="72" height="9" rx="3" fill="${col}" stroke="#0002" stroke-width="2"/>
      <path d="M${cx - 30} ${cy + 7} V${cy - 22} A30 30 0 0 1 ${cx + 30} ${cy - 22} V${cy + 7} Z" fill="${col}" opacity="${on ? 1 : .8}" stroke="${on ? "#fff" : "#0003"}" stroke-width="2"/>
      <text x="${cx}" y="${cy - 12}" font-size="14" text-anchor="middle" fill="#22313F" ${F}>RGB</text>`;
  }
  if (c.type === "seg7") {
    const p = c.pins || {}, on = k => !!state.pins[p[k]], col = k => on(k) ? "#FF3B3B" : "#3A2A2A";
    return `<rect x="${cx - 70}" y="${cy - 88}" width="140" height="100" rx="10" fill="#1B1B1B" stroke="#000" stroke-width="2"/>
      <rect x="${cx - 26}" y="${cy - 80}" width="52" height="9" rx="4" fill="${col("a")}"/><rect x="${cx - 26}" y="${cy - 42}" width="52" height="9" rx="4" fill="${col("g")}"/><rect x="${cx - 26}" y="${cy - 4}" width="52" height="9" rx="4" fill="${col("d")}"/>
      <rect x="${cx + 28}" y="${cy - 76}" width="9" height="34" rx="4" fill="${col("b")}"/><rect x="${cx + 28}" y="${cy - 38}" width="9" height="34" rx="4" fill="${col("c")}"/>
      <rect x="${cx - 37}" y="${cy - 76}" width="9" height="34" rx="4" fill="${col("f")}"/><rect x="${cx - 37}" y="${cy - 38}" width="9" height="34" rx="4" fill="${col("e")}"/>`;
  }
  if (c.type === "sonar") {
    const d = state.light["d:" + c.id] ?? 100;
    return `<rect x="${cx - 48}" y="${cy - 34}" width="96" height="48" rx="6" fill="#2F6FD8" stroke="#1B4A9C" stroke-width="2"/>
      ${[-24, 24].map(a => `<circle cx="${cx + a}" cy="${cy - 10}" r="17" fill="#C9D1D9" stroke="#8794A0" stroke-width="3"/><circle cx="${cx + a}" cy="${cy - 10}" r="9" fill="#4A525C"/>`).join("")}
      <g class="${interactive ? "comp" : ""}" data-dist="${c.id}"><rect x="${cx - 50}" y="${cy - 62}" width="100" height="12" rx="6" fill="#fff" stroke="#22313F" stroke-width="2"/><circle cx="${cx - 50 + d / 200 * 100}" cy="${cy - 56}" r="9" fill="#E24B4A" stroke="#fff" stroke-width="2"/></g>
      <rect x="${cx - 35}" y="${cy + 22}" width="70" height="18" rx="9" fill="#2F6FD8"/><text x="${cx}" y="${cy + 35}" font-size="12" fill="#fff" text-anchor="middle" ${F}>${d} cm</text>`;
  }
  if (c.type === "motor") {
    const on = !!state.pins[c.pin];
    return `<rect x="${cx - 28}" y="${cy - 30}" width="56" height="44" rx="10" fill="#8A94A0" stroke="#4A525C" stroke-width="3"/><rect x="${cx - 14}" y="${cy - 36}" width="28" height="8" rx="3" fill="#4A525C"/>
      <g class="${on ? "spin" : ""}"><rect x="${cx - 30}" y="${cy - 56}" width="60" height="7" rx="3" fill="#E24B4A"/><rect x="${cx - 3.5}" y="${cy - 82}" width="7" height="60" rx="3" fill="#E24B4A"/></g><circle cx="${cx}" cy="${cy - 52}" r="6" fill="#22313F"/>`;
  }
  if (c.type === "switch") {
    const on = !!state.pressed[c.pin];
    return `<g class="${interactive ? "comp" : ""}" data-press="${c.pin}"><rect x="${cx - 34}" y="${cy - 30}" width="68" height="40" rx="8" fill="#2B2B2B"/><rect x="${cx - 24}" y="${cy - 20}" width="48" height="20" rx="10" fill="${on ? "#2EE05F" : "#6B7480"}"/>
      <circle cx="${cx + (on ? 14 : -14)}" cy="${cy - 10}" r="8" fill="#fff" style="transition:cx .15s"/><text x="${cx}" y="${cy + 6}" font-size="11" fill="#fff" text-anchor="middle" ${F}>${on ? "ON" : "OFF"}</text></g>`;
  }
  if (c.type === "buzzer") {
    const snd = state.sounding[c.pin];
    return `<circle cx="${cx}" cy="${cy - 10}" r="34" fill="#1d1d1d"/><circle cx="${cx}" cy="${cy - 10}" r="25" fill="none" stroke="#333" stroke-width="3"/><circle cx="${cx}" cy="${cy - 10}" r="6" fill="#555"/>
      <text x="${cx - 18}" y="${cy - 24}" font-size="12" fill="#aaa" ${F}>+</text>
      ${snd ? [14, 26].map(r => `<path d="M${cx + 40} ${cy - 10 - r} a${r + 6} ${r + 6} 0 0 1 0 ${2 * r}" fill="none" stroke="#E5559A" stroke-width="4" class="wave"/><path d="M${cx - 40} ${cy - 10 - r} a${r + 6} ${r + 6} 0 0 0 0 ${2 * r}" fill="none" stroke="#E5559A" stroke-width="4" class="wave"/>`).join("")
        + `<rect x="${cx - 34}" y="${cy + 26}" width="68" height="20" rx="10" fill="#E5559A"/><text x="${cx}" y="${cy + 41}" font-size="12" fill="#fff" text-anchor="middle" ${F}>♪ ${esc(snd)}</text>` : ""}`;
  }
  if (c.type === "servo") {
    const target = state.servo[c.pin] ?? 90, deg = Math.round(servoShown[c.pin] ?? target), hx = cx - 20, hy = cy - 16, moving = Math.abs(deg - target) > 1;
    const arc = a => [hx + 48 * Math.cos(Math.PI * a / 180), hy - 48 * Math.sin(Math.PI * a / 180)];
    const [ax, ay] = arc(deg);
    return `<path d="M${hx - 48} ${hy} A48 48 0 0 1 ${hx + 48} ${hy}" fill="none" stroke="#3B7DD8" stroke-width="2" stroke-dasharray="3 5" opacity=".5"/>
      <rect x="${cx - 62}" y="${cy - 4}" width="124" height="12" rx="4" fill="#2f66b8"/><rect x="${cx - 48}" y="${cy - 26}" width="96" height="54" rx="8" fill="#3B7DD8"/><rect x="${cx - 48}" y="${cy - 26}" width="96" height="10" rx="5" fill="#ffffff30"/>
      <text x="${cx + 22}" y="${cy + 14}" font-size="11" fill="#d6e6ff" ${F}>SERVO</text>
      <path d="M${hx} ${hy} L${ax} ${ay}" stroke="${moving ? "#FFC93C" : "#ffffff00"}" stroke-width="16" stroke-linecap="round" opacity=".35"/>
      <g transform="rotate(${-deg} ${hx} ${hy})"><rect x="${hx - 4}" y="${hy - 7}" width="56" height="14" rx="7" fill="#fff" stroke="#22313F" stroke-width="2"/><rect x="${hx - 30}" y="${hy - 5}" width="30" height="10" rx="5" fill="#fff" stroke="#22313F" stroke-width="2"/>
        ${[14, 26, 38].map(d => `<circle cx="${hx + d}" cy="${hy}" r="2" fill="#9aa3ad"/>`).join("")}</g>
      <circle cx="${hx}" cy="${hy}" r="9" fill="#fff" stroke="#22313F" stroke-width="2"/><circle cx="${hx}" cy="${hy}" r="3" fill="#22313F"/>
      <rect x="${cx + 8}" y="${cy - 54}" width="46" height="20" rx="10" fill="#3B7DD8"/><text x="${cx + 31}" y="${cy - 39}" font-size="12" fill="#fff" text-anchor="middle" ${F}>${deg}°</text>`;
  }
  if (c.type === "resistor") {
    const y = cy + 4;
    return `<path d="M${cx - 36} ${y + 44} H${cx - 22} M${cx + 22} ${y + 44} H${cx + 36}" stroke="#A8B0B8" stroke-width="4" stroke-linecap="round"/>
      <rect x="${cx - 23}" y="${y + 35}" width="46" height="18" rx="8" fill="#E8C99B" stroke="#B8935E" stroke-width="2"/>
      ${[...(OHMS[c.ohms] || OHMS[220]).bands, "#C9A227"].map((col, j) => `<rect x="${cx + [-13, -5, 3, 14][j] - 2}" y="${y + 35}" width="5" height="18" fill="${col}"/>`).join("")}
      <text x="${cx}" y="${y + 28}" font-size="13" fill="#5f6b76" text-anchor="middle" ${F}>${(OHMS[c.ohms] || OHMS[220]).t}</text>`;
  }
  if (c.type === "pot") {
    const v = analogOf(c.pin), ang = -135 + v / 1023 * 270;
    return `<circle cx="${cx}" cy="${cy - 4}" r="30" fill="#3B7DD8" stroke="#22313F" stroke-width="3"/><circle cx="${cx}" cy="${cy - 4}" r="20" fill="#E8EEF3" stroke="#22313F" stroke-width="2"/>
      <line x1="${cx}" y1="${cy - 4}" x2="${cx}" y2="${cy - 22}" stroke="#E24B4A" stroke-width="5" stroke-linecap="round" transform="rotate(${ang} ${cx} ${cy - 4})"/>
      <g class="${interactive ? "comp" : ""}" data-pot="${c.pin}"><rect x="${cx - 50}" y="${cy - 56}" width="100" height="12" rx="6" fill="#fff" stroke="#22313F" stroke-width="2"/><circle cx="${cx - 50 + v / 1023 * 100}" cy="${cy - 50}" r="9" fill="#E24B4A" stroke="#fff" stroke-width="2"/></g>
      <rect x="${cx - 35}" y="${cy + 28}" width="70" height="20" rx="10" fill="#3B7DD8"/><text x="${cx}" y="${cy + 43}" font-size="12" fill="#fff" text-anchor="middle" ${F}>valor ${v}</text>`;
  }
  if (c.type === "ldr") {
    const dk = (state.light[c.pin] ?? 900) < 400;
    return `<line x1="${cx - 8}" y1="${cy + 10}" x2="${cx - 8}" y2="${cy + 38}" stroke="#A8B0B8" stroke-width="4"/><line x1="${cx + 8}" y1="${cy + 10}" x2="${cx + 8}" y2="${cy + 38}" stroke="#A8B0B8" stroke-width="4"/>
      <circle cx="${cx}" cy="${cy - 10}" r="26" fill="#F2B544" stroke="#C98A1F" stroke-width="3"/>
      <path d="M${cx - 16} ${cy - 16} h8 v8 h8 v-8 h8 v8 h8" fill="none" stroke="#B8442B" stroke-width="3" transform="translate(-4 2)"/>
      <g class="${interactive ? "comp" : ""}" data-light="${c.pin}"><circle cx="${cx + 52}" cy="${cy - 40}" r="20" fill="${dk ? "#26215C" : "#FFF1CC"}" stroke="#fff" stroke-width="3"/><text x="${cx + 52}" y="${cy - 32}" font-size="20" text-anchor="middle">${dk ? "🌙" : "🌞"}</text></g>
      <rect x="${cx - 48}" y="${cy + 28}" width="70" height="20" rx="10" fill="${dk ? "#26215C" : "#F29E26"}"/><text x="${cx - 13}" y="${cy + 43}" font-size="12" fill="#fff" text-anchor="middle" ${F}>luz ${state.light[c.pin] ?? 900}</text>`;
  }
  return "";
}

// Nivel 1: cada componente con su cable directo al pin (el pin se elige en el panel)
const editing = () => document.body.classList.contains("editing");
const compPos = (c, i) => { if (c.x == null) [c.x, c.y] = SLOTS[i]; return [c.x, c.y]; };
const BLUR = `<defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
function drawStatic() {
  document.body.classList.toggle("wiring", wiringMode());
  if (wiringMode()) return drawCircuit();
  if (editing()) { document.body.classList.remove("editing"); $("#editBtn").textContent = "✏️ Editar circuito"; }
  let s = BLUR;
  state.comps.forEach((c, i) => {
    const [x, y] = compPos(c, i), p = pinPos[c.pin]; if (!p) return;
    const d = `M${p.x} ${p.y} C${p.x} ${p.y < 300 ? 18 : 540} ${x} ${y + 140} ${x} ${y + 40}`;
    s += `<path d="${d}" fill="none" stroke="#0003" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WIRE[i]}" stroke-width="6.5" stroke-linecap="round"/>`;
  });
  s += boardArt();
  state.comps.forEach((c, i) => { const p = pinPos[c.pin]; if (p) s += `<circle cx="${p.x}" cy="${p.y}" r="7" fill="${WIRE[i]}" stroke="#fff" stroke-width="2"/>`; });
  state.comps.forEach((c, i) => {
    const [x, y] = compPos(c, i), info = COMPONENTS[c.type];
    s += `<rect x="${x - 50}" y="${y - 118}" width="100" height="36" rx="18" fill="${WIRE[i]}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y - 92}" font-size="22" fill="#fff" text-anchor="middle" ${F}>pin ${c.pin}</text>
      <text x="${x}" y="${y + 70}" font-size="15" fill="#22313F" text-anchor="middle" ${F}>${info.name}${c.type === "led" ? " " + (c.color || "rojo") : ""}</text>`;
  });
  if (!state.comps.length && (state.mode === "free" || state.exp?.pick)) s += `<text x="790" y="250" font-size="28" fill="#5f6b76" text-anchor="middle" ${F}><tspan x="790">Conecta tus</tspan><tspan x="790" dy="36">componentes</tspan><tspan x="790" dy="36">abajo ⬇</tspan></text>`;
  if (!state.dragging) {
    let x0 = 0, y0 = 0, x1 = 1000, y1 = 560;
    state.comps.forEach(c => { x0 = Math.min(x0, c.x - 100); x1 = Math.max(x1, c.x + 100); y0 = Math.min(y0, c.y - 130); y1 = Math.max(y1, c.y + 90); });
    applyVB({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  }
  $("#board").innerHTML = s + `<g id="dyn"></g>`;
  drawDyn();
}
function drawDyn() {
  const g = $("#dyn"); if (!g) return;
  let s = "";
  Object.entries(state.pins).forEach(([p, v]) => { const q = pinPos[p]; if (v && q) s += `<rect x="${q.x - 7}" y="${q.y - 7}" width="14" height="14" rx="3" fill="#FFE66B" stroke="#C98A1F" stroke-width="2"/>`; });
  if (state.pins["13"]) s += `<circle cx="234" cy="172" r="16" fill="#FFD24A" opacity=".8" filter="url(#blur)"/><rect x="226" y="168" width="16" height="8" rx="2" fill="#FFF3A6"/>`;
  if (state.running) s += `<rect x="226" y="186" width="16" height="8" rx="2" fill="#FFE66B" class="blink-tx"/>`;
  state.comps.forEach((c, i) => {
    const [cx, cy] = compPos(c, i), col = LED_COLORS[c.color] || LED_COLORS.rojo;
    const rot = c.rot ? ` transform="rotate(${c.rot * 45} ${c.x} ${c.y + 27})"` : "";
    if (c.type === "ldr" && (state.light[c.pin] ?? 900) < 400) s += `<circle cx="${cx}" cy="${cy - 10}" r="62" fill="#1a1550" opacity=".18"/>`;
    if (c.type === "led" && state.pins[c.pin]) s += `<g class="led-rays"${rot}>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="${cx}" y1="${cy - 54}" x2="${cx}" y2="${cy - 70}" stroke="${col}" stroke-width="5" stroke-linecap="round" transform="rotate(${a} ${cx} ${cy - 28})"/>`).join("")}</g>`;
    const art = compArt(c, cx, cy - 4);
    if (wiringMode() && editing()) s += `<g data-drag="${i}" class="drag-art"><g${rot}${selComp === c.id ? ' class="sel-glow"' : ""}>${art}</g></g>${selComp === c.id && c.type === "led" ? ledPalette(c) : ""}`;
    else s += `<g${rot}>${art}</g>`;
    if (wiringMode()) s += `<g${rot}>${legsArt(c)}</g>`;
  });
  g.innerHTML = s;
  animateServos();
}
// El servo gira poco a poco hasta el ángulo pedido (animación)
const servoShown = {};
let servoAnim = 0;
function animateServos() {
  if (servoAnim) return;
  const busy = state.comps.some(c => c.type === "servo" && Math.abs((servoShown[c.pin] ?? 90) - (state.servo[c.pin] ?? 90)) > 0.5);
  if (!busy) return;
  servoAnim = requestAnimationFrame(() => {
    servoAnim = 0;
    state.comps.filter(c => c.type === "servo").forEach(c => {
      const t = state.servo[c.pin] ?? 90, cur = servoShown[c.pin] ?? 90, d = t - cur;
      servoShown[c.pin] = Math.abs(d) < 1 ? t : cur + Math.sign(d) * Math.max(1, Math.min(Math.abs(d), 6 * (state.speed || 1)));
    });
    drawDyn();
  });
}
// Perilla del potenciómetro: se arrastra el deslizador del dibujo
let potDrag = null;
const setPot = e => { const t = potDrag, p = svgPt(e); state.light[t.key] = Math.round(Math.max(0, Math.min(1, (p.x - t.x0) / 100)) * t.max); drawDyn(); };
$("#board").addEventListener("pointerdown", e => {
  const pt = e.target.closest("[data-pot],[data-dist]"); if (pt && !e.target.closest("[data-drag]") && wiringMode()) {
    const sonar = pt.dataset.dist !== undefined, c = state.comps.find(z => sonar ? z.id === pt.dataset.dist : z.pin === pt.dataset.pot && z.type === "pot");
    if (c) { potDrag = { key: sonar ? "d:" + c.id : c.pin, max: sonar ? 200 : 1023, x0: c.x - 50 }; setPot(e); e.preventDefault(); return; } }
});
addEventListener("pointermove", e => { if (potDrag) setPot(e); });
addEventListener("pointerup", () => {
  potDrag = null;
  const held = Object.keys(state.pressed).filter(k => state.pressed[k] && !state.comps.some(c => c.type === "switch" && c.pin === k));
  if (held.length) { held.forEach(k => delete state.pressed[k]); drawDyn(); }
});
$("#board").addEventListener("pointerdown", e => {
  const p = e.target.closest("[data-press]"), l = e.target.closest("[data-light]");
  if (p) { // el botón se mantiene hundido solo mientras lo sostienes; el interruptor cambia con cada clic
    const k = p.dataset.press, isSwitch = state.comps.some(c => c.type === "switch" && c.pin === k);
    state.pressed[k] = isSwitch ? !state.pressed[k] : true; drawDyn();
  }
  if (l) { const k = l.dataset.light; state.light[k] = (state.light[k] ?? 900) < 400 ? 900 : 150; drawDyn(); }
});

/* ======================= Editores: bloques y código ======================= */
let ws = null, cm = null, loading = false;
function initEditors() {
  if (ws) return;
  ws = Blockly.inject("blockly", {
    toolbox: TOOLBOX, theme: KIDS_THEME, renderer: "zelos", media: "https://unpkg.com/blockly@10.4.3/media/", trashcan: true, sounds: true,
    zoom: { controls: true, wheel: true, startScale: 0.95, maxScale: 1.6, minScale: 0.4 },
    grid: { spacing: 28, length: 3, colour: "#EFE6D2", snap: true }, move: { scrollbars: true, drag: true, wheel: false },
  });
  ws.addChangeListener(e => {
    if (e.type === Blockly.Events.TOOLBOX_ITEM_SELECT) animateFlyout();
    if (loading || e.isUiEvent) return;
    saveCurrent(); updateLiveCode();
  });
  new ResizeObserver(() => Blockly.svgResize(ws)).observe($("#blockly"));
  // Arduino: las palabras que existen se iluminan (cyan); las mal escritas quedan sin color. Además se autocompleta
  const ARD = "pinMode digitalWrite digitalRead analogRead analogWrite delay delayMicroseconds pulseIn tone noTone map random randomSeed constrain abs min max millis micros".split(" ");
  const ARD_CONST = "HIGH LOW INPUT OUTPUT INPUT_PULLUP LED_BUILTIN A0 A1 A2 A3 A4 A5 true false".split(" ");
  CodeMirror.defineMIME("text/x-arduino", { name: "clike", keywords: Object.fromEntries("void int float bool long byte char String const if else for while return break continue setup loop".split(" ").map(k => [k, true])), types: {}, builtin: Object.fromEntries(ARD.concat("Serial Servo attach write begin println print".split(" ")).map(k => [k, true])), atoms: Object.fromEntries(ARD_CONST.map(k => [k, true])), blockKeywords: Object.fromEntries("if else for while".split(" ").map(k => [k, true])), defKeywords: {}, hooks: { "#": function (st) { st.skipToEnd(); return "meta"; } } });
  cm = CodeMirror($("#cmWrap"), { mode: "text/x-arduino", lineNumbers: true, matchBrackets: true, autoCloseBrackets: true, indentUnit: 2, tabSize: 2, lineWrapping: true, extraKeys: { "Ctrl-Space": c => c.showHint({ hint: arduinoHint, completeSingle: false }) } });
  function arduinoHint(c) {
    const cur = c.getCursor(), tok = c.getTokenAt(cur);
    if (/comment|string/.test(tok.type || "")) return { list: [], from: cur, to: cur };
    const w = /^\w+$/.test(tok.string) ? tok.string : "";
    // [nombre, tipo, explicación]: f = orden, c = constante, k = palabra del lenguaje
    const DOCS = { pinMode: ["f", "elige si un pin es entrada o salida"], digitalWrite: ["f", "enciende (HIGH) o apaga (LOW) un pin"], digitalRead: ["f", "lee un botón: HIGH o LOW"], analogRead: ["f", "lee un sensor: de 0 a 1023"], analogWrite: ["f", "manda una intensidad de 0 a 255"], delay: ["f", "espera en milisegundos"], delayMicroseconds: ["f", "espera en microsegundos"], pulseIn: ["f", "mide cuánto dura una señal"], tone: ["f", "hace sonar una nota"], noTone: ["f", "calla el zumbador"], map: ["f", "cambia un número de una escala a otra"], random: ["f", "número al azar"], randomSeed: ["f", "semilla del azar"], constrain: ["f", "limita un número entre dos valores"], abs: ["f", "valor sin signo"], min: ["f", "el menor de dos números"], max: ["f", "el mayor de dos números"], millis: ["f", "milisegundos desde que empezó"], micros: ["f", "microsegundos desde que empezó"],
      HIGH: ["c", "encendido (1)"], LOW: ["c", "apagado (0)"], INPUT: ["c", "pin de entrada"], OUTPUT: ["c", "pin de salida"], INPUT_PULLUP: ["c", "entrada con resistencia interna"], LED_BUILTIN: ["c", "el LED de la placa (pin 13)"], true: ["c", "verdadero"], false: ["c", "falso"],
      "Serial.begin": ["f", "abre la consola"], "Serial.println": ["f", "escribe en la consola y salta de línea"], Servo: ["k", "crea un servo"], attach: ["f", "conecta el servo a un pin"], write: ["f", "mueve el servo a un ángulo"],
      setup: ["k", "se hace una vez al empezar"], loop: ["k", "se repite para siempre"], void: ["k", "función que no devuelve nada"], int: ["k", "número entero"], float: ["k", "número con decimales"], bool: ["k", "verdadero o falso"], if: ["k", "si se cumple…"], else: ["k", "si no…"], for: ["k", "repite un número de veces"], while: ["k", "repite mientras se cumpla"] };
    const ICON = { f: "ƒ", c: "#", k: "◆" };
    const list = Object.keys(DOCS).filter(k => k.toLowerCase().startsWith(w.toLowerCase()) && k !== w).map(k => ({
      text: k,
      render(el) { el.innerHTML = `<span class="hint-ic ic-${DOCS[k][0]}">${ICON[DOCS[k][0]]}</span><span class="hint-name"><b>${k.slice(0, w.length)}</b>${k.slice(w.length)}</span><span class="hint-doc">${DOCS[k][1]}</span>`; },
      hint(cm, data, comp) { const isFn = DOCS[k][0] === "f" && k !== "Servo"; cm.replaceRange(isFn ? k + "()" : k, data.from, data.to); if (isFn) cm.setCursor({ line: data.from.line, ch: data.from.ch + k.length + 1 }); },
    }));
    return { list, from: CodeMirror.Pos(cur.line, tok.start + (w ? 0 : tok.string.length)), to: CodeMirror.Pos(cur.line, tok.end) };
  }
  cm.on("inputRead", (c, ch) => { if (/\w/.test(ch.text[0]) && !c.state.completionActive && !/comment|string/.test(c.getTokenTypeAt(c.getCursor()) || "")) c.showHint({ hint: arduinoHint, completeSingle: false }); });
  cm.on("change", () => { if (!loading) saveCurrent(); });
  initMultiSelect();
}
function animateFlyout() {
  const f = $(".blocklyFlyout"); if (!f) return;
  f.classList.remove("fly-anim"); void f.getBoundingClientRect(); f.classList.add("fly-anim");
}
function setEditor(mode) {
  state.editor = mode;
  const code = mode === "code";
  $("#blockly").hidden = code; $("#cmWrap").hidden = !code;
  $("#codeToggle").hidden = code; $("#editorTip").hidden = code; $("#liveCode").hidden = code || !store.get("liveOpen", false);
  $("#editorTitle").textContent = code ? "⌨️ Código Arduino" : "🧩 Bloques";
  $$("#freeSwitch button").forEach(b => b.classList.toggle("on", b.dataset.fm === mode));
  clearSel(); refreshEditors();
}
function refreshEditors() {
  setTimeout(() => { if (ws && state.editor === "blocks") Blockly.svgResize(ws); if (cm && state.editor === "code") cm.refresh(); updateLiveCode(); }, 30);
}
function loadBlocks(json) {
  loading = true; ws.clear();
  try { Blockly.serialization.workspaces.load(clone(json), ws); } catch { Blockly.serialization.workspaces.load(program(), ws); }
  ["arduino_setup", "arduino_loop"].forEach((t, i) => { if (!ws.getTopBlocks().some(b => b.type === t)) { const b = ws.newBlock(t); b.initSvg(); b.render(); b.moveBy(30, 30 + i * 200); } });
  ws.cleanUp(); ws.scrollCenter(); loading = false; updateLiveCode();
}
function loadCode(src) { loading = true; cm.setValue(src); loading = false; }
const curSrc = () => cm ? cm.getValue() : "";
function saveCurrent() {
  if (!ws) return;
  if (state.mode === "experiments" && state.exp) {
    store.set("prog." + state.exp.id, state.exp.mode === "code" ? curSrc() : Blockly.serialization.workspaces.save(ws));
    store.set("comps." + state.exp.id, state.comps); store.set("bbAt." + state.exp.id, state.bbAt); store.set("wires." + state.exp.id, state.wires || []);
  }
  if (state.mode === "free" && state.invento) {
    Object.assign(state.invento, { program: Blockly.serialization.workspaces.save(ws), code: curSrc(), editor: state.editor, comps: state.comps, bbAt: state.bbAt, wires: state.wires || [] });
    store.set("draftInvento", state.invento);
  }
}
let liveT;
function updateLiveCode() {
  clearTimeout(liveT);
  liveT = setTimeout(() => { if (ws && !$("#liveCode").hidden) $("#liveCodePre").innerHTML = hl(arduinoCode(ws)); }, 120);
}
$("#codeToggle").onclick = () => { const open = $("#liveCode").hidden; store.set("liveOpen", open); $("#liveCode").hidden = !open; $("#codeToggle").textContent = open ? "🙈 Ocultar código" : "👀 Ver código"; updateLiveCode(); refreshEditors(); };
$$("#freeSwitch button").forEach(b => b.onclick = () => { setEditor(b.dataset.fm); saveCurrent(); });

/* ---------- Selección múltiple con SHIFT ---------- */
const sel = new Set();
function initMultiSelect() {
  $("#blockly").addEventListener("pointerdown", e => {
    if (!e.shiftKey) { if (!e.target.closest(".blocklyToolboxDiv")) clearSel(); return; }
    const gEl = e.target.closest(".blocklyDraggable[data-id]"); if (!gEl || e.target.closest(".blocklyFlyout")) return;
    let b = ws.getBlockById(gEl.dataset.id); while (b && b.isShadow()) b = b.getParent(); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (sel.has(b)) { sel.delete(b); b.getSvgRoot().classList.remove("multi-sel"); } else { sel.add(b); b.getSvgRoot().classList.add("multi-sel"); }
    updateMultiBar();
  }, true);
}
function updateMultiBar() {
  [...sel].forEach(b => { if (b.isDisposed()) sel.delete(b); });
  $("#multiBar").hidden = !sel.size; $("#editorTip").hidden = !!sel.size || state.editor === "code";
  $("#multiCount").textContent = `${sel.size} seleccionado${sel.size === 1 ? "" : "s"}`;
}
function clearSel() { sel.forEach(b => { if (!b.isDisposed()) b.getSvgRoot().classList.remove("multi-sel"); }); sel.clear(); updateMultiBar(); }
const topSel = () => [...sel].filter(b => !b.isDisposed() && ![...sel].some(o => o !== b && isDesc(b, o)));
const isDesc = (b, anc) => { for (let p = b.getSurroundParent(); p; p = p.getSurroundParent()) if (p === anc) return true; return false; };
$("#delSel").onclick = () => {
  Blockly.Events.setGroup(true);
  topSel().forEach(b => { if (b.isDeletable()) b.dispose(true, true); });
  Blockly.Events.setGroup(false); clearSel();
};
$("#dupSel").onclick = () => {
  // quita los ids de los bloques (no los de variables) para que la copia tenga ids nuevos
  const strip = o => JSON.parse(JSON.stringify(o, function (k, v) { return k === "id" && this.type ? undefined : v; }));
  const list = topSel().filter(b => !b.type.startsWith("arduino_")).sort((a, b) => a.getRelativeToSurfaceXY().y - b.getRelativeToSurfaceXY().y);
  if (!list.length) return clearSel();
  const save = b => strip(Blockly.serialization.blocks.save(b, { addNextBlocks: false, addCoordinates: false }));
  const stmts = list.filter(b => b.previousConnection), others = list.filter(b => !b.previousConnection);
  const xy = list[0].getRelativeToSurfaceXY(); let dy = 0;
  Blockly.Events.setGroup(true);
  if (stmts.length) { const root = stmts.map(save).reduceRight((nx, j) => (nx && (j.next = { block: nx }), j), null); root.x = xy.x + 260; root.y = xy.y; Blockly.serialization.blocks.append(root, ws); dy = stmts.length * 50; }
  others.forEach((b, i) => { const j = save(b); j.x = xy.x + 260; j.y = xy.y + dy + i * 50; Blockly.serialization.blocks.append(j, ws); });
  Blockly.Events.setGroup(false);
  clearSel(); toast(`📄 Dupliqué ${list.length} bloque${list.length === 1 ? "" : "s"}`);
};
$("#clrSel").onclick = clearSel;
addEventListener("keydown", e => {
  if (!sel.size || state.view !== "lab" || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
  if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); $("#delSel").click(); }
  if (e.key === "Escape") clearSel();
});

/* ======================= Ejecución (en vivo y de prueba) ======================= */
const STOP = { stop: true };
let audio;
function beep(freq, ms) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    if (audio.state === "suspended") audio.resume(); o.type = "square"; o.frequency.value = freq; g.gain.value = 0.15;
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + ms / 1000);
  } catch {}
}
const fmt = x => typeof x === "number" ? String(Number.isInteger(x) ? x : +x.toFixed(2)) : String(x ?? "");
const noteName = hz => Object.entries(NOTES).find(([, f]) => Math.abs(f - hz) < 6)?.[0] || Math.round(hz) + " Hz";

function liveEnv(tok) {
  const t0 = performance.now(); let n = 0;
  const alive = () => { if (tok !== state.token) throw STOP; };
  return {
    alive, stopped: () => tok !== state.token,
    now: () => (performance.now() - t0) * state.speed / 1000,
    setPin(p, v) { state.pins[String(p)] = v; drawDyn(); }, getPin: p => state.pins[String(p)] || 0,
    async sleep(sec) { await sleep(Math.max(0, sec) * 1000 / state.speed); alive(); },
    async tick() { alive(); if (++n % 25 === 0) await sleep(16); },
    async hl(id) { alive(); ws.highlightBlock(id); await sleep(110 / state.speed); alive(); },
    pressed: p => !!state.pressed[String(p)], analog: analogOf,
    async sound(p, label, hz, sec, block) {
      p = String(p); state.sounding[p] = label; drawDyn();
      if (state.comps.some(c => c.type === "buzzer" && c.pin === p)) beep(hz, sec * 1000 / state.speed);
      const end = () => { if (state.sounding[p] === label) { delete state.sounding[p]; drawDyn(); } };
      if (block) { await this.sleep(sec); end(); } else setTimeout(end, sec * 1000 / state.speed);
    },
    async servoTo(p, d) { state.servo[String(p)] = Math.max(0, Math.min(180, Math.round(d))); drawDyn(); },
    print(text, nl) { writeConsole(text, nl); },
    mode() {}, rnd: Math.random,
  };
}
function testEnv(test) {
  const ev = [], pins = {}, inR = (r, t) => (r || []).some(([a, b]) => t >= a && t < b);
  let t = 0, steps = 0, line = "", seed = 7;
  const DONE = { done: true };
  const adv = d => { t += d; if (t > test.time || ++steps > 400000) throw DONE; };
  return {
    DONE, ev, alive() {}, stopped: () => false, now: () => t,
    setPin(p, v) { p = String(p); ev.push({ t, k: "pin", pin: p, v, prev: pins[p] || 0 }); pins[p] = v; }, getPin: p => pins[String(p)] || 0,
    async sleep(sec) { adv(Math.max(0, sec)); }, async tick() { adv(0.0005); }, async hl() { adv(0.0003); },
    pressed: p => inR(test.btn?.[String(p)], t), analog: s => { const g = (test.analog?.[s] || []).find(([a, b]) => t >= a && t < b); return g ? g[2] : inR(test.dark?.[s], t) ? 150 : 900; },
    async sound(p, label, hz, sec, block) { ev.push({ t, k: "tone", pin: String(p), note: label, hz }); if (block) adv(Math.max(0, sec)); },
    async servoTo(p, d) { ev.push({ t, k: "servo", pin: String(p), deg: d }); adv(0.001); },
    print(text, nl) { line += text; if (nl) { ev.push({ t, k: "print", text: line }); line = ""; } },
    mode(p) { ev.push({ t, k: "mode", pin: String(p) }); },
    rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; },
  };
}
function blockApi(env) {
  return {
    stopped: env.stopped, tick: () => env.tick(), hl: id => env.hl(id),
    on: async p => env.setPin(p, 1), off: async p => env.setPin(p, 0), wait: s => env.sleep(+s || 0),
    toggle: async p => env.setPin(p, env.getPin(p) ? 0 : 1), set: async (p, v) => env.setPin(p, v ? 1 : 0),
    toneHz: (hz, p, s) => env.sound(p, noteName(+hz || 440), +hz || 440, +s || 0, true),
    tone: (n, p, s) => env.sound(p, n, NOTES[n], +s || 0, true),
    servo: async (p, d) => { await env.servoTo(p, +d || 0); await env.sleep(0.15); },
    seg7: async (n, p) => { const mask = SEG_MASK[((Math.round(+n) || 0) % 10 + 10) % 10]; for (let k = 0; k < 7; k++) env.setPin(String(+p + k), (mask >> k) & 1); },
    rgb: async (r, g, b, col) => { const bits = RGB_BITS[col] || "000"; [r, g, b].forEach((p, k) => env.setPin(p, bits[k] === "1" ? 1 : 0)); }, dist: (t, e) => sonarDist(t),
    btn: p => env.pressed(p), dark: s => env.analog(s) < 400, light: s => env.analog(s),
    print: async x => env.print(fmt(x), true),
  };
}
function codeApi(env) {
  const toPin = p => String(p);
  return {
    stopped: env.stopped, tick: () => env.tick(),
    serial_begin: async () => {}, serial_println: async (x = "") => env.print(fmt(x), true), serial_print: async x => env.print(fmt(x), false),
    pinMode: async (p, m) => env.mode(toPin(p), m), digitalWrite: async (p, v) => env.setPin(toPin(p), v ? 1 : 0), analogWrite: async (p, v) => env.setPin(toPin(p), v > 0 ? 1 : 0),
    digitalRead: async p => env.pressed(toPin(p)) ? 1 : 0, analogRead: async s => env.analog(String(s)),
    pulseIn: async p => Math.round(sonarDist(p) * 2 / 0.0343),
    delay: ms => env.sleep((+ms || 0) / 1000), delayMicroseconds: async () => {},
    tone: async (p, hz, dur) => env.sound(toPin(p), noteName(hz), hz, dur ? dur / 1000 : 0.5, false), noTone: async () => {},
    random: (a, b) => b === undefined ? Math.floor(env.rnd() * a) : a + Math.floor(env.rnd() * (b - a)),
    map: (x, a, b, c, d) => Math.round((x - a) * (d - c) / (b - a) + c), constrain: (x, a, b) => Math.min(b, Math.max(a, x)),
    millis: () => Math.round(env.now() * 1000),
    newServo: () => ({ pin: null, async attach(p) { this.pin = toPin(p); }, async write(d) { await env.servoTo(this.pin, d); } }),
  };
}
function buildRunner(envMaker) {
  const isCode = state.mode === "experiments" ? state.exp.mode === "code" : state.editor === "code";
  if (isCode) { const fn = transpileArduino(curSrc()); return { run: env => fn(codeApi(env)), empty: !/\w+\s*\(/.test(curSrc().replace(/void\s+(setup|loop)\s*\(\s*\)/g, "")) }; }
  const p = compileProgram(ws); return { run: env => p.fn(blockApi(env)), empty: p.empty };
}

/* ---------- Consola ---------- */
let consoleLine = "";
function writeConsole(text, nl) {
  const out = $("#consoleOut"); consoleLine += text;
  if (nl) { out.textContent += consoleLine + "\n"; consoleLine = ""; const l = out.textContent.split("\n"); if (l.length > 300) out.textContent = l.slice(-300).join("\n"); }
  out.scrollTop = out.scrollHeight;
}
$("#clearConsole").onclick = () => { $("#consoleOut").textContent = ""; consoleLine = ""; };

async function run() {
  let r;
  try { r = buildRunner(); } catch (e) { return modal("🐞 Hay un error en el código", `<p class="big-p">${esc(e.message)}</p>`); }
  if (r.empty) return say("Tu programa está vacío. ¡Agrega órdenes primero! 🧩", "pista");
  stop(); const tok = ++state.token; state.running = true; state.ranOnce = true; setRunButtons();
  $("#consoleOut").textContent = ""; consoleLine = "";
  say(state.mode === "free" ? "¡Tu invento está funcionando! ⚡" : "¡Funcionando! Cuando termines, toca ✅ Comprobar.", "feliz");
  try { await r.run(liveEnv(tok)); }
  catch (err) { if (err !== STOP) { console.error(err); say("Ups, algo no funcionó. Revisa que no falte nada en tu programa 🔧", "triste"); } }
  if (tok === state.token) stop();
}
function stop() {
  state.token++; state.running = false; state.pins = {}; state.sounding = {};
  if (ws) ws.highlightBlock(null);
  setRunButtons(); drawDyn();
}
function setRunButtons() { $("#runBtn").disabled = state.running; $("#stopBtn").disabled = !state.running; }
$("#runBtn").onclick = run;
$("#stopBtn").onclick = () => { stop(); say("Programa detenido. Cambia lo que quieras y vuelve a empezar.", "pensando"); };
$("#speed").oninput = e => { state.speed = +e.target.value; $("#speedVal").textContent = "x" + state.speed; };

/* ---------- Comprobar ---------- */
async function checkMission() {
  const x = state.exp; if (!x) return; stop(); if (wiringMode()) drawStatic();
  let r; try { r = buildRunner(); } catch (e) { return modal("🐞 Hay un error en el código", `<p class="big-p">${esc(e.message)}</p>`); }
  if (r.empty) return modal("🤔 Aún no hay programa", "<p class='big-p'>Escribe tu programa y luego comprueba.</p>");
  const ctx = { ws: x.mode === "blocks" ? ws : null, src: curSrc() };
  const map = x.free ? pinMap(x) : {}, inv = Object.fromEntries(Object.entries(map).map(([a, b]) => [b, a]));
  const need = x.free ? x.comps.filter(n => !map[n.pin]) : x.comps.filter(n => !state.comps.some(c => c.type === n.type && c.pin === n.pin));
  const rk = o => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [map[k] || k, v]));
  const toKid = t => t.replace(/( (?:del|en el|en|al) )?pin (A?\d+)/g, (m, pre, p) => map[p] ? (pre || "") + "pin " + map[p] : x.free && pre ? "" : m);
  const attempt = async test => {
    const env = testEnv({ ...test, btn: rk(test.btn), dark: rk(test.dark), analog: rk(test.analog) }); try { await r.run(env); } catch (e) { if (e !== env.DONE) throw e; }
    env.ev = env.ev.filter(e => !e.pin || state.comps.some(c => c.pin === e.pin)); // señales a pines sin nada conectado no cuentan
    env.ev.forEach(e => { if (!e.pin || !x.free) return; e.pin = inv[e.pin] || (map[e.pin] ? "sin-" + e.pin : e.pin); });
    const res = [...(x.pick ? [[!need.length, "Conectaste los componentes correctos", "Te falta conectar: " + need.map(n => `${COMPONENTS[n.type].name}${x.free ? "" : " en pin " + n.pin}`).join(", ")]] : []), ...x.check(env.ev, ctx)];
    return { env, res: res.map(q => q.map(v => typeof v === "string" ? toKid(v) : v)) };
  };
  let A;
  try {
    A = await attempt(x.test);
    // si usó esperas o notas largas, se prueba otra vez con más tiempo (solo retos sin botón ni oscuridad programados)
    if (A.res.some(q => !q[0]) && !x.test.btn && !x.test.dark) { const B = await attempt({ ...x.test, time: x.test.time * 5 }); if (B.res.filter(q => q[0]).length > A.res.filter(q => q[0]).length) A = B; }
  } catch (e) { console.error(e); return modal("🔧 Algo no funcionó", "<p class='big-p'>Revisa que todos los bloques estén completos o que el código no tenga errores.</p>"); }
  const env = A.env, res = A.res;
  const ok = res.filter(q => q[0]).length, all = ok === res.length, ex = all && x.extra(env.ev, ctx);
  const fails = state.fails = { ...(state.fails || {}), [x.id]: all ? 0 : ((state.fails || {})[x.id] || 0) + 1 };
  const clue = !all && fails[x.id] >= 2 ? diagnose(x, res) : "";
  const wasGold = gold(x.id), wasBlue = blue(x.id), sol = !!store.get("solSeen", {})[x.id];
  if (all && !sol) { award(x.id, "g"); state.lastCheckOk = x.id; }
  if (ex && !sol) award(x.id, "b");
  const body = `${sol ? `<div class="clue">👀 <b>Viste la solución</b>, así que esta vez no hay estrellas. Toca 🔄 para empezar de nuevo y hazlo tú solo: ¡así ganas la ⭐ y la 💙!</div>` : ""}<div class="score">${all && !sol ? `<span class="st g ${wasGold ? "" : "new"}">★</span>` : `<span class="st off">★</span>`}${(ex && !sol) || blue(x.id) ? `<span class="st b ${ex && !wasBlue ? "new" : ""}">★</span>` : `<span class="st off">★</span>`}</div>
    ${clue ? `<div class="clue">🔎 <b>Chispi encontró dónde está el problema:</b><br>${clue}</div>` : ""}
    <ul class="result">${res.map(([good, msg, hint]) => `<li class="${good ? "ok" : "bad"}">${good ? "✅" : "❌"} ${msg}${good ? "" : `<small>💡 ${hint}</small>`}</li>`).join("")}
    ${all ? `<li class="${ex ? "blue" : "extra"}">${ex ? "💙" : "⬜"} <b>Reto extra:</b> ${toKid(x.extraText)}${ex ? "<small>¡Ganaste la estrella azul!</small>" : "<small>Hazlo y vuelve a comprobar para ganar la 💙</small>"}</li>` : ""}</ul>`;
  if (sol) say("Funciona, pero viste la solución 👀. Empieza de nuevo con 🔄 y hazlo tú para ganar las estrellas.", "guino");
  else say(all ? (ex ? "¡Increíble! ⭐ + 💙 ¡Coleccionaste las dos estrellas!" : "¡Reto cumplido! ⭐ ¿Te animas al reto extra por la 💙?") : `Vas bien: ${ok} de ${res.length}. Lee las pistas 💡.`);
  renderLabbar();
  const next = EXPERIMENTS[EXPERIMENTS.indexOf(x) + 1];
  modal(sol ? "👀 Viste la solución" : all ? (ex ? "💙 ¡Dos estrellas!" : "⭐ ¡Lo lograste!") : "🔍 Casi lo tienes", body, all && next && levelOpen(next.level) && $("#tour").hidden ? [["Siguiente reto →", "go", () => openMission(next.id)]] : []);
}

/* ======================= Laboratorio ======================= */
function setMode(m) {
  stop(); state.mode = m; state.exp = null; state.invento = null;
  $$(".mode-switch button").forEach(b => b.classList.toggle("on", b.dataset.mode === m));
  initEditors();
  if (m === "experiments") openMission(store.get("lastMission", "blink"));
  else { const d = store.get("draftInvento", null); if (d) openInvento(d); else startNewInvento(); }
}
$$(".mode-switch button").forEach(b => b.onclick = () => setMode(b.dataset.mode));
function resetSim() { stop(); state.servo = {}; state.light = {}; state.pressed = {}; $("#consoleOut").textContent = ""; }
const showConsole = () => state.mode === "free" || state.exp?.mode === "code" || state.exp?.id === "consola";
function openMission(id, fresh, quiet) {
  initEditors();
  let x = EXPERIMENTS.find(e => e.id === id) || EXPERIMENTS[0];
  if (!levelOpen(x.level)) { toast(`Consigue ${UNLOCK_PER_LEVEL} ⭐ del nivel ${x.level - 1} primero 🔒`); x = EXPERIMENTS.find(e => levelOpen(e.level) && !gold(e.id)) || EXPERIMENTS[0]; }
  state.mode = "experiments"; $$(".mode-switch button").forEach(b => b.classList.toggle("on", b.dataset.mode === "experiments"));
  resetSim(); state.exp = x; state.invento = null; store.set("lastMission", x.id);
  if (fresh) { const sv = store.get("solSeen", {}); delete sv[x.id]; store.set("solSeen", sv); }
  state.comps = fresh ? (x.pick ? [] : clone(x.comps)) : store.get("comps." + x.id, x.pick ? [] : clone(x.comps));
  $("#freeSwitch").hidden = true; state.bbAt = fresh ? { x: 0, y: 0, off: true } : store.get("bbAt." + x.id, { x: 0, y: 0, off: true }); state.wires = fresh ? [] : store.get("wires." + x.id, []); state.vb = null; selWire = null; wireTmp = null;
  setEditor(x.mode);
  if (x.mode === "blocks") ws.updateToolbox(toolboxFor(x.cats));
  if (x.mode === "code") loadCode(fresh ? x.starter : store.get("prog." + x.id, x.starter));
  else loadBlocks(fresh ? program() : store.get("prog." + x.id, program()));
  $("#console").hidden = !showConsole();
  renderLabbar(); renderCompTools(); drawStatic();
  say(`${x.icon} ${x.title}. Toca 🎯 Reto para recordar qué tiene que lograr tu programa.`, "pista");
  if (!quiet) { const q = missionIntros(x); setTimeout(() => gold(x.id) ? runQueue(q) : missionCard(x, () => runQueue(q)), 250); }
}
function renderLabbar() {
  if (state.mode === "experiments") {
    const x = state.exp;
    const opt = e => `<option value="${e.id}" ${e.id === x.id ? "selected" : ""} ${levelOpen(e.level) ? "" : "disabled"}>${levelOpen(e.level) ? (gold(e.id) ? "⭐" : "◻️") + (blue(e.id) ? "💙" : "") : "🔒"} ${EXPERIMENTS.indexOf(e) + 1}. ${e.title}</option>`;
    $("#missionPick").innerHTML = `<select id="missionSel" aria-label="Reto">${LEVELS.map(L => `<optgroup label="Nivel ${L.n} · ${L.name} (${L.mode === "code" ? "código" : "bloques"})${levelOpen(L.n) ? "" : " 🔒"}">${levelOf(L.n).map(opt).join("")}</optgroup>`).join("")}</select>
      <span class="lvl-pill" style="background:${LEVELS[x.level - 1].color}">Nivel ${x.level}${x.guided ? "" : " · sin ayuda"}</span><span class="goal">${x.goal}</span>`;
    $("#missionSel").onchange = e => openMission(e.target.value);
    $("#labActions").innerHTML = `<button class="btn yellow sm" id="stepsBtn">🎯 Reto</button><button class="btn go sm" id="checkBtn">✅ Comprobar</button>
      <button class="btn ghost sm" id="solBtn">🔑 Solución</button><button class="btn ghost sm" id="resetBtn">🔄</button>`;
    $("#stepsBtn").onclick = () => missionCard(x, () => {}); $("#checkBtn").onclick = checkMission;
    $("#solBtn").onclick = () => modal("🔑 ¿Ver la solución?", "<p class='big-p'>Intenta primero tú solo. Si la ves, <b>no ganarás ⭐ ni 💙</b> en este reto: para ganarlas tendrás que tocar 🔄, empezar de nuevo y hacerlo tú.</p>", [["Sí, mostrarla", "yellow", () => {
      store.set("solSeen", { ...store.get("solSeen", {}), [x.id]: 1 });
      stop(); x.comps.forEach(n => { if (!state.comps.some(c => c.type === n.type && c.pin === n.pin) && state.comps.length < 6) state.comps.push(clone(n)); });
      if (x.mode === "code") loadCode(x.solutionCode); else loadBlocks(x.solution()); renderCompTools(); drawStatic(); saveCurrent(); }]]);
    $("#resetBtn").onclick = () => modal("🔄 ¿Empezar de nuevo?", "<p class='big-p'>Se borrará lo que hiciste en este reto.</p>", [["Sí, borrar", "stop", () => openMission(x.id, true)]]);
  } else {
    const inv = store.get("inventos", []);
    $("#missionPick").innerHTML = `<input id="invName" value="${esc(state.invento.name)}" maxlength="30" aria-label="Nombre del invento">
      ${inv.length ? `<select id="invSel" aria-label="Mis inventos guardados"><option value="">📂 Abrir guardado…</option>${inv.map(v => `<option value="${v.id}">${esc(v.name)}</option>`).join("")}</select>` : ""}`;
    $("#invName").oninput = e => { state.invento.name = e.target.value; saveCurrent(); };
    if ($("#invSel")) $("#invSel").onchange = e => { const v = inv.find(z => z.id === e.target.value); if (v) openInvento(v); };
    $("#labActions").innerHTML = `<button class="btn go sm" id="saveInv">💾 Guardar</button><details class="more"><summary class="btn ghost sm">☰ Más</summary><div class="menu"><button class="btn ghost sm" id="newInv">➕ Nuevo invento</button>
      <button class="btn ghost sm" id="expInv">⬇ Exportar archivo</button><label class="btn ghost sm">⬆ Importar archivo<input type="file" id="impInv" accept=".json" hidden></label><button class="btn ghost sm" id="delInv">🗑️ Eliminar</button></div></details>`;
    $("#saveInv").onclick = () => { saveCurrent(); const l = store.get("inventos", []).filter(z => z.id !== state.invento.id); l.unshift(clone(state.invento)); store.set("inventos", l); renderLabbar(); toast("Invento guardado 💾"); };
    $("#newInv").onclick = startNewInvento;
    $("#expInv").onclick = () => { saveCurrent(); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(state.invento, null, 2)], { type: "application/json" })); a.download = (state.invento.name || "invento").replace(/\s+/g, "_") + ".json"; a.click(); };
    $("#impInv").onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(d.comps)) throw 0; d.id = "inv" + Date.now(); openInvento(d); toast("Invento importado 🎉"); } catch { toast("Ese archivo no es un invento válido"); } };
    $("#delInv").onclick = () => modal("🗑️ ¿Eliminar este invento?", "<p class='big-p'>Se borrará de tus inventos guardados.</p>", [["Eliminar", "stop", () => { store.set("inventos", store.get("inventos", []).filter(z => z.id !== state.invento.id)); openInvento(newInvento()); }]]);
  }
}
// Pines libres: cada componente pedido se empareja con uno del mismo tipo que conectó el niño (en orden de número de pin)
function pinMap(x) {
  const n = p => (p[0] === "A" ? 100 : 0) + parseInt(p.replace("A", "")), m = {};
  [...new Set(x.comps.map(c => c.type))].forEach(t => {
    const want = x.comps.filter(c => c.type === t).map(c => c.pin).sort((a, b) => n(a) - n(b));
    const have = state.comps.filter(c => c.type === t && c.pin).map(c => c.pin).sort((a, b) => n(a) - n(b));
    want.forEach((p, i) => { if (have[i]) m[p] = have[i]; });
  });
  return m;
}
// Después de varios intentos fallidos, busca dónde está el error y cómo arreglarlo
function diagnose(x, res) {
  const pins = state.comps.map(c => c.pin);
  const loose = wiringMode() && state.comps.find(c => !c.pin && c.type !== "resistor");
  if (loose) return `Tu <b>${COMPONENTS[loose.type].icon} ${COMPONENTS[loose.type].name}</b> no está bien conectado: ${(state.circ?.info[loose.id] || []).join("; ")}. Toca «✏️ Editar circuito» y revisa sus cables.`;
  const missing = x.comps.filter(n => !state.comps.some(c => c.type === n.type));
  if (missing.length) return `Falta conectar: <b>${missing.map(n => COMPONENTS[n.type].icon + " " + COMPONENTS[n.type].name).join(", ")}</b>. Toca «✏️ Editar circuito» y usa el panel «🔌 Conectar».`;
  if (x.mode === "blocks") {
    const show = b => { try { ws.centerOnBlock(b.id); b.select(); } catch {} };
    const loose = ws.getTopBlocks(false).find(b => !b.type.startsWith("arduino_"));
    if (loose) { show(loose); return "Hay un bloque <b>suelto</b> (te lo señalé). Los bloques solo funcionan si están encajados dentro de «⚡ Al iniciar» o «🔁 Repetir siempre». Arrástralo adentro."; }
    const bad = ws.getAllBlocks(false).find(b => b.getField("PIN") && !pins.includes(b.getFieldValue("PIN")));
    if (bad) { show(bad); const want = state.comps.filter(c => c.type === ({ led_on: "led", led_off: "led", led_toggle: "led", led_set: "led", play_tone: "buzzer", play_freq: "buzzer", servo_move: "servo", button_pressed: "button", motor_on: "motor", motor_off: "motor", switch_on: "switch" })[bad.type]).map(c => c.pin);
      return `El bloque que te señalé usa el <b>pin ${bad.getFieldValue("PIN")}</b>, pero ahí no hay nada conectado.${want.length ? ` Tu componente está en el <b>pin ${want.join(" o ")}</b>: cambia el número del bloque.` : ""}`; }
    const sensor = ws.getAllBlocks(false).find(b => b.getField("SENSOR") && !pins.includes(b.getFieldValue("SENSOR")));
    if (sensor) { show(sensor); return `El bloque que te señalé lee el sensor en <b>${sensor.getFieldValue("SENSOR")}</b>, pero tu sensor está en otro pin. Cámbialo.`; }
  } else {
    const lines = curSrc().split("\n");
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/(?:digitalWrite|digitalRead|tone|attach|analogRead|pinMode)\s*\(\s*(A?\d+)/);
      if (m && !pins.includes(m[1])) { cm.setCursor(i, 0); cm.focus(); return `En la <b>línea ${i + 1}</b> usas el <b>pin ${m[1]}</b>, pero ahí no hay nada conectado. Tus componentes están en: ${state.comps.map(c => `${COMPONENTS[c.type].icon} pin ${c.pin}`).join(", ")}.`; }
    }
  }
  const f = res.find(q => !q[0]);
  return f ? `El problema está en: <b>${f[1]}</b>.<br>Cómo arreglarlo: ${f[2]}${x.mode === "blocks" ? " Toca ▶ Empezar y mira qué bloque se ilumina para ver qué hace tu programa paso a paso." : ""}` : "";
}
function goldList(x) {
  let l = []; try { l = x.check([], { ws, src: "" }).map(q => q[1]); } catch {}
  l = l.filter(t => !/^(Usas|Definiste|Le diste)/.test(t));
  if (x.free) l = l.map(t => t.replace(/ (del|en el|en|al) pin A?\d+/g, "").replace(/ \(pin A?\d+\)/g, "").replace(/ \(\d+(, \d+)* y \d+\)/g, ""));
  return [...(x.pick ? [(x.free ? "🔓 Conectar en los pines que TÚ elijas: " : "Conectar: ") + x.comps.map(n => `${COMPONENTS[n.type].icon} ${COMPONENTS[n.type].name}${n.color ? " " + n.color : ""}${x.free ? "" : " en pin " + n.pin}`).join(", ")] : []), ...l];
}
function missionCard(x, then) {
  if (!$("#tour").hidden) return;
  modal(`${x.icon} Reto ${EXPERIMENTS.indexOf(x) + 1}: ${x.title}`, `<div class="mcard"><p class="big-p">${x.goal}</p><div class="stars-need">
    <div class="need-box g"><b>⭐ Para ganar la estrella:</b><ul>${goldList(x).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
    <div class="need-box b"><b>💙 Estrella azul (reto extra):</b> ${x.extraText}<br><small>Primero gana la ⭐, luego haz el extra y vuelve a tocar ✅ Comprobar.</small></div></div>
    <p>Tú decides cómo hacerlo 💪. Si te equivocas varias veces al comprobar, Chispi te dará una pista 🔎.</p></div>`, [["¡Vamos! 🚀", "go", then]]);
}
// al crear un invento nuevo, el niño elige cómo programar (se puede cambiar después con el selector del editor)
function startNewInvento() {
  openInvento(newInvento());
  modal("🎨 ¿Cómo quieres programar tu invento?", `<div class="pick-editor"><button data-pick="blocks"><b>🧩 Bloques</b><small>Arrastras piezas como un juego. Ideal para empezar.</small></button><button data-pick="code"><b>⌨️ Código</b><small>Escribes como los programadores de Arduino.</small></button></div><p class="hint">Después puedes cambiar cuando quieras con el selector de arriba del editor.</p>`, []);
  $("#mBody").onclick = e => { const b = e.target.closest("[data-pick]"); if (!b) return; $("#modal").hidden = true; setEditor(b.dataset.pick); saveCurrent(); };
}
const newInvento = () => ({ id: "inv" + Date.now(), name: "Mi invento", comps: [], program: program(), code: "void setup() {\n  \n}\n\nvoid loop() {\n  \n}\n", editor: "blocks" });
function openInvento(v) {
  initEditors(); resetSim(); state.mode = "free"; state.exp = null; state.invento = { ...newInvento(), ...clone(v) }; state.comps = state.invento.comps; state.bbAt = state.invento.bbAt || { x: 0, y: 0, off: true }; state.wires = state.invento.wires || []; state.vb = null; selWire = null; wireTmp = null;
  $$(".mode-switch button").forEach(b => b.classList.toggle("on", b.dataset.mode === "free"));
  $("#freeSwitch").hidden = false; setEditor(state.invento.editor || "blocks");
  ws.updateToolbox(TOOLBOX); loadBlocks(state.invento.program); loadCode(state.invento.code);
  $("#console").hidden = false;
  renderLabbar(); renderCompTools(); drawStatic(); saveCurrent();
  say("¡Modo inventor! Conecta componentes y crea lo que imagines 🎨", "sorprendido");
}
function renderCompTools() {
  if (wiringMode()) return renderWireTools();
  const show = state.mode === "free" || state.exp?.free;
  if (!show) { $("#freeTools").innerHTML = ""; return; }
  const used = state.comps.map(c => c.pin);
  $("#freeTools").innerHTML = `<span class="tools-label">🔌 Conectar:</span><select id="cType" aria-label="Componente">${Object.entries(COMPONENTS).filter(([, c]) => c.pins === "digital" || c.pins === "analog").map(([k, c]) => `<option value="${k}">${c.icon} ${c.name}</option>`).join("")}</select>
    <select id="cColor" aria-label="Color">${Object.keys(LED_COLORS).map(c => `<option>${c}</option>`).join("")}</select>
    <select id="cPin" aria-label="Pin"></select><button class="btn ghost sm" id="pin01" title="¿Y los pines 0 y 1?">❓ 0 y 1</button><button class="btn go sm" id="addComp">➕ Conectar</button>
    ${state.comps.map((c, i) => `<span class="chip" style="border-color:${WIRE[i]}">${COMPONENTS[c.type].icon} ${c.pin}<button data-rm="${i}" title="Quitar">✖</button></span>`).join("")}`;
  const fill = () => {
    const t = $("#cType").value, list = COMPONENTS[t].pins === "analog" ? ANALOG : ALL_PINS;
    $("#cPin").innerHTML = `<optgroup label="Digitales">${COMPONENTS[t].pins === "analog" ? "" : '<option disabled>0 · RX (ocupado por el USB)</option><option disabled>1 · TX (ocupado por el USB)</option>'}${list.filter(p => DIGITAL.includes(p) && !used.includes(p)).map(p => `<option>${p}</option>`).join("")}</optgroup><optgroup label="Analógicos">${list.filter(p => ANALOG.includes(p) && !used.includes(p)).map(p => `<option>${p}</option>`).join("")}</optgroup>`;
    $("#cColor").style.display = t === "led" ? "" : "none";
  };
  $("#cType").onchange = fill; fill();
  $("#pin01").onclick = () => modal("❓ ¿Por qué no puedo usar los pines 0 y 1?", PIN01_HTML);
  $("#addComp").onclick = () => {
    if (state.comps.length >= 6) return toast("Máximo 6 componentes");
    const t = $("#cType").value, pv = $("#cPin").value; if (!pv) return toast("No quedan pines libres");
    state.comps.push({ type: t, pin: pv, ...(t === "led" ? { color: $("#cColor").value } : {}) });
    renderCompTools(); drawStatic(); saveCurrent(); toast(`${COMPONENTS[t].icon} Conectado al pin ${pv}`);
  };
  $$("#freeTools [data-rm]").forEach(b => b.onclick = () => { state.comps.splice(+b.dataset.rm, 1); renderCompTools(); drawStatic(); saveCurrent(); });
}

/* ======================= Modal ======================= */
function modal(title, html, actions = []) {
  if (window.Blockly) { try { Blockly.hideChaff(); Blockly.WidgetDiv.hide(); Blockly.DropDownDiv.hideWithoutAnimation(); } catch {} }
  $("#mTitle").textContent = title; $("#mBody").innerHTML = html;
  $("#mActions").innerHTML = actions.map((a, i) => `<button class="btn ${a[1]}" data-i="${i}">${a[0]}</button>`).join("") + `<button class="btn ghost" data-i="close">Cerrar</button>`;
  $("#mActions").onclick = e => { const i = e.target.dataset.i; if (i === undefined) return; $("#modal").hidden = true; if (i !== "close") actions[+i][2](); };
  $("#modal").hidden = false;
}

/* ======================= Tours y clases (pop-ups obligatorios) ======================= */
const loopBlocks = () => { const h = ws?.getTopBlocks().find(b => b.type === "arduino_loop"); const o = []; for (let b = h?.getInputTargetBlock("DO"); b; b = b.getNextBlock()) o.push(b); return o; };
const WAITS = {
  hasOn: () => loopBlocks().some(b => b.type === "led_on" && b.getFieldValue("PIN") === "13"),
  hasWait1: () => { const l = loopBlocks(), i = l.findIndex(b => b.type === "led_on"); return i >= 0 && l[i + 1]?.type === "wait_sec"; },
  hasOff: () => loopBlocks().some(b => b.type === "led_off" && b.getFieldValue("PIN") === "13"),
  blinkDone: () => loopBlocks().map(b => b.type).join() === "led_on,wait_sec,led_off,wait_sec",
  running: () => state.running, checkedOk: () => state.lastCheckOk === "blink", modalClosed: () => $("#modal").hidden,
  fast1: () => loopBlocks().filter(b => b.type === "wait_sec").some(waitExact),
  fast2: () => { const w = loopBlocks().filter(b => b.type === "wait_sec"); return w.length >= 2 && w.every(waitExact); },
  stopped: () => state.ranOnce && !state.running, liveOpen: () => !$("#liveCode").hidden, blueBlink: () => blue("blink"),
  hasBuzzer8: () => state.comps.some(c => c.type === "buzzer"), hasLed12: () => state.comps.some(c => c.type === "led"),
  isEditing: () => editing(), hasBB: () => bbOn(), compAdded: () => state.comps.length > 0, wireMade: () => (state.wires || []).length > 0, compWorks: () => state.comps.some(c => c.pin),
  compOnBB: () => !!state.circ && state.comps.some(c => (LEGS[c.type] || []).some(([, dx]) => state.circ.H.has(hk(legPos(c, dx).x, legPos(c, dx).y)))),
};
// el tutorial exige 0.2 exacto: con «menor o igual» pasaba mientras se escribía el 0
const waitExact = b => { const n = +b.getInputTargetBlock("SECS")?.getFieldValue("NUM"); return n === (b.getFieldValue("UNIT") === "ms" ? 200 : 0.2); };
const WAIT_MSG = { modalClosed: "Lee los resultados y toca «Cerrar»", fast1: "Cambia el 1 de la primera espera por 0.2", fast2: "Ahora cambia también la segunda espera a 0.2", hasOn: "Arrastra «encender LED pin 13» dentro de «Repetir siempre»", hasWait1: "Pon «esperar» debajo de encender", hasOff: "Agrega «apagar LED pin 13»", blinkDone: "Debe quedar: encender, esperar, apagar, esperar", running: "Presiona ▶ Empezar", checkedOk: "Toca ✅ Comprobar",
  stopped: "Presiona ■ Parar", liveOpen: "Toca 👀 Ver código", blueBlink: "Toca ✅ Comprobar",
  hasBuzzer8: "Conecta un zumbador", hasLed12: "Conecta un LED", isEditing: "Toca «✏️ Editar circuito»", hasBB: "Arrastra la protoboard del panel de Piezas", compAdded: "Arrastra un componente del panel de Piezas", compOnBB: "Arrastra el componente hasta la protoboard",
  wireMade: "Toca un hueco o un pin, y luego otro lugar para unirlos", compWorks: "Conecta las patas hasta que arriba diga el pin (sin ⚠)" };
const tour = { key: null, i: 0, seen: new Set(), timer: null, poll: null };
const tourDef = k => k.startsWith("lesson:") ? LESSONS[k.slice(7)]
  : k.startsWith("cat:") ? (CAT_INTRO[k.slice(4)] && { name: "Caja nueva", steps: [{ target: ".row-" + k.slice(4), ...CAT_INTRO[k.slice(4)] }] }) : TOURS[k];
function missionIntros(x) {
  const q = [];
  if (x.bb) q.push("lesson:protoboard", "wiring");
  if (x.lesson) q.push("lesson:" + x.lesson);
  if (x.id === "alarma") q.push("connect");
  if (x.id === "c_blink") q.push("editor");
  (x.cats || []).forEach(c => q.push("cat:" + c));
  return q.filter(k => tourDef(k) && !toursDone().includes(k));
}
function runQueue(q) { if (!$("#tour").hidden || !q.length) return; tour.queue = q.slice(1); startTour(q[0]); }
// Dibujos de bloques con forma de pieza de rompecabezas (muesca arriba, diente abajo) para los tutoriales
function fieldize(t) { return esc(t).replace(/(&quot;[^&]*?&quot;|\b\d+(?:\.\d+)?\b|\b(?:segundos|milisegundos|Do agudo|Do|Re|Mi|Fa|Sol|La|Si)\b)/g, '<span class="fld">$1</span>'); }
function blockPic(label, color, cls = "") { return `<div class="pz ${cls}" style="--c:${color}">${fieldize(label)}</div>`; }
function cblock(head, inner) { return `<div class="cb"><div class="cb-h">${head}</div><div class="cb-in">${inner}</div></div>`; }
const LOOP_HEAD = "🔁 Repetir siempre", SETUP_HEAD = "⚡ Al iniciar";
function tourPic(s) {
  if (s.drag) { const d = s.drag, ghost = blockPic(d.add[0], d.add[1], "ghost");
    return `<div class="dragpic"><div class="dp-lbl">1️⃣ Busca este bloque en la caja «${esc(d.box)}»:</div>${blockPic(d.add[0], d.add[1])}<div class="dp-arrow">⬇ 2️⃣ Arrástralo y suéltalo ${d.have ? "justo debajo" : "adentro"} ⬇</div>${cblock(LOOP_HEAD, (d.have || []).map(b => blockPic(b[0], b[1])).join("") + ghost)}</div>`; }
  if (s.stack) return `<div class="dragpic"><div class="dp-lbl">${esc(s.stackTitle || "Así se ve:")}</div>${cblock(LOOP_HEAD, s.stack.map(b => blockPic(b[0], b[1])).join(""))}</div>`;
  if (s.pic === "stars") return `<div class="dragpic"><div class="starrow"><span>⭐</span><div><b>Estrella dorada</b><small>Completas el reto</small></div></div><div class="starrow"><span>💙</span><div><b>Estrella azul</b><small>Haces el reto extra: que el LED parpadee súper rápido</small></div></div></div>`;
  if (s.pic === "workspace") return `<div class="dragpic wsp"><div class="ws-col">${cblock(SETUP_HEAD, '<span class="ws-note">Se hace UNA vez, al empezar</span>')}</div><div class="ws-col">${cblock(LOOP_HEAD, '<span class="ws-note">Se repite sin parar</span>')}</div></div>`;
  return "";
}
function startTour(key) {
  const t = tourDef(key); if (!t) return; stop();
  if (t.view) go(t.view, true);
  if (t.view === "lab" && t.mission) openMission(t.mission, t.fresh && !toursDone().includes(key), true);
  if (key === "project") { state.ranOnce = false; if (!toursDone().includes(key)) { $("#liveCode").hidden = true; store.set("liveOpen", false); } }
  if (key === "project") state.lastCheckOk = null;
  if (key === "connect" && !editing()) setEditing(true);
  Object.assign(tour, { key, i: 0, seen: new Set() });
  document.body.classList.add("touring"); $("#modal").hidden = true;
  $("#tour").hidden = false; setTimeout(renderTour, 150);
}
const targetEl = s => s.target?.startsWith("@wait") ? loopBlocks().filter(b => b.type === "wait_sec")[+s.target.slice(5)]?.getSvgRoot() : s.target && $(s.target);
function renderTour() {
  if (window.Blockly) { try { Blockly.hideChaff(); Blockly.WidgetDiv.hide(); } catch {} } // cierra el campo que quedó abierto del paso anterior
  const t = tourDef(tour.key), s = t.steps[tour.i], last = tour.i === t.steps.length - 1, el = targetEl(s);
  clearInterval(tour.timer); clearInterval(tour.poll);
  $("#tour").classList.toggle("blocking", !s.wait);
  if (s.closeLive && !$("#liveCode").hidden) { $("#liveCode").hidden = true; store.set("liveOpen", false); $("#codeToggle").textContent = "👀 Ver código"; refreshEditors(); }
  $("#tourPop").classList.toggle("big", !el);
  $("#tourPop").classList.toggle("has-pic", !!tourPic(s));
  $("#tourArt").innerHTML = s.photo ? `<img src="${PHOTOS[s.photo].src}" alt="">` : (!s.art || s.art === "🤖" ? faceHTML("feliz", 110) : s.art);
  $("#tourStep").textContent = `${t.name} · ${tour.i + 1} de ${t.steps.length}`;
  $("#tourTitle").textContent = s.title;
  $("#tourText").innerHTML = esc(s.text) + (s.how ? `<div class="tour-how">🧭 ${esc(s.how)}</div>` : "") + tourPic(s) + (s.block || s.code ? `<div class="equiv small">${s.block ? blockPic(s.block[0], s.block[1]) + `${s.code ? '<span class="eq">=</span>' : ""}` : ""}${s.code ? `<pre class="code">${hl(s.code)}</pre>` : ""}</div>` : "") + (s.wait ? `<div class="tour-wait">👉 ${WAIT_MSG[s.wait]}</div>` : "");
  $("#tourDots").innerHTML = t.steps.map((_, k) => `<span class="${k === tour.i ? "on" : tour.seen.has(k) ? "seen" : ""}"></span>`).join("");
  $("#tourPrev").style.visibility = tour.i ? "visible" : "hidden";
  if (el) { if (state.view !== "lab") el.scrollIntoView({ block: "center" }); if (s.target.startsWith(".hotspot")) renderArduino(el.dataset.part); }
  placeTour(); setTimeout(placeTour, 250); setTimeout(placeTour, 700);
  const next = $("#tourNext"), label = last ? "¡Entendido! 🎉" : "Siguiente →";
  // La primera vez es obligatorio; si ya lo viste, puedes avanzar libre o cerrar.
  const repeat = toursDone().includes(tour.key);
  $("#tourClose").hidden = !repeat;
  if (repeat) { next.disabled = false; next.textContent = label; tour.seen.add(tour.i); }
  else if (s.wait) {
    // cuando lo logra, el paso avanza solo
    const i0 = tour.i, k0 = tour.key, wasOk = WAITS[s.wait]();
    const upd = () => {
      const ok = WAITS[s.wait](); next.disabled = !ok; next.textContent = ok ? "¡Bien hecho! Siguiente →" : "Hazlo para seguir…"; if (ok) tour.seen.add(tour.i);
      if (ok && !wasOk) { clearInterval(tour.poll); next.textContent = "¡Bien hecho! ✅"; setTimeout(() => { if (tour.i === i0 && tour.key === k0 && !$("#tour").hidden) $("#tourNext").click(); }, 900); }
      else placeTour();
    };
    upd(); tour.poll = setInterval(upd, 400);
  } else if (tour.seen.has(tour.i)) { next.disabled = false; next.textContent = label; }
  else {
    let n = 3; next.disabled = true; next.textContent = `Lee con calma… ${n}`;
    tour.timer = setInterval(() => { if (--n <= 0) { clearInterval(tour.timer); tour.seen.add(tour.i); next.disabled = false; next.textContent = label; } else next.textContent = `Lee con calma… ${n}`; }, 1000);
  }
}
function placeTour() {
  if ($("#tour").hidden) return;
  const s = tourDef(tour.key).steps[tour.i], el = targetEl(s), pop = $("#tourPop"), spot = $("#tourSpot");
  if (!el) { spot.classList.add("none"); pop.style.left = (innerWidth - pop.offsetWidth) / 2 + "px"; pop.style.top = Math.max(12, (innerHeight - pop.offsetHeight) / 2) + "px"; return; }
  const r = el.getBoundingClientRect(), pad = 8; spot.classList.remove("none");
  Object.assign(spot.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
  const Wd = pop.offsetWidth, H = pop.offsetHeight, m = 16; let x, y;
  // con la ventana de resultados abierta, el aviso va abajo a la izquierda para no tapar el botón Cerrar
  if (s.wait === "modalClosed") { pop.style.left = "12px"; pop.style.top = Math.max(12, innerHeight - H - 12) + "px"; return; }
  if (r.bottom + H + m < innerHeight) { y = r.bottom + m; x = r.left + r.width / 2 - Wd / 2; }
  else if (r.top - H - m > 0) { y = r.top - H - m; x = r.left + r.width / 2 - Wd / 2; }
  else if (r.right + Wd + m < innerWidth) { x = r.right + m; y = r.top + r.height / 2 - H / 2; }
  else if (r.left - Wd - m > 0) { x = r.left - Wd - m; y = r.top + r.height / 2 - H / 2; }
  else { x = innerWidth - Wd - 12; y = innerHeight - H - 12; }
  pop.style.left = Math.min(Math.max(12, x), innerWidth - Wd - 12) + "px";
  pop.style.top = Math.min(Math.max(12, y), innerHeight - H - 12) + "px";
}
addEventListener("resize", placeTour); addEventListener("scroll", placeTour, true);
$("#tourNext").onclick = () => {
  const t = tourDef(tour.key);
  if (tour.i < t.steps.length - 1) { tour.i++; return renderTour(); }
  clearInterval(tour.poll); clearInterval(tour.timer); $("#tour").hidden = true; document.body.classList.remove("touring");
  const d = toursDone(); [tour.key, ...(t.marks || [])].forEach(k => { if (!d.includes(k)) d.push(k); }); store.set("tours", d);
  const rest = tour.queue || []; tour.queue = [];
  if (rest.length) return setTimeout(() => runQueue(rest), 200);
  if (!STEPS.includes(tour.key) && tour.key !== "welcome") { say("¡Listo! Ahora a practicar 💪", "feliz"); return; }
  toast(`¡Completaste: ${t.name}! ✅`);
  if (STEPS.includes(tour.key)) {
    const nk = nextStep();
    if (nk) { go("home"); modal("🎉 ¡Paso completado!", `<p class="big-p">Siguiente paso: <b>${STEP_NAME[nk]}</b></p>`, [[`Ir al paso ${STEP_NAME[nk]} →`, "go", () => startTour(nk)]]); }
    else if (tour.key === "project") { go("lab"); modal("🔓 ¡Laboratorio desbloqueado!", "<p class='big-p'>Ya puedes hacer los 25 retos: 15 en bloques y 10 en código. ¡Colecciona ⭐ y 💙!</p>"); }
  }
  if (state.view === "home") renderHome();
};
$("#tourPrev").onclick = () => { if (tour.i > 0) { tour.i--; renderTour(); } };
$("#tourClose").onclick = () => {
  if (!toursDone().includes(tour.key)) return;
  clearInterval(tour.poll); clearInterval(tour.timer); $("#tour").hidden = true; document.body.classList.remove("touring");
  if (state.view === "home") renderHome();
};
document.addEventListener("keydown", e => { if (!$("#tour").hidden && e.key === "Escape") e.preventDefault(); });
$("#helpBtn").onclick = () => startTour(toursDone().includes("board") ? "sim" : "board");

/* ---------- Ocultar el menú de arriba ---------- */
// Dos vistas: «ver» (código a la izquierda, circuito a la derecha) y «editar» (circuito grande a la izquierda, código a la derecha que se abre y cierra)
function setEditing(on) {
  document.body.classList.toggle("editing", on);
  if (on) { document.body.classList.add("code-closed"); $("#codeShow").textContent = "⌨️ Abrir código"; }
  $("#editBtn").textContent = on ? "✅ Listo" : "✏️ Editar circuito";
  document.body.classList.toggle("top-hidden", on || !!store.get("topHidden", false));
  drawStatic(); setTimeout(() => { refreshEditors(); placeTour(); try { if (state.editor === "blocks") ws.scrollCenter(); } catch {} }, 80);
  if (on && $("#tour").hidden && !toursDone().includes("editMode")) startTour("editMode");
}
$("#editBtn").onclick = () => setEditing(!editing());
$("#chispiX").onclick = () => $("#chispi").hidden = true;
// Panel de tutoriales: Chispi pregunta qué quieres aprender y muestra las clases de cada sección
let tutClose = null;
function tutGroups() {
  const L = (k, n) => [n || LESSONS[k].name.replace("Clase: ", "").replace("Componente: ", ""), () => startTour("lesson:" + k)];
  const T = k => [TOURS[k].name, () => startTour(k)];
  return [
    ["Plataforma", [T("board"), T("project"), T("sim"), T("connect"), T("wiring"), L("protoboard"), T("editMode")].filter(x => x[0] && x[0] !== "undefined")],
    ["Componentes", ["led", "rgb", "resistor", "button", "switch", "buzzer", "motor", "servo", "ldr", "pot", "sonar", "seg7"].map(k => L("comp_" + k, COMPONENTS[k].icon + " " + COMPONENTS[k].name))],
    ["Código", [["Con bloques", null], ...["intro", "setup_loop", "ciclos", "condicionales", "sensores", "variables", "consola"].map(k => L(k)), ["En Arduino", null], ...["codigo", "tone", "if_codigo", "serial", "for", "analog", "random"].map(k => L(k)), ["Guía: de bloques a código", () => { if (editing()) setEditing(false); $("#codeHelp").click(); }]]],
  ];
}
const TUT_INFO = [
  ["🧭", "Para conocer la página y armar circuitos", "¡Vamos a explorar! ¿Qué parte quieres conocer?", "feliz"],
  ["🔌", "LED, botón, motor, sensores y más", "Elige una pieza y te cuento cómo se conecta.", "sorprendido"],
  ["💻", "Con bloques y en Arduino", "¡A programar! Empieza por arriba si es tu primera vez.", "guino"],
];
$("#tutBtn").onclick = () => {
  if (tutClose) return tutClose();
  const groups = tutGroups(), p = document.createElement("aside"); p.id = "tutPanel"; p.setAttribute("aria-label", "Tutoriales");
  p.innerHTML = `<button class="tp-x" aria-label="Cerrar">✕</button><div class="tp-head"><div class="tp-face"></div><p class="tp-msg" aria-live="polite"></p></div><div class="tp-body"></div>`;
  document.body.appendChild(p);
  const body = p.querySelector(".tp-body");
  const talk = (m, face) => { p.querySelector(".tp-msg").textContent = m; p.querySelector(".tp-face").innerHTML = faceHTML(face, 84); };
  const show = i => {
    if (i === null) {
      talk("¡Hola! Soy Chispi. ¿Qué quieres aprender hoy?", "neutral");
      body.innerHTML = groups.map(([n], g) => `<button class="tp-cat" data-g="${g}"><i>${TUT_INFO[g][0]}</i><span><b>${n}</b><small>${TUT_INFO[g][1]}</small></span></button>`).join("");
    } else {
      talk(TUT_INFO[i][2], TUT_INFO[i][3]);
      body.innerHTML = `<button class="tp-back">← Volver</button><h3>${groups[i][0]}</h3>` + groups[i][1].map(([n, fn], j) => fn ? `<button class="tp-item" data-g="${i}" data-j="${j}">${n}</button>` : `<h4>${n}</h4>`).join("");
    }
    body.scrollTop = 0; body.classList.remove("in"); void body.offsetWidth; body.classList.add("in");
  };
  const outside = e => { if (!e.target.closest("#tutPanel,#tutBtn")) tutClose(); };
  const esc = e => { if (e.key === "Escape") tutClose(); };
  tutClose = () => { p.remove(); removeEventListener("pointerdown", outside, true); removeEventListener("keydown", esc); tutClose = null; };
  p.onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("tp-x")) return tutClose();
    if (b.classList.contains("tp-back")) return show(null);
    if (b.dataset.j === undefined) return show(+b.dataset.g);
    const run = groups[+b.dataset.g][1][+b.dataset.j][1]; tutClose(); run();
  };
  addEventListener("pointerdown", outside, true); addEventListener("keydown", esc);
  show(null);
};
$("#codeHelp").onclick = () => {
  if (editing()) setEditing(false);
  if (state.editor === "code") return startTour("editor");
  modal("📘 El código", `<div class="guide">${CODE_GUIDE.map(g => `<article class="guide-card"><h3>${g.icon} ${g.title}</h3><p>${g.text}</p><div class="equiv">${g.block ? `${blockPic(g.block[0], g.block[1])}<span class="eq">=</span>` : ""}<pre class="code">${hl(g.code)}</pre></div></article>`).join("")}</div>`);
};
$("#codeShow").onclick = () => { const c = document.body.classList.toggle("code-closed"); $("#codeShow").textContent = c ? "⌨️ Abrir código" : "⌨️ Cerrar código"; setTimeout(() => { refreshEditors(); placeTour(); }, 60); };
function setTopHidden(h) { document.body.classList.toggle("top-hidden", h); $("#topToggle").textContent = h ? "⬇ Menú" : "⬆ Menú"; store.set("topHidden", h); setTimeout(() => { refreshEditors(); placeTour(); }, 50); }
$("#topToggle").onclick = () => setTopHidden(!document.body.classList.contains("top-hidden"));
if (store.get("topHidden", false)) setTopHidden(true);
/* ======================= Arranque ======================= */
window.refreshAfterSync = () => {
  if (!$("#tour").hidden) return;
  if (state.view === "lab") { if (state.mode === "experiments" && state.exp) openMission(state.exp.id); else go("lab"); }
  else go(state.view);
};
const startView = location.hash.replace("#/", "");
go(["arduino", "guide", "lab"].includes(startView) ? startView : "home");
if (!toursDone().includes("welcome")) startTour("welcome");

initCircuit();
