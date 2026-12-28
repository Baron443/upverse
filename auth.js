import { supabase } from "./supabase.js";

const $ = (selector) => document.querySelector(selector);
const authModal = $("#authModal");
const authStatus = $("#authStatus");
const authOpenButton = $("#authOpenButton");
let emailMode = "signup";
let pendingPhone = "";
let currentUser = null;
let profileBusy = false;
let profileComplete = false;

function status(message = "", isError = false) {
  authStatus.textContent = message;
  authStatus.classList.toggle("error", isError);
}
function showPanel(name) {
  ["authChoices", "profileSetup", "authSignedIn"].forEach((id) => {
    const panel = document.getElementById(id);
    if (panel) panel.hidden = id !== name;
  });
  status("");
}
function openAuth() {
  authModal.classList.add("open");
  authModal.setAttribute("aria-hidden", "false");
  if (currentUser) refreshProfile();
  else showPanel("authChoices");
}
function closeAuth() {
  if (currentUser && !profileComplete) {
    status("Choisis ton pseudo pour terminer la création de ton compte.", true);
    return;
  }
  authModal.classList.remove("open");
  authModal.setAttribute("aria-hidden", "true");
}
function redirectUrl() {
  return new URL("./", window.location.href).href;
}
function updateNav(username) {
  authOpenButton.textContent = username ? "@" + username : "Connexion / Inscription";
}
function initials(value) {
  return (value || "U").trim().slice(0, 2).toUpperCase();
}
function showSignedIn(username, avatarUrl) {
  showPanel("authSignedIn");
  $("#authWelcome").textContent = "Connecté en tant que @" + username;
  const avatar = $("#authCurrentAvatar");
  avatar.textContent = initials(username);
  if (avatarUrl) {
    avatar.style.backgroundImage = 'url("' + avatarUrl + '")';
    avatar.classList.add("has-image");
  } else {
    avatar.style.backgroundImage = "";
    avatar.classList.remove("has-image");
  }
  updateNav(username);
}
async function refreshProfile() {
  if (!currentUser || profileBusy) return;
  profileBusy = true;
  try {
    const { data, error } = await supabase.from("profiles")
      .select("username, avatar_url").eq("id", currentUser.id).single();
    if (error) throw error;
    if (!data.username) {
      profileComplete = false;
      authModal.classList.add("open");
      authModal.setAttribute("aria-hidden", "false");
      showPanel("profileSetup");
      updateNav("Finaliser");
    } else {
      profileComplete = true;
      showSignedIn(data.username, data.avatar_url);
      if (!window.location.pathname.endsWith("/app.html")) window.location.replace(new URL("./app.html", window.location.href).href);
    }
  } catch (error) {
    profileComplete = false;
    console.error("UlimVerse profile:", error);
    showPanel("profileSetup");
    updateNav("Finaliser");
    status("Compte connecté, mais profil non chargé. Réessaie.", true);
  } finally {
    profileBusy = false;
  }
}
async function handleAuthResult(result, successMessage) {
  const { data, error } = result;
  if (error) throw error;
  if (data.session) {
    currentUser = data.user || data.session.user;
    await refreshProfile();
  } else {
    status(successMessage || "Vérifie ta boîte de réception pour confirmer ton inscription.");
  }
}
function setEmailMode(mode) {
  emailMode = mode;
  document.querySelectorAll("[data-email-mode]").forEach((button) => {
    button.classList.toggle("active", button.dataset.emailMode === mode);
  });
  $("#emailSubmit").textContent = mode === "signup" ? "Créer mon compte" : "Me connecter";
  $("#emailPassword").autocomplete = mode === "signup" ? "new-password" : "current-password";
}
document.querySelectorAll("[data-email-mode]").forEach((button) => {
  button.addEventListener("click", () => setEmailMode(button.dataset.emailMode));
});
authOpenButton.addEventListener("click", openAuth);
$("#authClose").addEventListener("click", closeAuth);
authModal.addEventListener("click", (event) => {
  if (event.target === authModal) closeAuth();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && authModal.classList.contains("open")) closeAuth();
});

document.querySelectorAll("[data-provider]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      status("Redirection vers le fournisseur…");
      const { error } = await supabase.auth.signInWithOAuth({
        provider: button.dataset.provider,
        options: { redirectTo: redirectUrl() }
      });
      if (error) throw error;
    } catch (error) {
      status(error.message || "Connexion sociale indisponible. Vérifie le fournisseur dans Supabase.", true);
    }
  });
});

$("#emailForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = $("#emailAddress").value.trim();
  const password = $("#emailPassword").value;
  const submit = $("#emailSubmit");
  submit.disabled = true;
  try {
    status(emailMode === "signup" ? "Création du compte…" : "Connexion…");
    if (emailMode === "signup") {
      await handleAuthResult(
        await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectUrl() } }),
        "Compte créé. Consulte ton e-mail pour confirmer l'adresse, puis reviens sur UlimVerse."
      );
    } else {
      await handleAuthResult(await supabase.auth.signInWithPassword({ email, password }), "Connexion effectuée.");
    }
  } catch (error) {
    status(error.message || "Une erreur est survenue.", true);
  } finally {
    submit.disabled = false;
  }
});

$("#phoneRequest").addEventListener("click", async () => {
  const phone = $("#phoneNumber").value.trim();
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    status("Entre un numéro au format international, par exemple +24206XXXXXXX.", true);
    return;
  }
  const button = $("#phoneRequest");
  button.disabled = true;
  try {
    status("Envoi du code SMS…");
    const { error } = await supabase.auth.signInWithOtp({ phone, options: { shouldCreateUser: emailMode === "signup" } });
    if (error) throw error;
    pendingPhone = phone;
    $("#phoneCodeRow").hidden = false;
    status("Code envoyé. Saisis le code reçu par SMS.");
  } catch (error) {
    status(error.message || "Impossible d'envoyer le SMS. Vérifie que Phone Auth est activé et qu'un fournisseur SMS valide est configuré dans Supabase.", true);
  } finally {
    button.disabled = false;
  }
});
$("#phoneVerify").addEventListener("click", async () => {
  const token = $("#phoneCode").value.trim();
  if (!pendingPhone || !/^\d{4,8}$/.test(token)) {
    status("Saisis le code SMS à 6 chiffres reçu sur ton téléphone.", true);
    return;
  }
  try {
    status("Vérification du numéro…");
    await handleAuthResult(
      await supabase.auth.verifyOtp({ phone: pendingPhone, token, type: "sms" }),
      "Numéro vérifié."
    );
  } catch (error) {
    status(error.message || "Code invalide ou expiré.", true);
  }
});

$("#profileForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return;
  const username = $("#profileUsername").value.trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    status("Le pseudo doit contenir 3 à 20 caractères : lettres, chiffres ou tiret bas.", true);
    return;
  }
  const button = $("#profileSave");
  button.disabled = true;
  try {
    status("Vérification de la disponibilité du pseudo…");
    const { data: available, error: availabilityError } = await supabase.rpc("username_available", { candidate: username });
    if (availabilityError) throw availabilityError;
    if (!available) throw new Error("Ce pseudo est déjà utilisé. Choisis-en un autre.");
    let avatarUrl = null;
    const file = $("#avatarFile").files[0];
    if (file) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Format accepté : JPG, PNG ou WebP.");
      if (file.size > 2 * 1024 * 1024) throw new Error("L'avatar doit faire 2 Mo maximum.");
      const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = currentUser.id + "/avatar." + extension;
      const { error: uploadError } = await supabase.storage.from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type, cacheControl: "3600" });
      if (uploadError) throw uploadError;
      avatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    }
    const displayName = $("#profileDisplayName")?.value.trim() || username;
    const updates = { username, display_name: displayName };
    if (avatarUrl) updates.avatar_url = avatarUrl;
    const { error } = await supabase.from("profiles").update(updates).eq("id", currentUser.id);
    if (error) {
      if (error.code === "23505") throw new Error("Ce pseudo est déjà utilisé. Choisis-en un autre.");
      if (error.code === "23514") throw new Error("Pseudo invalide : 3 à 20 lettres, chiffres ou tirets bas.");
      throw error;
    }
    await refreshProfile();
  } catch (error) {
    status(error.message || "Impossible d'enregistrer le profil.", true);
  } finally {
    button.disabled = false;
  }
});
$("#avatarFile").addEventListener("change", () => {
  const file = $("#avatarFile").files[0];
  if (!file) return;
  const preview = $("#avatarPreview");
  preview.textContent = "";
  preview.style.backgroundImage = 'url("' + URL.createObjectURL(file) + '")';
  preview.classList.add("has-image");
});
$("#authLogout").addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) status(error.message, true);
  else {
    currentUser = null;
    profileComplete = false;
    updateNav("");
    if (window.location.pathname.endsWith("/app.html")) window.location.replace(new URL("./", window.location.href).href);
    showPanel("authChoices");
    status("Tu es déconnecté.");
  }
});

supabase.auth.onAuthStateChange((_event, session) => {
  currentUser = session?.user || null;
  if (currentUser) window.setTimeout(() => refreshProfile(), 0);
  else updateNav("");
});

const { data: initialSession } = await supabase.auth.getSession();
currentUser = initialSession.session?.user || null;
if (currentUser) await refreshProfile();
else updateNav("");
setEmailMode("signup");
