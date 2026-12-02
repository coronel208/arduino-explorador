// Inicio de sesión con Google y progreso guardado en la nube (Firebase Auth + Firestore)
(function () {
  const config = {
    apiKey: "AIzaSyA8obcoIq4jZkJYlDiUubbnbc14rabq2xA",
    authDomain: "arduino-explorador.firebaseapp.com",
    projectId: "arduino-explorador",
    storageBucket: "arduino-explorador.firebasestorage.app",
    messagingSenderId: "279350973018",
    appId: "1:279350973018:web:7409e11639690124927e63",
  };
  if (!window.firebase) return;
  firebase.initializeApp(config);
  const auth = firebase.auth(), db = firebase.firestore();
  const PREFIX = "arduinoKids4.";
  const btn = document.getElementById("authBtn");
  let user = null, saveT = null, syncing = false;

  const snapshot = () => {
    const o = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PREFIX)) o[k.slice(PREFIX.length)] = localStorage.getItem(k); }
    return o;
  };
  const parse = v => { try { return JSON.parse(v); } catch { return null; } };
  function merge(cloud) {
    const local = snapshot();
    Object.entries(cloud || {}).forEach(([k, v]) => {
      if (k === "stars") { const a = parse(local[k]) || {}, b = parse(v) || {}; Object.entries(b).forEach(([id, s]) => a[id] = { ...(a[id] || {}), ...s }); v = JSON.stringify(a); }
      else if (k === "tours") v = JSON.stringify([...new Set([...(parse(local[k]) || []), ...(parse(v) || [])])]);
      localStorage.setItem(PREFIX + k, v);
    });
  }
  async function save() {
    if (!user || syncing) return;
    try { await db.collection("users").doc(user.uid).set({ data: snapshot(), updatedAt: firebase.firestore.FieldValue.serverTimestamp() }); }
    catch (e) { console.warn("No se pudo guardar en la nube", e); }
  }
  window.onStoreChange = () => { if (!user) return; clearTimeout(saveT); saveT = setTimeout(save, 1500); };

  function paint() {
    btn.innerHTML = user ? `${user.photoURL ? `<img src="${user.photoURL}" alt="">` : "👤"}<span>${(user.displayName || "Mi cuenta").split(" ")[0]}</span>` : `<b class="g-logo">G</b><span>Entrar</span>`;
    btn.title = user ? "Tu progreso se guarda en tu cuenta. Toca para salir." : "Entra con Google para guardar tu progreso";
  }
  btn.onclick = async () => {
    if (!user) {
      const p = new firebase.auth.GoogleAuthProvider();
      try { await auth.signInWithPopup(p); }
      catch (e) {
        if (e.code === "auth/popup-blocked") return auth.signInWithRedirect(p);
        if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") toast("No se pudo entrar con Google. Intenta de nuevo.");
      }
      return;
    }
    modal("👤 " + (user.displayName || "Tu cuenta"), `<p class="big-p">Tu progreso (⭐, 💙, retos e inventos) se guarda en tu cuenta de Google y lo puedes seguir en otro computador.</p><p class="big-p">Si sales, borraremos el progreso de este computador para que otra persona empiece desde cero. En tu cuenta queda guardado.</p>`,
      [["🔄 Reiniciar mi progreso", "yellow", () => modal("🔄 ¿Empezar desde cero?", "<p class='big-p'>Se borrarán TODAS tus estrellas, retos, tutoriales vistos e inventos, en este computador y en tu cuenta. No se puede deshacer.</p>", [["Sí, borrar todo", "stop", async () => {
        await db.collection("users").doc(user.uid).delete().catch(() => {});
        Object.keys(snapshot()).forEach(k => localStorage.removeItem(PREFIX + k)); location.reload(); }]])],
       ["Salir de la cuenta", "stop", async () => { await save(); await auth.signOut(); Object.keys(snapshot()).forEach(k => localStorage.removeItem(PREFIX + k)); location.reload(); }]]);
  };
  auth.onAuthStateChanged(async u => {
    user = u; paint();
    if (!u) { if (!Object.keys(parse(localStorage.getItem(PREFIX + "stars")) || {}).length) setTimeout(() => window.toast?.("☁️ ¿Ya tenías progreso? Toca «Entrar» arriba y entra con la misma cuenta de Google para recuperarlo."), 1500); return; }
    syncing = true;
    try {
      const doc = await db.collection("users").doc(u.uid).get();
      if (doc.exists) merge(doc.data().data);
      syncing = false; await save();
      window.refreshAfterSync?.();
      toast(`¡Hola, ${(u.displayName || "inventor").split(" ")[0]}! Tu progreso está guardado ☁️`);
    } catch (e) { syncing = false; console.warn(e); toast("Entraste, pero no se pudo cargar tu progreso de la nube."); }
  });
  paint();
})();
