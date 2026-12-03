// Datos: pines, fotos reales (solo para enseñar), retos por niveles, clases y tours
const NOTES = { Do: 262, Re: 294, Mi: 330, Fa: 349, Sol: 392, La: 440, Si: 494, "Do agudo": 523 };
const DIGITAL = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"];
const ANALOG = ["A0", "A1", "A2", "A3", "A4", "A5"];
const ALL_PINS = [...DIGITAL, ...ANALOG];
const PIN01_HTML = `<p class="big-p">Los pines <b>0 (RX)</b> y <b>1 (TX)</b> son los «pines de comunicación»: por ellos el Arduino <b>recibe</b> (RX) y <b>envía</b> (TX) mensajes al computador a través del cable USB.</p>
  <p class="big-p">📥 Cuando subes tu programa, viaja por esos pines.<br>🖥️ Cuando usas la consola (Serial.println), los mensajes también salen por ahí.</p>
  <p class="big-p">Si conectaras un LED o un botón en el 0 o el 1, se mezclarían con esos mensajes y el Arduino se confundiría. Por eso, en este laboratorio usamos del pin <b>2 al 13</b> y los analógicos <b>A0 a A5</b> (¡que también sirven como digitales!).</p>
  <p class="need">💡 ¿Viste las lucecitas <b>TX</b> y <b>RX</b> en la tarjeta? Parpadean cuando hay mensajes pasando por esos pines.</p>`;

/* Fotos reales de Wikimedia Commons (solo en «La tarjeta») */
const W = "https://upload.wikimedia.org/wikipedia/commons/";
const PHOTOS = {
  uno:    { src: W + "thumb/1/12/Arduino_uno_r3.jpg/960px-Arduino_uno_r3.jpg", author: "MakeMagazinDE", lic: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Arduino_uno_r3.jpg" },
  uno3d:  { src: W + "3/38/Arduino_Uno_-_R3.jpg", author: "SparkFun Electronics", lic: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Arduino_Uno_-_R3.jpg" },
  led:    { src: W + "thumb/c/c8/5mm_Red_LED.jpg/960px-5mm_Red_LED.jpg", author: "oomlout", lic: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:5mm_Red_LED.jpg" },
  buzzer: { src: W + "6/60/Electronic_component_piezo.jpg", author: "Wikimedia Commons", lic: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Electronic_component_piezo.jpg" },
  servo:  { src: W + "thumb/4/4d/Tower_Pro_SG90_micro_servo_motor.jpg/960px-Tower_Pro_SG90_micro_servo_motor.jpg", author: "Suyash Dwivedi", lic: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Tower_Pro_SG90_micro_servo_motor.jpg" },
  ldr:    { src: W + "thumb/2/2b/LDR_1480402_3_4_HDR_Enhancer.jpg/960px-LDR_1480402_3_4_HDR_Enhancer.jpg", author: "Nevit Dilmen", lic: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:LDR_1480402_3_4_HDR_Enhancer.jpg" },
};

const COMPONENTS = {
  led:    { name: "LED", icon: "💡", pins: "digital", photo: "led", info: "Una lucecita. Se enciende cuando el pin le manda energía (HIGH)." },
  button: { name: "Botón", icon: "🔘", pins: "digital", photo: null, info: "Un interruptor. Cuando lo presionas, el pin lee HIGH." },
  buzzer: { name: "Zumbador", icon: "🔊", pins: "digital", photo: "buzzer", info: "Hace sonidos y notas musicales con tone()." },
  servo:  { name: "Servo", icon: "🦾", pins: "digital", photo: "servo", info: "Un motorcito que gira al ángulo exacto que le digas (0° a 180°)." },
  switch: { name: "Interruptor", icon: "🎛️", pins: "digital", photo: null, info: "Se queda en ENCENDIDO o APAGADO hasta que lo cambies. Cuando está encendido, el pin lee HIGH." },
  motor:  { name: "Motor", icon: "⚙️", pins: "digital", photo: null, info: "Gira cuando el pin le manda energía (HIGH) y se detiene cuando lo apagas (LOW)." },
  rgb:    { name: "LED RGB", icon: "🌈", pins: "multi", photo: null, info: "Un LED de 3 colores: rojo (R), verde (G) y azul (B). Mezclando los 3 se hacen todos los colores." },
  seg7:   { name: "Display de 7 segmentos", icon: "🔢", pins: "multi", photo: null, info: "La pantallita de los relojes digitales: 7 rayitas que, prendiendo unas y otras, forman los números del 0 al 9." },
  sonar:  { name: "Sensor de distancia", icon: "📏", pins: "multi", photo: null, info: "Mide qué tan lejos está algo, en centímetros, mandando un sonido que no se oye (ultrasonido)." },
  pot:    { name: "Potenciómetro", icon: "🎚️", pins: "analog", photo: null, info: "Una perilla que giras para dar un número entre 0 y 1023. Va en los pines analógicos A0 a A5." },
  ldr:    { name: "Sensor de luz", icon: "☀️", pins: "analog", photo: "ldr", info: "Mide cuánta luz hay. Va en los pines analógicos A0 a A5." },
  resistor: { name: "Resistencia", icon: "🟫", pins: "none", photo: null, info: "Frena un poco la electricidad para proteger al LED. Se mide en ohmios (Ω): para un LED se usa una de 220 Ω." },
};
const LED_COLORS = { rojo: "#FF3B3B", amarillo: "#FFD21F", verde: "#2EE05F", azul: "#3B8BFF", rosado: "#FF5FD0", blanco: "#F4FBFF" };

const PARTS = [
  { id: "usb", x: 11, y: 27, icon: "🔌", name: "Puerto USB", text: "Por aquí conectas el Arduino al computador con un cable. Sirve para enviarle tu programa y también le da energía." },
  { id: "jack", x: 8, y: 87, icon: "🔋", name: "Conector de energía", text: "Aquí puedes conectar una batería o un cargador para que el Arduino funcione sin computador." },
  { id: "reset", x: 21, y: 8, icon: "🔴", name: "Botón de reinicio (RESET)", text: "Si lo presionas, el Arduino vuelve a empezar su programa desde el principio, como reiniciar un juego." },
  { id: "digital", x: 64, y: 6, icon: "🔢", name: "Pines digitales (0 a 13)", text: "Son los agujeritos con números. Cada uno puede estar ENCENDIDO (HIGH) o APAGADO (LOW). Aquí conectamos LEDs, botones, zumbadores y servos. Los pines 0 (RX) y 1 (TX) son especiales: el Arduino los usa para hablar con el computador por el USB, así que los dejamos libres." },
  { id: "ledL", x: 44, y: 26, icon: "✨", name: "LED «L»", text: "Una lucecita que ya viene en la placa. Está conectada al pin 13: si enciendes el pin 13, ¡ella también se enciende!" },
  { id: "chip", x: 70, y: 66, icon: "🧠", name: "Microcontrolador (el cerebro)", text: "Este chip negro y largo es el cerebro. Guarda tu programa y lo ejecuta millones de veces por segundo." },
  { id: "crystal", x: 34, y: 49, icon: "⏱️", name: "Cristal (el reloj)", text: "Marca el ritmo del cerebro, como un metrónomo muy rápido: ¡16 millones de tics por segundo!" },
  { id: "power", x: 60, y: 93, icon: "⚡", name: "Pines de energía", text: "Dan energía a tus inventos: 5V y 3.3V son la energía, y GND es «tierra», el camino de regreso de la electricidad." },
  { id: "analog", x: 86, y: 93, icon: "🎚️", name: "Pines analógicos (A0 a A5)", text: "Pueden medir cantidades de 0 a 1023, no solo encendido o apagado. Por ejemplo, cuánta luz hay." },
];

/* ---------- Constructores de programas en bloques ---------- */
const NUMS = n => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const BL = (type, inputs = {}, fields = {}, extra = {}) => ({ type, inputs, fields, ...extra });
const chain = list => list.reduceRight((next, b) => next ? { ...b, next: { block: next } } : b, null);
const stack = list => list.length ? { block: chain(list) } : undefined;
const num = n => ({ type: "math_number", fields: { NUM: n } });
const val = x => typeof x === "object" ? { ...NUMS(1), block: x } : NUMS(x);
const on = p => BL("led_on", {}, { PIN: String(p) });
const off = p => BL("led_off", {}, { PIN: String(p) });
const wait = s => BL("wait_sec", { SECS: val(s) });
const tone = (n, p, s) => BL("play_tone", { SECS: val(s) }, { NOTE: n, PIN: String(p) });
const servo = (p, d) => BL("servo_move", { DEG: val(d) }, { PIN: String(p) });
const motorOn = p => BL("motor_on", {}, { PIN: String(p) });
const motorOff = p => BL("motor_off", {}, { PIN: String(p) });
const pot = s => BL("pot_level", {}, { SENSOR: s });
const moreThan = (a, n) => ({ type: "logic_compare", fields: { OP: "GT" }, inputs: { A: { block: a }, B: NUMS(n) } });
const btn = p => BL("button_pressed", {}, { PIN: String(p) });
const dark = s => BL("is_dark", {}, { SENSOR: s });
const light = s => BL("light_level", {}, { SENSOR: s });
const print = x => BL("serial_print", { VALUE: { block: typeof x === "string" ? { type: "text", fields: { TEXT: x } } : x } });
const ifElse = (cond, a, b) => ({ type: "controls_if", extraState: b ? { hasElse: true } : undefined, inputs: { IF0: { block: cond }, DO0: stack(a), ...(b ? { ELSE: stack(b) } : {}) } });
const repeat = (n, list) => ({ type: "controls_repeat_ext", inputs: { TIMES: val(n), DO: stack(list) } });
const vget = id => ({ type: "variables_get", fields: { VAR: { id } } });
const vset = (id, n) => ({ type: "variables_set", fields: { VAR: { id } }, inputs: { VALUE: { block: num(n) } } });
const vchange = (id, n) => ({ type: "math_change", fields: { VAR: { id } }, inputs: { DELTA: NUMS(n) } });
const lessThan = (a, n) => ({ type: "logic_compare", fields: { OP: "LT" }, inputs: { A: { block: a }, B: NUMS(n) } });
function program(setup = [], loop = [], variables = []) {
  return { variables, blocks: { languageVersion: 0, blocks: [
    { type: "arduino_setup", x: 30, y: 30, deletable: false, inputs: { DO: stack(setup) } },
    { type: "arduino_loop", x: 30, y: 120 + setup.length * 52, deletable: false, inputs: { DO: stack(loop) } },
  ] } };
}

/* ---------- Ayudas para comprobar (registro de la simulación) ---------- */
const T = {
  ons: (ev, p) => ev.filter(e => e.k === "pin" && e.pin == p && e.v === 1 && e.prev === 0).map(e => e.t),
  offs: (ev, p) => ev.filter(e => e.k === "pin" && e.pin == p && e.v === 0 && e.prev === 1).map(e => e.t),
  at(ev, p, t) { let v = 0; for (const e of ev) { if (e.t > t) break; if (e.k === "pin" && e.pin == p) v = e.v; } return v; },
  onDur(ev, p) { const a = T.ons(ev, p), b = T.offs(ev, p); return a.map(t => { const n = b.find(x => x >= t); return n === undefined ? null : n - t; }).filter(d => d !== null); },
  offDur(ev, p) { const a = T.offs(ev, p), b = T.ons(ev, p); return a.map(t => { const n = b.find(x => x > t); return n === undefined ? null : n - t; }).filter(d => d !== null); },
  order(ev, pins) { return ev.filter(e => e.k === "pin" && e.v === 1 && e.prev === 0 && pins.includes(String(e.pin))).map(e => String(e.pin)); },
  contains(seq, sub) { return ("," + seq.join(",") + ",").includes("," + sub.join(",") + ","); },
  maxOn(ev, pins) { const st = {}; let m = 0; for (const e of ev) if (e.k === "pin" && pins.includes(String(e.pin))) { st[e.pin] = e.v; m = Math.max(m, Object.values(st).filter(Boolean).length); } return m; },
  tones: (ev, p) => ev.filter(e => e.k === "tone" && e.pin == p),
  servos: (ev, p) => ev.filter(e => e.k === "servo" && e.pin == p),
  prints: ev => ev.filter(e => e.k === "print"),
  printed: (ev, re) => ev.some(e => e.k === "print" && re.test(e.text)),
  modes: (ev, p) => ev.some(e => e.k === "mode" && e.pin == p),
  has: (c, type) => !!c.ws && c.ws.getAllBlocks(false).some(b => b.type === type),
  usesVar: c => T.has(c, "variables_get"),
  varIn: (c, type) => !!c.ws && c.ws.getAllBlocks(false).some(b => b.type === "variables_get" && b.getSurroundParent()?.type === type),
  setInSetup: c => !!c.ws && c.ws.getAllBlocks(false).some(b => b.type === "variables_set" && b.getRootBlock().type === "arduino_setup"),
  code: (c, re) => re.test(c.src || ""),
  near: (a, b) => Math.abs(a - b) < 8,
};
const blinkCheck = (ev, p) => [
  [T.ons(ev, p).length > 0, `El LED del pin ${p} se enciende`, `Enciende el pin ${p}.`],
  [T.offs(ev, p).length > 0, `El LED del pin ${p} se apaga`, `Falta apagar el pin ${p}.`],
  [T.onDur(ev, p).some(d => d >= 0.1) && T.offDur(ev, p).some(d => d >= 0.1), "Hay esperas para que se vea el parpadeo", "Pon una espera después de encender y otra después de apagar."],
  [T.ons(ev, p).length >= 3, "Parpadea una y otra vez", "Debe estar en la parte que se repite siempre."],
];
const semCheck = ev => [
  [["10", "11", "12"].every(p => T.ons(ev, p).length), "Se encienden las 3 luces", "Enciende los 3 LEDs: el verde, el amarillo y el rojo."],
  [T.contains(T.order(ev, ["10", "11", "12"]).filter((p, i, a) => p !== a[i - 1]), ["10", "11", "12"]), "El orden es verde → amarillo → rojo", "Revisa el orden."],
  [T.maxOn(ev, ["10", "11", "12"]) === 1, "Nunca hay dos luces encendidas a la vez", "Apaga cada luz antes de encender la siguiente."],
  [T.ons(ev, "10").length >= 2, "El semáforo se repite", "Debe estar en la parte que se repite."],
];
const buttonCheck = ev => [
  [T.at(ev, 13, 3.2) === 1, "Al presionar el botón, el LED se enciende", "Si el botón (pin 2) está presionado, enciende el pin 13."],
  [T.at(ev, 13, 5) === 0, "Al soltarlo, el LED se apaga", "Agrega la parte «si no»: apaga el pin 13."],
  [T.at(ev, 13, 6.6) === 1 && T.at(ev, 13, 8) === 0, "Funciona todas las veces", "La pregunta debe estar en la parte que se repite."],
];

/* ======================= LOS 20 RETOS ======================= */
const LEVELS = [
  { n: 1, name: "Luces y tiempo", icon: "💡", mode: "blocks", color: "#3FAE49", text: "Programa con bloques: enciende, apaga, espera y haz sonidos." },
  { n: 2, name: "Ciclos, preguntas y sensores", icon: "🔁", mode: "blocks", color: "#8E6CEF", text: "Repeticiones, condicionales, sensores, variables y la consola." },
  { n: 3, name: "Mi primer código", icon: "⌨️", mode: "code", color: "#3B7DD8", text: "Escribe código Arduino de verdad, paso a paso." },
  { n: 4, name: "Código experto", icon: "🏆", mode: "code", color: "#E5559A", text: "Retos más difíciles en código. ¡Aquí ya vuelas solo!" },
  { n: 5, name: "Inventor de verdad", icon: "🚀", mode: "blocks", color: "#F29E26", text: "Motores, interruptores y perillas: inventos con piezas nuevas." },
];
const UNLOCK_PER_LEVEL = 4;

const EXPERIMENTS = [
  /* ---------- NIVEL 1 · Bloques ---------- */
  { id: "blink", cats: ["luces","esperar"], level: 1, mode: "blocks", lesson: "intro", guided: true, title: "El LED que parpadea", icon: "💡",
    goal: "El LED tiene que prenderse y apagarse una y otra vez, como un faro, y se debe alcanzar a ver cada parpadeo.",
    extraText: "Haz que parpadee súper rápido: esperas de 0.2 segundos o menos.",
    comps: [{ type: "led", pin: "13", color: "rojo" }], test: { time: 8 },
    check: ev => blinkCheck(ev, "13"),
    extra: ev => T.onDur(ev, "13").length > 0 && T.onDur(ev, "13").every(d => d <= 0.25),
    solution: () => program([], [on(13), wait(1), off(13), wait(1)]) },
  { id: "semaforo", cats: ["luces","esperar"], level: 1, mode: "blocks", guided: true, title: "Semáforo", icon: "🚦",
    goal: "Necesitamos un semáforo: primero la luz verde, después la amarilla y al final la roja. Nunca dos luces a la vez, y debe repetirse siempre.",
    extraText: "Haz que el amarillo parpadee 2 veces antes del rojo.",
    comps: [{ type: "led", pin: "12", color: "rojo" }, { type: "led", pin: "11", color: "amarillo" }, { type: "led", pin: "10", color: "verde" }], test: { time: 20 },
    check: semCheck, extra: ev => T.ons(ev, "11").length >= 2 * T.ons(ev, "10").length - 1 && T.ons(ev, "11").length >= 3,
    solution: () => program([], [on(10), wait(3), off(10), on(11), wait(1), off(11), on(12), wait(3), off(12)]) },
  { id: "alarma", cats: ["luces","esperar","sonido"], level: 1, mode: "blocks", lesson: "componentes", guided: true, pick: true, title: "Alarma de bomberos", icon: "🚨",
    goal: "¡Los bomberos necesitan una alarma! Una luz roja que se prenda y un zumbador que suene, una y otra vez sin parar.",
    extraText: "Usa dos notas distintas para que suene como sirena.",
    comps: [{ type: "buzzer", pin: "8" }, { type: "led", pin: "12", color: "rojo" }], test: { time: 6 },
    check: ev => [
      [T.ons(ev, "12").length > 0, "Se enciende la luz roja (pin 12)", "Enciende el pin 12."],
      [T.tones(ev, "8").length > 0, "Suena el zumbador del pin 8", "Usa «sonar … en pin 8»."],
      [T.tones(ev, "8").length >= 2 && T.ons(ev, "12").length >= 2, "La alarma se repite", "Pon todo en «Repetir siempre»."]],
    extra: ev => new Set(T.tones(ev, "8").map(e => e.note)).size >= 2,
    solution: () => program([], [on(12), tone("La", 8, 0.3), off(12), wait(0.3)]) },
  { id: "melodia", cats: ["sonido","esperar","luces"], level: 1, mode: "blocks", lesson: "setup_loop", guided: true, pick: true, title: "Mi primera melodía", icon: "🎹",
    goal: "El zumbador tiene que tocar la escala Do, Re, Mi, Fa, Sol una sola vez cuando el Arduino se enciende, y después quedarse en silencio.",
    extraText: "Haz una canción de 8 notas o más.",
    comps: [{ type: "buzzer", pin: "8" }], test: { time: 9 },
    check: ev => { const n = T.tones(ev, "8").map(e => e.note); return [
      [n.length > 0, "Suena el zumbador del pin 8", "Usa «sonar» con el pin 8."],
      [T.contains(n, ["Do", "Re", "Mi", "Fa", "Sol"]), "Las notas van Do, Re, Mi, Fa, Sol", "Revisa el orden de las notas."],
      [n.filter(x => x === "Do").length === 1, "Suena una sola vez", "Pon las notas en «Al iniciar», no en «Repetir siempre»."]]; },
    extra: ev => T.tones(ev, "8").length >= 8,
    solution: () => program(["Do", "Re", "Mi", "Fa", "Sol"].map(n => tone(n, 8, 0.4)), []) },
  { id: "servo", cats: ["motor","esperar"], level: 1, mode: "blocks", lesson: "servo", guided: false, pick: true, title: "El robot que saluda", icon: "👋",
    goal: "El robot tiene que saludar: su brazo (un servo) debe moverse de un lado a otro, con calma, una y otra vez.",
    extraText: "Haz un saludo pequeñito: entre 45° y 135°.",
    comps: [{ type: "servo", pin: "9" }], test: { time: 6 },
    check: ev => { const s = T.servos(ev, "9"), d = s.map(e => e.deg); return [
      [s.length > 0, "El servo del pin 9 se mueve", "Usa «mover servo pin 9»."],
      [Math.max(...d) - Math.min(...d) >= 60, "Gira de un lado a otro", "Usa dos ángulos bien distintos, por ejemplo 0 y 180."],
      [s.slice(1).every((e, i) => e.t - s[i].t >= 0.2), "Espera entre movimientos", "Pon «esperar» después de cada movimiento."],
      [s.length >= 4, "Saluda una y otra vez", "Ponlo en «Repetir siempre»."]]; },
    extra: ev => { const d = T.servos(ev, "9").map(e => e.deg); return d.length >= 4 && Math.min(...d) >= 40 && Math.max(...d) <= 140 && Math.max(...d) - Math.min(...d) >= 60; },
    solution: () => program([], [servo(9, 0), wait(0.5), servo(9, 180), wait(0.5)]) },

  /* ---------- NIVEL 2 · Bloques ---------- */
  { id: "tres", cats: ["luces","esperar","ciclos","sonido"], level: 2, mode: "blocks", lesson: "ciclos", guided: true, pick: true, title: "Tres parpadeos", icon: "🔁",
    goal: "El LED tiene que parpadear exactamente 3 veces y luego quedarse quieto. ¡Ni 2 ni 4! Trata de no repetir los mismos bloques muchas veces.",
    extraText: "Después de los 3 parpadeos, haz sonar una nota (conecta un zumbador).",
    comps: [{ type: "led", pin: "13" }], test: { time: 10 },
    check: (ev, c) => [
      [T.has(c, "controls_repeat_ext"), "Usas el ciclo «repetir»", "Busca «repetir … veces» en «Ciclos»."],
      [T.ons(ev, "13").length === 3, "Parpadea exactamente 3 veces", `Parpadeó ${T.ons(ev, "13").length} veces. Pon el ciclo en «Al iniciar».`],
      [T.onDur(ev, "13").every(d => d >= 0.1), "Se ve cada parpadeo", "Agrega esperas dentro del ciclo."]],
    extra: ev => ev.some(e => e.k === "tone" && e.t >= (T.ons(ev, "13")[2] ?? 99)),
    solution: () => program([repeat(3, [on(13), wait(0.5), off(13), wait(0.5)])], []) },
  { id: "boton", cats: ["luces","esperar","sensores","decisiones","sonido"], level: 2, mode: "blocks", lesson: "condicionales", guided: true, pick: true, title: "El botón mágico", icon: "🔘",
    goal: "Queremos una luz mágica: mientras el botón esté presionado, el LED está prendido. Cuando lo sueltas, se apaga. Debe funcionar todas las veces.",
    extraText: "Que además suene una nota mientras el botón esté presionado (zumbador en pin 8).",
    comps: [{ type: "button", pin: "2" }, { type: "led", pin: "13" }], test: { time: 9, btn: { 2: [[2, 4], [6, 7]] } },
    check: buttonCheck, extra: ev => ev.some(e => e.k === "tone" && e.t >= 2 && e.t < 4) && !ev.some(e => e.k === "tone" && e.t >= 4.6 && e.t < 5.8),
    solution: () => program([], [ifElse(btn(2), [on(13)], [off(13)])]) },
  { id: "noche", cats: ["luces","esperar","sensores","decisiones","sonido"], level: 2, mode: "blocks", lesson: "sensores", guided: true, pick: true, title: "Luz nocturna", icon: "🌙",
    goal: "Una lámpara inteligente: cuando el sensor de luz detecta que está oscuro, el LED se prende solo. Cuando hay luz, se apaga.",
    extraText: "Que también suene una alarma suave cuando esté oscuro.",
    comps: [{ type: "ldr", pin: "A0" }, { type: "led", pin: "9" }], test: { time: 8, dark: { A0: [[3, 6]] } },
    check: ev => [
      [T.at(ev, "9", 4.5) === 1, "De noche, la lámpara se enciende", "Si está oscuro en A0 → enciende el pin 9."],
      [T.at(ev, "9", 2) === 0 && T.at(ev, "9", 7.5) === 0, "De día, la lámpara está apagada", "En «si no» apaga el pin 9."]],
    extra: ev => ev.some(e => e.k === "tone" && e.t >= 3 && e.t < 6),
    solution: () => program([], [ifElse(dark("A0"), [on(9)], [off(9)])]) },
  { id: "contador", cats: ["luces","esperar","ciclos","variables","numeros"], level: 2, mode: "blocks", lesson: "variables", guided: true, pick: true, title: "Cuenta con una variable", icon: "📦",
    goal: "El LED tiene que parpadear 5 veces, pero el número 5 debe estar guardado en un solo lugar del programa, para poder cambiarlo fácil.",
    extraText: "Cambia SOLO el valor de la variable para que parpadee 10 veces.",
    comps: [{ type: "led", pin: "13" }], test: { time: 15 },
    check: (ev, c) => [
      [c.ws.getAllVariables().length > 0, "Definiste una variable", "En «Variables» toca «Crear variable…»."],
      [T.setInSetup(c), "Le diste un valor al iniciar", "Pon «fijar veces a 5» en «Al iniciar»."],
      [T.varIn(c, "controls_repeat_ext"), "Usas la variable en el ciclo", "Encaja «veces» en el «repetir»."],
      [[5, 10].includes(T.ons(ev, "13").length), "El LED parpadea las veces de la variable", `Parpadeó ${T.ons(ev, "13").length} veces.`]],
    extra: ev => T.ons(ev, "13").length === 10,
    solution: () => program([vset("v1", 5), repeat(vget("v1"), [on(13), wait(0.3), off(13), wait(0.3)])], [], [{ name: "veces", id: "v1" }]) },
  { id: "consola", cats: ["consola","sensores","esperar","decisiones","variables","numeros"], level: 2, mode: "blocks", lesson: "consola", guided: false, pick: true, title: "Mensajes en la consola", icon: "🖥️",
    goal: "Al encender, el Arduino saluda con «Hola» en la consola. Después, cada segundo, escribe cuánta luz mide el sensor.",
    extraText: "Cuando esté oscuro, escribe también «¡Está oscuro!».",
    comps: [{ type: "ldr", pin: "A0" }], test: { time: 8, dark: { A0: [[3, 6]] } },
    check: ev => [
      [T.printed(ev, /hola/i), "Escribiste «Hola» en la consola", "Usa «escribir en consola» con el texto Hola en «Al iniciar»."],
      [T.prints(ev).filter(e => /^\s*\d+(\.\d+)?\s*$/.test(e.text)).length >= 4, "Escribes el nivel de luz muchas veces", "En «Repetir siempre»: escribir «nivel de luz en A0» y esperar 1 segundo."],
      [T.prints(ev).filter(e => /^\s*\d+/.test(e.text)).length <= 20, "Esperas entre cada mensaje", "Agrega «esperar 1 segundos» para no llenar la consola."]],
    extra: ev => ev.some(e => e.k === "print" && /oscuro/i.test(e.text) && e.t >= 3 && e.t < 6.2) && !ev.some(e => e.k === "print" && /oscuro/i.test(e.text) && e.t < 2.9),
    solution: () => program([print("Hola")], [print(light("A0")), wait(1)]) },

  /* ---------- NIVEL 3 · Código fácil ---------- */
  { id: "c_blink", level: 3, mode: "code", lesson: "codigo", guided: true, title: "Blink en código", icon: "⌨️",
    goal: "El LED tiene que prenderse y apagarse una y otra vez, pero esta vez escrito en código Arduino.",
    extraText: "Hazlo parpadear rápido: delay(200).",
    comps: [{ type: "led", pin: "13", color: "rojo" }], test: { time: 8 },
    starter: "// Mi primer programa en código\nvoid setup() {\n  // aquí lo que se hace UNA vez\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  // aquí lo que se repite siempre\n  digitalWrite(13, HIGH);\n  \n}\n",
    check: ev => [[T.modes(ev, "13"), "Configuraste el pin 13 con pinMode", "En setup() escribe pinMode(13, OUTPUT);"], ...blinkCheck(ev, "13")],
    extra: ev => T.onDur(ev, "13").length > 0 && T.onDur(ev, "13").every(d => d <= 0.25),
    solutionCode: "void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(1000);\n  digitalWrite(13, LOW);\n  delay(1000);\n}\n" },
  { id: "c_semaforo", level: 3, mode: "code", guided: true, pick: true, title: "Semáforo en código", icon: "🚦",
    goal: "El semáforo de siempre: verde, amarillo y rojo en orden, una luz a la vez, repitiéndose. Ahora en código.",
    extraText: "Haz que el amarillo parpadee 2 veces.",
    comps: [{ type: "led", pin: "12", color: "rojo" }, { type: "led", pin: "11", color: "amarillo" }, { type: "led", pin: "10", color: "verde" }], test: { time: 20 },
    starter: "void setup() {\n  pinMode(10, OUTPUT);\n  \n}\n\nvoid loop() {\n  \n}\n",
    check: semCheck, extra: ev => T.ons(ev, "11").length >= 2 * T.ons(ev, "10").length - 1 && T.ons(ev, "11").length >= 3,
    solutionCode: "void setup() {\n  pinMode(10, OUTPUT);\n  pinMode(11, OUTPUT);\n  pinMode(12, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(10, HIGH);\n  delay(3000);\n  digitalWrite(10, LOW);\n  digitalWrite(11, HIGH);\n  delay(1000);\n  digitalWrite(11, LOW);\n  digitalWrite(12, HIGH);\n  delay(3000);\n  digitalWrite(12, LOW);\n}\n" },
  { id: "c_melodia", level: 3, mode: "code", lesson: "tone", guided: true, pick: true, title: "Melodía en código", icon: "🎶",
    goal: "El zumbador tiene que tocar Do, Re, Mi, Fa, Sol una sola vez al encender. En código, cada nota es un número (su frecuencia).",
    extraText: "Haz una canción de 8 notas o más.",
    comps: [{ type: "buzzer", pin: "8" }], test: { time: 9 },
    starter: "void setup() {\n  tone(8, 262, 400);  // Do\n  delay(500);\n  \n}\n\nvoid loop() {\n}\n",
    check: ev => { const h = T.tones(ev, "8").map(e => e.hz); return [
      [h.length > 0, "Suena el zumbador del pin 8", "Usa tone(8, frecuencia, duración);"],
      [[262, 294, 330, 349, 392].every((f, i) => h.some((x, j) => T.near(x, f) && j >= i)) && T.contains(h.map(x => Math.round(x / 10)), [26, 29, 33, 35, 39]), "Las notas van Do, Re, Mi, Fa, Sol", "Frecuencias: 262, 294, 330, 349, 392."],
      [h.filter(x => T.near(x, 262)).length === 1, "Suena una sola vez", "Escribe las notas en setup(), no en loop()."]]; },
    extra: ev => T.tones(ev, "8").length >= 8,
    solutionCode: "void setup() {\n  tone(8, 262, 400); delay(500);\n  tone(8, 294, 400); delay(500);\n  tone(8, 330, 400); delay(500);\n  tone(8, 349, 400); delay(500);\n  tone(8, 392, 400); delay(500);\n}\n\nvoid loop() {\n}\n" },
  { id: "c_boton", level: 3, mode: "code", lesson: "if_codigo", guided: true, pick: true, title: "Botón con if", icon: "🔀",
    goal: "Mientras el botón esté presionado, el LED se prende; cuando lo sueltas, se apaga. En código.",
    extraText: "Que suene el zumbador (pin 8) mientras presionas.",
    comps: [{ type: "button", pin: "2" }, { type: "led", pin: "13" }], test: { time: 9, btn: { 2: [[2, 4], [6, 7]] } },
    starter: "void setup() {\n  pinMode(2, INPUT);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == HIGH) {\n    \n  } else {\n    \n  }\n}\n",
    check: buttonCheck, extra: ev => ev.some(e => e.k === "tone" && e.t >= 2 && e.t < 4),
    solutionCode: "void setup() {\n  pinMode(2, INPUT);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == HIGH) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n}\n" },
  { id: "c_cuenta", level: 3, mode: "code", lesson: "serial", guided: false, title: "Cuenta regresiva", icon: "🚀",
    goal: "Cuenta regresiva para un cohete: la consola escribe 10, 9, 8 … 1, uno por segundo, y al final «¡Despegue!». Solo una vez.",
    extraText: "Enciende el LED del pin 13 al despegar.",
    comps: [{ type: "led", pin: "13" }], test: { time: 14 },
    starter: "int numero = 10;\n\nvoid setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  \n}\n",
    check: ev => { const p = T.prints(ev).map(e => e.text.trim()); const i = p.indexOf("10"); return [
      [i >= 0, "Escribes el 10 en la consola", "Serial.println(numero);"],
      [i >= 0 && T.contains(p.slice(i, i + 10), ["10", "9", "8", "7", "6", "5", "4", "3", "2", "1"]), "Cuentas de 10 a 1", "Resta 1 a la variable cada vez: numero = numero - 1;"],
      [p.some(t => /despegue/i.test(t)), "Escribes «¡Despegue!» al final", "Cuando numero llegue a 0, Serial.println(\"¡Despegue!\");"],
      [p.filter(t => t === "10").length === 1 && p.filter(t => /despegue/i.test(t)).length === 1, "Solo una vez", "Usa if para que no se repita."]]; },
    extra: ev => T.ons(ev, "13").length > 0 && T.ons(ev, "13")[0] >= (T.prints(ev).find(e => /despegue/i.test(e.text))?.t ?? 99) - 0.05,
    solutionCode: "int numero = 10;\nbool listo = false;\n\nvoid setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  if (numero > 0) {\n    Serial.println(numero);\n    numero = numero - 1;\n    delay(1000);\n  } else if (!listo) {\n    Serial.println(\"¡Despegue!\");\n    listo = true;\n  }\n}\n" },

  /* ---------- NIVEL 4 · Código experto ---------- */
  { id: "c_carrera", level: 4, mode: "code", lesson: "for", guided: true, pick: true, title: "Carrera con for", icon: "🏁",
    goal: "Cuatro LEDs en fila: la luz tiene que correr de un extremo al otro, uno por uno, como una carrera. ¡Intenta no escribir lo mismo 4 veces!",
    extraText: "Ida y vuelta: 7→4 y después 5→7.",
    comps: [{ type: "led", pin: "7", color: "rojo" }, { type: "led", pin: "6", color: "amarillo" }, { type: "led", pin: "5", color: "verde" }, { type: "led", pin: "4", color: "azul" }], test: { time: 8 },
    starter: "void setup() {\n  for (int pin = 4; pin <= 7; pin++) {\n    pinMode(pin, OUTPUT);\n  }\n}\n\nvoid loop() {\n  \n}\n",
    check: (ev, c) => [
      [T.code(c, /for\s*\(/), "Usas un ciclo for", "Escribe for (int pin = 7; pin >= 4; pin--)"],
      [T.contains(T.order(ev, ["4", "5", "6", "7"]), ["7", "6", "5", "4"]), "La luz corre 7 → 6 → 5 → 4", "Revisa el inicio, la condición y el pin-- del for."],
      [T.maxOn(ev, ["4", "5", "6", "7"]) === 1, "Solo una luz encendida a la vez", "Apaga cada pin antes del siguiente."],
      [T.ons(ev, "7").length >= 2, "La carrera se repite", "Ponlo en loop()."]],
    extra: ev => T.contains(T.order(ev, ["4", "5", "6", "7"]), ["7", "6", "5", "4", "5", "6"]),
    solutionCode: "void setup() {\n  for (int pin = 4; pin <= 7; pin++) {\n    pinMode(pin, OUTPUT);\n  }\n}\n\nvoid loop() {\n  for (int pin = 7; pin >= 4; pin--) {\n    digitalWrite(pin, HIGH);\n    delay(200);\n    digitalWrite(pin, LOW);\n  }\n}\n" },
  { id: "c_noche", level: 4, mode: "code", lesson: "analog", guided: false, pick: true, title: "Lámpara con analogRead", icon: "🌗",
    goal: "Una lámpara inteligente en código: el Arduino mide la luz, escribe el valor en la consola y prende el LED cuando está oscuro (valor menor que 400).",
    extraText: "Que el zumbador (pin 8) suene cuando esté oscuro.",
    comps: [{ type: "ldr", pin: "A0" }, { type: "led", pin: "9", color: "amarillo" }], test: { time: 8, dark: { A0: [[3, 6]] } },
    starter: "void setup() {\n  Serial.begin(9600);\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  \n}\n",
    check: ev => [
      [T.prints(ev).some(e => /^\s*\d+/.test(e.text)), "Escribes el valor del sensor en la consola", "Serial.println(luz);"],
      [T.at(ev, "9", 4.5) === 1, "De noche, el LED se enciende", "if (luz < 400) → digitalWrite(9, HIGH);"],
      [T.at(ev, "9", 2) === 0 && T.at(ev, "9", 7.5) === 0, "De día, el LED está apagado", "En el else apaga el pin 9."]],
    extra: ev => ev.some(e => e.k === "tone" && e.t >= 3 && e.t < 6),
    solutionCode: "void setup() {\n  Serial.begin(9600);\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  int luz = analogRead(A0);\n  Serial.println(luz);\n  if (luz < 400) {\n    digitalWrite(9, HIGH);\n  } else {\n    digitalWrite(9, LOW);\n  }\n  delay(500);\n}\n" },
  { id: "c_barrido", level: 4, mode: "code", guided: false, pick: true, title: "Radar con servo", icon: "📡",
    goal: "Un radar: el servo tiene que moverse de 0° a 180° poquito a poco (de 10 en 10 grados). ¡Sin escribir 19 órdenes!",
    extraText: "Que vuelva de 180° a 0° también con un for.",
    comps: [{ type: "servo", pin: "9" }], test: { time: 8 },
    starter: "#include <Servo.h>\nServo radar;\n\nvoid setup() {\n  radar.attach(9);\n}\n\nvoid loop() {\n  \n}\n",
    check: (ev, c) => { const d = T.servos(ev, "9").map(e => e.deg); return [
      [T.code(c, /for\s*\(/), "Usas un ciclo for", "for (int g = 0; g <= 180; g += 10)"],
      [d.length >= 10, "El servo se mueve muchas veces", "Llama radar.write(g) dentro del for."],
      [d.slice(0, 19).every((x, i) => i === 0 || x > d[i - 1]) && Math.max(...d) >= 170, "Sube de 0° a 180° poco a poco", "Suma 10 en cada vuelta: g += 10."]]; },
    extra: ev => { const d = T.servos(ev, "9").map(e => e.deg); const i = d.indexOf(Math.max(...d)); return d.slice(i + 1, i + 5).length >= 3 && d.slice(i + 1, i + 5).every((x, j, a) => j === 0 ? x < d[i] : x < a[j - 1]); },
    solutionCode: "#include <Servo.h>\nServo radar;\n\nvoid setup() {\n  radar.attach(9);\n}\n\nvoid loop() {\n  for (int g = 0; g <= 180; g += 10) {\n    radar.write(g);\n    delay(100);\n  }\n}\n" },
  { id: "c_alarma", level: 4, mode: "code", guided: false, pick: true, title: "Alarma con botón", icon: "🚨",
    goal: "Una alarma con botón: cuando lo presionas, la luz roja y el zumbador suenan 3 veces y la consola escribe «¡ALARMA!». Si nadie presiona, todo queda quieto.",
    extraText: "Cuenta cuántas alarmas van con una variable y escribe «Alarmas: 2».",
    comps: [{ type: "button", pin: "2" }, { type: "led", pin: "12", color: "rojo" }, { type: "buzzer", pin: "8" }], test: { time: 12, btn: { 2: [[2, 2.6], [7, 7.6]] } },
    starter: "void setup() {\n  Serial.begin(9600);\n  pinMode(2, INPUT);\n  pinMode(12, OUTPUT);\n}\n\nvoid loop() {\n  \n}\n",
    check: ev => [
      [T.ons(ev, "12").filter(t => t < 1.9).length === 0 && T.tones(ev, "8").filter(e => e.t < 1.9).length === 0, "Sin presionar, todo está quieto", "Pon la alarma dentro del if del botón."],
      [T.ons(ev, "12").filter(t => t >= 2 && t < 7).length === 3, "La luz roja parpadea 3 veces", "Usa un for de 3 vueltas."],
      [T.tones(ev, "8").filter(e => e.t >= 2 && e.t < 7).length >= 3, "El zumbador suena", "tone(8, 880, 200);"],
      [T.printed(ev, /alarma/i), "Escribes «¡ALARMA!» en la consola", "Serial.println(\"¡ALARMA!\");"]],
    extra: ev => T.printed(ev, /alarmas:?\s*2/i),
    solutionCode: "void setup() {\n  Serial.begin(9600);\n  pinMode(2, INPUT);\n  pinMode(12, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == HIGH) {\n    Serial.println(\"¡ALARMA!\");\n    for (int i = 0; i < 3; i++) {\n      digitalWrite(12, HIGH);\n      tone(8, 880, 200);\n      delay(300);\n      digitalWrite(12, LOW);\n      delay(300);\n    }\n  }\n}\n" },
  { id: "c_dado", level: 4, mode: "code", lesson: "random", guided: false, pick: true, title: "Dado electrónico", icon: "🎲",
    goal: "Un dado electrónico: cada vez que presionas el botón, sale un número al azar del 1 al 6 y la consola escribe «Salió: » y el número.",
    extraText: "Si sale 6, enciende el LED del pin 13 y escribe «¡Ganaste!».",
    comps: [{ type: "button", pin: "2" }], test: { time: 10, btn: { 2: [[1, 1.3], [3, 3.3], [5, 5.3], [7, 7.3]] } },
    starter: "void setup() {\n  Serial.begin(9600);\n  pinMode(2, INPUT);\n}\n\nvoid loop() {\n  \n}\n",
    check: (ev, c) => { const r = T.prints(ev).filter(e => /sali[oó]:?\s*[1-6]\b/i.test(e.text)); return [
      [T.code(c, /random\s*\(/), "Usas random()", "int dado = random(1, 7);"],
      [r.length >= 3 && r.length <= 8, "Lanzas el dado cada vez que presionas", r.length > 8 ? "¡Salen demasiados! Agrega un delay después de lanzar." : "Lanza dentro de if (digitalRead(2) == HIGH)."],
      [r.every(e => /[1-6]\s*$/.test(e.text)), "Los números van del 1 al 6", "random(1, 7) da números del 1 al 6."]]; },
    extra: (ev, c) => T.code(c, /==\s*6/) && T.code(c, /ganaste/i),
    solutionCode: "void setup() {\n  Serial.begin(9600);\n  pinMode(2, INPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == HIGH) {\n    int dado = random(1, 7);\n    Serial.print(\"Salió: \");\n    Serial.println(dado);\n    delay(500);\n  }\n}\n" },
  /* ---------- NIVEL 5 · Inventor de verdad ---------- */
  { id: "ventilador", cats: ["motor","esperar","sensores","decisiones","sonido"], level: 5, mode: "blocks", lesson: "comp_switch", guided: false, pick: true, title: "Ventilador con interruptor", icon: "🌀",
    goal: "Un ventilador: cuando el interruptor está encendido, el motor gira. Cuando lo apagas, el motor se detiene. Debe funcionar todas las veces.",
    extraText: "Que además suene una nota mientras el motor gira (zumbador en pin 8).",
    comps: [{ type: "switch", pin: "2" }, { type: "motor", pin: "6" }], test: { time: 9, btn: { 2: [[2, 4], [6, 7]] } },
    check: ev => [
      [T.at(ev, 6, 3.2) === 1, "Con el interruptor encendido, el motor gira", "Si el interruptor está encendido, enciende el motor."],
      [T.at(ev, 6, 5) === 0, "Al apagarlo, el motor se detiene", "Agrega la parte «si no»: apaga el motor."],
      [T.at(ev, 6, 6.6) === 1 && T.at(ev, 6, 8) === 0, "Funciona todas las veces", "La pregunta debe estar en la parte que se repite."]],
    extra: ev => ev.some(e => e.k === "tone" && e.t >= 2 && e.t < 4) && !ev.some(e => e.k === "tone" && e.t >= 4.6 && e.t < 5.8),
    solution: () => program([], [ifElse(btn(2), [motorOn(6)], [motorOff(6)])]) },
  { id: "motor_luz", cats: ["luces","motor","esperar","sensores","decisiones"], level: 5, mode: "blocks", lesson: "comp_motor", guided: false, pick: true, title: "Motor con luz de aviso", icon: "🚨",
    goal: "Una máquina segura: cuando el interruptor está encendido, el motor gira Y la luz de aviso (LED) se enciende. Cuando lo apagas, las dos cosas se apagan.",
    extraText: "Que el zumbador (pin 8) suene mientras la máquina está encendida.",
    comps: [{ type: "switch", pin: "2" }, { type: "motor", pin: "6" }, { type: "led", pin: "13" }], test: { time: 9, btn: { 2: [[2, 4], [6, 7]] } },
    check: ev => [
      [T.at(ev, 6, 3.2) === 1, "Encendido, el motor gira", "Si el interruptor está encendido, enciende el motor."],
      [T.at(ev, 13, 3.2) === 1, "Encendido, la luz de aviso se prende", "Enciende también el LED."],
      [T.at(ev, 6, 5) === 0 && T.at(ev, 13, 5) === 0, "Apagado, motor y luz se apagan", "En «si no» apaga las dos cosas."],
      [T.at(ev, 6, 6.6) === 1 && T.at(ev, 13, 6.6) === 1 && T.at(ev, 6, 8) === 0, "Funciona todas las veces", "La pregunta debe estar en la parte que se repite."]],
    extra: ev => ev.some(e => e.k === "tone" && e.t >= 2 && e.t < 4),
    solution: () => program([], [ifElse(btn(2), [motorOn(6), on(13)], [motorOff(6), off(13)])]) },
  { id: "perilla", cats: ["luces","esperar","sensores","decisiones","numeros"], level: 5, mode: "blocks", lesson: "comp_pot", guided: false, pick: true, title: "Luz con perilla", icon: "🎚️",
    goal: "Una lámpara con perilla: si giras el potenciómetro hacia el lado alto (más de 512), el LED se enciende. Hacia el lado bajo, se apaga.",
    extraText: "Que además el zumbador (pin 8) suene cuando la lámpara esté encendida.",
    comps: [{ type: "pot", pin: "A0" }, { type: "led", pin: "9" }], test: { time: 9, analog: { A0: [[0, 3, 200], [3, 6, 800], [6, 9, 200]] } },
    check: (ev, c) => [
      [T.has(c, "pot_level") || T.has(c, "light_level"), "Lees la perilla con un bloque de sensor", "Usa «🎚️ valor del potenciómetro» en «Sensores»."],
      [T.at(ev, 9, 1.5) === 0, "Con la perilla baja, el LED está apagado", "En «si no» apaga el LED."],
      [T.at(ev, 9, 4.5) === 1, "Con la perilla alta, el LED se enciende", "Si el valor es mayor que 512, enciende el LED."],
      [T.at(ev, 9, 7.5) === 0, "Al bajarla otra vez, se apaga", "La pregunta debe estar en la parte que se repite."]],
    extra: ev => ev.some(e => e.k === "tone" && e.t >= 3 && e.t < 6),
    solution: () => program([], [ifElse(moreThan(pot("A0"), 512), [on(9)], [off(9)])]) },
  { id: "dos_luces", cats: ["luces","esperar","sensores","decisiones","numeros"], level: 5, mode: "blocks", lesson: "comp_pot", guided: false, pick: true, title: "La perilla elige la luz", icon: "🔀",
    goal: "Dos LEDs y una perilla: con la perilla baja (menos de 512) se enciende un LED; con la perilla alta se enciende el otro. Nunca los dos a la vez.",
    extraText: "Que el zumbador (pin 8) suene mientras la perilla está en el lado alto.",
    comps: [{ type: "pot", pin: "A0" }, { type: "led", pin: "10" }, { type: "led", pin: "11" }], test: { time: 9, analog: { A0: [[0, 3, 200], [3, 6, 800], [6, 9, 200]] } },
    check: ev => [
      [T.at(ev, 10, 1.5) + T.at(ev, 11, 1.5) === 1, "Con la perilla baja, se enciende UNA luz", "En «si no» enciende el otro LED y apaga el primero."],
      [T.at(ev, 10, 4.5) + T.at(ev, 11, 4.5) === 1, "Con la perilla alta, se enciende UNA luz", "Si el valor es mayor que 512, enciende un LED y apaga el otro."],
      [T.at(ev, 10, 1.5) !== T.at(ev, 10, 4.5), "Son luces distintas", "Cada lado de la perilla debe encender un LED diferente."],
      [T.at(ev, 10, 7.5) === T.at(ev, 10, 1.5), "Al bajarla otra vez, vuelve a cambiar", "La pregunta debe estar en la parte que se repite."]],
    extra: ev => ev.some(e => e.k === "tone" && e.t >= 3 && e.t < 6),
    solution: () => program([], [ifElse(moreThan(pot("A0"), 512), [on(10), off(11)], [off(10), on(11)])]) },
  { id: "arranque", cats: ["motor","esperar","ciclos"], level: 5, mode: "blocks", lesson: "comp_motor", guided: false, pick: true, title: "Tres arranques", icon: "🏎️",
    goal: "El motor tiene que arrancar exactamente 3 veces: gira unos 2 segundos, se detiene 1 segundo, y se repite. Después se queda quieto. Usa un ciclo.",
    extraText: "Después del tercer arranque, haz sonar una nota (conecta un zumbador).",
    comps: [{ type: "motor", pin: "6" }], test: { time: 12 },
    check: (ev, c) => [
      [T.has(c, "controls_repeat_ext"), "Usas el ciclo «repetir»", "Busca «repetir … veces» en «Ciclos»."],
      [T.ons(ev, "6").length === 3, "El motor arranca exactamente 3 veces", `Arrancó ${T.ons(ev, "6").length} veces. Pon el ciclo en «Al iniciar».`],
      [T.onDur(ev, "6").length > 0 && T.onDur(ev, "6").every(d => d >= 1.5), "Cada arranque dura unos 2 segundos", "Agrega una espera de 2 segundos después de encender."]],
    extra: ev => ev.some(e => e.k === "tone" && e.t >= (T.ons(ev, "6")[2] ?? 99)),
    solution: () => program([repeat(3, [motorOn(6), wait(2), motorOff(6), wait(1)])], []) },
];

/* ======================= CLASES (pop-ups antes de cada tema) ======================= */
// Reglas para todos los retos: pines libres (free) y, desde el nivel 2, protoboard con cables a mano (bb)
EXPERIMENTS.forEach(x => { x.free = true; x.bb = x.level >= 2; });
// Cómo reconocer + y − y cómo se conecta cada componente
const COMP_HOWTO = {
  led: "Pata LARGA = + (va a un pin). Pata corta = − (va a GND). El borde plano del LED también marca el −.",
  buzzer: "Tiene un «+» dibujado y su pata larga es +: va a un pin. La otra (−) va a GND.",
  button: "No tiene + ni −: se puede poner de cualquier lado. Una pata va a un pin y la otra a 5V.",
  servo: "Tiene 3 cables: café o negro = − (GND), rojo = + (5V) y naranja o amarillo = señal (va a un pin).",
  switch: "No tiene + ni −. Una pata va a un pin del Arduino y la otra a 5V (la fila roja +).",
  motor: "Tiene + y −. La pata + va a un pin del Arduino y la pata − a GND (la fila azul −).",
  rgb: "Tiene 4 patas: R, G y B van cada una a un pin del Arduino (con una resistencia cada una en la vida real) y la pata larga − va a GND.",
  seg7: "Tiene 8 patas: a, b, c, d, e, f y g van a 7 pines SEGUIDOS del Arduino (por ejemplo 2, 3, 4, 5, 6, 7 y 8, en ese orden) y la pata − va a GND.",
  sonar: "Tiene 4 patas: 5V a la fila roja +, GND a la fila azul −, T (trig) a un pin y E (echo) a otro pin del Arduino.",
  pot: "Tiene 3 patas: la de un lado va a 5V, la del otro a GND y la del centro a un pin analógico (A0 a A5).",
  ldr: "No tiene + ni −. Una pata va a 5V y la otra a un pin analógico (A0 a A5).",
  resistor: "No tiene + ni −. Va «en el camino» del LED: entre el pin y la pata + del LED (o entre la pata − y GND).",
};
const LESSONS = {
  comp_resistor: { name: "Componente: la resistencia", steps: [
    { art: "🟫", title: "Un freno para la electricidad", text: "La resistencia deja pasar menos electricidad. Así protege al LED: sin ella, en la vida real, el LED se calienta y se quema." },
    { art: "🎨", title: "Sus rayas de colores", text: "Las rayas dicen cuánto frena. Rojo, rojo, café = 220 Ω (ohmios): la que se usa con un LED." },
    { art: "↔️", title: "No tiene lado", text: "La resistencia no tiene + ni −: la puedes poner de cualquier lado." },
    { art: "🔌", title: "Cómo se conecta", text: "Va en el camino del LED: el cable del pin llega a una pata de la resistencia, y la otra pata va a la misma columna de la pata + del LED. Si el LED no tiene resistencia, Chispi te avisa." },
  ] },
  comp_led: { name: "Componente: el LED", steps: [
    { art: "💡", title: "El LED tiene lado", text: "La electricidad pasa por el LED en un solo sentido. Si lo pones al revés, no prende (¡pero no se daña!)." },
    { art: "📏", title: "¿Cuál es el +?", text: "La pata LARGA es el + (ánodo). La pata corta es el − (cátodo). Además, el borde del LED tiene un lado plano: ese lado es el −. En el simulador la pata + tiene un doblez para que se vea más larga." },
    { art: "🔌", title: "Cómo se conecta", text: "La pata + va a un pin del Arduino (por ejemplo el 13). La pata − va a GND: a la fila azul (−) de la protoboard, y esa fila a un GND del Arduino." },
    { art: "🛡️", title: "En la vida real", text: "En un circuito de verdad, pon una resistencia de 220 Ω en el camino del LED. Así no pasa demasiada electricidad y el LED no se quema." },
  ] },
  comp_buzzer: { name: "Componente: el zumbador", steps: [
    { art: "🔊", title: "El zumbador también tiene lado", text: "Arriba tiene un «+» dibujado y su pata más larga es el +." },
    { art: "🔌", title: "Cómo se conecta", text: "La pata + va a un pin del Arduino (por ejemplo el 8). La pata − va a GND, igual que el LED." },
  ] },
  comp_button: { name: "Componente: el botón", steps: [
    { art: "🔘", title: "El botón no tiene lado", text: "El botón no tiene + ni −: lo puedes poner de cualquier lado. Al presionarlo, une sus dos patas y deja pasar la electricidad." },
    { art: "🔌", title: "Cómo se conecta", text: "Una pata va a un pin del Arduino (por ejemplo el 2) y la otra a 5V (la fila roja +). En el dibujo, mantén el clic hundido para presionarlo. Presionado, el pin recibe 5V y lee ENCENDIDO (HIGH)." },
    { art: "🛡️", title: "En la vida real", text: "Los botones reales tienen 4 patas, unidas de a dos. Y del pin a GND se pone una resistencia de 10 kΩ para que, sin presionar, lea APAGADO (LOW)." },
  ] },
  comp_servo: { name: "Componente: el servo", steps: [
    { art: "🦾", title: "Tres cables", text: "El servo tiene 3 cables de colores. Cada color tiene su trabajo." },
    { art: "🎨", title: "Los colores", text: "Café o negro = − (va a GND). Rojo = + (va a 5V, la fila roja). Naranja o amarillo = señal (va a un pin, por ejemplo el 9)." },
    { art: "🔌", title: "En el simulador", text: "Sus patas dicen S (señal), + y −. Las tres tienen que estar conectadas para que se mueva." },
  ] },
  comp_ldr: { name: "Componente: el sensor de luz", steps: [
    { art: "☀️", title: "No tiene lado", text: "El sensor de luz (fotorresistencia) no tiene + ni −: lo puedes poner de cualquier lado." },
    { art: "🔌", title: "Cómo se conecta", text: "Una pata va a 5V (la fila roja +) y la otra a un pin ANALÓGICO, de A0 a A5, porque el Arduino mide cuánta luz hay con un número." },
    { art: "🛡️", title: "En la vida real", text: "Además se pone una resistencia de 10 kΩ desde el pin analógico hasta GND. Sin ella, la medida no cambia bien." },
  ] },
  comp_switch: { name: "Componente: el interruptor", steps: [
    { art: "🎛️", title: "Se queda donde lo dejas", text: "A diferencia del botón, el interruptor no vuelve solo: lo tocas una vez y queda ENCENDIDO (ON); lo tocas otra vez y queda APAGADO (OFF)." },
    { art: "🔌", title: "Cómo se conecta", text: "Igual que el botón: una pata va a un pin del Arduino y la otra a 5V (la fila roja +). Encendido, el pin lee ENCENDIDO (HIGH)." },
    { art: "🧩", title: "En bloques y en código", text: "Usa el bloque «🎛️ interruptor pin … encendido» dentro de un «si». En código es digitalRead(pin) == HIGH.", block: ["🎛️ interruptor pin 2 encendido", "#F29E26"], code: "digitalRead(2) == HIGH" },
  ] },
  comp_motor: { name: "Componente: el motor", steps: [
    { art: "⚙️", title: "Un motor que gira", text: "El motor gira mientras el pin le manda energía (HIGH) y se detiene cuando lo apagas (LOW)." },
    { art: "➕", title: "Cómo se conecta", text: "Tiene dos patas: la + va a un pin del Arduino y la − a GND (la fila azul −). Como el LED, pero con movimiento." },
    { art: "🧩", title: "En bloques y en código", text: "Usa «⚙️ encender motor pin …» y «apagar motor». En código es digitalWrite(pin, HIGH) para girar y LOW para detenerlo.", block: ["⚙️ encender motor pin 6", "#3B7DD8"], code: "digitalWrite(6, HIGH);" },
  ] },
  comp_rgb: { name: "Componente: el LED RGB", steps: [
    { art: "🌈", title: "Tres luces en una", text: "El LED RGB tiene adentro un LED rojo (R), uno verde (G) y uno azul (B). Si prendes dos o tres a la vez, se mezclan: rojo + verde = amarillo, los tres = blanco." },
    { art: "🔌", title: "Cómo se conecta", text: "Tiene 4 patas. R, G y B van cada una a un pin distinto del Arduino. La pata − va a GND (la fila azul −). No hace falta usar los 3 colores." },
    { art: "🧩", title: "En bloques y en código", text: "Usa el bloque «🌈 LED RGB … color …»: eliges los 3 pines y el color. En código, cada color es un digitalWrite.", block: ["🌈 LED RGB color amarillo", "#3FAE49"], code: "digitalWrite(9, HIGH);   // rojo\ndigitalWrite(10, HIGH);  // verde\ndigitalWrite(11, LOW);   // azul" },
  ] },
  comp_seg7: { name: "Componente: el display de 7 segmentos", steps: [
    { art: "🔢", title: "Siete rayitas", text: "El display tiene 7 rayitas (LEDs) con forma de ocho: a, b, c, d, e, f y g. Prendiendo solo algunas se forman los números: para el 1 se prenden b y c; para el 8, todas." },
    { art: "🔌", title: "Cómo se conecta", text: "Cada rayita necesita su propio pin. Conecta a, b, c, d, e, f y g a 7 pines SEGUIDOS (por ejemplo 2 al 8), en orden, y la pata − a GND (fila azul −)." },
    { art: "🧩", title: "En bloques", text: "El bloque «🔢 mostrar … en display desde pin …» prende las rayitas correctas para ese número. Le dices el primer pin (el de la rayita a) y él usa los 7 siguientes.", block: ["🔢 mostrar 5 en display desde pin 2", "#3FAE49"], code: "mostrarDigito(5, 2);" },
    { art: "⌨️", title: "En código", text: "Cada número es una lista de 7 prendidos/apagados que se guarda como un solo número (en hexadecimal). Una función recorre las 7 rayitas y las prende o apaga.", code: "const byte DIGITOS[10] = {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F};\n\nvoid mostrarDigito(int n, int primerPin) {\n  for (int i = 0; i < 7; i++) {\n    digitalWrite(primerPin + i, (DIGITOS[n] >> i) & 1);\n  }\n}" },
  ] },
  comp_sonar: { name: "Componente: el sensor de distancia", steps: [
    { art: "📏", title: "Mide con sonido", text: "El sensor manda un sonido muy agudo que no oímos y espera el rebote. Mientras más tarda en volver, más lejos está lo que tiene enfrente." },
    { art: "🔌", title: "Cómo se conecta", text: "Tiene 4 patas: 5V a la fila roja +, GND a la fila azul −, T (trig, el que manda el sonido) a un pin y E (echo, el que escucha) a otro pin." },
    { art: "🧩", title: "En bloques y en código", text: "El bloque «📏 distancia en cm» te da el número. En código se usa pulseIn para medir cuánto tarda el eco.", block: ["📏 distancia en cm (trig 7 eco 8)", "#F29E26"], code: "digitalWrite(7, HIGH);\ndelayMicroseconds(10);\ndigitalWrite(7, LOW);\nlong cm = pulseIn(8, HIGH) * 0.034 / 2;" },
    { art: "🧪", title: "Pruébalo", text: "En el dibujo del sensor hay un deslizador: muévelo para acercar o alejar el objeto mientras corre el programa." },
  ] },
  comp_pot: { name: "Componente: el potenciómetro", steps: [
    { art: "🎚️", title: "Una perilla que mide", text: "El potenciómetro es una perilla: al girarla, el Arduino lee un número entre 0 (todo a un lado) y 1023 (todo al otro)." },
    { art: "🔌", title: "Cómo se conecta", text: "Tiene 3 patas: un extremo va a 5V (fila roja +), el otro extremo a GND (fila azul −) y la del centro a un pin ANALÓGICO, de A0 a A5." },
    { art: "🧪", title: "Pruébalo", text: "Usa el bloque «🎚️ valor del potenciómetro» y mira el número en la consola. Mueve la perilla del dibujo mientras corre el programa." },
  ] },
  protoboard: { name: "Clase: La protoboard", steps: [
    { art: "🔲", title: "¿Qué es una protoboard?", text: "Es una tablita llena de huequitos donde se conectan los componentes sin soldar. Los inventores la usan para probar sus circuitos. ¡Desde ahora tus componentes van ahí!" },
    { art: "🟩", title: "Columnas unidas", text: "Por dentro, los 5 huecos de cada columna (a, b, c, d, e) están unidos por una lámina de metal. Todo lo que pongas en la misma columna queda conectado." },
    { art: "➖", title: "Las filas largas + y −", text: "Las filas de los bordes, roja (+) y azul (−), van a lo largo de toda la tabla. La azul se une al GND del Arduino: es el camino de regreso de la electricidad." },
    { art: "🔌", title: "Cómo se conecta", text: "1) Un cable va del pin del Arduino a una columna. 2) Una pata del componente va en esa misma columna. 3) La otra pata va a la fila azul (−). ¡Así la electricidad da la vuelta completa!" },
    { art: "🕳️", title: "La raya del medio", text: "La raya del centro separa la parte de arriba de la de abajo: no están unidas. Por eso un componente y su cable van del mismo lado." },
    { art: "💪", title: "Tú eliges el pin", text: "Toca «✏️ Editar circuito»: ahí puedes arrastrar la protoboard y tus componentes donde quieras. Si se te olvida cómo funciona, toca «❓ Protoboard»." },
  ] },
  intro: { name: "Clase: ¿Qué es un programa?", steps: [
    { art: "📜", title: "Un programa es una receta", text: "Un programa es una lista de órdenes que el Arduino hace en orden, una tras otra, como seguir una receta de cocina." },
    { art: "🧩", title: "Las órdenes son bloques", text: "Cada bloque es una orden. «encender LED pin 13» le dice al Arduino que mande energía al pin 13.", block: ["💡 encender LED pin 13", "#3FAE49"], code: "digitalWrite(13, HIGH);" },
    { art: "⏳", title: "¡El Arduino es rapidísimo!", text: "Si enciendes y apagas sin esperar, pasa tan rápido que no lo ves. Por eso usamos «esperar».", block: ["⏳ esperar 1 segundos", "#8E6CEF"], code: "delay(1000);  // 1000 milisegundos = 1 segundo" },
    { art: "👀", title: "Mira su código", text: "Cada bloque tiene su equivalente en código Arduino de verdad. Toca «👀 Ver código» en el laboratorio para verlo mientras armas tus bloques." },
  ] },
  componentes: { name: "Clase: Conectar componentes", steps: [
    { art: "🔌", title: "Ahora conectas tú", text: "Desde este reto, tú eliges qué componentes usar y en qué pin conectarlos. ¡Como un inventor de verdad!" },
    { art: "🔢", title: "Pines digitales", text: "Los pines 2 a 13 son digitales: solo saben ENCENDIDO o APAGADO. Ahí van LEDs, botones, zumbadores y servos." },
    { art: "📡", title: "¿Y los pines 0 y 1?", text: "Los pines 0 (RX) y 1 (TX) están ocupados: por ellos el Arduino habla con el computador a través del USB. Si conectas algo ahí, el computador no podría enviarle tu programa ni leer la consola. Por eso no los usamos." },
    { art: "🎚️", title: "Pines analógicos", text: "Los pines A0 a A5 son analógicos: pueden medir cantidades, como cuánta luz hay. Ahí va el sensor de luz." },
    { art: "➕", title: "Cómo se conecta", text: "Debajo de la tarjeta: elige el componente, el pin y el color, y toca «➕ Conectar». Si te equivocas, quítalo con la ✖." },
  ] },
  setup_loop: { name: "Clase: Al iniciar y Repetir siempre", steps: [
    { art: "⚡", title: "Al iniciar = setup()", text: "Lo que pongas en «Al iniciar» se hace UNA sola vez cuando el Arduino se enciende.", code: "void setup() {\n  // una sola vez\n}" },
    { art: "🔁", title: "Repetir siempre = loop()", text: "Lo que pongas en «Repetir siempre» se repite sin parar, para siempre.", code: "void loop() {\n  // se repite siempre\n}" },
    { art: "🎹", title: "¿Dónde va la melodía?", text: "Si quieres que una canción suene una sola vez, ¿dónde la pondrías? ¡Piénsalo antes de programar!" },
  ] },
  servo: { name: "Clase: El servo", steps: [
    { art: "🦾", title: "Un motor con precisión", text: "El servo no gira sin parar: va al ángulo exacto que le pidas, entre 0° y 180°." },
    { art: "📐", title: "Los ángulos", text: "0° es todo a un lado, 90° es el centro y 180° es todo al otro lado.", block: ["🦾 mover servo pin 9 a 90 grados", "#3B7DD8"], code: "miServo.write(90);" },
    { art: "🪁", title: "¡Ahora tú decides!", text: "Usa lo que ya sabes. Si te equivocas varias veces al comprobar, Chispi te dará una pista. ¡Tú puedes!" },
  ] },
  ciclos: { name: "Clase: Los ciclos", steps: [
    { art: "🔁", title: "Repetir sin copiar", text: "Un CICLO repite unas órdenes varias veces. En vez de copiar 10 veces los mismos bloques, usas «repetir 10 veces»." },
    { art: "🧩", title: "El bloque «repetir»", text: "Lo que pongas DENTRO del ciclo se repite el número de veces que digas.", block: ["🔁 repetir 3 veces", "#00A3AD"], code: "for (int i = 0; i < 3; i++) {\n  // se repite 3 veces\n}" },
    { art: "🤔", title: "Repetir vs Repetir siempre", text: "«Repetir siempre» nunca para. «repetir 3 veces» hace 3 vueltas y luego sigue con lo de abajo." },
  ] },
  condicionales: { name: "Clase: Los condicionales", steps: [
    { art: "❓", title: "Hacer preguntas", text: "Un CONDICIONAL es una pregunta: «¿el botón está presionado?». Si la respuesta es SÍ, hace algo; si es NO, hace otra cosa." },
    { art: "🔀", title: "Si … si no", text: "El bloque «si» tiene un hueco para la pregunta, una parte «hacer» (si es SÍ) y una parte «si no» (si es NO).", block: ["❓ si … hacer … si no", "#00A3AD"], code: "if (digitalRead(2) == HIGH) {\n  // SÍ\n} else {\n  // NO\n}" },
    { art: "🔘", title: "El botón es una entrada", text: "El LED es una SALIDA (el Arduino manda). El botón es una ENTRADA (el Arduino escucha). ¡Ahora tu Arduino puede sentir!" },
  ] },
  sensores: { name: "Clase: Los sensores", steps: [
    { art: "☀️", title: "Sentir el mundo", text: "Un SENSOR le cuenta al Arduino algo del mundo: cuánta luz hay, si hace calor, si algo se mueve…" },
    { art: "🎚️", title: "Valores de 0 a 1023", text: "El sensor de luz se conecta a un pin analógico (A0). El Arduino lee un número: poquito = oscuro, mucho = claro.", code: "int luz = analogRead(A0);  // 0 a 1023" },
    { art: "🌙", title: "¿Está oscuro?", text: "El bloque «está oscuro en A0» responde SÍ o NO. Úsalo dentro de un «si». Para probar, toca el sol del sensor." },
  ] },
  variables: { name: "Clase: Las variables", steps: [
    { art: "📦", title: "Una cajita con nombre", text: "Una VARIABLE es una cajita con nombre donde el Arduino guarda un número para usarlo después." },
    { art: "🏷️", title: "1. Primero se DEFINE", text: "Antes de usarla hay que crearla y ponerle nombre. En «Variables» → «Crear variable…».", code: "int veces;" },
    { art: "⚡📦", title: "2. Luego se le da un valor", text: "En «Al iniciar» usa «fijar veces a 5». Desde el comienzo la cajita guarda el 5.", code: "veces = 5;" },
    { art: "🔁", title: "3. Y después se usa", text: "Encaja «veces» donde iría un número. Si cambias la variable, ¡todo el programa cambia!", code: "for (int i = 0; i < veces; i++) { … }" },
  ] },
  consola: { name: "Clase: La consola", steps: [
    { art: "🖥️", title: "El Arduino te habla", text: "La CONSOLA (Monitor Serie) es una pantallita donde el Arduino escribe mensajes para ti." },
    { art: "✍️", title: "Escribir mensajes", text: "Con «escribir en consola» puedes mostrar textos o números, como el nivel de luz.", block: ["🖥️ escribir en consola", "#7A5C3E"], code: "Serial.begin(9600);  // en setup\nSerial.println(\"Hola\");" },
    { art: "🔍", title: "Sirve para investigar", text: "Los programadores usan la consola para saber qué está pasando dentro del Arduino. ¡Ahora tú también!" },
  ] },
  codigo: { name: "Clase: ¡Bienvenido al código!", steps: [
    { art: "⌨️", title: "Ya no más bloques", text: "Los programadores escriben el código con el teclado. ¡Todo lo que hiciste con bloques se puede escribir así!" },
    { art: "🏗️", title: "La estructura", text: "Todo programa Arduino tiene dos partes: setup() y loop(). Lo de setup va entre { } una vez; lo de loop, siempre.", code: "void setup() {\n}\n\nvoid loop() {\n}" },
    { art: "✏️", title: "Las órdenes", text: "Cada orden termina con punto y coma ;. Así el Arduino sabe dónde acaba.", code: "pinMode(13, OUTPUT);\ndigitalWrite(13, HIGH);\ndelay(1000);" },
    { art: "🏷️", title: "Ponle nombre a tus pines (si quieres)", text: "En vez de escribir el número cada vez, puedes darle un nombre al pin, arriba de todo. No es obligatorio: sirve para que el código se lea mejor y, si cambias el LED de pin, solo cambias un lugar.", code: "const int LED = 13;      // el nombre LED vale 13\n#define ZUMBADOR 8   // otra forma de hacer lo mismo\n\nvoid setup() {\n  pinMode(LED, OUTPUT);\n  pinMode(ZUMBADOR, OUTPUT);\n}" },
    { art: "🐞", title: "Si hay un error", text: "Si falta un ; o una llave }, el Arduino no entiende. Chispi te avisará. ¡Equivocarse es parte de programar!" },
  ] },
  tone: { name: "Clase: Sonidos con tone()", steps: [
    { art: "🎵", title: "tone(pin, frecuencia, duración)", text: "La frecuencia dice qué tan aguda es la nota. Do = 262, Re = 294, Mi = 330, Fa = 349, Sol = 392.", code: "tone(8, 262, 400);  // Do por 400 ms\ndelay(500);" },
    { art: "⏱️", title: "No olvides esperar", text: "tone() no espera a que termine la nota: usa delay() después para que no se mezclen." },
  ] },
  if_codigo: { name: "Clase: if en código", steps: [
    { art: "🔀", title: "if y else", text: "El «si … si no» de los bloques se escribe if … else. La pregunta va entre paréntesis ( ).", code: "if (digitalRead(2) == HIGH) {\n  digitalWrite(13, HIGH);\n} else {\n  digitalWrite(13, LOW);\n}" },
    { art: "🔘", title: "Leer un botón: digitalRead", text: "Para leer un botón o un interruptor primero dices que ese pin es ENTRADA, en setup(): pinMode(2, INPUT). Luego, en loop(), digitalRead(2) te da HIGH si está presionado o LOW si no.", code: "pinMode(2, INPUT);   // en setup()\nint estado = digitalRead(2);   // HIGH o LOW" },
    { art: "🎚️", title: "Leer un sensor: analogRead", text: "Los sensores de luz y el potenciómetro van a pines analógicos (A0 a A5). analogRead(A0) te da un número de 0 a 1023. No necesita pinMode.", code: "int luz = analogRead(A0);\nif (luz < 400) {\n  // está oscuro\n}" },
    { art: "⚖️", title: "== es comparar", text: "Un = guarda un valor. Dos == preguntan «¿es igual?». Otras preguntas: <, >, <=, >=, !=." },
  ] },
  serial: { name: "Clase: Variables y Serial", steps: [
    { art: "📦", title: "Variables en código", text: "Se define con su tipo. int es para números enteros.", code: "int numero = 10;" },
    { art: "➖", title: "Cambiar una variable", text: "Puedes cambiar su valor cuando quieras.", code: "numero = numero - 1;  // o también: numero--;" },
    { art: "🖥️", title: "Serial", text: "Serial.begin(9600) en setup enciende la consola. Serial.println() escribe y salta de línea.", code: "Serial.begin(9600);\nSerial.println(numero);" },
    { art: "🪁", title: "¡Te suelto!", text: "Combina variables, if y Serial. Si te atascas, Chispi te dará una pista al comprobar." },
  ] },
  for: { name: "Clase: El ciclo for", steps: [
    { art: "🔁", title: "for tiene 3 partes", text: "inicio; condición; cambio. Mientras la condición sea verdad, repite.", code: "for (int pin = 7; pin >= 4; pin--) {\n  // pin vale 7, 6, 5, 4\n}" },
    { art: "🧮", title: "++ y --", text: "pin++ suma 1. pin-- resta 1. g += 10 suma 10." },
    { art: "💪", title: "Nivel experto", text: "Aquí los retos son más difíciles y casi sin ayuda. Usa la guía «📘 El código» si se te olvida algo." },
  ] },
  analog: { name: "Clase: analogRead", steps: [
    { art: "🎚️", title: "Leer un número", text: "analogRead(A0) devuelve un número de 0 (nada de luz) a 1023 (mucha luz).", code: "int luz = analogRead(A0);" },
    { art: "📏", title: "Umbral", text: "Para decidir si está oscuro, compara con un número límite (umbral), por ejemplo 400.", code: "if (luz < 400) { … }" },
  ] },
  random: { name: "Clase: Números al azar", steps: [
    { art: "🎲", title: "random()", text: "random(1, 7) da un número al azar del 1 al 6 (¡el 7 no se incluye!).", code: "int dado = random(1, 7);" },
    { art: "🖨️", title: "print y println", text: "Serial.print escribe sin saltar de línea; println salta al final.", code: "Serial.print(\"Salió: \");\nSerial.println(dado);" },
  ] },
};

/* ======================= Guía «El código» ======================= */
const CODE_GUIDE = [
  { icon: "🏗️", title: "La estructura: setup() y loop()", text: "setup() se ejecuta una vez al encender. loop() se repite para siempre.", block: ["⚡ Al iniciar  /  🔁 Repetir siempre", "#22313F"], code: "void setup() {\n  // una vez\n}\n\nvoid loop() {\n  // siempre\n}" },
  { icon: "✏️", title: "Punto y coma y llaves", text: "Cada orden termina en ;. Las llaves { } agrupan órdenes. Lo que va después de // es un comentario: el Arduino lo ignora.", code: "delay(500);  // esto es un comentario" },
  { icon: "🔧", title: "pinMode", text: "Dice si un pin es SALIDA (OUTPUT, para LEDs) o ENTRADA (INPUT, para botones). Va en setup().", code: "pinMode(13, OUTPUT);\npinMode(2, INPUT);" },
  { icon: "💡", title: "digitalWrite", text: "Enciende (HIGH) o apaga (LOW) un pin.", block: ["💡 encender LED pin 13", "#3FAE49"], code: "digitalWrite(13, HIGH);\ndigitalWrite(13, LOW);" },
  { icon: "⏳", title: "delay", text: "Espera. Se mide en milisegundos: 1000 = 1 segundo.", block: ["⏳ esperar 1 segundos", "#8E6CEF"], code: "delay(1000);" },
  { icon: "🔘", title: "digitalRead", text: "Lee un pin de entrada: HIGH si el botón está presionado, LOW si no.", block: ["🔘 botón pin 2 presionado", "#F29E26"], code: "digitalRead(2) == HIGH" },
  { icon: "🎚️", title: "analogRead", text: "Lee un pin analógico y da un número de 0 a 1023.", block: ["☀️ nivel de luz en A0", "#F29E26"], code: "int luz = analogRead(A0);" },
  { icon: "🔀", title: "if / else", text: "Hace algo solo si se cumple una condición.", block: ["❓ si … hacer … si no", "#00A3AD"], code: "if (luz < 400) {\n  digitalWrite(9, HIGH);\n} else {\n  digitalWrite(9, LOW);\n}" },
  { icon: "🔁", title: "for", text: "Repite un número de veces.", block: ["🔁 repetir 3 veces", "#00A3AD"], code: "for (int i = 0; i < 3; i++) {\n  // 3 veces\n}" },
  { icon: "📦", title: "Variables", text: "Guardan números. int = número entero, float = con decimales, bool = verdadero/falso.", block: ["📦 fijar veces a 5", "#FF6B57"], code: "int veces = 5;\nveces = veces + 1;" },
  { icon: "🖥️", title: "Serial (la consola)", text: "Serial.begin(9600) en setup; luego Serial.println para escribir mensajes.", block: ["🖥️ escribir en consola", "#7A5C3E"], code: "Serial.begin(9600);\nSerial.println(\"Hola\");" },
  { icon: "🎵", title: "tone", text: "Hace sonar un zumbador: tone(pin, frecuencia, duración).", block: ["🎵 sonar Do en pin 8", "#E5559A"], code: "tone(8, 262, 400);" },
  { icon: "🦾", title: "Servo", text: "Se incluye la librería, se crea el servo, se conecta con attach y se mueve con write.", block: ["🦾 mover servo pin 9 a 90", "#3B7DD8"], code: "#include <Servo.h>\nServo s;\n// en setup: s.attach(9);\ns.write(90);" },
  { icon: "🎲", title: "random", text: "Número al azar: random(min, max) da desde min hasta max − 1.", code: "int dado = random(1, 7);" },
];

/* ======================= Tours del camino del inventor ======================= */
const TOURS = {
  welcome: { name: "Bienvenida", steps: [
    { art: "🤖", title: "¡Hola, soy Chispi!", text: "Bienvenido a Chispi Lab, el laboratorio donde vas a construir inventos con luces, sonidos y motores." },
    { photo: "uno3d", title: "Esta es la tarjeta Arduino UNO", text: "Es una tarjeta real que usan inventores de todo el mundo. Aquí aprenderás a darle órdenes, primero con bloques y luego con código." },
    { art: "🗺️", title: "Tu camino", text: "Sigue los 2 pasos en orden: 1) Conoce la tarjeta y 2) Tu primer experimento con Chispi, donde aprenderás a usar todo el laboratorio. ¡Después se abren los 25 retos!" },
    { art: "⭐💙", title: "Colecciona estrellas", text: "Cada reto que completes te da una ⭐ dorada. Si haces el reto extra, ganas una 💙 estrella azul. ¡Colecciónalas todas!" },
  ] },
  sim: { name: "Cómo funciona el simulador", view: "lab", mission: "blink", steps: [
    { art: "🧪", title: "Así es el laboratorio", text: "Todo está en una sola pantalla. A la IZQUIERDA programas con bloques de colores. A la DERECHA ves la tarjeta Arduino funcionando, como si fuera de verdad. Vamos a señalar cada parte, una por una." },
    { target: ".mission-pick", title: "1. Elige tu reto", text: "Aquí arriba escoges en qué reto estás trabajando. Mira los dibujitos: ⭐ = reto completado, 💙 = reto extra hecho, 🔒 = todavía bloqueado (se abre al terminar el anterior)." },
    { target: "#stepsBtn", title: "2. El botón «Pasos»", text: "Si no sabes por dónde empezar, toca «Pasos»: te explica qué hacer. En algunos retos solo habrá pistas, porque ahí te toca pensarlo a ti." },
    { target: ".blocklyToolboxDiv", title: "3. Las cajas de bloques", text: "Esta columna de la izquierda tiene unas cajas de colores. Cada caja guarda un tipo de bloques. Toca una caja (por ejemplo «Luces») y se abre un panel con sus bloques." },
    { target: "#blockly", title: "4. Tu zona de programación", text: "Este espacio grande es tu mesa de trabajo. Para usar un bloque: 1) tócalo y mantén el clic presionado, 2) arrástralo hasta aquí, 3) suéltalo dentro de «Al iniciar» o «Repetir siempre». Para borrar uno, arrástralo a la caneca 🗑️ de abajo.", pic: "workspace" },
    { target: "#blockly", title: "5. Seleccionar varios a la vez", text: "Mantén presionada la tecla SHIFT y toca varios bloques: todos se seleccionan. Arriba aparecen los botones 📄 Duplicar (hace copias) y 🗑️ Eliminar (los borra todos de una vez)." },
    { target: "#codeToggle", title: "6. Ver el código", text: "Toca «👀 Ver código» y aparece, a un lado, tu programa escrito en código Arduino de verdad. Se escribe solo mientras arrastras bloques." },
    { target: "#board", title: "7. La tarjeta y sus componentes", text: "Esta es tu tarjeta Arduino. Los cables de colores muestran en qué pin está conectado cada componente. Los LEDs se iluminan con su color cuando tu programa los enciende." },
    { target: "#runBtn", title: "8. Botón Empezar", text: "▶ Empezar pone a funcionar tu programa. Mientras corre, el bloque que se está haciendo se ilumina con un borde amarillo, para que veas por dónde va." },
    { target: "#stopBtn", title: "9. Botón Parar", text: "■ Parar detiene el programa. Está gris (dormido) hasta que presiones Empezar." },
    { target: "#checkBtn", title: "10. Botón Comprobar", text: "¡Es el más importante! ✅ Comprobar revisa tu programa y te dice qué está bien, qué falta y si ganaste la estrella ⭐ (y la azul 💙 del reto extra). Si te equivocas, no pasa nada: puedes cambiar y comprobar otra vez." },
  ] },
  project: { name: "Tu primer experimento con Chispi", view: "lab", mission: "blink", fresh: true, marks: ["lesson:intro", "cat:luces", "cat:esperar", "sim"], steps: [
    { art: "💡", title: "¡Tu primer experimento!", text: "Vamos a hacer que un LED parpadee: se enciende, espera, se apaga, espera… y así sin parar. Mientras lo hacemos, te voy mostrando cada parte del laboratorio. Cuando haya que hacer algo, el botón «Siguiente» se activa solo cuando lo logres. ¡Tómate tu tiempo!" },
    { art: "📜", title: "¿Qué es un programa?", text: "Un programa es una lista de órdenes que el Arduino hace en orden, una tras otra, como seguir una receta de cocina: 1) enciende la luz, 2) espera, 3) apaga la luz… Aquí cada orden es un bloque de color que puedes arrastrar.", stack: [["💡 encender LED pin 13", "#3FAE49"], ["⏳ esperar 1 segundos", "#8E6CEF"], ["🌑 apagar LED pin 13", "#3FAE49"]], stackTitle: "Un programa son bloques apilados, de arriba hacia abajo:" },
    { target: "#board", title: "Tu tarjeta Arduino", text: "Es la misma tarjeta de la foto, pero dibujada. Fíjate en el LED rojo de la derecha: el cable de color que sale de él llega hasta el pin 13 de la tarjeta. Cuando el programa encienda el pin 13, ese LED se prende." },
    { target: ".labbar", title: "La barra del reto", text: "Aquí arriba ves en qué reto estás y qué tienes que lograr. Si se te olvida, toca «🎯 Reto» y te lo recuerda." },
    { target: ".blocklyToolboxDiv", title: "Las cajas de bloques", text: "Esta columna de la izquierda son tus cajas de bloques. En cada reto solo ves las que necesitas, y se van desbloqueando nuevas a medida que avanzas. Hoy tienes dos: «Luces» y «Esperar»." },
    { target: ".row-luces", title: "💡 La caja «Luces»", text: "Sirve para encender y apagar LEDs. Tiene dos bloques: «encender» y «apagar». Fíjate en la forma del bloque: arriba tiene una muesca (un huequito) y abajo un diente. Por eso solo se pueden encajar uno debajo de otro, como piezas de rompecabezas. El número blanco es el pin: lo puedes cambiar.", block: ["💡 encender LED pin 13", "#3FAE49"], code: "digitalWrite(13, HIGH);" },
    { target: ".row-esperar", title: "⏳ La caja «Esperar»", text: "Luces y Esperar van siempre juntas: el Arduino es tan rápido que, si enciendes y apagas sin esperar, ¡ni alcanzas a ver la luz! El bloque «esperar» le dice: quédate así un momento. En el bloque puedes cambiar el número y elegir «segundos» o «milisegundos».", block: ["⏳ esperar 1 segundos", "#8E6CEF"], code: "delay(1000);  // 1000 ms = 1 segundo" },
    { target: "#blockly", title: "Tu zona de programar", text: "Aquí armas tu programa. Hay dos bloques de título: «⚡ Al iniciar» se hace UNA sola vez, cuando se enciende el Arduino. «🔁 Repetir siempre» se repite sin parar, una y otra vez. Nosotros usaremos «Repetir siempre» para que el LED parpadee todo el tiempo. Para borrar un bloque, arrástralo a la caneca 🗑️.", pic: "workspace" },
    { target: ".code-area", title: "Paso 1: enciende", text: "1) Toca la caja «Luces». 2) Mantén presionado el clic sobre «encender LED pin 13». 3) Arrástralo hasta el hueco de «Repetir siempre» (verás una sombra gris donde va a encajar). 4) Suéltalo. Quedó bien si el bloque se queda pegado debajo del título.", wait: "hasOn", drag: { box: "Luces", add: ["💡 encender LED pin 13", "#3FAE49"] } },
    { target: ".code-area", title: "Paso 2: espera", text: "Abre la caja «Esperar» y arrastra «esperar 1 segundos» para dejarlo JUSTO DEBAJO de «encender». Acerca el bloque hasta que su muesca (arriba) toque el diente del bloque de arriba: se pega solo.", wait: "hasWait1", drag: { box: "Esperar", have: [["💡 encender LED pin 13", "#3FAE49"]], add: ["⏳ esperar 1 segundos", "#8E6CEF"] } },
    { target: ".code-area", title: "Paso 3: apaga", text: "Otra vez la caja «Luces»: ahora arrastra «apagar LED pin 13» y suéltalo debajo de la espera. Así el LED se enciende, espera y se apaga.", wait: "hasOff", drag: { box: "Luces", have: [["💡 encender LED pin 13", "#3FAE49"], ["⏳ esperar 1 segundos", "#8E6CEF"]], add: ["🌑 apagar LED pin 13", "#3FAE49"] } },
    { target: ".code-area", title: "Paso 4: otra espera", text: "Falta una espera al final, para que el LED se quede apagado un momentico antes de volver a empezar. Arrastra otro «esperar 1 segundos» y ponlo al final de la pila.", wait: "blinkDone", drag: { box: "Esperar", have: [["💡 encender LED pin 13", "#3FAE49"], ["⏳ esperar 1 segundos", "#8E6CEF"], ["🌑 apagar LED pin 13", "#3FAE49"]], add: ["⏳ esperar 1 segundos", "#8E6CEF"] } },
    { target: ".code-area", title: "Así debe quedar tu programa", text: "Compara con el tuyo: dentro de «Repetir siempre» van estos 4 bloques, en este orden exacto. Si alguno está en otro lugar, arrástralo para corregirlo.", stack: [["💡 encender LED pin 13", "#3FAE49"], ["⏳ esperar 1 segundos", "#8E6CEF"], ["🌑 apagar LED pin 13", "#3FAE49"], ["⏳ esperar 1 segundos", "#8E6CEF"]], stackTitle: "Tu programa terminado:" },
    { target: "#stopBtn", title: "El botón «Parar» está gris", text: "¿Ves que «Parar» está gris? Es porque solo funciona cuando hay algo funcionando. Como todavía no has empezado, está dormido." },
    { target: "#runBtn", title: "Paso 5: ¡Empieza!", text: "Presiona el botón verde ▶ Empezar. El bloque que se está haciendo se va a iluminar con un borde amarillo, y verás el LED de la tarjeta.", wait: "running" },
    { target: "#board", title: "¡Mira cómo parpadea!", text: "¡Tu LED parpadea! Fíjate que la lucecita «L» de la tarjeta también parpadea, porque viene unida al pin 13." },
    { target: "#stopBtn", title: "Paso 6: Para", text: "Mira: ahora «Parar» se despertó, porque tu programa está funcionando. Presiónalo para detenerlo.", wait: "stopped" },
    { target: "#codeToggle", title: "Paso 7: mira tu código", text: "Cada bloque tiene su versión en código Arduino de verdad. Toca el botón «👀 Ver código».", wait: "liveOpen" },
    { target: "#liveCode", title: "Tu programa en código", text: "Esto es lo mismo que armaste, escrito como lo hacen los programadores. Cada bloque es una línea: «digitalWrite» enciende o apaga un pin, y «delay» espera. En el nivel 3 tú lo escribirás." },
    { target: "#checkBtn", title: "Paso 8: comprueba", text: "Toca el botón verde ✅ Comprobar. Chispi revisa tu programa y te muestra los resultados. Apenas lo toques, seguimos.", wait: "checkedOk", closeLive: true },
    { target: "#modal .dialog", title: "Tus resultados", text: "Esta ventana te cuenta cómo te fue. Cada ✅ verde es algo que tu programa hace bien. Si falta algo, sale en rojo con una pista. Arriba ves tus estrellas: la ⭐ dorada es por completar el reto y la otra, la 💙, es del reto extra. Cuando termines de leer, toca el botón «Cerrar» (el que tiene el borde amarillo).", wait: "modalClosed" },
    { art: "💙", title: "Paso 9: el reto extra", text: "Ya tienes la ⭐ dorada. Ahora vamos por la estrella azul 💙: cada reto tiene un reto extra y, si lo logras, la ganas. Lo ves al empezar cada reto, en 📋 Pasos y en la ventana de resultados.", pic: "stars", closeLive: true },
    { art: "⚡", title: "¿Cómo lo hacemos más rápido?", text: "El LED parpadea más rápido si espera MENOS tiempo entre encender y apagar. Así que vamos a cambiar los dos «esperar» de 1 segundo a 0.2 segundos." },
    { target: "@wait0", title: "Acorta la primera espera", text: "Toca el número 1 de esta espera (el círculo blanco), bórralo y escribe 0.2. Eso es dos décimas de segundo: ¡muy rapidito!", wait: "fast1" },
    { target: "@wait1", title: "Acorta la segunda espera", text: "Ahora esta también: escribe 0.2. Truco: en la palabra «segundos» puedes elegir «milisegundos»; 0.2 segundos es lo mismo que 200 milisegundos.", wait: "fast2" },
    { target: "#checkBtn", title: "¡Comprueba otra vez!", text: "Toca ✅ Comprobar para ver si ganaste la estrella azul. Apenas lo toques, seguimos.", wait: "blueBlink" },
    { target: "#modal .dialog", title: "¡Mira tu 💙!", text: "Si lo lograste, arriba verás la ⭐ dorada y la 💙 azul juntas. Cuando termines de leer, toca «Cerrar» (el botón con borde amarillo).", wait: "modalClosed" },
    { art: "🏆", title: "¡Ya sabes usar el laboratorio!", text: "Ganaste tu ⭐ y tu 💙. Ahora se abren los retos. Cada vez que aparezca algo nuevo, te lo explicaré. Si se te olvida algo, toca el botón ❓ de arriba." },
  ] },
  board: { name: "Conoce la tarjeta Arduino", view: "arduino", steps: [
    { photo: "uno", title: "La tarjeta Arduino UNO", text: "Vamos a conocer sus partes una por una con una foto real." },
    ...PARTS.map(p => ({ target: `.hotspot[data-part="${p.id}"]`, title: `${p.icon} ${p.name}`, text: p.text })),
    { target: ".comp-gallery", title: "Los componentes", text: "Estos son componentes reales. En el simulador los verás dibujados, ¡y los podrás conectar tú!" },
    { art: "📷 ➜ ✏️", title: "En el laboratorio, dibujada", text: "En el laboratorio verás esta misma tarjeta, pero dibujada, con sus pines, el chip y las lucecitas L, TX, RX y ON. ¡Es la misma!" },
    { art: "🎉", title: "¡Ya conoces la tarjeta!", text: "Ahora sigue con el paso 2: «Tu primer experimento con Chispi»." },
  ] },
  connect: { name: "Cómo conectar componentes", steps: [
    { target: "#freeTools", title: "🔌 El panel para conectar", text: "Este panel de abajo sirve para conectar componentes a la tarjeta, en 4 pasos: 1) elige el componente de la primera lista, 2) si es un LED, elige su color, 3) elige el pin (el huequito de la tarjeta) y 4) toca el botón verde «➕ Conectar»." },
    { target: "#freeTools", title: "Conecta el zumbador", text: "Prueba con el zumbador. En la primera lista elige «🔊 Zumbador», en la lista de pines elige el 8 (o el que quieras) y toca «➕ Conectar».", wait: "hasBuzzer8" },
    { target: "#freeTools", title: "Conecta el LED rojo", text: "Ahora un LED: elige «💡 LED», color rojo, el pin que quieras y toca «➕ Conectar». Acuérdate: en tus bloques tienes que usar el MISMO pin donde conectaste el componente.", wait: "hasLed12" },
    { target: "#board", title: "¡Mira los cables!", text: "Cada componente aparece con un cable de color que llega hasta el pin que elegiste. Si te equivocas, toca la ✖ del componente en el panel de abajo y se quita." },
  ] },
  wiring: { name: "Cómo conectar con cables", steps: [
    { target: "#editBtn", title: "✏️ Desde ahora conectas tú", text: "En el nivel 2 armas el circuito como en la vida real: con una protoboard (una tablita con huecos) y cables. Para empezar, toca el botón amarillo «✏️ Editar circuito».", wait: "isEditing" },
    { target: "#parts", title: "🔲 Saca la protoboard", text: "A la derecha apareció el panel de Piezas. Mantén presionado el clic sobre «🔲 Protoboard» y arrástrala hasta el tablero, al lado de la tarjeta. Suelta.", wait: "hasBB" },
    { target: "#parts", title: "💡 Saca un componente", text: "Ahora arrastra un LED (o el que quieras) del panel de Piezas hasta la protoboard. Fíjate en sus patitas: cuando quedan encima de los huecos, se meten solas.", wait: "compAdded" },
    { target: "#board", title: "🔲 Ponlo en la protoboard", text: "Si el componente quedó fuera de la protoboard, agárralo y arrástralo encima. Cuando sus patitas están sobre los huecos, se meten solas. Sabrás que entró porque queda 'clavado' en la tablita.", wait: "compOnBB" },
    { target: "#board", title: "🔌 Saca un cable", text: "Toca un hueco de la protoboard o un pin de la tarjeta Arduino: sale un cable pegado al puntero. Luego toca el lugar donde lo quieres unir. Si te equivocas, toca en la nada o presiona la tecla Esc y el cable desaparece. También puedes arrastrar y soltar.", wait: "wireMade" },
    { target: "#board", title: "➕➖ Que funcione", text: "Todo componente necesita dos caminos: uno de ida y otro de vuelta. Pata + del LED → cable hasta un pin (por ejemplo el 13): une su columna con el pin. Pata − del LED → cable a la fila azul (−) de la protoboard, y de esa fila otro cable a un GND de la tarjeta.", wait: "compWorks" },
    { target: "#board", title: "✅ ¡Conectado!", text: "Cuando todo está bien conectado, arriba del componente aparece su pin. Si sale ⚠, pasa el mouse encima y te dice qué falta. Para borrar un cable, tócalo y luego la ✖ roja (o la tecla Supr). Con la rueda del mouse o los botones ＋/－ haces zoom, y arrastrando el fondo te mueves." },
  ] },
  editMode: { name: "Ver y editar", steps: [
    { target: "#board", title: "✏️ Modo editar", text: "Aquí armas tu circuito, como un inventor. Mantén presionado el clic sobre un componente (o sobre la protoboard) y arrástralo para ponerlo donde quieras. A la derecha está el panel de Piezas, de donde sacas componentes nuevos." },
    { target: "#tutBtn", title: "Tutoriales", text: "Este botón abre las clases de cables, protoboard y componentes, por si quieres repasar. Truco: para quitar una pieza o un cable, haz clic DERECHO sobre él y elige borrar." },
    { target: "#codeShow", title: "⌨️ El código, a un lado", text: "Tu programa queda a la derecha del circuito. Si necesitas más espacio para el circuito, toca este botón para cerrarlo; vuelve a tocarlo cuando lo necesites." },
    { target: "#editBtn", title: "✅ Listo", text: "Cuando termines de armar el circuito, toca «✅ Listo» para volver a la vista normal. Ahí ya no mueves piezas: solo miras el circuito funcionando y programas." },
  ] },
  editor: { name: "El editor de código", steps: [
    { target: "#cmWrap", title: "⌨️ Tu editor de código", text: "Aquí escribes el código con el teclado, como en un cuaderno. Haz clic dentro y escribe. Los números de la izquierda son las líneas: sirven para encontrar errores («error en la línea 5» = mira la fila 5). Mientras escribes, aparecen sugerencias; con Enter eliges una." },
    { target: "#cmWrap", title: "Los colores te ayudan", text: "Rosado = palabras del lenguaje (void, int, if). Azul = órdenes que el Arduino conoce (digitalWrite, delay). Verde = números. Amarillo = textos entre comillas. Gris = comentarios: empiezan con // y el Arduino los ignora, son notas para ti. Si una orden NO tiene color, probablemente está mal escrita." },
    { target: "#runBtn", title: "Empezar revisa tu código", text: "Al presionar ▶ Empezar, primero se revisa tu código. Cada orden termina con punto y coma ; y cada llave { se cierra con }. Si falta alguno, Chispi te dice en qué línea está el error para que lo arregles." },
    { target: "#console", title: "🖥️ La consola", text: "Es una pantallita negra donde el Arduino te 'habla': aquí aparecen los mensajes que escribas con Serial.println(\"Hola\"). Sirve para ver qué está pasando por dentro. ¡La usarás mucho!" },
    { target: "#stepsBtn", title: "Pasos y solución", text: "Como siempre, en «📋 Pasos» tienes la ayuda, y en «🔑 Solución» la respuesta, si de verdad la necesitas." },
  ] },
};

/* Presentación de cada caja de bloques la primera vez que aparece en un reto */
const CAT_INTRO = {
  luces: { title: "💡 Caja nueva: Luces", text: "Encender, apagar o cambiar LEDs. Eliges el pin en cada bloque.", how: "Abre la caja «Luces», arrastra el bloque hasta debajo del último bloque de tu pila y, si hace falta, toca el número blanco para cambiar el pin.", block: ["💡 encender LED pin 13", "#3FAE49"], code: "digitalWrite(13, HIGH);" },
  esperar: { title: "⏳ Caja nueva: Esperar", text: "Hace que el Arduino espere. Va junto con las luces para que se vean los cambios. En el mismo bloque eliges la unidad: segundos o milisegundos (1000 milisegundos = 1 segundo).", how: "Ponlo entre dos bloques de luces. Toca el número blanco para cambiar cuánto espera, y la palabra «segundos» para cambiar la unidad.", block: ["⏳ esperar 1 segundos", "#8E6CEF"], code: "delay(1000);" },
  sonido: { title: "🎵 Caja nueva: Sonido", text: "Hace sonar el zumbador. «sonar Do» toca una nota musical; «sonar 440 Hz» toca una frecuencia exacta: más Hz = más agudo. Necesitas un zumbador conectado en el pin que elijas.", how: "Arrastra el bloque a tu pila, toca la nota para elegir cuál suena (Do, Re, Mi…), elige el pin del zumbador y cuántos segundos dura.", block: ["🎵 sonar La en pin 8 por 0.5 seg", "#E5559A"], code: "tone(8, 440, 500);" },
  motor: { title: "🦾 Caja nueva: Motor", text: "Mueve un servo al ángulo que digas, de 0° a 180°. Después de moverlo, espera un poco para que alcance a llegar.", how: "Arrastra el bloque a tu pila, elige el pin del servo y escribe el ángulo (0 es un extremo, 180 el otro). Pon un «esperar» después, para que alcance a llegar.", block: ["🦾 mover servo pin 9 a 90 grados", "#3B7DD8"], code: "miServo.write(90);" },
  ciclos: { title: "🔁 Caja nueva: Ciclos", text: "Repiten bloques sin copiarlos. «repetir 3 veces» da un número exacto de vueltas; «repetir mientras» sigue mientras algo sea verdad; «contar con» cuenta de un número a otro.", how: "Arrastra el bloque de ciclo y mete DENTRO de su hueco los bloques que quieres repetir. Lo que quede afuera no se repite.", block: ["🔁 repetir 3 veces", "#B354C9"], code: "for (int i = 0; i < 3; i++) { }" },
  sensores: { title: "🔘 Caja nueva: Sensores", text: "Le permiten al Arduino SENTIR: si un botón está presionado, si está oscuro o cuánta luz hay. Son preguntas: se encajan dentro de los bloques «si».", how: "Estos bloques no van en la pila: son preguntas. Arrástralos hasta el hueco de un bloque «si» (o de un ciclo «mientras») donde dice la condición.", block: ["🔘 botón pin 2 presionado", "#F29E26"], code: "digitalRead(2) == HIGH" },
  decisiones: { title: "🔀 Caja nueva: Decisiones", text: "«si … hacer … si no» decide qué hacer según una pregunta. También hay comparaciones (=, <, >) y «y», «o», «no» para juntar preguntas.", how: "Arrastra «si» a tu pila. Mete una pregunta (de la caja Sensores) en su hueco de arriba y, dentro del «si», los bloques que se hacen cuando la respuesta es sí.", block: ["❓ si … hacer … si no", "#00A3AD"], code: "if (…) { } else { }" },
  numeros: { title: "🔢 Caja nueva: Números", text: "Números y operaciones: sumar, restar, multiplicar, dividir, sacar un número al azar, el residuo de una división y redondear.", how: "Estos bloques son números: se encajan en los huecos redondos de otros bloques (por ejemplo en los segundos de «esperar»).", block: ["🔢 1 + 1", "#5C6BC0"], code: "1 + 1" },
  variables: { title: "📦 Caja nueva: Variables", text: "Aquí creas tus cajitas con nombre. Primero toca «Crear variable…», después usa «fijar» para darle un valor y luego encájala donde va un número.", how: "Toca «Crear variable…» y ponle un nombre. Luego arrastra «fijar» a tu pila para guardarle un valor, y usa el bloque con su nombre donde quieras ese valor.", block: ["📦 fijar veces a 5", "#FF6B57"], code: "int veces = 5;" },
  consola: { title: "🖥️ Caja nueva: Consola", text: "«escribir en consola» muestra mensajes en la pantallita negra de abajo. Puedes escribir textos (bloque de comillas) o números, como el nivel de luz.", how: "Arrastra «escribir en consola» a tu pila y mete en su hueco lo que quieres mostrar: un texto entre comillas o un número. Míralo abajo, en la consola.", block: ["🖥️ escribir en consola \"Hola\"", "#7A5C3E"], code: "Serial.println(\"Hola\");" },
};
