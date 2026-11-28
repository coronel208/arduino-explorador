# Arduino Explorador
Simulador web de Arduino UNO para niños de 4° de Primaria: programación por bloques, 8 misiones guiadas, modo "Mis inventos" y tutorial inicial obligatorio.

Sin dependencias ni build: abre con cualquier servidor estático (`npx http-server`).

## Publicar en Firebase
1. Crear proyecto en https://console.firebase.google.com
2. `npm i -g firebase-tools` → `firebase login`
3. `firebase use --add` (elegir el proyecto)
4. `firebase deploy --only hosting` → URL `https://<proyecto>.web.app`
