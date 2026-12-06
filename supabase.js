import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://dzcuxhvlhnoejvwuoeos.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_FiY2bcrMvRR2mNULF35hng_NDU6dpeM";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const lawOrder = [
  "loi-de-la-precision",
  "loi-de-la-polyvalence",
  "loi-de-l-adaptation",
  "loi-de-la-gestion-energetique",
  "loi-de-la-discipline",
  "loi-de-la-maitrise",
  "loi-de-l-equilibre"
];

function addTextElement(parent, tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value || "";
  parent.appendChild(element);
  return element;
}

function renderPublishedLaws(rows) {
  const grid = document.querySelector(".laws-grid");
  if (!grid || !rows.length) return;

  const orderedRows = [...rows].sort(
    (a, b) => lawOrder.indexOf(a.slug) - lawOrder.indexOf(b.slug)
  );

  const fragment = document.createDocumentFragment();

  orderedRows.forEach((row, index) => {
    const translation = Array.isArray(row.content_translations)
      ? row.content_translations[0]
      : row.content_translations;

    if (!translation) return;

    const article = document.createElement("article");
    article.className = "law-card";
    addTextElement(article, "div", "law-number", `${String(index + 1).padStart(2, "0")} — ${["PREMIÈRE","DEUXIÈME","TROISIÈME","QUATRIÈME","CINQUIÈME","SIXIÈME","SEPTIÈME"][index] || "LOI"} LOI`);
    addTextElement(article, "h3", "", translation.title);
    addTextElement(article, "p", "", translation.summary);

    const body = Array.isArray(translation.body) ? translation.body : [];
    body.forEach((block) => {
      if (block && typeof block.text === "string") {
        addTextElement(article, "p", "law-detail", block.text);
      }
    });

    fragment.appendChild(article);
  });

  if (fragment.childNodes.length) grid.replaceChildren(fragment);
}

async function loadPublishedLaws() {
  const { data, error } = await supabase
    .from("contents")
    .select("slug, created_at, content_translations!inner(title, summary, body, language_code)")
    .eq("content_type", "snipling_law")
    .eq("status", "published")
    .eq("content_translations.status", "published")
    .eq("content_translations.language_code", "fr")
    .order("created_at", { ascending: true });

  if (error) {
    console.warn("UPVERSE: impossible de charger les lois publiées depuis Supabase.", error.message);
    return;
  }

  if (data && data.length) {
    renderPublishedLaws(data);
    console.info(`UPVERSE: ${data.length} loi(s) chargée(s) depuis Supabase.`);
  } else {
    console.info("UPVERSE: aucune loi publiée pour le moment ; affichage du contenu de secours.");
  }
}

loadPublishedLaws();


// UPVERSE Authentication — Supabase Auth (email + password).
const authModal = document.getElementById("authModal");
const authForm = document.getElementById("authForm");
const authOpen = document.getElementById("authOpen");
const authUser = document.getElementById("authUser");
const authSignOut = document.getElementById("authSignOut");
const authTitle = document.getElementById("authTitle");
const authIntro = document.getElementById("authIntro");
const authNameWrap = document.getElementById("authNameWrap");
const authPasswordWrap = document.getElementById("authPasswordWrap");
const authConfirmWrap = document.getElementById("authConfirmWrap");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authConfirm = document.getElementById("authConfirm");
const authSubmit = document.getElementById("authSubmit");
const authSwitch = document.getElementById("authSwitch");
const authForgot = document.getElementById("authForgot");
const authMessage = document.getElementById("authMessage");
let authMode = "login";
let passwordRecovery = false;

function authRedirectUrl() {
  return window.location.origin + window.location.pathname;
}

function showAuthMessage(message, isError = false) {
  authMessage.textContent = message;
  authMessage.classList.add("show");
  authMessage.style.background = isError ? "#351b27" : "#201a30";
  authMessage.style.color = isError ? "#ffb6c8" : "#d8caff";
}

function setAuthMode(mode) {
  authMode = mode;
  authMessage.classList.remove("show");
  authForm.reset();
  const isSignup = mode === "signup";
  const isRecovery = mode === "recovery";
  authNameWrap.hidden = !isSignup;
  authConfirmWrap.hidden = !isSignup && !isRecovery;
  authPasswordWrap.hidden = mode === "reset-email";
  authForgot.hidden = mode !== "login";
  authSwitch.hidden = isRecovery || mode === "reset-email";
  authEmail.disabled = isRecovery;
  authPassword.autocomplete = isRecovery ? "new-password" : "current-password";
  if (isSignup) {
    authTitle.textContent = "Créer ton compte.";
    authIntro.textContent = "Un compte personnel pour retrouver tes favoris et suivre tes progrès.";
    authSubmit.textContent = "Créer mon compte";
    authSwitch.textContent = "J'ai déjà un compte";
  } else if (isRecovery) {
    authTitle.textContent = "Choisir un nouveau mot de passe.";
    authIntro.textContent = "Définis un nouveau mot de passe pour ton compte UPVERSE.";
    authSubmit.textContent = "Enregistrer le mot de passe";
  } else if (mode === "reset-email") {
    authTitle.textContent = "Réinitialiser le mot de passe.";
    authIntro.textContent = "Nous t'enverrons un lien de réinitialisation par e-mail.";
    authSubmit.textContent = "Envoyer le lien";
  } else {
    authTitle.textContent = "Bienvenue dans l'UPVERSE.";
    authIntro.textContent = "Connecte-toi pour retrouver ton espace personnel.";
    authSubmit.textContent = "Se connecter";
    authSwitch.textContent = "Créer un compte";
  }
}

function openAuth(mode = "login") {
  setAuthMode(mode);
  authModal.classList.add("open");
  if (mode === "recovery") authEmail.value = "";
  if (mode !== "recovery") authEmail.disabled = false;
  if (mode === "recovery") authEmail.disabled = true;
  if (mode === "recovery") authEmail.value = "";
  if (mode === "login" || mode === "signup" || mode === "reset-email") authEmail.focus();
}

function closeAuth() {
  authModal.classList.remove("open");
}

function renderAuthSession(session) {
  const user = session?.user;
  authOpen.hidden = Boolean(user);
  authUser.hidden = !user;
  authSignOut.hidden = !user;
  authUser.textContent = user?.user_metadata?.name || user?.email || "";
  authUser.title = user?.email || "";
}

authOpen?.addEventListener("click", () => openAuth("login"));
document.getElementById("authClose")?.addEventListener("click", closeAuth);
authModal?.addEventListener("click", (event) => {
  if (event.target === authModal) closeAuth();
});
authSwitch?.addEventListener("click", () => setAuthMode(authMode === "signup" ? "login" : "signup"));
authForgot?.addEventListener("click", () => setAuthMode("reset-email"));

authForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  authSubmit.disabled = true;
  authSubmit.textContent = "Patiente…";
  authMessage.classList.remove("show");
  const email = authEmail.value.trim();
  const password = authPassword.value;
  try {
    if (authMode === "signup") {
      if (password !== authConfirm.value) throw new Error("Les deux mots de passe ne correspondent pas.");
      if (password.length < 8) throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name: document.getElementById("authName").value.trim() },
          emailRedirectTo: authRedirectUrl()
        }
      });
      if (error) throw error;
      if (data.session) {
        showAuthMessage("Compte créé et connecté. Bienvenue dans l'UPVERSE.");
        closeAuth();
      } else {
        showAuthMessage("Compte créé. Vérifie ta boîte e-mail et confirme ton adresse avant de te connecter.");
        setAuthMode("login");
      }
    } else if (authMode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      showAuthMessage("Connexion réussie.");
      closeAuth();
    } else if (authMode === "reset-email") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: authRedirectUrl()
      });
      if (error) throw error;
      showAuthMessage("Si cette adresse correspond à un compte, un e-mail de réinitialisation vient d'être envoyé.");
    } else if (authMode === "recovery") {
      if (password !== authConfirm.value) throw new Error("Les deux mots de passe ne correspondent pas.");
      if (password.length < 8) throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      passwordRecovery = false;
      showAuthMessage("Mot de passe mis à jour. Tu peux maintenant utiliser ton nouveau mot de passe.");
      closeAuth();
    }
  } catch (error) {
    showAuthMessage(error.message || "Une erreur est survenue. Réessaie.", true);
  } finally {
    authSubmit.disabled = false;
    authSubmit.textContent = authMode === "signup" ? "Créer mon compte" : authMode === "reset-email" ? "Envoyer le lien" : authMode === "recovery" ? "Enregistrer le mot de passe" : "Se connecter";
  }
});

authSignOut?.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) console.error("UPVERSE: erreur de déconnexion.", error.message);
});

supabase.auth.onAuthStateChange((event, session) => {
  renderAuthSession(session);
  if (event === "PASSWORD_RECOVERY") {
    passwordRecovery = true;
    openAuth("recovery");
  }
});

supabase.auth.getSession().then(({ data, error }) => {
  if (error) console.warn("UPVERSE: impossible de restaurer la session.", error.message);
  renderAuthSession(data?.session || null);
});

// Expose only the safe client-side session helpers needed by future UPVERSE modules.
window.UPVERSE_AUTH = {
  getUser: async () => (await supabase.auth.getUser()).data.user,
  getSession: async () => (await supabase.auth.getSession()).data.session,
  signOut: () => supabase.auth.signOut()
};
