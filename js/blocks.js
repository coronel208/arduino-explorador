// Bloques personalizados (Blockly), generador ejecutable y traductor a código Arduino
const COLORS = { hat: "#22313F", led: "#3FAE49", wait: "#8E6CEF", loop: "#B354C9",sound: "#E5559A", motion: "#3B7DD8", sensor: "#F29E26", logic: "#00A3AD", math: "#5C6BC0", vars: "#FF6B57", serial: "#7A5C3E" };
const NOTE_OPTS = Object.keys(NOTES).map(n => [n, n]);
const PIN_OPTS = ALL_PINS.map(p => [p, p]);
const ANALOG_OPTS = ANALOG.map(a => [a, a]);
const pinField = { type: "field_dropdown", name: "PIN", options: PIN_OPTS };

const SEG_MASK = [0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F]; // rayitas a..g de cada dígito (bit 0 = a)
const RGB_BITS = { rojo: "100", verde: "010", azul: "001", amarillo: "110", cian: "011", magenta: "101", blanco: "111", apagado: "000" };
Blockly.defineBlocksWithJsonArray([
  { type: "arduino_setup", message0: "⚡ Al iniciar %1 %2", args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }], colour: COLORS.hat, tooltip: "Se hace una sola vez al empezar (setup)", deletable: false },
  { type: "arduino_loop", message0: "🔁 Repetir siempre %1 %2", args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }], colour: COLORS.hat, tooltip: "Se repite sin parar (loop)", deletable: false },
  { type: "led_on", message0: "💡 encender LED pin %1", args0: [pinField], previousStatement: null, nextStatement: null, colour: COLORS.led },
  { type: "led_off", message0: "🌑 apagar LED pin %1", args0: [pinField], previousStatement: null, nextStatement: null, colour: COLORS.led },
  { type: "wait_sec", message0: "⏳ esperar %1 %2", args0: [{ type: "input_value", name: "SECS", check: "Number" }, { type: "field_dropdown", name: "UNIT", options: [["segundos", "s"], ["milisegundos", "ms"]] }], tooltip: "1 segundo = 1000 milisegundos", inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.wait },
  { type: "play_tone", message0: "🎵 sonar %1 en pin %2 por %3 seg", args0: [{ type: "field_dropdown", name: "NOTE", options: NOTE_OPTS }, pinField, { type: "input_value", name: "SECS", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.sound },
  { type: "servo_move", message0: "🦾 mover servo pin %1 a %2 grados", args0: [pinField, { type: "input_value", name: "DEG", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.motion },
  { type: "rgb_color", message0: "🌈 LED RGB pines R %1 G %2 B %3 color %4", args0: [{ ...pinField, name: "R" }, { ...pinField, name: "G" }, { ...pinField, name: "B" }, { type: "field_dropdown", name: "COLOR", options: Object.keys(RGB_BITS).map(k => [k, k]) }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.led },
  { type: "seg7_show", message0: "🔢 mostrar %1 en display desde pin %2", args0: [{ type: "input_value", name: "NUM", check: "Number" }, pinField], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.led, tooltip: "Usa 7 pines seguidos: el que elijas y los 6 siguientes" },
  { type: "distance_cm", message0: "📏 distancia en cm (trig %1 eco %2)", args0: [{ ...pinField, name: "TRIG" }, { ...pinField, name: "ECHO" }], inputsInline: true, output: "Number", colour: COLORS.sensor },
  { type: "motor_on", message0: "⚙️ encender motor pin %1", args0: [pinField], previousStatement: null, nextStatement: null, colour: COLORS.motion },
  { type: "motor_off", message0: "⏹ apagar motor pin %1", args0: [pinField], previousStatement: null, nextStatement: null, colour: COLORS.motion },
  { type: "switch_on", message0: "🎛️ interruptor pin %1 encendido", args0: [pinField], output: "Boolean", colour: COLORS.sensor },
  { type: "button_pressed", message0: "🔘 botón pin %1 presionado", args0: [pinField], output: "Boolean", colour: COLORS.sensor },
  { type: "is_dark", message0: "🌙 está oscuro en %1", args0: [{ type: "field_dropdown", name: "SENSOR", options: ANALOG_OPTS }], output: "Boolean", colour: COLORS.sensor },
  { type: "pot_level", message0: "🎚️ valor del potenciómetro en %1", args0: [{ type: "field_dropdown", name: "SENSOR", options: ANALOG_OPTS }], output: "Number", colour: COLORS.sensor },
  { type: "light_level", message0: "☀️ nivel de luz en %1", args0: [{ type: "field_dropdown", name: "SENSOR", options: ANALOG_OPTS }], output: "Number", colour: COLORS.sensor },
  { type: "serial_print", message0: "🖥️ escribir en consola %1", args0: [{ type: "input_value", name: "VALUE" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.serial },
  { type: "led_toggle", message0: "🔄 cambiar LED pin %1", args0: [pinField], previousStatement: null, nextStatement: null, colour: COLORS.led, tooltip: "Si está encendido lo apaga, si está apagado lo enciende" },
  { type: "led_set", message0: "💡 poner LED pin %1 en %2", args0: [pinField, { type: "input_value", name: "STATE", check: "Boolean" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.led, tooltip: "verdadero = encendido, falso = apagado" },
  { type: "wait_ms", message0: "⏳ esperar %1 milisegundos", args0: [{ type: "input_value", name: "MS", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.wait, tooltip: "1000 milisegundos = 1 segundo" },
  { type: "play_freq", message0: "🎶 sonar %1 Hz en pin %2 por %3 seg", args0: [{ type: "input_value", name: "HZ", check: "Number" }, pinField, { type: "input_value", name: "SECS", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.sound, tooltip: "Más Hz = sonido más agudo" },
]);

const N = n => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const cat = (name, key, colour, contents, extra = {}) => ({ kind: "category", name, colour, cssconfig: { row: "blocklyTreeRow cat-row row-" + key, icon: "cat-ic cat-" + key }, contents, ...extra });
const B = (type, more = {}) => ({ kind: "block", type, ...more });
const BOOL = v => ({ shadow: { type: "logic_boolean", fields: { BOOL: v } } });
// Cajas de bloques. En los retos solo se muestran las que ese reto necesita; en «Mis inventos», todas.
const CATS = {
  luces: cat("Luces", "luces", COLORS.led, [B("led_on", { fields: { PIN: "13" } }), B("led_off", { fields: { PIN: "13" } }), B("led_toggle", { fields: { PIN: "13" } }), B("rgb_color", { fields: { R: "9", G: "10", B: "11", COLOR: "amarillo" } }), B("seg7_show", { fields: { PIN: "2" }, inputs: { NUM: N(5) } }), B("led_set", { fields: { PIN: "13" }, inputs: { STATE: BOOL("TRUE") } })]),
  esperar: cat("Esperar", "esperar", COLORS.wait, [B("wait_sec", { inputs: { SECS: N(1) } })]),
  sonido: cat("Sonido", "sonido", COLORS.sound, [B("play_tone", { fields: { PIN: "8" }, inputs: { SECS: N(0.5) } }), B("play_freq", { fields: { PIN: "8" }, inputs: { HZ: N(440), SECS: N(0.5) } })]),
  motor: cat("Motor", "motor", COLORS.motion, [B("servo_move", { fields: { PIN: "9" }, inputs: { DEG: N(90) } }), B("motor_on", { fields: { PIN: "6" } }), B("motor_off", { fields: { PIN: "6" } })]),
  sensores: cat("Sensores", "sensores", COLORS.sensor, [B("button_pressed", { fields: { PIN: "2" } }), B("switch_on", { fields: { PIN: "2" } }), B("distance_cm", { fields: { TRIG: "7", ECHO: "8" } }), B("is_dark"), B("light_level"), B("pot_level")]),
  ciclos: cat("Ciclos", "ciclos", COLORS.loop, [B("controls_repeat_ext", { inputs: { TIMES: N(3) } }), B("controls_whileUntil"), B("controls_for", { inputs: { FROM: N(1), TO: N(10), BY: N(1) } })]),
  decisiones: cat("Decisiones", "decisiones", COLORS.logic, [B("controls_if"), B("controls_if", { extraState: { hasElse: true } }), B("controls_if", { extraState: { elseIfCount: 1, hasElse: true } }),
    B("logic_compare", { inputs: { B: N(0) } }), B("logic_operation"), B("logic_negate"), B("logic_boolean")]),
  numeros: cat("Números", "numeros", COLORS.math, [B("math_number"), B("math_arithmetic", { inputs: { A: N(1), B: N(1) } }), B("math_random_int", { inputs: { FROM: N(1), TO: N(6) } }),
    B("math_modulo", { inputs: { DIVIDEND: N(10), DIVISOR: N(3) } }), B("math_round", { inputs: { NUM: N(3.5) } })]),
  variables: cat("Variables", "variables", COLORS.vars, undefined, { custom: "VARIABLE" }),
  consola: cat("Consola", "consola", COLORS.serial, [B("serial_print", { inputs: { VALUE: { shadow: { type: "text", fields: { TEXT: "Hola" } } } } }), B("text"), B("text_join")]),
};
const toolboxFor = keys => ({ kind: "categoryToolbox", contents: (keys || Object.keys(CATS)).map(k => CATS[k]) });
const TOOLBOX = toolboxFor();

const KIDS_THEME = Blockly.Theme.defineTheme("kids", {
  base: Blockly.Themes.Classic,
  blockStyles: {
    loop_blocks: { colourPrimary: COLORS.loop }, logic_blocks: { colourPrimary: COLORS.logic },
    math_blocks: { colourPrimary: COLORS.math }, variable_blocks: { colourPrimary: COLORS.vars }, text_blocks: { colourPrimary: COLORS.serial },
  },
  componentStyles: {
    workspaceBackgroundColour: "#FFFDF7", toolboxBackgroundColour: "#ffffff", toolboxForegroundColour: "#22313F",
    flyoutBackgroundColour: "#F3F0FF", flyoutOpacity: 0.96, scrollbarColour: "#c9d3da", insertionMarkerColour: "#FFC93C", insertionMarkerOpacity: 0.5,
  },
  fontStyle: { family: "Nunito, sans-serif", weight: "800", size: 12 },
});

/* ---------- Generador JS ejecutable ---------- */
const JSG = javascript.javascriptGenerator;
const O = javascript.Order;
JSG.STATEMENT_PREFIX = "await api.hl(%1);\n";
JSG.INFINITE_LOOP_TRAP = "await api.tick();\n";
const v = (b, n, d = "0") => JSG.valueToCode(b, n, O.NONE) || d;
const pin = b => JSON.stringify(b.getFieldValue("PIN"));
JSG.forBlock.led_on = b => `await api.on(${pin(b)});\n`;
JSG.forBlock.led_off = b => `await api.off(${pin(b)});\n`;
JSG.forBlock.wait_sec = b => `await api.wait((${v(b, "SECS")})${b.getFieldValue("UNIT") === "ms" ? " / 1000" : ""});\n`;
JSG.forBlock.play_tone = b => `await api.tone(${JSON.stringify(b.getFieldValue("NOTE"))}, ${pin(b)}, ${v(b, "SECS")});\n`;
JSG.forBlock.servo_move = b => `await api.servo(${pin(b)}, ${v(b, "DEG")});\n`;
JSG.forBlock.seg7_show = b => `await api.seg7(${v(b, "NUM")}, ${pin(b)});\n`;
JSG.forBlock.rgb_color = b => `await api.rgb(${["R", "G", "B"].map(n => JSON.stringify(b.getFieldValue(n))).join(", ")}, "${b.getFieldValue("COLOR")}");\n`;
JSG.forBlock.distance_cm = b => [`api.dist(${JSON.stringify(b.getFieldValue("TRIG"))}, ${JSON.stringify(b.getFieldValue("ECHO"))})`, O.FUNCTION_CALL];
JSG.forBlock.motor_on = b => `await api.on(${pin(b)});\n`;
JSG.forBlock.motor_off = b => `await api.off(${pin(b)});\n`;
JSG.forBlock.switch_on = b => [`api.btn(${pin(b)})`, O.FUNCTION_CALL];
JSG.forBlock.button_pressed = b => [`api.btn(${pin(b)})`, O.FUNCTION_CALL];
JSG.forBlock.is_dark = b => [`api.dark(${JSON.stringify(b.getFieldValue("SENSOR"))})`, O.FUNCTION_CALL];
JSG.forBlock.pot_level = b => [`api.light(${JSON.stringify(b.getFieldValue("SENSOR"))})`, O.FUNCTION_CALL];
JSG.forBlock.light_level = b => [`api.light(${JSON.stringify(b.getFieldValue("SENSOR"))})`, O.FUNCTION_CALL];
JSG.forBlock.serial_print = b => `await api.print(${v(b, "VALUE", "''")});\n`;
JSG.forBlock.led_toggle = b => `await api.toggle(${pin(b)});\n`;
JSG.forBlock.led_set = b => `await api.set(${pin(b)}, ${v(b, "STATE", "false")});\n`;
JSG.forBlock.wait_ms = b => `await api.wait((${v(b, "MS")}) / 1000);\n`;
JSG.forBlock.play_freq = b => `await api.toneHz(${v(b, "HZ", "440")}, ${pin(b)}, ${v(b, "SECS")});\n`;
JSG.forBlock.arduino_setup = () => "";
JSG.forBlock.arduino_loop = () => "";

const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
function compileProgram(ws) {
  JSG.init(ws);
  const hat = t => ws.getTopBlocks(false).find(b => b.type === t);
  const s = hat("arduino_setup") ? JSG.statementToCode(hat("arduino_setup"), "DO") : "";
  const l = hat("arduino_loop") ? JSG.statementToCode(hat("arduino_loop"), "DO") : "";
  const body = JSG.finish(`${s}\nwhile (!api.stopped()) {\n${l}await api.tick();\n}\n`);
  return { fn: new AsyncFn("api", body), empty: !s.trim() && !l.trim() };
}

/* ---------- Bloques → código Arduino (C++) ---------- */
function arduinoCode(ws) {
  const varsList = ws.getAllVariables();
  const outs = new Set(), ins = new Set(), servos = new Set();
  let serial = false, sonar = false, seg7 = false;
  const name = b => ws.getVariableById(b.getFieldValue("VAR"))?.name || "x";
  const OPS = { EQ: "==", NEQ: "!=", LT: "<", LTE: "<=", GT: ">", GTE: ">=", ADD: "+", MINUS: "-", MULTIPLY: "*", DIVIDE: "/", POWER: "^", AND: "&&", OR: "||" };
  const ex = (b, inp) => { const c = b?.getInputTargetBlock(inp); return c ? expr(c) : "0"; };
  function expr(b) {
    switch (b.type) {
      case "math_number": return String(b.getFieldValue("NUM"));
      case "text": return JSON.stringify(b.getFieldValue("TEXT"));
      case "text_join": { const parts = []; for (let i = 0; b.getInput("ADD" + i); i++) parts.push(`String(${ex(b, "ADD" + i)})`); return parts.join(" + ") || '""'; }
      case "variables_get": return name(b);
      case "logic_boolean": return b.getFieldValue("BOOL") === "TRUE" ? "true" : "false";
      case "distance_cm": { const tr = b.getFieldValue("TRIG"), ec = b.getFieldValue("ECHO"); outs.add(tr); ins.add(ec); sonar = true; return `medirDistancia(${tr}, ${ec})`; }
      case "switch_on": case "button_pressed": { const p = b.getFieldValue("PIN"); ins.add(p); return `digitalRead(${p}) == HIGH`; }
      case "is_dark": return `analogRead(${b.getFieldValue("SENSOR")}) < 400`;
      case "pot_level": case "light_level": return `analogRead(${b.getFieldValue("SENSOR")})`;
      case "logic_compare": case "math_arithmetic": case "logic_operation": return `(${ex(b, "A")} ${OPS[b.getFieldValue("OP")]} ${ex(b, "B")})`;
      case "logic_negate": return `!(${ex(b, "BOOL")})`;
      case "math_random_int": return `random(${ex(b, "FROM")}, ${ex(b, "TO")} + 1)`;
      case "math_modulo": return `(${ex(b, "DIVIDEND")} % ${ex(b, "DIVISOR")})`;
      case "math_round": { const op = b.getFieldValue("OP"); return `${op === "ROUNDUP" ? "ceil" : op === "ROUNDDOWN" ? "floor" : "round"}(${ex(b, "NUM")})`; }
      default: return "0";
    }
  }
  const ind = n => "  ".repeat(n);
  const stmts = (b, n) => { let o = ""; for (; b; b = b.getNextBlock()) o += stmt(b, n); return o; };
  function stmt(b, n) {
    const i = ind(n), sub = inp => stmts(b.getInputTargetBlock(inp), n + 1), p = b.getField("PIN") ? b.getFieldValue("PIN") : null;
    switch (b.type) {
      case "led_on": outs.add(p); return `${i}digitalWrite(${p}, HIGH);   // encender\n`;
      case "seg7_show": { const p0 = +b.getFieldValue("PIN"); for (let k = 0; k < 7; k++) outs.add(String(p0 + k)); seg7 = true; return `${i}mostrarDigito(${ex(b, "NUM")}, ${p0});\n`; }
      case "rgb_color": { const pr = ["R", "G", "B"].map(n => b.getFieldValue(n)), bits = RGB_BITS[b.getFieldValue("COLOR")]; pr.forEach(x => outs.add(x)); return pr.map((x, k) => `${i}digitalWrite(${x}, ${bits[k] === "1" ? "HIGH" : "LOW"});   // ${"RGB"[k]}\n`).join(""); }
      case "motor_on": outs.add(p); return `${i}digitalWrite(${p}, HIGH);   // motor encendido\n`;
      case "motor_off": outs.add(p); return `${i}digitalWrite(${p}, LOW);    // motor apagado\n`;
      case "led_off": outs.add(p); return `${i}digitalWrite(${p}, LOW);    // apagar\n`;
      case "wait_sec": { const s = ex(b, "SECS"); if (b.getFieldValue("UNIT") === "ms") return `${i}delay(${s});\n`; return `${i}delay(${/^[\d.]+$/.test(s) ? Math.round(s * 1000) : s + " * 1000"});\n`; }
      case "play_tone": { const s = ex(b, "SECS"), ms = /^[\d.]+$/.test(s) ? Math.round(s * 1000) : s + " * 1000"; outs.add(p); return `${i}tone(${p}, ${NOTES[b.getFieldValue("NOTE")]}, ${ms});  // ${b.getFieldValue("NOTE")}\n${i}delay(${ms});\n`; }
      case "servo_move": servos.add(p); return `${i}servo${p}.write(${ex(b, "DEG")});\n`;
      case "serial_print": serial = true; return `${i}Serial.println(${ex(b, "VALUE")});\n`;
      case "led_toggle": outs.add(p); return `${i}digitalWrite(${p}, !digitalRead(${p}));   // cambiar\n`;
      case "led_set": outs.add(p); return `${i}digitalWrite(${p}, ${ex(b, "STATE")} ? HIGH : LOW);\n`;
      case "wait_ms": return `${i}delay(${ex(b, "MS")});\n`;
      case "play_freq": { const s = ex(b, "SECS"), ms = /^[\d.]+$/.test(s) ? Math.round(s * 1000) : s + " * 1000"; outs.add(p); return `${i}tone(${p}, ${ex(b, "HZ")}, ${ms});\n${i}delay(${ms});\n`; }
      case "controls_whileUntil": { const c = ex(b, "BOOL"); return `${i}while (${b.getFieldValue("MODE") === "UNTIL" ? `!(${c})` : c}) {\n${sub("DO")}${i}}\n`; }
      case "controls_for": { const n = name(b); return `${i}for (${n} = ${ex(b, "FROM")}; ${n} <= ${ex(b, "TO")}; ${n} += ${ex(b, "BY")}) {\n${sub("DO")}${i}}\n`; }
      case "controls_repeat_ext": return `${i}for (int i = 0; i < ${ex(b, "TIMES")}; i++) {\n${sub("DO")}${i}}\n`;
      case "controls_if": {
        let k = 0, s = "";
        while (b.getInput("IF" + k)) { s += `${k ? " else if" : i + "if"} (${ex(b, "IF" + k)}) {\n${sub("DO" + k)}${i}}`; k++; }
        if (b.getInput("ELSE")) s += ` else {\n${sub("ELSE")}${i}}`;
        return s + "\n";
      }
      case "variables_set": return `${i}${name(b)} = ${ex(b, "VALUE")};\n`;
      case "math_change": return `${i}${name(b)} = ${name(b)} + ${ex(b, "DELTA")};\n`;
      default: return "";
    }
  }
  const hat = t => ws.getTopBlocks(false).find(b => b.type === t);
  const setupBody = stmts(hat("arduino_setup")?.getInputTargetBlock("DO"), 1);
  const loopBody = stmts(hat("arduino_loop")?.getInputTargetBlock("DO"), 1);
  const intOnly = id => ws.getAllBlocks(false).filter(b => (b.type === "variables_set" || b.type === "math_change") && b.getFieldValue("VAR") === id)
    .every(b => { const c = b.getInputTargetBlock(b.type === "math_change" ? "DELTA" : "VALUE"); return !c || c.type !== "math_number" || Number.isInteger(+c.getFieldValue("NUM")); });
  let head = servos.size ? `#include <Servo.h>\n${[...servos].map(p => `Servo servo${p};`).join("\n")}\n` : "";
  if (seg7) head += "const byte DIGITOS[10] = {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F};   // rayitas de cada número\n\nvoid mostrarDigito(int n, int primerPin) {\n  for (int i = 0; i < 7; i++) {\n    digitalWrite(primerPin + i, (DIGITOS[n] >> i) & 1);\n  }\n}\n\n";
  if (sonar) head += "long medirDistancia(int trig, int eco) {   // centímetros\n  digitalWrite(trig, LOW);\n  delayMicroseconds(2);\n  digitalWrite(trig, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(trig, LOW);\n  return pulseIn(eco, HIGH) * 0.034 / 2;\n}\n";
  if (varsList.length) head += varsList.map(x => `${intOnly(x.getId()) ? "int" : "float"} ${x.name} = 0;   // variable`).join("\n") + "\n";
  const modes = [...(serial ? ["  Serial.begin(9600);"] : []), ...[...outs].map(p => `  pinMode(${p}, OUTPUT);`), ...[...ins].map(p => `  pinMode(${p}, INPUT);`), ...[...servos].map(p => `  servo${p}.attach(${p});`)].join("\n");
  return `${head}${head ? "\n" : ""}void setup() {\n${modes}${modes ? "\n" : ""}${setupBody}}\n\nvoid loop() {\n${loopBody}}\n`;
}

/* ---------- Código Arduino (C++) → JS ejecutable ---------- */
function transpileArduino(src) {
  // Como el compilador de Arduino: cada orden debe terminar en ;
  const lines = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " ")).split("\n").map(l => l.replace(/\/\/.*$/, "").trim());
  lines.forEach((l, i) => {
    const nextChar = lines.slice(i + 1).find(x => x)?.[0];
    if (/[\w)\]"']$/.test(l) && !/^(#|if\b|else\b|for\b|while\b|switch\b|do\b)/.test(l) && !/^(void|int|float|long|bool|boolean|byte|double)\s+\w+\s*\([^)]*\)$/.test(l) && nextChar !== "{" && nextChar !== ")" && !/[,(]$/.test(l))
      throw new Error(`Falta un punto y coma ; al final de la línea ${i + 1}:  ${l}`);
  });
  let s = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  const strings = [];
  s = s.replace(/"(?:[^"\\]|\\.)*"/g, m => { strings.push(m); return `__STR${strings.length - 1}__`; });
  s = s.replace(/#include\s*<[^>]*>/g, "");
  s = s.replace(/^[ \t]*#define[ \t]+(\w+)[ \t]+(.+)$/gm, "const $1 = $2;"); // #define NOMBRE valor
  s = s.replace(/\bServo\s+(\w+)\s*;/g, "let $1 = api.newServo();");
  const fns = [];
  s = s.replace(/\b(?:void|int|float|long|bool|boolean|byte|double)\s+(\w+)\s*\(([^)]*)\)\s*\{/g, (m, n, args) => { fns.push(n); return `async function ${n}(${args.replace(/\b(?:const|unsigned|int|float|long|bool|boolean|byte|double|String|char)\s+/g, "")}) {`; });
  s = s.replace(/\b(?:const\s+)?(?:unsigned\s+long|unsigned\s+int|unsigned|int|float|long|bool|boolean|byte|double|String|char)\s+(?=[A-Za-z_])/g, "let ");
  s = s.replace(/let\s+(\w+)\s*\[\s*\d*\s*\]\s*=\s*\{([^}]*)\}/g, "let $1 = [$2]");
  s = s.replace(/\bSerial\s*\.\s*(begin|println|print)\s*\(/g, "await api.serial_$1(");
  s = s.replace(/\b(pinMode|digitalWrite|delay|delayMicroseconds|tone|noTone|analogRead|digitalRead|analogWrite|pulseIn)\s*\(/g, "await api.$1(");
  s = s.replace(/\b(random|map|millis|constrain)\s*\(/g, "api.$1(").replace(/\b(abs|min|max)\s*\(/g, "Math.$1(");
  s = s.replace(/(\w+)\s*\.\s*(attach|write)\s*\(/g, "await $1.$2(");
  fns.filter(n => n !== "setup" && n !== "loop").forEach(n => { s = s.replace(new RegExp(`(?<!function )\\b${n}\\s*\\(`, "g"), `await ${n}(`); });
  s = s.replace(/\b(for|while)\s*(\([^{]*\))\s*\{/g, "$1 $2 { await api.tick();");
  s = s.replace(/__STR(\d+)__/g, (m, i) => strings[i]);
  if (!/async function setup\s*\(/.test(s)) throw new Error("Falta void setup() { }");
  if (!/async function loop\s*\(/.test(s)) throw new Error("Falta void loop() { }");
  const prelude = "const HIGH = 1, LOW = 0, OUTPUT = 'OUTPUT', INPUT = 'INPUT', INPUT_PULLUP = 'INPUT_PULLUP', LED_BUILTIN = 13, A0 = 'A0', A1 = 'A1', A2 = 'A2', A3 = 'A3', A4 = 'A4', A5 = 'A5';\n";
  const body = `${prelude}${s}\nawait setup();\nwhile (!api.stopped()) { await loop(); await api.tick(); }\n`;
  try { return new AsyncFn("api", body); }
  catch (e) { throw new Error("El código tiene un error de escritura. Revisa que no falte un ; o una llave } y que los ( ) estén completos."); }
}
