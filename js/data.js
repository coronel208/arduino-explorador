// Datos: pines, fotos reales, partes de la tarjeta, misiones (con comprobación) y tours
const NOTES = { Do: 262, Re: 294, Mi: 330, Fa: 349, Sol: 392, La: 440, Si: 494, "Do agudo": 523 };
const DIGITAL = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const ANALOG = ["A0", "A1", "A2", "A3", "A4", "A5"];

/* Fotos reales de Wikimedia Commons (licencias libres, con crédito) */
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
  led:    { name: "LED", icon: "💡", pins: "digital", photo: "led", info: "Una lucecita. Se enciende cuando el pin le manda energía." },
  button: { name: "Botón", icon: "🔘", pins: "digital", photo: null, info: "Un interruptor. Cuando lo presionas, el Arduino lo sabe." },
  buzzer: { name: "Zumbador", icon: "🔊", pins: "digital", photo: "buzzer", info: "Hace sonidos y notas musicales." },
  servo:  { name: "Servo", icon: "🦾", pins: "digital", photo: "servo", info: "Un motorcito que gira hasta el ángulo exacto que le digas (0° a 180°)." },
  ldr:    { name: "Sensor de luz", icon: "☀️", pins: "analog", photo: "ldr", info: "Siente cuánta luz hay. Va en los pines analógicos (A0–A5)." },
};
const LED_COLORS = { rojo: { c: "#FF3B3B", hue: 0 }, amarillo: { c: "#FFD21F", hue: 50 }, verde: { c: "#2ED158", hue: 110 }, azul: { c: "#3B8BFF", hue: 215 }, rosado: { c: "#FF6FCF", hue: 300 } };

/* Partes de la tarjeta: posición en % sobre la foto PHOTOS.uno */
const PARTS = [
  { id: "usb", x: 11, y: 27, icon: "🔌", name: "Puerto USB", text: "Por aquí conectas el Arduino al computador con un cable. Sirve para enviarle tu programa y también le da energía." },
  { id: "jack", x: 8, y: 87, icon: "🔋", name: "Conector de energía", text: "Aquí puedes conectar una batería o un cargador para que el Arduino funcione sin computador." },
  { id: "reset", x: 21, y: 8, icon: "🔴", name: "Botón de reinicio (RESET)", text: "Si lo presionas, el Arduino vuelve a empezar su programa desde el principio, como reiniciar un juego." },
  { id: "digital", x: 64, y: 6, icon: "🔢", name: "Pines digitales (0 a 13)", text: "Son los agujeritos con números. Cada uno puede estar ENCENDIDO o APAGADO. Aquí conectamos LEDs, botones, zumbadores y servos." },
  { id: "ledL", x: 44, y: 26, icon: "✨", name: "LED «L»", text: "Una lucecita que ya viene en la placa. Está conectada al pin 13: si enciendes el pin 13, ¡ella también se enciende!" },
  { id: "chip", x: 70, y: 66, icon: "🧠", name: "Microcontrolador (el cerebro)", text: "Este chip negro y largo es el cerebro. Guarda tu programa y lo ejecuta millones de veces por segundo." },
  { id: "crystal", x: 34, y: 49, icon: "⏱️", name: "Cristal (el reloj)", text: "Marca el ritmo del cerebro, como un metrónomo muy rápido: ¡16 millones de tics por segundo!" },
  { id: "power", x: 60, y: 93, icon: "⚡", name: "Pines de energía", text: "Dan energía a tus inventos: 5V y 3.3V son la energía, y GND es «tierra», el camino de regreso de la electricidad." },
  { id: "analog", x: 86, y: 93, icon: "🎚️", name: "Pines analógicos (A0 a A5)", text: "Pueden medir cantidades, no solo encendido o apagado. Por ejemplo, cuánta luz hay con el sensor de luz." },
];

/* ---------- Constructores de programas (formato Blockly JSON) ---------- */
const NUMS = n => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const BL = (type, inputs = {}, fields = {}, extra = {}) => ({ type, inputs, fields, ...extra });
const chain = list => list.reduceRight((next, b) => next ? { ...b, next: { block: next } } : b, null);
const stack = list => list.length ? { block: chain(list) } : undefined;
const on = p => BL("led_on", { PIN: NUMS(p) });
const off = p => BL("led_off", { PIN: NUMS(p) });
const wait = s => BL("wait_sec", { SECS: typeof s === "object" ? { ...NUMS(1), block: s } : NUMS(s) });
const tone = (n, p, s) => BL("play_tone", { PIN: NUMS(p), SECS: NUMS(s) }, { NOTE: n });
const servo = (p, d) => BL("servo_move", { PIN: NUMS(p), DEG: NUMS(d) });
const btn = p => BL("button_pressed", { PIN: NUMS(p) });
const dark = s => BL("is_dark", {}, { SENSOR: s });
const ifElse = (cond, a, b) => ({ type: "controls_if", extraState: b ? { hasElse: true } : undefined, inputs: { IF0: { block: cond }, DO0: stack(a), ...(b ? { ELSE: stack(b) } : {}) } });
const repeat = (n, list) => ({ type: "controls_repeat_ext", inputs: { TIMES: typeof n === "object" ? { ...NUMS(3), block: n } : NUMS(n), DO: stack(list) } });
const vget = id => ({ type: "variables_get", fields: { VAR: { id } } });
const vset = (id, n) => ({ type: "variables_set", fields: { VAR: { id } }, inputs: { VALUE: { block: { type: "math_number", fields: { NUM: n } } } } });
const vchange = (id, n) => ({ type: "math_change", fields: { VAR: { id } }, inputs: { DELTA: NUMS(n) } });
const lessThan = (a, n) => ({ type: "logic_compare", fields: { OP: "LT" }, inputs: { A: { block: a }, B: NUMS(n) } });
function program(setup = [], loop = [], variables = []) {
  return { variables, blocks: { languageVersion: 0, blocks: [
    { type: "arduino_setup", x: 30, y: 30, deletable: false, inputs: { DO: stack(setup) } },
    { type: "arduino_loop", x: 30, y: 120 + setup.length * 52, deletable: false, inputs: { DO: stack(loop) } },
  ] } };
}

/* ---------- Ayudas para comprobar (sobre el registro de la simulación) ---------- */
const T = {
  ons: (ev, p) => ev.filter(e => e.k === "pin" && e.pin == p && e.v === 1 && e.prev === 0).map(e => e.t),
  offs: (ev, p) => ev.filter(e => e.k === "pin" && e.pin == p && e.v === 0 && e.prev === 1).map(e => e.t),
  at(ev, p, t) { let v = 0; for (const e of ev) { if (e.t > t) break; if (e.k === "pin" && e.pin == p) v = e.v; } return v; },
  onDur(ev, p) { const a = T.ons(ev, p), b = T.offs(ev, p); return a.map((t, i) => (b.find(x => x >= t) ?? t) - t).filter((d, i) => b.some(x => x >= a[i])); },
  offDur(ev, p) { const a = T.offs(ev, p), b = T.ons(ev, p); return a.map(t => { const n = b.find(x => x > t); return n === undefined ? null : n - t; }).filter(d => d !== null); },
  order(ev, pins) { return ev.filter(e => e.k === "pin" && e.v === 1 && e.prev === 0 && pins.includes(Number(e.pin))).map(e => Number(e.pin)); },
  contains(seq, sub) { return seq.join(",").includes(sub.join(",")); },
  maxOn(ev, pins) { const st = {}; let m = 0; for (const e of ev) if (e.k === "pin" && pins.includes(Number(e.pin))) { st[e.pin] = e.v; m = Math.max(m, Object.values(st).filter(Boolean).length); } return m; },
  tones: (ev, p) => ev.filter(e => e.k === "tone" && e.pin == p),
  servos: (ev, p) => ev.filter(e => e.k === "servo" && e.pin == p),
  usesVar: ws => ws.getAllBlocks(false).some(b => b.type === "variables_get"),
  varIn: (ws, type) => ws.getAllBlocks(false).some(b => b.type === "variables_get" && b.getSurroundParent()?.type === type),
  setInSetup: ws => ws.getAllBlocks(false).some(b => b.type === "variables_set" && b.getRootBlock().type === "arduino_setup"),
};

const EXPERIMENTS = [
  { id: "blink", title: "El LED que parpadea", icon: "💡", stars: 1,
    goal: "Haz que el LED rojo se prenda y se apague una y otra vez, ¡como un faro!",
    steps: ["Abre la categoría «Luces» y arrastra «encender LED pin 13» dentro de «Repetir siempre».", "Desde «Esperar», arrastra «esperar 1 segundos» debajo.", "Agrega «apagar LED pin 13» y otro «esperar».", "Presiona ▶ Ejecutar y luego ✅ Comprobar."],
    challenge: "Haz que parpadee más rápido cambiando la espera a 0.2 segundos.",
    comps: [{ type: "led", pin: 13, color: "rojo" }],
    test: { time: 8 },
    check: ev => [
      [T.ons(ev, 13).length > 0, "El LED del pin 13 se enciende", "Usa el bloque «encender LED» con el pin 13."],
      [T.offs(ev, 13).length > 0, "El LED del pin 13 se apaga", "Falta el bloque «apagar LED pin 13»."],
      [T.onDur(ev, 13).some(d => d >= 0.1), "Hay una espera con el LED encendido", "Pon «esperar» justo después de encender, si no, ¡es tan rápido que no se ve!"],
      [T.offDur(ev, 13).some(d => d >= 0.1), "Hay una espera con el LED apagado", "Pon otro «esperar» después de apagar."],
      [T.ons(ev, 13).length >= 3, "El LED parpadea muchas veces", "Pon los bloques dentro de «Repetir siempre»."],
    ],
    solution: () => program([], [on(13), wait(1), off(13), wait(1)]) },
  { id: "semaforo", title: "Semáforo", icon: "🚦", stars: 2,
    goal: "Construye un semáforo de verdad: verde, amarillo y rojo, en orden.",
    steps: ["Verde = pin 10, amarillo = pin 11, rojo = pin 12.", "Enciende el verde, espera 3 segundos y apágalo.", "Luego el amarillo (1 segundo) y al final el rojo (3 segundos).", "Todo dentro de «Repetir siempre»."],
    challenge: "Haz que el amarillo parpadee 2 veces antes del rojo usando «repetir 2 veces».",
    comps: [{ type: "led", pin: 12, color: "rojo" }, { type: "led", pin: 11, color: "amarillo" }, { type: "led", pin: 10, color: "verde" }],
    test: { time: 20 },
    check: ev => [
      [T.ons(ev, 10).length > 0, "Se enciende la luz verde (pin 10)", "Enciende el pin 10."],
      [T.ons(ev, 11).length > 0, "Se enciende la luz amarilla (pin 11)", "Enciende el pin 11."],
      [T.ons(ev, 12).length > 0, "Se enciende la luz roja (pin 12)", "Enciende el pin 12."],
      [T.contains(T.order(ev, [10, 11, 12]), [10, 11, 12]), "El orden es verde → amarillo → rojo", "Revisa el orden de tus bloques."],
      [T.maxOn(ev, [10, 11, 12]) === 1, "Nunca hay dos luces encendidas a la vez", "Apaga cada luz antes de encender la siguiente."],
      [T.ons(ev, 10).length >= 2, "El semáforo se repite", "Pon todo dentro de «Repetir siempre»."],
    ],
    solution: () => program([], [on(10), wait(3), off(10), on(11), wait(1), off(11), on(12), wait(3), off(12)]) },
  { id: "boton", title: "El botón mágico", icon: "🔘", stars: 2,
    goal: "Cuando presiones el botón, ¡el LED se enciende! Cuando lo sueltas, se apaga.",
    steps: ["El botón está en el pin 2 y el LED en el 13.", "En «Control» toma «si … hacer … si no».", "En «Sensores» toma «botón pin 2 presionado» y encájalo en el «si».", "En «hacer» enciende el LED; en «si no» apágalo. Todo en «Repetir siempre»."],
    challenge: "Agrega un sonido cuando el botón esté presionado.",
    comps: [{ type: "button", pin: 2 }, { type: "led", pin: 13, color: "verde" }],
    test: { time: 9, btn: { 2: [[2, 4], [6, 7]] } },
    check: ev => [
      [T.at(ev, 13, 3.2) === 1, "Al presionar el botón, el LED se enciende", "Usa «si botón pin 2 presionado» → «encender LED pin 13»."],
      [T.at(ev, 13, 5) === 0, "Al soltar el botón, el LED se apaga", "Agrega «si no» → «apagar LED pin 13»."],
      [T.at(ev, 13, 6.6) === 1 && T.at(ev, 13, 8) === 0, "Funciona todas las veces", "El «si» debe estar dentro de «Repetir siempre»."],
    ],
    solution: () => program([], [ifElse(btn(2), [on(13)], [off(13)])]) },
  { id: "alarma", title: "Alarma de bomberos", icon: "🚨", stars: 2,
    goal: "Una luz roja y un sonido fuerte, ¡alerta!",
    steps: ["Zumbador = pin 8, LED = pin 12.", "Enciende el LED y suena la nota La.", "Apaga el LED y espera un poquito.", "¡Repite siempre!"],
    challenge: "Alterna dos notas distintas para que suene como sirena.",
    comps: [{ type: "buzzer", pin: 8 }, { type: "led", pin: 12, color: "rojo" }],
    test: { time: 6 },
    check: ev => [
      [T.ons(ev, 12).length > 0, "Se enciende la luz roja (pin 12)", "Enciende el pin 12."],
      [T.offs(ev, 12).length > 0, "La luz se apaga y vuelve a encender", "Agrega «apagar LED pin 12»."],
      [T.tones(ev, 8).length > 0, "Suena el zumbador del pin 8", "Usa «sonar … en pin 8»."],
      [T.tones(ev, 8).length >= 2 && T.ons(ev, 12).length >= 2, "La alarma se repite", "Pon todo en «Repetir siempre»."],
    ],
    solution: () => program([], [on(12), tone("La", 8, 0.3), off(12), wait(0.3)]) },
  { id: "noche", title: "Luz nocturna", icon: "🌙", stars: 2,
    goal: "Una lámpara inteligente que se prende sola cuando se hace de noche.",
    steps: ["Sensor de luz = A0, LED = pin 9.", "Usa «si … hacer … si no» con «está oscuro en A0».", "Ejecuta y toca el sol 🌞 del sensor para que sea de noche."],
    challenge: "Haz que también suene una nota cuando esté oscuro.",
    comps: [{ type: "ldr", pin: "A0" }, { type: "led", pin: 9, color: "amarillo" }],
    test: { time: 8, dark: { A0: [[3, 6]] } },
    check: ev => [
      [T.at(ev, 9, 4.5) === 1, "De noche, la lámpara se enciende", "Usa «si está oscuro en A0» → «encender LED pin 9»."],
      [T.at(ev, 9, 2) === 0 && T.at(ev, 9, 7.5) === 0, "De día, la lámpara está apagada", "Agrega «si no» → «apagar LED pin 9»."],
    ],
    solution: () => program([], [ifElse(dark("A0"), [on(9)], [off(9)])]) },
  { id: "carrera", title: "Carrera de luces", icon: "🏁", stars: 3,
    goal: "Cuatro luces que corren una detrás de otra como en una pista.",
    steps: ["Los LED están en los pines 7, 6, 5 y 4.", "Enciende uno, espera 0.2 s y apágalo.", "Sigue con el siguiente pin."],
    challenge: "Haz que la carrera vaya y vuelva (7→4 y luego 4→7).",
    comps: [{ type: "led", pin: 7, color: "rojo" }, { type: "led", pin: 6, color: "amarillo" }, { type: "led", pin: 5, color: "verde" }, { type: "led", pin: 4, color: "azul" }],
    test: { time: 6 },
    check: ev => [
      [[7, 6, 5, 4].every(p => T.ons(ev, p).length), "Se encienden las 4 luces", "Usa los pines 7, 6, 5 y 4."],
      [T.contains(T.order(ev, [4, 5, 6, 7]), [7, 6, 5, 4]), "Corren en orden 7 → 6 → 5 → 4", "Revisa el orden de los bloques."],
      [T.maxOn(ev, [4, 5, 6, 7]) === 1, "Solo una luz encendida a la vez", "Apaga cada luz antes de la siguiente."],
      [T.ons(ev, 7).length >= 2, "La carrera se repite", "Pon todo en «Repetir siempre»."],
    ],
    solution: () => program([], [7, 6, 5, 4].flatMap(p => [on(p), wait(0.2), off(p)])) },
  { id: "melodia", title: "Mi primera melodía", icon: "🎹", stars: 2,
    goal: "¡Convierte el Arduino en un piano! Toca Do, Re, Mi, Fa, Sol.",
    steps: ["El zumbador está en el pin 8.", "Pon 5 bloques «sonar», uno por cada nota.", "Ponlos en «Al iniciar» para que suene una sola vez."],
    challenge: "Inventa tu propia canción con 8 notas.",
    comps: [{ type: "buzzer", pin: 8 }],
    test: { time: 8 },
    check: ev => { const n = T.tones(ev, 8).map(e => e.note); return [
      [n.length > 0, "Suena el zumbador del pin 8", "Usa el bloque «sonar» con el pin 8."],
      [T.contains(n, ["Do", "Re", "Mi", "Fa", "Sol"]), "Las notas van Do, Re, Mi, Fa, Sol", "Revisa el orden de las notas."],
      [n.filter(x => x === "Do").length === 1, "La melodía suena una sola vez", "Pon las notas en «Al iniciar», no en «Repetir siempre»."],
    ]; },
    solution: () => program(["Do", "Re", "Mi", "Fa", "Sol"].map(n => tone(n, 8, 0.4)), []) },
  { id: "servo", title: "El robot que saluda", icon: "👋", stars: 3,
    goal: "Un servo es un motor que gira a un ángulo exacto. ¡Haz que salude!",
    steps: ["El servo está en el pin 9.", "Muévelo a 0°, espera medio segundo.", "Muévelo a 180°, espera medio segundo."],
    challenge: "Haz un saludo más pequeño entre 45° y 135°.",
    comps: [{ type: "servo", pin: 9 }],
    test: { time: 6 },
    check: ev => { const s = T.servos(ev, 9), d = s.map(e => e.deg); return [
      [s.length > 0, "El servo del pin 9 se mueve", "Usa «mover servo pin 9»."],
      [Math.min(...d) <= 10 && Math.max(...d) >= 170, "Gira de un lado (0°) al otro (180°)", "Usa 0 y 180 grados."],
      [s.slice(1).every((e, i) => e.t - s[i].t >= 0.2), "Espera entre cada movimiento", "Pon «esperar» después de cada movimiento."],
      [s.length >= 4, "Saluda una y otra vez", "Pon todo en «Repetir siempre»."],
    ]; },
    solution: () => program([], [servo(9, 0), wait(0.5), servo(9, 180), wait(0.5)]) },

  /* ---- Nivel 2: variables (se desbloquea con 4 misiones) ---- */
  { id: "contador", level: 2, title: "Cuenta 5 parpadeos", icon: "📦", stars: 2,
    goal: "Usa una VARIABLE llamada «veces» para que el LED parpadee exactamente 5 veces.",
    steps: ["PRIMERO define la variable: en «Variables» toca «Crear variable…» y escribe veces.", "En «Al iniciar» pon «fijar veces a 5».", "Debajo pon «repetir … veces» (de «Control») y encaja la variable «veces» en el número.", "Dentro del repetir: encender, esperar 0.3, apagar, esperar 0.3."],
    challenge: "Cambia la variable a 10. ¡Solo cambias un número y todo el programa cambia!",
    comps: [{ type: "led", pin: 13, color: "azul" }],
    test: { time: 15 },
    check: (ev, ws) => [
      [ws.getAllVariables().length > 0, "Definiste una variable", "En «Variables» toca «Crear variable…»."],
      [T.setInSetup(ws), "Le diste un valor al iniciar", "Pon «fijar veces a 5» dentro de «Al iniciar»."],
      [T.usesVar(ws), "Usas la variable en tu programa", "Encaja el bloque «veces» dentro del «repetir»."],
      [T.ons(ev, 13).length === 5, "El LED parpadea exactamente 5 veces", `Parpadeó ${T.ons(ev, 13).length} veces. Usa «repetir veces» en «Al iniciar».`],
    ],
    solution: () => program([vset("v1", 5), repeat(vget("v1"), [on(13), wait(0.3), off(13), wait(0.3)])], [], [{ name: "veces", id: "v1" }]) },
  { id: "semvar", level: 2, title: "Semáforo con variable", icon: "⏱️", stars: 3,
    goal: "Guarda el tiempo del semáforo en una variable «tiempo» y úsala en todas las esperas.",
    steps: ["Crea la variable tiempo y en «Al iniciar» fíjala en 2.", "Arma el semáforo: verde (10), amarillo (11), rojo (12).", "En cada «esperar» encaja la variable «tiempo» en vez del número."],
    challenge: "Cambia tiempo a 1: ¡el semáforo entero va más rápido!",
    comps: [{ type: "led", pin: 12, color: "rojo" }, { type: "led", pin: 11, color: "amarillo" }, { type: "led", pin: 10, color: "verde" }],
    test: { time: 15 },
    check: (ev, ws) => [
      [ws.getAllVariables().length > 0 && T.setInSetup(ws), "Definiste la variable y le diste valor al iniciar", "Crea «tiempo» y ponle valor en «Al iniciar»."],
      [T.varIn(ws, "wait_sec"), "Usas la variable dentro de «esperar»", "Encaja «tiempo» en los bloques «esperar»."],
      [T.contains(T.order(ev, [10, 11, 12]), [10, 11, 12]), "El orden es verde → amarillo → rojo", "Revisa el orden."],
      [T.maxOn(ev, [10, 11, 12]) === 1, "Nunca hay dos luces encendidas a la vez", "Apaga cada luz antes de la siguiente."],
    ],
    solution: () => program([vset("t", 2)], [on(10), wait(vget("t")), off(10), on(11), wait(vget("t")), off(11), on(12), wait(vget("t")), off(12)], [{ name: "tiempo", id: "t" }]) },
  { id: "acelera", level: 2, title: "Luz que acelera", icon: "🚀", stars: 3,
    goal: "Cada parpadeo es más rápido que el anterior. Cuando va muy rápido, ¡vuelve a empezar lento!",
    steps: ["Crea la variable espera y en «Al iniciar» fíjala en 1.", "En «Repetir siempre»: encender 13, esperar «espera», apagar 13, esperar «espera».", "Luego «cambiar espera por -0.2».", "Agrega «si espera < 0.2 hacer: fijar espera a 1»."],
    challenge: "Haz que acelere más despacio cambiando -0.2 por -0.1.",
    comps: [{ type: "led", pin: 13, color: "rosado" }],
    test: { time: 10 },
    check: (ev, ws) => { const d = T.onDur(ev, 13); return [
      [T.usesVar(ws) && T.setInSetup(ws), "Definiste la variable «espera» al iniciar", "Crea la variable y fíjala en «Al iniciar»."],
      [ws.getAllBlocks(false).some(b => b.type === "math_change"), "Cambias la variable en cada vuelta", "Usa «cambiar espera por -0.2»."],
      [d.length >= 3 && d[1] < d[0] && d[2] < d[1], "Cada parpadeo es más rápido", "Usa la variable en los «esperar»."],
      [d.some((x, i) => i > 0 && x > d[i - 1] + 0.3), "Cuando va muy rápido, vuelve a empezar", "Agrega el «si espera < 0.2» que la regresa a 1."],
    ]; },
    solution: () => program([vset("e", 1)], [on(13), wait(vget("e")), off(13), wait(vget("e")), vchange("e", -0.2), ifElse(lessThan(vget("e"), 0.2), [vset("e", 1)])], [{ name: "espera", id: "e" }]) },
];
const UNLOCK_LEVEL2 = 4;

/* ---------- Tours (pop-ups) ---------- */
const TOURS = {
  welcome: { name: "Bienvenida", steps: [
    { art: "🤖", title: "¡Hola, soy Chispi!", text: "Bienvenido a Arduino Explorador, el laboratorio donde vas a construir inventos con luces, sonidos y motores." },
    { photo: "uno3d", title: "Esta es la tarjeta Arduino UNO", text: "Es una tarjeta real que usan inventores de todo el mundo. Aquí aprenderás a darle órdenes con bloques de colores." },
    { art: "🗺️", title: "Tu camino", text: "En el panel principal sigue los pasos en orden: 1) Conoce la tarjeta, 2) Cómo funciona el simulador, 3) Tu primer proyecto guiado. ¡Después ve a las misiones!" },
  ] },
  sim: { name: "Cómo funciona el simulador", view: "lab", steps: [
    { art: "🧪", title: "Así es el laboratorio", text: "Todo está en una sola pantalla: a la izquierda programas con bloques y a la derecha ves la tarjeta Arduino funcionando." },
    { target: ".labbar .mission-pick", title: "Elige tu misión", text: "Aquí escoges la misión. Las que tienen ✅ ya las completaste. Las 🔒 se abren cuando avanzas." },
    { target: "#stepsBtn", title: "Los pasos", text: "Si no sabes qué hacer, toca «Pasos» y verás las instrucciones de la misión." },
    { target: ".blocklyToolboxDiv", title: "Las cajas de bloques", text: "Cada color es una caja. Toca una (Luces, Esperar, Sonido…) y se abrirán sus bloques." },
    { target: "#blockly", title: "Tu zona de programación", text: "Arrastra los bloques hasta aquí y encájalos dentro de «Al iniciar» o «Repetir siempre». ¡Se pegan como piezas de rompecabezas! Para borrar uno, arrástralo a la caneca 🗑️." },
    { target: "#board", title: "La tarjeta y sus componentes", text: "Aquí está la tarjeta Arduino de verdad. Los cables de colores muestran en qué pin está conectado cada componente." },
    { target: "#runBtn", title: "Ejecutar", text: "Presiona ▶ Ejecutar para ver tu programa funcionar. El bloque que se está haciendo se ilumina." },
    { target: "#stopBtn", title: "Parar", text: "Con ■ Parar detienes todo. Luego puedes cambiar tus bloques y volver a probar." },
    { target: ".speed", title: "Velocidad", text: "Con la tortuga 🐢 y el conejo 🐇 cambias qué tan rápido va la simulación." },
    { target: "#checkBtn", title: "Comprobar", text: "¡Muy importante! Toca ✅ Comprobar y Chispi revisará tu programa: te dice qué está bien y qué falta arreglar." },
    { target: "#codeBtn", title: "Código de verdad", text: "Aquí ves tu programa escrito en el lenguaje real del Arduino. ¡Así escriben los programadores!" },
    { target: ".mode-switch", title: "Mis inventos", text: "En «Mis inventos» eliges tus propios componentes y creas lo que imagines. Puedes guardarlos." },
  ] },
  project: { name: "Tu primer proyecto guiado", view: "lab", mission: "blink", fresh: true, steps: [
    { art: "💡", title: "¡Vamos a crear tu primer proyecto!", text: "Haremos que un LED parpadee como un faro. Yo te guío y tú haces cada paso. El botón «Siguiente» se activa cuando lo logres." },
    { target: "#board", title: "Mira el LED", text: "Este LED rojo está conectado al pin 13 de la tarjeta. Sigue el cable de color y lo verás." },
    { target: ".code-area", title: "Paso 1: abre «Luces»", text: "Toca la caja verde «Luces» y arrastra «encender LED pin 13» adentro de «Repetir siempre».", wait: "hasOn" },
    { target: ".code-area", title: "Paso 2: espera", text: "Abre «Esperar» y arrastra «esperar 1 segundos» justo debajo del bloque de encender.", wait: "hasWait1" },
    { target: ".code-area", title: "Paso 3: apaga", text: "Vuelve a «Luces» y arrastra «apagar LED pin 13» debajo de la espera.", wait: "hasOff" },
    { target: ".code-area", title: "Paso 4: otra espera", text: "Pon otro «esperar 1 segundos» al final. ¡Así el LED se queda apagado un momento!", wait: "blinkDone" },
    { target: "#runBtn", title: "Paso 5: ¡Ejecuta!", text: "Presiona ▶ Ejecutar.", wait: "running" },
    { target: "#board", title: "¡Mira cómo parpadea!", text: "¡Tu LED parpadea! Fíjate que la lucecita «L» de la tarjeta también parpadea, porque está unida al pin 13." },
    { target: "#checkBtn", title: "Paso 6: Comprueba", text: "Toca ✅ Comprobar para que Chispi revise tu trabajo.", wait: "checkedOk" },
    { art: "🏆", title: "¡Eres un inventor!", text: "Completaste tu primer proyecto. Ahora puedes cambiar los números de «esperar» y seguir con las demás misiones." },
  ] },
  board: { name: "Conoce la tarjeta Arduino", view: "arduino", steps: [
    { photo: "uno", title: "La tarjeta Arduino UNO", text: "Vamos a conocer sus partes, una por una. ¡Mira bien la foto!" },
    ...PARTS.map(p => ({ target: `.hotspot[data-part="${p.id}"]`, title: `${p.icon} ${p.name}`, text: p.text })),
    { target: ".comp-gallery", title: "Los componentes", text: "Estos son los componentes reales que conectaremos a la tarjeta en el simulador: LED, botón, zumbador, servo y sensor de luz." },
    { art: "🎉", title: "¡Ya conoces la tarjeta!", text: "Ahora sigue con el paso 2: «Cómo funciona el simulador»." },
  ] },
  variables: { name: "Las variables", steps: [
    { art: "📦", title: "Nivel 2: ¡las variables!", text: "Una variable es como una cajita con nombre donde el Arduino guarda un número para usarlo después." },
    { art: "🏷️", title: "Primero se DEFINE", text: "Antes de usar una variable hay que crearla y ponerle nombre, por ejemplo «veces». Se hace en la caja «Variables» → «Crear variable…»." },
    { art: "⚡📦", title: "Luego se le da un valor", text: "En «Al iniciar» usa «fijar veces a 5». Así, desde el comienzo, la cajita guarda el número 5." },
    { art: "🔁", title: "Y después se usa", text: "Ahora puedes encajar «veces» donde iría un número: en un «repetir», en un «esperar»… Si cambias la variable, ¡todo el programa cambia!" },
  ] },
};
