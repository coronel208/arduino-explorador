// Bloques personalizados (Blockly), generador ejecutable y traductor a código Arduino
const COLORS = { hat: "#22313F", led: "#3FAE49", wait: "#8E6CEF", sound: "#E5559A", motion: "#3B7DD8", sensor: "#F29E26", logic: "#00A3AD", math: "#5C6BC0", vars: "#FF6B57", serial: "#7A5C3E" };
const NOTE_OPTS = Object.keys(NOTES).map(n => [n, n]);
const PIN_OPTS = ALL_PINS.map(p => [p, p]);
const ANALOG_OPTS = ANALOG.map(a => [a, a]);
const pinField = { type: "field_dropdown", name: "PIN", options: PIN_OPTS };

Blockly.defineBlocksWithJsonArray([
  { type: "arduino_setup", message0: "⚡ Al iniciar %1 %2", args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }], colour: COLORS.hat, tooltip: "Se hace una sola vez al empezar (setup)", deletable: false },
  { type: "arduino_loop", message0: "🔁 Repetir siempre %1 %2", args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }], colour: COLORS.hat, tooltip: "Se repite sin parar (loop)", deletable: false },
  { type: "led_on", message0: "💡 encender LED pin %1", args0: [pinField], previousStatement: null, nextStatement: null, colour: COLORS.led },
  { type: "led_off", message0: "🌑 apagar LED pin %1", args0: [pinField], previousStatement: null, nextStatement: null, colour: COLORS.led },
  { type: "wait_sec", message0: "⏳ esperar %1 segundos", args0: [{ type: "input_value", name: "SECS", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.wait },
  { type: "play_tone", message0: "🎵 sonar %1 en pin %2 por %3 seg", args0: [{ type: "field_dropdown", name: "NOTE", options: NOTE_OPTS }, pinField, { type: "input_value", name: "SECS", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.sound },
  { type: "servo_move", message0: "🦾 mover servo pin %1 a %2 grados", args0: [pinField, { type: "input_value", name: "DEG", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.motion },
  { type: "button_pressed", message0: "🔘 botón pin %1 presionado", args0: [pinField], output: "Boolean", colour: COLORS.sensor },
  { type: "is_dark", message0: "🌙 está oscuro en %1", args0: [{ type: "field_dropdown", name: "SENSOR", options: ANALOG_OPTS }], output: "Boolean", colour: COLORS.sensor },
  { type: "light_level", message0: "☀️ nivel de luz en %1", args0: [{ type: "field_dropdown", name: "SENSOR", options: ANALOG_OPTS }], output: "Number", colour: COLORS.sensor },
  { type: "serial_print", message0: "🖥️ escribir en consola %1", args0: [{ type: "input_value", name: "VALUE" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.serial },
]);

const N = n => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const cat = (name, key, colour, contents, extra = {}) => ({ kind: "category", name, colour, cssconfig: { row: "blocklyTreeRow cat-row", icon: "cat-ic cat-" + key }, contents, ...extra });
const TOOLBOX = {
  kind: "categoryToolbox",
  contents: [
    cat("Luces", "luces", COLORS.led, [{ kind: "block", type: "led_on", fields: { PIN: "13" } }, { kind: "block", type: "led_off", fields: { PIN: "13" } }]),
    cat("Esperar", "esperar", COLORS.wait, [{ kind: "block", type: "wait_sec", inputs: { SECS: N(1) } }]),
    cat("Sonido", "sonido", COLORS.sound, [{ kind: "block", type: "play_tone", fields: { PIN: "8" }, inputs: { SECS: N(0.5) } }]),
    cat("Motor", "motor", COLORS.motion, [{ kind: "block", type: "servo_move", fields: { PIN: "9" }, inputs: { DEG: N(90) } }]),
    cat("Sensores", "sensores", COLORS.sensor, [{ kind: "block", type: "button_pressed", fields: { PIN: "2" } }, { kind: "block", type: "is_dark" }, { kind: "block", type: "light_level" }]),
    cat("Control", "control", COLORS.logic, [
      { kind: "block", type: "controls_repeat_ext", inputs: { TIMES: N(3) } },
      { kind: "block", type: "controls_if" }, { kind: "block", type: "controls_if", extraState: { hasElse: true } },
      { kind: "block", type: "logic_compare", inputs: { B: N(0) } }, { kind: "block", type: "logic_operation" }, { kind: "block", type: "logic_negate" }]),
    cat("Números", "numeros", COLORS.math, [
      { kind: "block", type: "math_number" }, { kind: "block", type: "math_arithmetic", inputs: { A: N(1), B: N(1) } },
      { kind: "block", type: "math_random_int", inputs: { FROM: N(1), TO: N(6) } }]),
    cat("Variables", "variables", COLORS.vars, undefined, { custom: "VARIABLE" }),
    cat("Consola", "consola", COLORS.serial, [
      { kind: "block", type: "serial_print", inputs: { VALUE: { shadow: { type: "text", fields: { TEXT: "Hola" } } } } },
      { kind: "block", type: "text" }, { kind: "block", type: "text_join" }]),
  ],
};

const KIDS_THEME = Blockly.Theme.defineTheme("kids", {
  base: Blockly.Themes.Classic,
  blockStyles: {
    loop_blocks: { colourPrimary: COLORS.logic }, logic_blocks: { colourPrimary: COLORS.logic },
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
JSG.forBlock.wait_sec = b => `await api.wait(${v(b, "SECS")});\n`;
JSG.forBlock.play_tone = b => `await api.tone(${JSON.stringify(b.getFieldValue("NOTE"))}, ${pin(b)}, ${v(b, "SECS")});\n`;
JSG.forBlock.servo_move = b => `await api.servo(${pin(b)}, ${v(b, "DEG")});\n`;
JSG.forBlock.button_pressed = b => [`api.btn(${pin(b)})`, O.FUNCTION_CALL];
JSG.forBlock.is_dark = b => [`api.dark(${JSON.stringify(b.getFieldValue("SENSOR"))})`, O.FUNCTION_CALL];
JSG.forBlock.light_level = b => [`api.light(${JSON.stringify(b.getFieldValue("SENSOR"))})`, O.FUNCTION_CALL];
JSG.forBlock.serial_print = b => `await api.print(${v(b, "VALUE", "''")});\n`;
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
  let serial = false;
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
      case "button_pressed": { const p = b.getFieldValue("PIN"); ins.add(p); return `digitalRead(${p}) == HIGH`; }
      case "is_dark": return `analogRead(${b.getFieldValue("SENSOR")}) < 400`;
      case "light_level": return `analogRead(${b.getFieldValue("SENSOR")})`;
      case "logic_compare": case "math_arithmetic": case "logic_operation": return `(${ex(b, "A")} ${OPS[b.getFieldValue("OP")]} ${ex(b, "B")})`;
      case "logic_negate": return `!(${ex(b, "BOOL")})`;
      case "math_random_int": return `random(${ex(b, "FROM")}, ${ex(b, "TO")} + 1)`;
      default: return "0";
    }
  }
  const ind = n => "  ".repeat(n);
  const stmts = (b, n) => { let o = ""; for (; b; b = b.getNextBlock()) o += stmt(b, n); return o; };
  function stmt(b, n) {
    const i = ind(n), sub = inp => stmts(b.getInputTargetBlock(inp), n + 1), p = b.getField("PIN") ? b.getFieldValue("PIN") : null;
    switch (b.type) {
      case "led_on": outs.add(p); return `${i}digitalWrite(${p}, HIGH);   // encender\n`;
      case "led_off": outs.add(p); return `${i}digitalWrite(${p}, LOW);    // apagar\n`;
      case "wait_sec": { const s = ex(b, "SECS"); return `${i}delay(${/^[\d.]+$/.test(s) ? Math.round(s * 1000) : s + " * 1000"});\n`; }
      case "play_tone": { const s = ex(b, "SECS"), ms = /^[\d.]+$/.test(s) ? Math.round(s * 1000) : s + " * 1000"; outs.add(p); return `${i}tone(${p}, ${NOTES[b.getFieldValue("NOTE")]}, ${ms});  // ${b.getFieldValue("NOTE")}\n${i}delay(${ms});\n`; }
      case "servo_move": servos.add(p); return `${i}servo${p}.write(${ex(b, "DEG")});\n`;
      case "serial_print": serial = true; return `${i}Serial.println(${ex(b, "VALUE")});\n`;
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
  s = s.replace(/\bServo\s+(\w+)\s*;/g, "let $1 = api.newServo();");
  const fns = [];
  s = s.replace(/\b(?:void|int|float|long|bool|boolean|byte|double)\s+(\w+)\s*\(([^)]*)\)\s*\{/g, (m, n, args) => { fns.push(n); return `async function ${n}(${args.replace(/\b(?:const|unsigned|int|float|long|bool|boolean|byte|double|String|char)\s+/g, "")}) {`; });
  s = s.replace(/\b(?:const\s+)?(?:unsigned\s+long|unsigned\s+int|unsigned|int|float|long|bool|boolean|byte|double|String|char)\s+(?=[A-Za-z_])/g, "let ");
  s = s.replace(/let\s+(\w+)\s*\[\s*\d*\s*\]\s*=\s*\{([^}]*)\}/g, "let $1 = [$2]");
  s = s.replace(/\bSerial\s*\.\s*(begin|println|print)\s*\(/g, "await api.serial_$1(");
  s = s.replace(/\b(pinMode|digitalWrite|delay|delayMicroseconds|tone|noTone|analogRead|digitalRead|analogWrite)\s*\(/g, "await api.$1(");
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
