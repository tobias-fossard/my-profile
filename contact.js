// =========================================================
// Envoi du formulaire de contact par email (via Web3Forms)
// ---------------------------------------------------------
// L'adresse de réception n'apparaît NULLE PART dans le code :
// elle est enregistrée chez Web3Forms et reliée à la clé ci-dessous.
// Cette clé peut être publique : elle ne révèle pas l'adresse.
// =========================================================
const WEB3FORMS_KEY = "COLLE_TA_CLE_ICI";
const SUBJECT = "Electif Web creation & no code app";

const form = document.getElementById("contact-form");
const note = form.querySelector(".form-note");
const submitBtn = form.querySelector('button[type="submit"]');

function show(msg, ok) {
  note.hidden = false;
  note.textContent = msg;
  note.classList.toggle("is-error", !ok);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  if (form.elements.botcheck.checked) return; // robot

  if (WEB3FORMS_KEY === "COLLE_TA_CLE_ICI") {
    show("L'envoi n'est pas encore configuré (clé Web3Forms manquante).", false);
    return;
  }

  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const message = form.elements.message.value.trim();

  submitBtn.disabled = true;
  submitBtn.textContent = "Envoi…";

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `${SUBJECT} — ${name}`, // objet : sujet + nom saisi
        from_name: name,                  // nom affiché comme expéditeur
        replyto: email,                   // « Répondre » écrit directement au visiteur
        name,
        email,
        message,
      }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    show("Merci ! Ton message a bien été envoyé.", true);
    form.reset();
  } catch (err) {
    show("Oups, l'envoi a échoué. Réessaie dans un instant.", false);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Envoyer";
  }
});
