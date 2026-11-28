// Bloques personalizados (Blockly), generador JS ejecutable y traductor a código Arduino
const COLORS = { hat: "#22313F", led: "#3FAE49", sound: "#E5559A", motion: "#3B7DD8", sensor: "#F29E26", loop: "#8E6CEF", logic: "#00A3AD", math: "#5C6BC0", vars: "#FF6B57" };
const NOTE_OPTS = Object.keys(NOTES).map(n => [n, n]);
const ANALOG_OPTS = ANALOG.map(a => [a, a]);

Blockly.defineBlocksWithJsonArray([
  { type: "arduino_setup", message0: "⚡ Al iniciar %1 %2", args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }], colour: COLORS.hat, tooltip: "Se hace una sola vez al empezar", deletable: false },
  { type: "arduino_loop", message0: "🔁 Repetir siempre %1 %2", args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }], colour: COLORS.hat, tooltip: "Se repite sin parar", deletable: false },
  { type: "led_on", message0: "💡 encender LED pin %1", args0: [{ type: "input_value", name: "PIN", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.led },
  { type: "led_off", message0: "🌑 apagar LED pin %1", args0: [{ type: "input_value", name: "PIN", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.led },
  { type: "wait_sec", message0: "⏳ esperar %1 segundos", args0: [{ type: "input_value", name: "SECS", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.loop },
  { type: "play_tone", message0: "🎵 sonar %1 en pin %2 por %3 seg", args0: [{ type: "field_dropdown", name: "NOTE", options: NOTE_OPTS }, { type: "input_value", name: "PIN", check: "Number" }, { type: "input_value", name: "SECS", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.sound },
  { type: "servo_move", message0: "🦾 mover servo pin %1 a %2 grados", args0: [{ type: "input_value", name: "PIN", check: "Number" }, { type: "input_value", name: "DEG", check: "Number" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: COLORS.motion },
  { type: "button_pressed", message0: "🔘 botón pin %1 presionado", args0: [{ type: "input_value", name: "PIN", check: "Number" }], inputsInline: true, output: "Boolean", colour: COLORS.sensor },
  { type: "is_dark", message0: "🌙 está oscuro en %1", args0: [{ type: "field_dropdown", name: "SENSOR", options: ANALOG_OPTS }], output: "Boolean", colour: COLORS.sensor },
  { type: "light_level", message0: "☀️ nivel de luz en %1", args0: [{ type: "field_dropdown", name: "SENSOR", options: ANALOG_OPTS }], output: "Number", colour: COLORS.sensor },
]);

const N = n => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const TOOLBOX = {
  kind: "categoryToolbox",
  contents: [
    { kind: "category", name: "Luces", colour: COLORS.led, contents: [
      { kind: "block", type: "led_on", inputs: { PIN: N(13) } }, { kind: "block", type: "led_off", inputs: { PIN: N(13) } }] },
    { kind: "category", name: "Esperar", colour: COLORS.loop, contents: [{ kind: "block", type: "wait_sec", inputs: { SECS: N(1) } }] },
    { kind: "category", name: "Sonido", colour: COLORS.sound, contents: [{ kind: "block", type: "play_tone", inputs: { PIN: N(8), SECS: N(0.5) } }] },
    { kind: "category", name: "Motor", colour: COLORS.motion, contents: [{ kind: "block", type: "servo_move", inputs: { PIN: N(9), DEG: N(90) } }] },
    { kind: "category", name: "Sensores", colour: COLORS.sensor, contents: [
      { kind: "block", type: "button_pressed", inputs: { PIN: N(2) } }, { kind: "block", type: "is_dark" }, { kind: "block", type: "light_level" }] },
    { kind: "category", name: "Control", colour: COLORS.logic, contents: [
      { kind: "block", type: "controls_if" }, { kind: "block", type: "controls_if", extraState: { hasElse: true } },
      { kind: "block", type: "controls_repeat_ext", inputs: { TIMES: N(3) } },
      { kind: "block", type: "logic_compare" }, { kind: "block", type: "logic_operation" }, { kind: "block", type: "logic_negate" }] },
    { kind: "category", name: "Números", colour: COLORS.math, contents: [
      { kind: "block", type: "math_number" }, { kind: "block", type: "math_arithmetic", inputs: { A: N(1), B: N(1) } },
      { kind: "block", type: "math_random_int", inputs: { FROM: N(1), TO: N(6) } }] },
    { kind: "category", name: "Variables", colour: COLORS.vars, custom: "VARIABLE" },
  ],
};

const KIDS_THEME = Blockly.Theme.defineTheme("kids", {
  base: Blockly.Themes.Classic,
  blockStyles: {
    loop_blocks: { colourPrimary: COLORS.logic }, logic_blocks: { colourPrimary: COLORS.logic },
    math_blocks: { colourPrimary: COLORS.math }, variable_blocks: { colourPrimary: COLORS.vars },
  },
  componentStyles: {
    workspaceBackgroundColour: "#FFFDF7", toolboxBackgroundColour: "#ffffff", toolboxForegroundColour: "#22313F",
    flyoutBackgroundColour: "#F1F6F8", flyoutOpacity: 1, scrollbarColour: "#c9d3da", insertionMarkerColour: "#FFC93C",
  },
  fontStyle: { family: "Nunito, sans-serif", weight: "800", size: 12 },
});

/* ---------- Generador JS ejecutable ---------- */
const JSG = javascript.javascriptGenerator;
const O = javascript.Order;
JSG.STATEMENT_PREFIX = "await api.hl(%1);\n";
JSG.INFINITE_LOOP_TRAP = "await api.tick();\n";
const v = (b, n) => JSG.valueToCode(b, n, O.NONE) || "0";
JSG.forBlock.led_on = b => `await api.on(${v(b, "PIN")});\n`;
JSG.forBlock.led_off = b => `await api.off(${v(b, "PIN")});\n`;
JSG.forBlock.wait_sec = b => `await api.wait(${v(b, "SECS")});\n`;
JSG.forBlock.play_tone = b => `await api.tone(${JSON.stringify(b.getFieldValue("NOTE"))}, ${v(b, "PIN")}, ${v(b, "SECS")});\n`;
JSG.forBlock.servo_move = b => `await api.servo(${v(b, "PIN")}, ${v(b, "DEG")});\n`;
JSG.forBlock.button_pressed = b => [`api.btn(${v(b, "PIN")})`, O.FUNCTION_CALL];
JSG.forBlock.is_dark = b => [`api.dark(${JSON.stringify(b.getFieldValue("SENSOR"))})`, O.FUNCTION_CALL];
JSG.forBlock.light_level = b => [`api.light(${JSON.stringify(b.getFieldValue("SENSOR"))})`, O.FUNCTION_CALL];
JSG.forBlock.arduino_setup = () => "";
JSG.forBlock.arduino_loop = () => "";

function compileProgram(ws) {
  JSG.init(ws);
  const hat = t => ws.getTopBlocks(false).find(b => b.type === t);
  const s = hat("arduino_setup") ? JSG.statementToCode(hat("arduino_setup"), "DO") : "";
  const l = hat("arduino_loop") ? JSG.statementToCode(hat("arduino_loop"), "DO") : "";
  const body = JSG.finish(`${s}\nwhile (!api.stopped()) {\n${l}await api.tick();\n}\n`);
  const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
  return { fn: new AsyncFn("api", body), empty: !s.trim() && !l.trim() };
}

/* ---------- Traductor a código Arduino (C++) ---------- */
function arduinoCode(ws) {
  const vars = ws.getAllVariables().map(x => x.name);
  const outs = new Set(), ins = new Set(), servos = new Set();
  const name = b => ws.getVariableById(b.getFieldValue("VAR"))?.name || "x";
  const OPS = { EQ: "==", NEQ: "!=", LT: "<", LTE: "<=", GT: ">", GTE: ">=", ADD: "+", MINUS: "-", MULTIPLY: "*", DIVIDE: "/", POWER: "^", AND: "&&", OR: "||" };
  const ex = (b, inp) => { const c = b?.getInputTargetBlock(inp); return c ? expr(c) : "0"; };
  function expr(b) {
    switch (b.type) {
      case "math_number": return String(b.getFieldValue("NUM"));
      case "variables_get": return name(b);
      case "logic_boolean": return b.getFieldValue("BOOL") === "TRUE" ? "true" : "false";
      case "button_pressed": { const p = ex(b, "PIN"); ins.add(p); return `digitalRead(${p}) == HIGH`; }
      case "is_dark": return `analogRead(${b.getFieldValue("SENSOR")}) < 400`;
      case "light_level": return `map(analogRead(${b.getFieldValue("SENSOR")}), 0, 1023, 0, 100)`;
      case "logic_compare": case "math_arithmetic": case "logic_operation": return `(${ex(b, "A")} ${OPS[b.getFieldValue("OP")]} ${ex(b, "B")})`;
      case "logic_negate": return `!(${ex(b, "BOOL")})`;
      case "math_random_int": return `random(${ex(b, "FROM")}, ${ex(b, "TO")} + 1)`;
      default: return "0";
    }
  }
  const ind = n => "  ".repeat(n);
  function stmts(b, n) {
    let out = "";
    for (; b; b = b.getNextBlock()) out += stmt(b, n);
    return out;
  }
  function stmt(b, n) {
    const i = ind(n), sub = inp => stmts(b.getInputTargetBlock(inp), n + 1);
    switch (b.type) {
      case "led_on": { const p = ex(b, "PIN"); outs.add(p); return `${i}digitalWrite(${p}, HIGH);\n`; }
      case "led_off": { const p = ex(b, "PIN"); outs.add(p); return `${i}digitalWrite(${p}, LOW);\n`; }
      case "wait_sec": return `${i}delay(${ex(b, "SECS")} * 1000);\n`;
      case "play_tone": { const p = ex(b, "PIN"), s = ex(b, "SECS"); outs.add(p); return `${i}tone(${p}, ${NOTES[b.getFieldValue("NOTE")]}, ${s} * 1000);  // ${b.getFieldValue("NOTE")}\n${i}delay(${s} * 1000);\n`; }
      case "servo_move": { const p = ex(b, "PIN"); servos.add(p); return `${i}servo${p}.write(${ex(b, "DEG")});\n`; }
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
  let head = servos.size ? `#include <Servo.h>\n${[...servos].map(p => `Servo servo${p};`).join("\n")}\n` : "";
  if (vars.length) head += vars.map(x => `float ${x} = 0;   // variable`).join("\n") + "\n";
  const modes = [...[...outs].map(p => `  pinMode(${p}, OUTPUT);`), ...[...ins].map(p => `  pinMode(${p}, INPUT);`), ...[...servos].map(p => `  servo${p}.attach(${p});`)].join("\n");
  return `${head}${head ? "\n" : ""}void setup() {\n${modes}${modes ? "\n" : ""}${setupBody}}\n\nvoid loop() {\n${loopBody}}\n`;
}
