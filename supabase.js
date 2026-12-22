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
    console.warn("UlimVerse: impossible de charger les lois publiées depuis Supabase.", error.message);
    return;
  }

  if (data && data.length) {
    renderPublishedLaws(data);
    console.info(`UlimVerse: ${data.length} loi(s) chargée(s) depuis Supabase.`);
  } else {
    console.info("UlimVerse: aucune loi publiée pour le moment ; affichage du contenu de secours.");
  }
}

loadPublishedLaws();

export { supabase };
