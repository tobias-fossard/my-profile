// Le nom : chaque lettre s'épaissit quand la souris s'en approche
const name = document.querySelector(".big-name");
const MIN = 300, MAX = 900, RADIUS = 220;

name.querySelectorAll(".line").forEach((line) => {
  line.innerHTML = [...line.textContent]
    .map((c) => `<span class="ch" aria-hidden="true">${c}</span>`)
    .join("");
});
const letters = [...name.querySelectorAll(".ch")];

let frame = null;
function update(x, y) {
  letters.forEach((el) => {
    const r = el.getBoundingClientRect();
    const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
    const t = Math.max(0, 1 - d / RADIUS);
    el.style.setProperty("--w", Math.round(MIN + (MAX - MIN) * t * t));
  });
}

window.addEventListener("pointermove", (e) => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    update(e.clientX, e.clientY);
    frame = null;
  });
});

document.addEventListener("pointerleave", () =>
  letters.forEach((el) => el.style.setProperty("--w", MIN))
);

// =========================================================
// Bouton piège : une fausse erreur qui se multiplie
// =========================================================
const layer = document.getElementById("error-layer");
const MAX_WINDOWS = 80; // garde-fou pour ne pas faire planter le navigateur
let z = 0;
let clicks = 0;      // nombre de clics sur les boutons des fenêtres
let timers = [];     // apparitions en attente

function clearAll() {
  timers.forEach(clearTimeout);
  timers = [];
  layer.innerHTML = "";
  clicks = 0; // on peut rejouer
}

const messages = [
  "Tobias.exe a cessé de fonctionner :<br>trop de créativité détectée.",
  "Impossible de fermer cette fenêtre.<br>Elle s'est attachée à vous.",
  "Erreur 418 : je suis une théière.",
  "La typographie est trop belle.<br>Votre écran ne suit plus.",
  "Annuler ? Vraiment ?<br>Mauvaise idée.",
  "Le surligneur jaune est à court d'encre.",
  "Avez-vous essayé d'éteindre<br>puis de rallumer votre café ?",
  "Une erreur inattendue s'est produite<br>de manière tout à fait attendue.",
  "Fichier « motivation_lundi.txt » introuvable.",
  "Trop de fenêtres ouvertes.<br>Ajout d'une fenêtre pour vous prévenir.",
];

function spawn(x, y) {
  if (layer.children.length >= MAX_WINDOWS) return;

  const win = document.createElement("div");
  win.className = "err";
  win.setAttribute("role", "alertdialog");
  win.style.zIndex = ++z;
  win.innerHTML = `
    <div class="err-bar"><span>Erreur</span><button class="err-x" aria-label="Fermer">×</button></div>
    <div class="err-body">
      <div class="err-icon" aria-hidden="true">×</div>
      <p>${messages[Math.floor(Math.random() * messages.length)]}</p>
    </div>
    <div class="err-actions">
      <button class="err-ok">OK</button>
      <button class="err-cancel">Annuler</button>
    </div>`;
  layer.appendChild(win);

  // Position : centrée par défaut, sinon au hasard dans l'écran
  const w = win.offsetWidth, h = win.offsetHeight;
  const left = x ?? (innerWidth - w) / 2;
  const top = y ?? (innerHeight - h) / 2;
  win.style.left = Math.max(0, Math.min(left, innerWidth - w)) + "px";
  win.style.top = Math.max(0, Math.min(top, innerHeight - h)) + "px";

  // OK, Annuler ou × : les 2 premiers clics multiplient les fenêtres,
  // le 3e clic fait tout disparaître.
  const onButton = () => {
    clicks++;
    if (clicks >= 3) {
      clearAll();
      return;
    }
    win.remove();
    for (let i = 0; i < 5; i++) {
      timers.push(setTimeout(() => {
        spawn(
          Math.random() * (innerWidth - w),
          Math.random() * (innerHeight - h)
        );
      }, i * 180));
    }
  };
  win.querySelectorAll(".err-ok, .err-cancel, .err-x").forEach((b) => (b.onclick = onButton));

  // On peut déplacer la fenêtre par sa barre de titre
  const bar = win.querySelector(".err-bar");
  bar.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    win.style.zIndex = ++z;
    const dx = e.clientX - win.offsetLeft, dy = e.clientY - win.offsetTop;
    const move = (ev) => {
      win.style.left = ev.clientX - dx + "px";
      win.style.top = ev.clientY - dy + "px";
    };
    const up = () => removeEventListener("pointermove", move);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up, { once: true });
  });

  win.querySelector(".err-ok").focus({ preventScroll: true });
}

document.getElementById("no-click").addEventListener("click", () => {
  clearAll();
  spawn();
});

// Échap = tout fermer d'un coup (pour la soutenance 😉)
addEventListener("keydown", (e) => {
  if (e.key === "Escape") clearAll();
});
