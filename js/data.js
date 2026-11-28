// Definiciones: bloques, componentes, experimentos y tutorial
const NOTES = { Do: 262, Re: 294, Mi: 330, Fa: 349, Sol: 392, La: 440, Si: 494, "Do agudo": 523 };
const DIGITAL = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const ANALOG = ["A0", "A1", "A2", "A3", "A4", "A5"];

const BLOCKS = {
  on:    { cls: "b-on",    label: "💡 Encender LED",  params: { pin: 13 } },
  off:   { cls: "b-off",   label: "🌑 Apagar LED",    params: { pin: 13 } },
  wait:  { cls: "b-wait",  label: "⏳ Esperar",        params: { s: 1 } },
  tone:  { cls: "b-sound", label: "🎵 Sonar nota",     params: { pin: 8, note: "Do", s: 0.5 } },
  servo: { cls: "b-servo", label: "🦾 Mover servo",    params: { pin: 9, deg: 90 } },
  ifBtn: { cls: "b-if",    label: "🔘 Si botón presionado", params: { btn: 2, led: 13 } },
  ifDark:{ cls: "b-if",    label: "🌙 Si está oscuro",      params: { sensor: "A0", led: 9 } },
};

const COMPONENTS = {
  led:    { name: "LED", icon: "💡", pins: "digital" },
  button: { name: "Botón", icon: "🔘", pins: "digital" },
  buzzer: { name: "Zumbador", icon: "🔊", pins: "digital" },
  servo:  { name: "Servo", icon: "🦾", pins: "digital" },
  ldr:    { name: "Sensor de luz", icon: "☀️", pins: "analog" },
};
const LED_COLORS = { rojo: "#FF3B3B", amarillo: "#FFD21F", verde: "#2ED158", azul: "#3B8BFF", rosado: "#FF6FCF" };

const b = (type, params) => ({ type, params });
const EXPERIMENTS = [
  { id: "blink", title: "El LED que parpadea", icon: "💡", color: "#FFE3E0", stars: 1,
    goal: "Haz que el LED rojo se prenda y se apague una y otra vez, ¡como un faro!",
    steps: ["Toca la zona «Repetir siempre».", "Pon «Encender LED» en el pin 13.", "Pon «Esperar 1 segundo».", "Pon «Apagar LED» y otro «Esperar».", "¡Presiona Ejecutar!"],
    challenge: "Haz que parpadee más rápido cambiando la espera a 0.2 segundos.",
    comps: [{ type: "led", pin: 13, color: "rojo" }],
    solution: { setup: [], loop: [b("on", { pin: 13 }), b("wait", { s: 1 }), b("off", { pin: 13 }), b("wait", { s: 1 })] } },
  { id: "semaforo", title: "Semáforo", icon: "🚦", color: "#E1F5EE", stars: 2,
    goal: "Construye un semáforo de verdad: verde, amarillo y rojo, en orden.",
    steps: ["El verde está en el pin 10, el amarillo en el 11 y el rojo en el 12.", "Enciende el verde, espera 3 segundos y apágalo.", "Haz lo mismo con el amarillo (1 segundo).", "Termina con el rojo (3 segundos)."],
    challenge: "¿Puedes hacer que el amarillo parpadee 2 veces antes del rojo?",
    comps: [{ type: "led", pin: 12, color: "rojo" }, { type: "led", pin: 11, color: "amarillo" }, { type: "led", pin: 10, color: "verde" }],
    solution: { setup: [], loop: [b("on", { pin: 10 }), b("wait", { s: 3 }), b("off", { pin: 10 }), b("on", { pin: 11 }), b("wait", { s: 1 }), b("off", { pin: 11 }), b("on", { pin: 12 }), b("wait", { s: 3 }), b("off", { pin: 12 })] } },
  { id: "boton", title: "El botón mágico", icon: "🔘", color: "#FFF1CC", stars: 1,
    goal: "Cuando presiones el botón, ¡el LED se enciende! Cuando lo sueltas, se apaga.",
    steps: ["El botón está en el pin 2 y el LED en el 13.", "Pon el bloque amarillo «Si botón presionado» en «Repetir siempre».", "Ejecuta y mantén presionado el botón en la pantalla."],
    challenge: "Agrega un segundo LED que se encienda con el mismo botón.",
    comps: [{ type: "button", pin: 2 }, { type: "led", pin: 13, color: "verde" }],
    solution: { setup: [], loop: [b("ifBtn", { btn: 2, led: 13 })] } },
  { id: "alarma", title: "Alarma de bomberos", icon: "🚨", color: "#FFE3E0", stars: 2,
    goal: "Una luz roja y un sonido fuerte, ¡alerta!",
    steps: ["El zumbador está en el pin 8 y el LED en el 12.", "Enciende el LED y suena la nota La.", "Apaga el LED y espera un poquito.", "¡Repite siempre!"],
    challenge: "Alterna dos notas distintas para que suene como sirena.",
    comps: [{ type: "buzzer", pin: 8 }, { type: "led", pin: 12, color: "rojo" }],
    solution: { setup: [], loop: [b("on", { pin: 12 }), b("tone", { pin: 8, note: "La", s: 0.3 }), b("off", { pin: 12 }), b("wait", { s: 0.3 })] } },
  { id: "noche", title: "Luz nocturna", icon: "🌙", color: "#EEEDFE", stars: 2,
    goal: "Una lámpara inteligente que se prende sola cuando se hace de noche.",
    steps: ["El sensor de luz está en A0 y el LED en el pin 9.", "Usa el bloque «Si está oscuro».", "Ejecuta y toca el sol 🌞 del sensor para que sea de noche."],
    challenge: "Haz que también suene una nota cuando esté oscuro.",
    comps: [{ type: "ldr", pin: "A0" }, { type: "led", pin: 9, color: "amarillo" }],
    solution: { setup: [], loop: [b("ifDark", { sensor: "A0", led: 9 })] } },
  { id: "carrera", title: "Carrera de luces", icon: "🏁", color: "#E6F1FB", stars: 3,
    goal: "Cuatro luces que corren una detrás de otra como en una pista.",
    steps: ["Los LED están en los pines 7, 6, 5 y 4.", "Enciende uno, espera 0.2 s y apágalo.", "Sigue con el siguiente pin."],
    challenge: "Haz que la carrera vaya y vuelva (7→4 y luego 4→7).",
    comps: [{ type: "led", pin: 7, color: "rojo" }, { type: "led", pin: 6, color: "amarillo" }, { type: "led", pin: 5, color: "verde" }, { type: "led", pin: 4, color: "azul" }],
    solution: { setup: [], loop: [7, 6, 5, 4].flatMap(p => [b("on", { pin: p }), b("wait", { s: 0.2 }), b("off", { pin: p })]) } },
  { id: "melodia", title: "Mi primera melodía", icon: "🎹", color: "#FBEAF0", stars: 2,
    goal: "¡Convierte el Arduino en un piano! Toca Do, Re, Mi, Fa, Sol.",
    steps: ["El zumbador está en el pin 8.", "Pon 5 bloques «Sonar nota», uno por cada nota.", "Ponlos en «Al iniciar» para que suene solo una vez."],
    challenge: "Inventa tu propia canción con 8 notas.",
    comps: [{ type: "buzzer", pin: 8 }],
    solution: { setup: ["Do", "Re", "Mi", "Fa", "Sol"].map(n => b("tone", { pin: 8, note: n, s: 0.4 })), loop: [] } },
  { id: "servo", title: "El robot que saluda", icon: "👋", color: "#E1F5EE", stars: 3,
    goal: "Un servo es un motor que gira a un ángulo exacto. ¡Haz que salude!",
    steps: ["El servo está en el pin 9.", "Muévelo a 0°, espera medio segundo.", "Muévelo a 180°, espera medio segundo."],
    challenge: "Haz un saludo más pequeño entre 45° y 135°.",
    comps: [{ type: "servo", pin: 9 }],
    solution: { setup: [], loop: [b("servo", { pin: 9, deg: 0 }), b("wait", { s: 0.5 }), b("servo", { pin: 9, deg: 180 }), b("wait", { s: 0.5 })] } },
];

const TUTORIAL = [
  { art: "🤖", bg: "#00878F", title: "¡Hola, soy Chispi!", text: "Bienvenido al laboratorio Arduino. Aquí vas a construir inventos con luces, sonidos y motores, ¡sin cables de verdad! Te mostraré cómo funciona, paso a paso." },
  { art: "🟦", bg: "#1E5BA8", title: "Este es el Arduino UNO", text: "Es un pequeño cerebro electrónico. Tiene unos agujeritos llamados PINES con números (2, 3, 4… 13). En cada pin conectamos una cosa: un LED, un botón o un zumbador." },
  { art: "💡🔘🔊", bg: "#FFC93C", title: "Los componentes", text: "A la derecha de la placa verás los componentes. El cable de color te muestra en qué pin está conectado cada uno. Algunos los puedes tocar: el botón se presiona y el sensor de luz tiene un sol que puedes tocar para que sea de noche." },
  { art: "🧩", bg: "#8E6CEF", title: "Los bloques", text: "Para darle órdenes al Arduino usamos bloques de colores. Primero toca la zona de tu programa donde lo quieres y luego toca un bloque. Puedes cambiar los números, subir ⬆, bajar ⬇ o borrar ✖ cada bloque." },
  { art: "⚡🔁", bg: "#5BC85B", title: "Al iniciar y Repetir siempre", text: "Tu programa tiene dos partes: «Al iniciar» se hace una sola vez al comenzar, y «Repetir siempre» se repite sin parar, ¡como hace el Arduino de verdad!" },
  { art: "▶️", bg: "#FF6B57", title: "Ejecutar y Parar", text: "Presiona ▶ Ejecutar para ver tu invento funcionar. El bloque que se está haciendo brilla en amarillo. Con ■ Parar lo detienes, y con la tortuga y el conejo cambias la velocidad." },
  { art: "🧪🎨", bg: "#FF7EB6", title: "Experimentos y Mis inventos", text: "En 🧪 Experimentos tienes misiones guiadas con retos. En 🎨 Mis inventos agregas tus propios componentes, creas lo que quieras y lo guardas. ¡Ya estás listo para empezar!" },
];
