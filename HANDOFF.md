# HANDOFF
- Rama: `claude/simulador-arduino` (Claude Code)
- Hecho v2: inicio con panel, página «La tarjeta» con fotos reales (Wikimedia Commons, con créditos), laboratorio en una sola pantalla con Blockly (arrastrar, anidar, variables), botón Comprobar con simulación en tiempo virtual, 11 misiones (3 de variables, nivel 2 se abre con 4 misiones), tours pop-up obligatorios (bienvenida, tarjeta, simulador, proyecto guiado, variables).
- Publicado: https://arduino-explorador.web.app (Firebase `arduino-explorador`), repo https://github.com/coronel208/arduino-explorador rama `claude/simulador-arduino`.
- v3 (rama claude/paginas-separadas): tarjeta y componentes ilustrados (foto real solo en «La tarjeta»), 20 retos en 4 niveles (10 bloques, 10 código con CodeMirror y transpilador C++→JS), clases pop-up por tema, guía «El código», consola, estrellas ⭐ y 💙 (reto extra), selección múltiple con SHIFT, pines en lista (digitales y analógicos), Parar deshabilitado hasta Empezar.
- Login con Google (js/cloud.js, Firestore users/{uid}, reglas en firestore.rules). Explicación pines 0 y 1.
- Google Auth activo, Firestore creado y reglas desplegadas.
- Cajas de bloques por reto (CATS en blocks.js, cats en cada reto), más bloques (cambiar LED, poner LED, ms, Hz, mientras, contar, módulo, redondear), presentación de cada caja nueva (CAT_INTRO), primer experimento con Chispi que enseña todo el laboratorio, tutoriales de conectar (reto 3) y del editor (reto 11). Camino: 2 pasos. Claves de guardado: arduinoKids4.
- Falta: versión para celular; unir la rama a main.

## v4.1 (rama claude/paginas-separadas)
- Bloque «esperar» único con unidad (segundos/milisegundos); wait_ms queda solo por compatibilidad.
- Cajas se colorean al pasar el mouse. Menú superior ocultable (⬆ Menú). Pin grande en cada componente.
- Tour: pasos con acción avanzan solos; estrella azul guiada paso a paso (@wait0/@wait1); espera a cerrar resultados.
- Tarjeta de reto al empezar cada reto sin ⭐ (qué lograr para ⭐ y 💙).
- Duplicar con SHIFT copia todos los seleccionados como pila. Modales cierran menús de Blockly abiertos.
- Comprobar reintenta con 5× tiempo si falla (esperas/notas largas). Servo: check «gira de un lado a otro» (antes chocaba con el extra).
- Pendiente: versión móvil; decidir si algún nivel deja elegir pines libremente.

## Pines libres en nivel 4 (rama claude/pines-libres)
- Retos con `free: true`: el niño elige pines; `pinMap` empareja por tipo y orden, remapea botón/oscuridad de prueba y eventos. Pendiente: merge a main.
- Rama claude/velocidad-sonido: indicador xN de velocidad, sonido mas fuerte con resume, texto "Conecta tus componentes" grande.
- Rama claude/pistas-pines: pines libres en todos los retos donde conectas (menos reto 3); tras 2 fallos, diagnose() senala el bloque/linea del error.
- Rama claude/reto-servo-leds: PROBLEMS (que lograr, sin como) reemplaza goal; boton 🎯 Reto en vez de Pasos; pines libres en todos los retos; servo animado; LEDs con brillo y rayos; iconos ciclos/decisiones.
- Ideas futuras: protoboard y laboratorio mas amplio en Mis inventos; version movil.

## Rama claude/protoboard
- Ver la solución bloquea ⭐ y 💙 de ese reto hasta tocar 🔄 (store `solSeen`).
- Protoboard: `useBB()`, `bbStatic()` en app.js. Misiones desde «Tres parpadeos» (`x.bb`), opcional en Mis inventos (botón 🔲). Clase `lesson:protoboard` (data.js), botón ❓ Protoboard.
- Botón ⛶ Agrandar (body.big-stage) y menú ☰ Más en Mis inventos.
- Pendiente: mover componentes a mano en la protoboard, versión móvil, merge a main (preguntar).
- Señales a pines sin componente ya no cuentan en Comprobar (evita 💙 falsa). Texto del botón legible y no seleccionable.
- Vista ver/editar (body.editing, setEditing): en editar el circuito va grande a la izquierda, codigo a la derecha (⌨️ abrir/cerrar), componentes y protoboard se arrastran (c.x,c.y y state.bbAt). Tour editMode.
- Siguiente fase: conexiones reales por huecos de la protoboard y cables a mano (como Tinkercad).
- js/circuit.js: cables a mano (nivel 2+ y Mis inventos). Puntos P:/H:/C:, redes con union-find (columnas, filas +/-, patas en huecos, cables). Pin del componente se deduce de los cables (c.pin), ⚠ si falta. Zoom (rueda, +/-/⤢) y paseo arrastrando el fondo. Nivel 1 sigue guiado con selector de pin. Tour 'wiring'.
- Clases por componente (lesson:comp_*), COMP_HOWTO en La tarjeta, boton ❓ por componente, pata + del LED/zumbador con doblez.
- Limpieza: protoboard (bbArt) y arrastre movidos a circuit.js; fuera showSteps, bbPos/bbSnap, useBB, PROBLEMS (metas ahora dentro de cada reto), steps sin uso, CSS duplicado (labgrid, board-wrap, blockly, selects) y secciones con nombre.
- Estructura: data.js (datos, retos, clases, tours) · blocks.js (bloques) · circuit.js (protoboard y cables) · app.js (vistas, simulador, laboratorio, tours) · cloud.js (cuentas).
- Cables en 90° (wireRoute: carriles por cable, rodean la tarjeta por la derecha); arrastrar un cable mueve su tramo principal (w.off). Seleccion de componente/protoboard (selComp) con contorno solo al seleccionar; agarre por la forma (drag-art). Zoom de rueda suave. Pines HIGH nitidos, LED apagado sin transparencia.
- Resistencia (LEGS.resistor, une sus patas; aviso warn si el LED no tiene). Colores de cable y LED al seleccionar. Etiqueta clicable (showWhy). Boton con animacion sin texto. Editar abre con codigo cerrado. Cables: tramo vertical de la derecha movible (offX).
- Evaluacion: solo se pide que funcione; las revisiones de 'como' (HOW_RE) pasan al reto extra.
- Revertido: los retos que piden ciclo/variable/for/random lo exigen para la estrella (decision del usuario).
- Cables acomodados a mano: cualquier tramo se arrastra (w.pts, v0/v1; codo corto en las puntas); boton ↺ vuelve al orden automatico.

## Clic derecho y patas en el aire (rama claude/protoboard)
- Clic derecho en cable: color, ↺ ordenar solo, borrar. En componente: qué le falta, color (LED), valor 220Ω/1kΩ/10kΩ (resistencia, solo visual), clase, borrar. En modo vista solo info.
- snapComp busca el hueco más cercano donde entren TODAS las patas (antes fallaba en silencio si una caía en el espacio sin hueco de las filas + / −).
- analyzeCirc avisa "pata en el aire" y "patas unidas entre sí" (misma columna o fila).

- Retos: ya no se mencionan pines concretos en las metas ni en las pistas (el pin lo elige el niño; solo se muestra el que conectó).

- Editor de código: modo "text/x-arduino" (comandos válidos como pinMode/digitalWrite en cyan, mal escritos sin color) y autocompletado con show-hint (al escribir o Ctrl+Espacio).

- Modo editar: panel de Piezas a la derecha (#parts, arrastrar y soltar, incluye protoboard; bbAt.off=true = sin protoboard, clic derecho la quita). Consola oculta en editar. Botón "Explicar el código" (#codeHelp). Tour wiring actualizado.

- UI: zoom a la izquierda, Chispi flotante y cerrable dentro del tablero, menu "Tutoriales" junto a Parar (sin barra inferior). Varias protoboards: bbAt.list=[{id,x,y}] (id 0 usa huecos "H:", otras "H<id>:"). Pendiente: mas componentes y nivel 4.

- Nuevo: potenciometro (pot, bloque pot_level), girar piezas 45 grados (c.rot, tecla R / clic derecho), copiar/pegar/duplicar (Ctrl+C/V/D, clic derecho), deshacer/rehacer (Ctrl+Z/Y, hist en circuit.js), miniaturas reales en el panel de piezas. Arreglo: id duplicado helpBtn. Pendiente: LED RGB, display 7 seg, ultrasonido, motor y nivel 4.

- Boton y interruptor: un clic activa, otro desactiva. Nuevos: interruptor (switch) y motor (blocks motor_on/off, switch_on, tutoriales). Supr/Retroceso borra la pieza seleccionada (deshacible). Sin contorno de seleccion en piezas. Sugerencias del editor oscuras, sin sugerir en comentarios.

- Tutoriales: menu con secciones Plataforma / Componentes / Codigo (panel lateral a la izquierda). Clase if_codigo ahora explica digitalRead y analogRead.

- Nivel 5 (Inventor de verdad): ventilador, motor_luz, perilla, dos_luces, arranque. Componentes nuevos: LED RGB (rgb) y sensor de distancia (sonar) con c.pins (IO_LEGS), bloques rgb_color/distance_cm, pulseIn simulado. Sugerencias de codigo con icono y explicacion. Falta: display de 7 segmentos.

- Cables: ruta automatica = la mas corta en angulo recto que no cruza la tarjeta; wireRoute ahora devuelve puntos de a hacia b (antes invertido y por eso los cables manuales daban vueltas). Cables manuales absurdamente largos vuelven a su ruta. Boton: se mantiene hundido solo mientras se sostiene el clic (el interruptor si cambia con cada clic).

- Codigo: nombres para pines (const int LED = 13; y #define) soportados y explicados en la clase codigo. Menu Tutoriales: cerrarlo cierra tambien el submenu.

- Display de 7 segmentos (seg7): 7 pines seguidos, bloque seg7_show, codigo con DIGITOS y mostrarDigito, tutorial comp_seg7. Sin reto de nivel que lo use (pinMap no soporta multi-pin).

- Marca: app renombrada Chispi Lab. Imagenes en img/chispi.webp (7 poses, recortes en FACES de app.js) e img/logo.webp (icono/logo, recorte en #brandLogo y favicon generado por canvas). say(msg, cara). Pendiente: usar logo horizontal en portada/compartir.

- Hosting: sitio nuevo https://chispilab.web.app (target app). arduino-explorador.web.app (target old) solo redirige. Deploy: firebase deploy --only hosting. Falta anadir chispilab.web.app a dominios autorizados de Firebase Authentication.

- Migracion de progreso: la pagina vieja (redirect/index.html) manda el localStorage a chispilab.web.app/#migrar=... y app.js lo une (estrellas, clases vistas, inventos). Cuando el usuario confirme que ya abrio el enlace viejo: firebase hosting:disable -s arduino-explorador. main es la rama predeterminada.

- Encabezado sin subtitulo; el menu superior solo se esconde dentro del laboratorio (body.in-lab); aviso para recuperar progreso con Entrar si no hay estrellas ni sesion.

## Rama claude/logo-modo-tarjeta (en main y publicada)
- Logo del encabezado y favicon salen de img/logo.webp con las esquinas transparentes (canvas, relleno desde las esquinas); .logo ya no tiene caja crema y usa un contorno blanco para verse sobre el verde.
- Mis inventos: al crear uno nuevo (startNewInvento) aparece «¿Cómo quieres programar?» con Bloques o Código; el selector del editor sigue para cambiar después.
- boardArt (app.js): tarjeta Arduino con degradados, sombra, trazos de circuito, USB/jack metálicos, chip y capacitores con volumen. Coordenadas de pines sin cambios.
- Tutoriales más explícitos (tours sim, project, connect, wiring, editor, editMode y CAT_INTRO): bloques dibujados con forma de pieza (`blockPic`, `.pz`), imágenes de arrastrar (`drag`, `stack`, `pic:"workspace"` en data.js, `tourPic` en app.js), línea «🧭 cómo se usa» (`how`) en cada caja nueva.
- Paso «Comprobar» del tutorial: la ventana de resultados ya no se oscurece y su botón Cerrar se resalta (el paso solo avanza al cerrarla).
- Tutorial Comprobar/reto azul: el paso avanza apenas se toca ✅ Comprobar (WAITS.checkedOk/blueBlink ya no esperan cerrar); paso nuevo «Tus resultados» resalta la ventana (wait: modalClosed, aviso abajo a la izquierda para no tapar Cerrar); `closeLive` cierra el panel de código al llegar a Comprobar y al reto extra; pic:"stars" explica ⭐ y 💙.

## Rama claude/panel-tutoriales (sale de claude/logo-modo-tarjeta)
- El boton Tutoriales abre un panel lateral (#tutPanel) con Chispi de asistente: saludo, 3 secciones y volver; se cierra con X, Esc o clic fuera.
