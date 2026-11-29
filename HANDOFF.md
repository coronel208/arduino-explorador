# HANDOFF
- Rama: `claude/simulador-arduino` (Claude Code)
- Hecho v2: inicio con panel, página «La tarjeta» con fotos reales (Wikimedia Commons, con créditos), laboratorio en una sola pantalla con Blockly (arrastrar, anidar, variables), botón Comprobar con simulación en tiempo virtual, 11 misiones (3 de variables, nivel 2 se abre con 4 misiones), tours pop-up obligatorios (bienvenida, tarjeta, simulador, proyecto guiado, variables).
- Publicado: https://arduino-explorador.web.app (Firebase `arduino-explorador`), repo https://github.com/coronel208/arduino-explorador rama `claude/simulador-arduino`.
- v3 (rama claude/paginas-separadas): tarjeta y componentes ilustrados (foto real solo en «La tarjeta»), 20 retos en 4 niveles (10 bloques, 10 código con CodeMirror y transpilador C++→JS), clases pop-up por tema, guía «El código», consola, estrellas ⭐ y 💙 (reto extra), selección múltiple con SHIFT, pines en lista (digitales y analógicos), Parar deshabilitado hasta Empezar.
- Login con Google (js/cloud.js, Firestore users/{uid}, reglas en firestore.rules). Explicación pines 0 y 1.
- Google Auth activo, Firestore creado y reglas desplegadas.
- Cajas de bloques por reto (CATS en blocks.js, cats en cada reto), más bloques (cambiar LED, poner LED, ms, Hz, mientras, contar, módulo, redondear), presentación de cada caja nueva (CAT_INTRO), primer experimento con Chispi que enseña todo el laboratorio, tutoriales de conectar (reto 3) y del editor (reto 11). Camino: 2 pasos. Claves de guardado: arduinoKids4.
- Falta: versión para celular; unir la rama a main.
