/* Weather Advice — les films que je conseille, et ceux que tu devrais aimer.
   Site statique : data/silencio.json (exporté par Silencio) + data/edits.json (écrit par le mode éditeur).
   Tout ce que le visiteur coche reste dans son navigateur (localStorage). */
"use strict";

const IMG = "https://image.tmdb.org/t/p/";
const CLE_VUS = "wa_vus", CLE_BIENVENUE = "wa_bienvenue", CLE_JETON = "wa_jeton", CLE_DEPOT = "wa_depot";
// étiquettes proposées d'office, avec leur couleur et leur icône (modifiables dans Mode éditeur › Réglages)
const STYLES_DEFAUT = {
  "Culte": { c: "#f6c85f", i: "etoile" }, "Chef-d'œuvre": { c: "#f6c85f", i: "couronne" },
  "Superbe photographie": { c: "#4fa3e0", i: "camera" }, "Visuellement fou": { c: "#8b7cf6", i: "oeil" },
  "Musique marquante": { c: "#3fb6a8", i: "musique" }, "Acteurs incroyables": { c: "#e070b8", i: "masque" },
  "Dialogues ciselés": { c: "#c8a27a", i: "bulle" }, "Fin marquante": { c: "#c8a27a", i: "cible" },
  "Drôle": { c: "#f6c85f", i: "rire" }, "Humour beauf": { c: "#f08a3c", i: "biere" },
  "Feel-good": { c: "#f6c85f", i: "soleil" }, "Doudou": { c: "#f08a3c", i: "tasse" },
  "Romantique": { c: "#e070b8", i: "coeur" }, "Bouleversant": { c: "#4fa3e0", i: "larme" },
  "Contemplatif": { c: "#8fcf6a", i: "feuille" }, "Lent": { c: "#9a9a9a", i: "sablier" },
  "Mindfuck": { c: "#8b7cf6", i: "spirale" }, "Étrange": { c: "#8b7cf6", i: "lune" },
  "Flippant": { c: "#e0483e", i: "fantome" }, "Action": { c: "#f08a3c", i: "eclair" },
  "Science-fiction marquante": { c: "#4fa3e0", i: "fusee" }, "Sous-estimé": { c: "#c8a27a", i: "loupe" },
  "À voir au cinéma": { c: "#e0483e", i: "film" }, "Premier film": { c: "#c8a27a", i: "clap" },
  "Pour débuter": { c: "#8fcf6a", i: "drapeau" }, "Court": { c: "#3fb6a8", i: "horloge" },
  "Pas pour tout le monde": { c: "#e070b8", i: "interdit" },
  "Rapide": { c: "#f08a3c", i: "eclair" }, "Passionnant": { c: "#4fa3e0", i: "livre" }, "Suspense": { c: "#e0483e", i: "sablier" },
  "Grand réalisateur": { c: "#c8a27a", i: "clap" }, "Choquant": { c: "#e0483e", i: "attention" }, "Original": { c: "#8fcf6a", i: "ampoule" },
  "Mood": { c: "#8b7cf6", i: "nuage" }, "Réconfortant": { c: "#f0a35c", i: "coeur" }, "Mélancolique": { c: "#7c93c8", i: "lune" },
  "Court": { c: "#8fcf6a", i: "horloge" }, "Long": { c: "#c8a27a", i: "horloge" }, "Musique splendide": { c: "#3fb6a8", i: "musique" }, "Intérêt public": { c: "#4fa3e0", i: "globe" },
  // avertissements
  "Violence": { i: "attention" }, "Gore": { i: "larme" }, "Suicide": { i: "nuage" }, "Agression sexuelle": { i: "attention" },
  "Drogues": { i: "interdit" }, "Mort d'un animal": { i: "patte" }, "Lumières stroboscopiques": { i: "eclair" },
  "Harcèlement": { i: "bulle" }, "Maladie": { i: "horloge" }, "Insectes / araignées": { i: "araignee" },
};
const TAGS_DEFAUT = ["Culte", "Contemplatif", "Feel-good", "Mindfuck", "Bouleversant", "Visuellement fou", "Lent", "Rapide", "Étrange",
  "Passionnant", "Drôle", "Suspense", "Grand réalisateur", "Pas pour tout le monde", "Choquant", "Original", "Mood", "Musique splendide",
  "Intérêt public", "Humour beauf", "Réconfortant", "Mélancolique", "Court", "Long"];
// v6 : ce que veut dire chaque mot-clé et chaque avertissement (Aide › Mots-clés, Aide › Avertissements) ; modifiable
// dans Mode éditeur › Réglages. Clé : le nom, sans accents ni majuscules.
const DESC_DEFAUT = {
  "Culte": "Un film culte, iconique, qui a marqué le cinéma et bien au-delà. À voir au moins une fois dans sa vie.",
  "Contemplatif": "Des images magnifiques, un rythme posé, des relations qui prennent le temps d'exister. On s'y laisse porter comme devant un paysage.",
  "Feel-good": "Un film qui met de bonne humeur. Rien de lourd ni de perturbant : il se regarde tout seul.",
  "Mindfuck": "Un film qui retourne le cerveau. Il joue avec la réalité, brouille les pistes et cherche à te perdre.",
  "Bouleversant": "Un film qui fait pleurer, ou qui provoque des émotions très fortes.",
  "Visuellement fou": "La photographie, les décors, les costumes ou les effets spéciaux en mettent plein les yeux.",
  "Lent": "Le rythme est plutôt lent : il prend son temps.",
  "Rapide": "Le rythme est soutenu : ça avance vite, pas un temps mort.",
  "Étrange": "Un sujet ou une histoire étrange, souvent plus expérimental. Pas forcément dérangeant, mais ça peut l'être.",
  "Passionnant": "Une histoire prenante de A à Z.",
  "Drôle": "Un film vraiment très drôle.",
  "Suspense": "Du suspense tout du long.",
  "Grand réalisateur": "Signé par un cinéaste reconnu, à qui l'on doit de très grands films.",
  "Pas pour tout le monde": "Un très bon film, mais pour un public précis : il peut ne pas plaire à tout le monde.",
  "Choquant": "Un film qui choque. Il a souvent des avertissements : regarde-les avant.",
  "Original": "Des idées qu'on n'a jamais vues ailleurs.",
  "Mood": "Un film d'ambiance : on y va pour l'atmosphère et la sensation qu'il laisse, plus que pour l'histoire.",
  "Musique splendide": "Une bande originale superbe, qui porte le film.",
  "Intérêt public": "Un message si important que tout le monde devrait voir ce film.",
  "Humour beauf": "Un humour gras et assumé, pour rire sans réfléchir.",
  "Réconfortant": "Un film doudou, qui fait du bien quand ça ne va pas, à revoir sans se lasser.",
  "Mélancolique": "Beau et triste à la fois : il laisse une douce nostalgie.",
  "Court": "Moins d'1 h 30 : parfait quand on a peu de temps.",
  "Long": "Plus de 2 h 30 : à garder pour une soirée tranquille.",
  "Violence": "Coups, combats, blessures montrés à l'écran.",
  "Gore": "Sang et blessures montrés de près, de façon crue.",
  "Suicide": "Le suicide est montré ou au cœur de l'histoire.",
  "Agression sexuelle": "Une agression sexuelle est montrée ou racontée.",
  "Drogues": "Consommation de drogues montrée à l'écran.",
  "Mort d'un animal": "Un animal meurt ou souffre à l'écran.",
  "Lumières stroboscopiques": "Des flashs lumineux rapides, à éviter en cas d'épilepsie photosensible.",
  "Harcèlement": "Du harcèlement (moral, scolaire, au travail…) est montré.",
  "Maladie": "Une maladie grave, ses souffrances ou une fin de vie sont montrées.",
  "Insectes / araignées": "Des insectes ou des araignées en gros plan.",
};
// ces mots-clés annoncent des films qui peuvent être plus dérangeants que les autres : petit panneau à côté
const DERANGEANTS = new Set(["etrange", "mindfuck"]);
const TW_DEFAUT = ["Violence", "Gore", "Suicide", "Agression sexuelle", "Drogues", "Mort d'un animal",
  "Lumières stroboscopiques", "Harcèlement", "Maladie", "Insectes / araignées"];

const W = {
  donnees: { films: [], nom: "Weather Advice" },
  edits: { films: {}, personnes: {}, tags: [], tw: [] },
  catalogue: null,
  vus: lireJSON(CLE_VUS, {}),          // cle → note sur 10 (0 = vu sans note)
  filtres: { q: "", genre: "", dmin: "", dmax: "", niveau: "", tags: [], sans: [], pf: [], tri: "", masquerVus: false, panneau: false },
  sha: null,
  modifie: false,
};

/* ------------------------------------------------------------------ couleurs et icônes des étiquettes
   Réglées dans Mode éditeur › Réglages ; enregistrées dans edits.json (styles : { étiquette: { c: couleur, i: icône } }). */
const COULEURS = ["#e0483e", "#f08a3c", "#f6c85f", "#8fcf6a", "#3fb6a8", "#4fa3e0", "#8b7cf6", "#e070b8", "#c8a27a", "#9a9a9a"];
const ICONES = {   // traits simples, 24 × 24, couleur du texte
  etoile: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  coeur: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  oeil: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  lune: '<path d="M19 14.5A8 8 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  nuage: '<path d="M7 18h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 18z"/>',
  pluie: '<path d="M7 14h10a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.3A2.9 2.9 0 0 0 7 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  flocon: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  eclair: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
  flamme: '<path d="M12 21.5c-4 0-6.5-2.7-6.5-6.2 0-4.3 4-6 4.5-10.8 3 1.8 4.4 4.6 4 7.5 1-.6 1.7-1.6 2-2.8 1.6 1.6 2.5 3.8 2.5 6.1 0 3.5-2.5 6.2-6.5 6.2z"/>',
  crane: '<path d="M12 3a7.5 7.5 0 0 0-5 13.1V19h10v-2.9A7.5 7.5 0 0 0 12 3z"/><circle cx="9.3" cy="11.3" r="1.5"/><circle cx="14.7" cy="11.3" r="1.5"/><path d="M10.5 19v2M13.5 19v2"/>',
  film: '<rect x="3.5" y="4" width="17" height="16" rx="1"/><path d="M7.5 4v16M16.5 4v16M3.5 8h4M3.5 12h4M3.5 16h4M16.5 8h4M16.5 12h4M16.5 16h4"/>',
  clap: '<path d="M4 10h16v9.5H4z"/><path d="M4 10 3.3 6.4l15.6-3 .7 3.6zM8 5.6l2 3.5M12.4 4.8l2 3.5"/>',
  musique: '<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  sourire: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/><path d="M9.3 9.5h.01M14.7 9.5h.01"/>',
  larme: '<path d="M12 3.5s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z"/>',
  spirale: '<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5 3 3 0 0 1-3-3 4.5 4.5 0 0 1 4.5-4.5 6 6 0 0 1 6 6 7.5 7.5 0 0 1-7.5 7.5A9 9 0 0 1 4.5 12"/>',
  horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  feuille: '<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15z"/><path d="M5 19l8-8"/>',
  masque: '<path d="M4 5h16v6a8 8 0 0 1-16 0z"/><path d="M8 9.5h2M14 9.5h2M9 14.5a4 4 0 0 0 6 0"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c-3 3-3 14 0 17M12 3.5c3 3 3 14 0 17"/>',
  drapeau: '<path d="M5 21.5V4M5 4.5h11l-2 3.8 2 3.7H5"/>',
  couronne: '<path d="M4 18.5h16M4.5 16 3.5 7l5 4 3.5-6 3.5 6 5-4-1 9z"/>',
  maison: '<path d="M4 11 12 4l8 7M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  livre: '<path d="M4 5.5A2 2 0 0 1 6 4h14v14H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 1 2-2"/>',
  camera: '<path d="M3.5 8h4l1.5-2.5h6L16.5 8h4v11h-17z"/><circle cx="12" cy="13.3" r="3.5"/>',
  attention: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.3v.01"/>',
  bulle: '<path d="M4 5h16v11H9l-5 4z"/>',
  enfant: '<circle cx="12" cy="6" r="2.5"/><path d="M12 9.5v6M8 11.5l4-1.5 4 1.5M9.5 21l2.5-5.5 2.5 5.5"/>',
  cible: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  rire: '<circle cx="12" cy="12" r="8.5"/><path d="M7.5 13h9a4.5 4.5 0 0 1-9 0z"/><path d="M8 9.5l1.5-1 1.5 1M13 9.5l1.5-1 1.5 1"/>',
  biere: '<path d="M6 7.5h9V20H6z"/><path d="M15 10.5h2a1.8 1.8 0 0 1 1.8 1.8v3.4A1.8 1.8 0 0 1 17 17.5h-2"/><path d="M6 7.5a2.3 2.3 0 0 1 2.4-3 2.8 2.8 0 0 1 4.8.4A2 2 0 0 1 15 7.5"/><path d="M9 11v6M12 11v6"/>',
  sablier: '<path d="M6 3h12M6 21h12"/><path d="M7.5 3v2.5c0 2.5 4.5 4 4.5 6.5S7.5 16 7.5 18.5V21M16.5 3v2.5c0 2.5-4.5 4-4.5 6.5s4.5 4 4.5 6.5V21"/>',
  fantome: '<path d="M5 20.5V11a7 7 0 0 1 14 0v9.5l-2.4-1.8-2.3 1.8-2.3-1.8-2.3 1.8-2.3-1.8z"/><path d="M9.5 10.5h.01M14.5 10.5h.01"/>',
  interdit: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  loupe: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  tasse: '<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 3.5c0 1.5 1.5 1.5 1.5 3M12 3.5c0 1.5 1.5 1.5 1.5 3"/>',
  patte: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12.5 11.5c-3 0-5.5 4-5.5 6.2 0 1.7 1.6 2.3 3 1.8 1-.4 1.7-.6 2.5-.6s1.5.2 2.5.6c1.4.5 3-.1 3-1.8 0-2.2-2.5-6.2-5.5-6.2z"/>',
  araignee: '<circle cx="12" cy="13.5" r="3.5"/><circle cx="12" cy="8.5" r="2"/><path d="M8.7 12 4 9.5M8.6 14.3 4 15M9.3 16.2 5.5 20M15.3 12 20 9.5M15.4 14.3 20 15M14.7 16.2l3.8 3.8"/>',
  signet: '<path d="M6.5 3.5h11V21L12 16.5 6.5 21z"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-1 1.3-2-.6-1.2.1-2.5 1.5-2.5H17a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9-8.5-9z"/><path d="M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"/>',
  fusee: '<path d="M12 2.5c3 2.5 4.5 6 4.5 10L14 15h-4l-2.5-2.5c0-4 1.5-7.5 4.5-10z"/><circle cx="12" cy="9" r="1.6"/><path d="M8 13l-3 3 3.5.5M16 13l3 3-3.5.5M10.5 18c0 1.5.7 2.5 1.5 3.5.8-1 1.5-2 1.5-3.5"/>',
  ampoule: '<path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9c.4.3.5.8.5 1.3v1.8h6v-1.8c0-.5.1-1 .5-1.3A6 6 0 0 0 12 3.5z"/>',
};
const svgIcone = (k, taille = 14) => ICONES[k] ? `<svg class="ic" width="${taille}" height="${taille}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[k]}</svg>` : "";
const LOGO_IMDB = '<svg class="logo-note" viewBox="0 0 58 28" role="img" aria-label="IMDb"><rect width="58" height="28" rx="4" fill="#f5c518"/><text x="29" y="20" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="15" fill="#000">IMDb</text></svg>';
const LOGO_LB = '<svg class="logo-note" viewBox="0 0 44 16" role="img" aria-label="Letterboxd"><circle cx="8" cy="8" r="7" fill="#ff8000"/><circle cx="22" cy="8" r="7" fill="#00e054" fill-opacity=".9"/><circle cx="36" cy="8" r="7" fill="#40bcf4" fill-opacity=".9"/></svg>';
// v6 : seulement les plateformes que presque tout le monde a (les autres ne s'affichent plus)
const PF_PRINCIPALES = [["Netflix", /netflix/i], ["Prime Video", /amazon|prime/i], ["Canal+", /canal/i], ["Disney+", /disney/i],
  ["Apple TV+", /apple/i], ["YouTube", /youtube/i]];
const nomPf = (n) => (PF_PRINCIPALES.find(([, r]) => r.test(n || "")) || [""])[0];
const pfDe = (f) => [...new Set((f.pf || []).map((p) => nomPf(p.n)).filter(Boolean))];
const pfPrincipales = (f) => (f.pf || []).filter((p, i, a) => nomPf(p.n) && a.findIndex((x) => nomPf(x.n) === nomPf(p.n)) === i);
const styleDe = (t) => (W.edits.styles || {})[t] ?? STYLES_DEFAUT[t] ?? {};   // {} gardé = « sans style » voulu
const descDe = (t) => { const n = norm(t); const e = W.edits.desc || {}; const k = Object.keys(e).find((x) => norm(x) === n);
  return k != null ? e[k] : (Object.entries(DESC_DEFAUT).find(([x]) => norm(x) === n) || [, ""])[1]; };
// une étiquette ou un avertissement, avec sa couleur et son icône ; balise = "span" ou "button", attrs en plus
// v6 : un avertissement porte toujours le panneau « attention » ; Étrange et Mindfuck, un petit panneau en plus
function puce(t, { tw = false, actif = false, balise = "span", attrs = "" } = {}) {
  const st = styleDe(t);
  const css = st.c && !tw ? ` style="--c:${h(st.c)}"` : "";
  const der = !tw && DERANGEANTS.has(norm(t)) ? `<span class="panneau" title="Peut être plus dérangeant que les autres films">${svgIcone("attention", 12)}</span>` : "";
  const titre = descDe(t) && !/title=/.test(attrs) ? ` title="${h(descDe(t))}"` : "";
  return `<${balise} class="puce${tw ? " tw" : ""}${actif ? " actif" : ""}${st.c && !tw ? " coloree" : ""}"${css}${titre} ${attrs}>${svgIcone(tw ? "attention" : st.i)}${h(t)}${der}</${balise}>`;
}

/* ------------------------------------------------------------------ outils */
function lireJSON(cle, defaut) { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } }
function ecrireJSON(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage plein ou interdit */ } }
function lire(cle) { try { return localStorage.getItem(cle) || ""; } catch { return ""; } }
function poser(cle, v) { try { v ? localStorage.setItem(cle, v) : localStorage.removeItem(cle); } catch { /* rien */ } }
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const virg = (x, d = 1) => (x == null || isNaN(x)) ? "" : Number(x).toFixed(d).replace(".", ",").replace(/,0$/, "");
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/^(the|le|la|les|l')\s*/, "").replace(/[^a-z0-9]+/g, "");
const duree = (m) => !m ? "" : m < 60 ? m + " min" : Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0");
function toast(t) { const e = $("#toast"); e.textContent = t; e.hidden = false; clearTimeout(toast.m); toast.m = setTimeout(() => { e.hidden = true; }, 2400); }

function etoiles(n10) { // note sur 10 → ★★★½
  if (!n10) return "";
  const n = Math.round(n10) / 2;
  return "★".repeat(Math.floor(n)) + (n % 1 ? "½" : "");
}

/* ------------------------------------------------------------------ données */
// v6 : les données sont lues directement dans le dépôt GitHub (pas d'attente de GitHub Pages) ; la copie du site sert
// de secours (hors ligne, limite de l'API atteinte, site ouvert ailleurs que sur github.io)
async function lireGitHub(chemin) {
  const d = depot();
  if (!d) throw new Error("pas de dépôt");
  const ctl = new AbortController(), minuteur = setTimeout(() => ctl.abort(), 5000);
  try {
    const r = await fetch(`https://api.github.com/repos/${d}/contents/${chemin}`, { cache: "no-store", signal: ctl.signal,
      headers: { Accept: "application/vnd.github.raw+json", ...(lire(CLE_JETON) ? { Authorization: "Bearer " + lire(CLE_JETON) } : {}) } });
    if (!r.ok) throw new Error("GitHub " + r.status);
    return await r.text();
  } finally { clearTimeout(minuteur); }
}
async function lireDistant(chemin, t) {
  let direct = null;
  try { direct = await lireGitHub(chemin); } catch { /* la copie du site prend le relais */ }
  if (direct != null) {
    try { return JSON.parse(direct.replace(/([:\[,]\s*)(NaN|-?Infinity)(?=\s*[,\]}])/g, "$1null")); } catch { /* copie du site */ }
  }
  const r = await fetch(chemin + "?t=" + t, { cache: "no-store" });
  if (!r.ok) throw new Error(`${chemin} introuvable (erreur ${r.status})`);
  const txt = await r.text();
  try { return JSON.parse(txt.replace(/([:\[,]\s*)(NaN|-?Infinity)(?=\s*[,\]}])/g, "$1null")); }   // tolère un NaN écrit par Python
  catch (e) { throw new Error(`${chemin} illisible (${e.message})`); }
}
async function charger() {
  const t = Date.now();                              // toujours la dernière version publiée
  const [d, e] = await Promise.all([
    lireDistant("data/silencio.json", t).catch((x) => { W.erreurDonnees = x.message; console.error(x); return null; }),
    lireDistant("data/edits.json", t).catch(() => null),
  ]);
  if (d && Array.isArray(d.films)) W.donnees = d;
  else if (d) W.erreurDonnees = "data/silencio.json ne contient pas de films";
  if (e) W.edits = Object.assign({ films: {}, personnes: {}, tags: [], tw: [] }, e, { films: e.films || {}, personnes: e.personnes || {} });
  if (e && corrigerNoms() && lire(CLE_JETON)) W.modifie = true;     // l'éditeur enregistrera l'orthographe corrigée
  W.parCle = new Map(W.donnees.films.map((f) => [f.cle, f]));
  W.details = null; W.memoPred = null;
  noterNouveautes();
}
// v8 : site allégé. Synopsis, avis, bande-annonce, image de fond et lien IMDb sont dans data/details.json, lu une fois
// (en douce, juste après l'ouverture du site, ou à la première fiche ouverte)
let detailsEnCours = null;
function chargerDetails() {
  if (W.details || !W.donnees.details) return Promise.resolve(W.details);
  return detailsEnCours ||= lireDistant("data/details.json", Date.now()).then((d) => {
    W.details = d || {};
    for (const [c, x] of Object.entries(W.details)) { const f = W.parCle.get(c); if (f) Object.assign(f, x); }
    detailsEnCours = null;
    return W.details;
  }).catch(() => { detailsEnCours = null; return null; });
}
function noterNouveautes() {
  const avant = lireJSON("wa_connus", null), auj = Date.now();
  const actuels = W.donnees.films.filter((f) => !f.hors).map((f) => f.cle);
  W.nouveaux = lireJSON("wa_nouveaux", {});
  if (avant && actuels.length) for (const c of actuels) if (!avant.includes(c) && !W.nouveaux[c]) W.nouveaux[c] = auj;
  for (const [c, t] of Object.entries(W.nouveaux)) if (auj - t > 10 * 86400000) delete W.nouveaux[c];
  ecrireJSON("wa_nouveaux", W.nouveaux);
  if (actuels.length) ecrireJSON("wa_connus", actuels);
}
const ed = (cle) => W.edits.films[cle] || {};
/* v7 ---------------------------------------------------------------- mots-clés et avertissements automatiques
   Silencio publie, pour chaque film, ses genres, sa durée et ses mots-clés TMDB (en anglais). On en déduit des
   mots-clés et des avertissements, visibles tout de suite ; l'éditeur les corrige (Mode éditeur › À relire) :
   un mot-clé auto refusé va dans e.non (e.twNon pour les avertissements), un mot-clé gardé passe dans e.tags. */
const mcDe = (f) => (f.mc || []).map((x) => String(x).toLowerCase());
const aMot = (f, ...mots) => mcDe(f).some((k) => mots.some((m) => k.includes(m)));
const aGenre = (f, ...gs) => (f.g || []).some((g) => gs.some((x) => norm(g).includes(norm(x))));
const GRANDS = ["lynch", "kubrick", "tarkovsk", "kurosawa", "bergman", "fellini", "hitchcock", "scorsese", "coppola", "nolan", "villeneuve",
  "fincher", "wong kar", "miyazaki", "kieslowski", "kieślowski", "cronenberg", "haneke", "bong joon", "park chan", "tarantino", "paul thomas anderson",
  "wes anderson", "spielberg", "leone", "godard", "truffaut", "malick", "ozu", "wilder", "lean", "melville", "polanski", "almodóvar", "almodovar",
  "kitano", "lynne ramsay", "jane campion", "sofia coppola", "agnès varda", "agnes varda", "chaplin", "keaton", "eastwood", "coen", "linklater",
  "jarmusch", "kaurismäki", "kaurismaki", "tati", "renoir", "bresson", "antonioni", "visconti", "pasolini", "herzog", "fassbinder", "wenders"];
const REGLES_TAGS = [
  ["Court", (f) => f.d && f.d < 90],
  ["Long", (f) => f.d > 150],
  ["Drôle", (f) => aGenre(f, "comedie") && !aGenre(f, "drame", "horreur")],
  ["Suspense", (f) => aGenre(f, "thriller") || aMot(f, "suspense")],
  ["Mindfuck", (f) => aMot(f, "mindfuck", "mind-bending", "nonlinear", "non-linear", "dream world", "alternate reality", "time loop", "unreliable narrator")],
  ["Étrange", (f) => aMot(f, "surreal", "absurd", "experimental", "avant-garde", "bizarre")],
  ["Bouleversant", (f) => aMot(f, "tearjerker", "grief", "terminal illness", "loss of loved one", "heartbreak")],
  ["Culte", (f) => aMot(f, "cult film", "cult classic") || (f.ni >= 8.3 && f.a && f.a < 2005)],
  ["Contemplatif", (f) => aMot(f, "slow cinema", "contemplative", "meditative", "minimalism")],
  ["Lent", (f) => aMot(f, "slow cinema", "slow burn")],
  ["Rapide", (f) => aGenre(f, "action") && f.d && f.d < 125],
  ["Grand réalisateur", (f) => (f.r || []).some((r) => GRANDS.some((g) => norm(r).includes(norm(g))))],
  ["Pas pour tout le monde", (f) => +(ed(f.cle).ci || f.ci || 0) >= 4],
  ["Choquant", (f) => aMot(f, "gore", "rape", "incest", "torture", "extreme violence", "disturbing", "body horror")],
  ["Réconfortant", (f) => (aGenre(f, "familial", "animation") || aMot(f, "feel-good", "heartwarming", "friendship")) && !aGenre(f, "horreur", "guerre")],
  ["Mélancolique", (f) => aMot(f, "melancholy", "loneliness", "nostalgia", "nostalgic", "solitude", "regret")],
  ["Feel-good", (f) => aMot(f, "feel-good", "heartwarming", "uplifting")],
  ["Musique splendide", (f) => aGenre(f, "musique") || aMot(f, "musical", "music score")],
  ["Original", (f) => aMot(f, "original story", "unique", "high concept")],
];
const REGLES_TW = [
  ["Violence", (f) => aGenre(f, "guerre") || aMot(f, "violence", "murder", "massacre", "shootout", "torture", "brutality")],
  ["Gore", (f) => aMot(f, "gore", "splatter", "dismemberment", "graphic violence")],
  ["Body Horror", (f) => aMot(f, "body horror", "mutation", "transformation")],
  ["Suicide", (f) => aMot(f, "suicide")],
  ["Agression sexuelle", (f) => aMot(f, "rape", "sexual assault", "sexual abuse", "sexual violence")],
  ["Drogues", (f) => aMot(f, "drug", "heroin", "cocaine", "addiction", "overdose", "meth")],
  ["Inceste", (f) => aMot(f, "incest")],
  ["Pédophilie", (f) => aMot(f, "pedophil", "child abuse", "child molest")],
  ["Thèmes sexuels", (f) => aMot(f, "sex", "nudity", "erotic", "prostitut", "pornograph")],
  ["Violence animal", (f) => aMot(f, "animal cruelty", "animal abuse", "animal death", "killing an animal", "dog dies")],
  ["Violence psychologique", (f) => aMot(f, "psychological abuse", "gaslighting", "manipulation", "domestic abuse", "domestic violence", "emotional abuse", "bullying")],
  ["Langage Grossier", (f) => aMot(f, "profanity", "foul language", "swearing")],
];
// le nom tel qu'il est utilisé sur le site (« Langage Grossier » chez toi, « Langage grossier » ailleurs)
const nomLocal = (nom, liste) => liste.find((x) => norm(x) === norm(nom)) || nom;
function autoDe(f, quoi) {
  const e = ed(f.cle);
  const regles = quoi === "tw" ? REGLES_TW : REGLES_TAGS, liste = quoi === "tw" ? propTw() : propTags();
  const non = (quoi === "tw" ? e.twNon : e.non) || [], deja = e[quoi] || [];
  const r = [];
  for (const [nom, test] of regles) {
    const n = nomLocal(nom, liste);
    try { if (test(f) && !non.some((x) => norm(x) === norm(n)) && !deja.some((x) => norm(x) === norm(n))) r.push(n); } catch { /* donnée absente */ }
  }
  return r;
}
// ce que voient les visiteurs : les mots-clés posés à la main, plus les automatiques pas refusés
const tagsDe = (f) => [...(ed(f.cle).tags || []), ...autoDe(f, "tags")];
const twDe = (f) => [...(ed(f.cle).tw || []), ...autoDe(f, "tw")];
// v7 : orthographe corrigée (les films gardent leurs mots-clés)
const RENOMMES = { "Passionant": "Passionnant", "Intérêt publique": "Intérêt public", "Suspens": "Suspense" };
function corrigerNoms() {
  const e = W.edits; let n = 0;
  const r = (x) => { if (RENOMMES[x]) { n++; return RENOMMES[x]; } return x; };
  const uniq = (l) => [...new Set(l)];
  if (e.propTags) e.propTags = uniq(e.propTags.map(r));
  for (const k of ["styles", "desc"]) if (e[k]) for (const [a, b] of Object.entries(RENOMMES)) if (e[k][a] !== undefined) { if (e[k][b] === undefined) e[k][b] = e[k][a]; delete e[k][a]; n++; }
  for (const f of Object.values(e.films || {})) for (const k of ["tags", "non"]) if (f[k]) f[k] = uniq(f[k].map(r));
  return n;
}
const NIVEAUX = ["", "Grand public", "Facile d'accès", "Un peu exigeant", "Pour cinéphiles", "Pour cinéphiles confirmés"];
const nomNote = () => W.edits.nomNote || "Note Louison";
const niveau = (f) => +(ed(f.cle).ci || f.ci || 0);
const jauge = (n) => n ? `<span class="jauge-ci" title="${NIVEAUX[n]}">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "plein" : ""}"></i>`).join("")}</span>` : "";
const pub = (f) => { // note publique sur 10 (IMDb et Letterboxd)
  const v = [f.ni, f.nl ? f.nl * 2 : null].filter((x) => x);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 6.5;
};
const filmsGeneraux = () => W.donnees.films.filter((f) => !f.hors);
async function chargerCatalogue() {
  if (W.catalogue) return W.catalogue;
  W.catalogue = await lireDistant("data/catalogue.json", Date.now()).catch(() => []) || [];
  return W.catalogue;
}
// un film choisi pour une personne mais pas encore publié par Silencio : affiche et titre tirés du catalogue
function filmProvisoire(cle) {
  const c = (W.catalogue || []).find((x) => x.cle === cle);
  return c ? { cle, t: c.t, a: c.a, p: c.p, d: c.d, hors: 1, provisoire: 1 } : null;
}

/* ------------------------------------------------------------------ prédiction (dans le navigateur)
   On part de la note publique, on ajoute ton biais moyen, puis l'écart que tu as eu sur les films les plus proches
   (même réalisateur, genres, étiquettes, acteurs, thèmes). Si tu notes comme moi, ma note compte aussi un peu. */
function proximite(a, b) {
  let s = 0;
  const inter = (x, y) => (x || []).filter((v) => (y || []).includes(v)).length;
  s += 3 * inter(a.r, b.r);
  const g = inter(a.g, b.g); s += g ? g / Math.max(a.g.length, b.g.length) : 0;
  s += 0.8 * inter(tagsDe(a), tagsDe(b));
  s += 0.6 * inter(a.ac, b.ac);
  s += 0.25 * Math.min(4, inter(a.mc, b.mc));
  if (a.a && b.a && Math.abs(a.a - b.a) < 8) s += 0.2;
  return s;
}

// v8 : le modèle et les notes prédites ne se recalculent que quand tes notes changent (pas à chaque filtre ou tri)
let modeleMemo = { cle: null, m: null };
function modele() {
  const cle = JSON.stringify(W.vus) + "|" + W.parCle.size;
  if (modeleMemo.cle === cle) return modeleMemo.m;
  W.memoPred = new Map();
  modeleMemo = { cle, m: calculerModele() };
  return modeleMemo.m;
}
function calculerModele() {
  const notes = Object.entries(W.vus).filter(([c, n]) => n > 0 && W.parCle.has(c)).map(([c, n]) => ({ f: W.parCle.get(c), n }));
  if (notes.length < 3) return null;
  const biais = notes.reduce((s, x) => s + x.n - pub(x.f), 0) / (notes.length + 2);
  // accord avec moi : corrélation entre tes écarts et les miens, sur les films qu'on a tous les deux notés
  const com = notes.filter((x) => x.f.n);
  let accord = 0;
  if (com.length >= 4) {
    const xs = com.map((x) => x.n - pub(x.f)), ys = com.map((x) => x.f.n - pub(x.f));
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    let sxy = 0, sxx = 0, syy = 0;
    xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2; });
    accord = sxx && syy ? Math.max(0, sxy / Math.sqrt(sxx * syy)) * Math.min(1, com.length / 12) : 0;
  }
  return { notes, biais, accord };
}

function predire(f, m) {
  if (!m) return null;
  const memo = W.memoPred?.get(f.cle);
  if (memo) return memo;
  const r = predireCalcul(f, m);
  W.memoPred?.set(f.cle, r);
  return r;
}
function predireCalcul(f, m) {
  const base = pub(f) + m.biais;
  let num = 0, den = 0;
  const voisins = [];
  for (const x of m.notes) {
    if (x.f.cle === f.cle) continue;
    const s = proximite(f, x.f);
    if (s <= 0.3) continue;
    num += s * (x.n - pub(x.f) - m.biais); den += s;
    voisins.push({ s, f: x.f, n: x.n });
  }
  const proches = den ? num / (den + 2) : 0;
  const louison = f.n && m.accord ? 0.6 * m.accord * (f.n - pub(f)) : 0;
  const p = Math.max(1, Math.min(10, base + proches + louison));
  voisins.sort((a, b) => b.s - a.s);
  // de quoi expliquer la note (fiche › « Pourquoi cette note prédite ? »)
  return { p, detail: { pub: pub(f), biais: m.biais, proches, louison, accord: m.accord, n: m.notes.length, voisins: voisins.slice(0, 4) } };
}
// v8 : ce qu'en ont dit les autres visiteurs (ceux qui ont accepté de le montrer, case dans Mes films)
function avisAmis(cle) {
  const l = ((W.donnees.avis || {})[cle] || []).filter((x) => x.s !== quiEst());
  if (!l.length) return "";
  return `<div class="avis-amis"><h3>Les autres l'ont vu</h3>${l.map((x) => `<div class="avis-ami"><b>${h(x.q)}</b>${x.n ? `<span class="etoiles-lecture">${etoiles(x.n)}</span>` : `<span class="mini">vu</span>`}${x.a ? `<p>« ${h(x.a)} »</p>` : ""}</div>`).join("")}</div>`;
}
const signe = (x) => (x >= 0 ? "+" : "−") + virg(Math.abs(x));
function pourquoiPredite(f, pr) {
  const d = pr.detail;
  const v = d.voisins.map((x) => `<li><b>${h(x.f.t)}</b>${x.f.a ? ` (${h(x.f.a)})` : ""} : tu lui as mis ${etoiles(x.n) || "vu"}${x.s >= 3 ? ", même réalisateur" : ""}</li>`).join("");
  return `<details class="pourquoi"><summary>Pourquoi cette note prédite ?</summary>
    <ol class="calcul">
      <li>On part de la note du public : <b>${virg(d.pub)}</b>/10 (moyenne IMDb et Letterboxd).</li>
      <li>Tu notes en général ${Math.abs(d.biais) < 0.15 ? "comme le public" : d.biais > 0 ? "plus haut que le public" : "plus bas que le public"} : <b>${signe(d.biais)}</b>.</li>
      <li>Les films proches de celui-ci que tu as notés (même réalisateur, genres, mots-clés, acteurs) : <b>${signe(d.proches)}</b>.${v ? `<ul>${v}</ul>` : " Aucun pour l'instant."}</li>
      ${d.louison ? `<li>Tu notes souvent comme ${h(nomNote().replace(/^Note\s+/, "") || "moi")}, qui lui a mis ${virg(f.n)} : <b>${signe(d.louison)}</b>.</li>` : ""}
    </ol>
    <p class="mini">Résultat : <b>${virg(pr.p)}</b>/10, calculé à partir de tes ${d.n} notes. Plus tu notes de films, plus c'est juste.</p></details>`;
}

/* ------------------------------------------------------------------ visiteur : qui il est, ses envies, ses avis, l'envoi à l'auteur */
const CLE_ENVIES = "wa_envies", CLE_AVIS = "wa_avis", CLE_POUR = "wa_pour", CLE_ETAT = "wa_etat_envoye", CLE_PARTAGE = "wa_partage";
W.envies = lireJSON(CLE_ENVIES, {});     // cle → 1 (à voir) ou -1 (reco spéciale retirée par le visiteur)
W.avis = lireJSON(CLE_AVIS, {});         // cle → petit avis
const POUR_URL = new URLSearchParams(location.search).get("pour") || "";
(function retenirLien() {                // le lien perso est retenu : la personne reste reconnue si elle revient par l'adresse simple
  if (POUR_URL && !lire(CLE_JETON)) poser(CLE_POUR, POUR_URL);   // v6 : jamais chez l'éditeur (il teste les liens)
  if (lire(CLE_JETON)) poser(CLE_POUR, "");
})();
// l'éditeur ne voit la page d'une personne que par son lien ; l'adresse simple lui montre la liste générale
const quiEst = () => { const s = lire(CLE_JETON) ? POUR_URL : (POUR_URL || lire(CLE_POUR)); return s && W.edits.personnes[s] ? s : ""; };
const personne = () => W.edits.personnes[quiEst()] || null;
const speciaux = () => new Set(personne()?.spe || []);
const estEnvie = (cle) => W.vus[cle] == null && (W.envies[cle] === 1 || (W.envies[cle] !== -1 && speciaux().has(cle)));
function basculerEnvie(cle) {
  W.envies[cle] = estEnvie(cle) ? (speciaux().has(cle) ? -1 : undefined) : 1;
  if (W.envies[cle] === undefined) delete W.envies[cle];
  ecrireJSON(CLE_ENVIES, W.envies);
  envoyerEtat();
}

// Envoi à l'auteur de la liste (seulement par un lien perso) : un message par film vu, et l'état complet de temps en temps.
// Passe par ntfy.sh, sur le canal publié par Silencio ; Silencio le relève et prévient son propriétaire.
function poster(msg) {
  const canal = W.donnees.canal;
  if (!canal || !quiEst()) return;
  fetch("https://ntfy.sh/" + encodeURIComponent(canal), { method: "POST", keepalive: true,
    body: JSON.stringify({ v: 1, p: quiEst(), ...msg }) }).catch(() => { /* hors ligne : l'état complet repartira à la prochaine visite */ });
}
const attenteVu = {};
function signalerVu(cle) {
  clearTimeout(attenteVu[cle]);
  attenteVu[cle] = setTimeout(() => {      // on attend la note et l'avis avant d'envoyer
    if (W.vus[cle] == null) return;
    poster({ e: "vu", c: cle, n: W.vus[cle] || null, a: (W.avis[cle] || "").slice(0, 280) });
  }, 6000);
  envoyerEtat(8000);
}
let attenteEtat;
function envoyerEtat(delai = 3000) {
  if (!quiEst() || !W.donnees.canal) return;
  clearTimeout(attenteEtat);
  attenteEtat = setTimeout(() => {
    const vus = Object.entries(W.vus).filter(([c]) => W.parCle.has(c)).map(([c, n]) => c + "=" + (n || 0));
    const env = Object.keys(W.envies).filter((c) => W.envies[c] === 1 && W.parCle.has(c)).slice(0, 150);
    const morceaux = [];
    for (let i = 0; i < Math.max(1, vus.length); i += 220) morceaux.push(vus.slice(i, i + 220));   // un message ntfy reste sous 4 Ko
    morceaux.forEach((m, i) => poster({ e: "etat", i, nb: morceaux.length, vus: m.join(","), env: i ? "" : env.join(","), pub: lire(CLE_PARTAGE) === "1" ? 1 : 0 }));
    poser(CLE_ETAT, new Date().toISOString().slice(0, 10));
  }, delai);
}

/* ------------------------------------------------------------------ rendu commun */
function boutonsEtoiles(n10, attr) {
  const n5 = (n10 || 0) / 2;
  return [1, 2, 3, 4, 5].map((i) => `<button ${attr}="${i}" class="${n5 >= i ? "plein" : n5 >= i - 0.5 ? "demi" : ""}" aria-label="${i} étoile${i > 1 ? "s" : ""}">★</button>`).join("");
}
function carte(f, m) {
  const vu = W.vus[f.cle] != null, spe = speciaux().has(f.cle) && !vu, envie = estEnvie(f.cle);
  const pr = !vu ? predire(f, m) : null;
  const affiche = f.p ? `<img src="${IMG}w342${h(f.p)}" alt="" loading="lazy">` : `<div class="sans">${h(f.t)}</div>`;
  const coin = vu
    ? `<button class="vu-badge" data-renoter="${h(f.cle)}" aria-label="Changer ta note">${W.vus[f.cle] ? etoiles(W.vus[f.cle]) : "✓ Vu"}</button>`
    : `<button class="vu-btn" data-vu-rapide="${h(f.cle)}" aria-label="J'ai vu ${h(f.t)}" title="Vu">✓</button>`;
  const bas = `<span class="bas-aff">${f.d ? `<span class="duree-aff">${duree(f.d)}</span>` : ""}${envie ? `<span class="envie-aff" title="À voir">${svgIcone("signet", 12)}</span>` : ""}</span>`;
  const sous = vu ? "" : [f.a, f.r && f.r[0]].filter(Boolean).join(" · ");
  return `<article class="carte-film${vu ? " vu" : ""}${spe ? " speciale" : ""}${(W.sel || new Set()).has(f.cle) ? " choisi" : ""}" data-cle="${h(f.cle)}" tabindex="0" aria-label="${h(f.t)}">
    <div class="affiche">${affiche}${pr ? `<span class="pastille">${virg(pr.p)}</span>` : ""}${coin}${bas}${spe ? `<span class="spe-aff">${svgIcone("etoile", 11)}Pour toi</span>` : (W.nouveaux || {})[f.cle] && !vu ? `<span class="nouveau-aff">Nouveau</span>` : ""}</div>
    <b>${h(f.t)}</b>${sous ? `<span class="pq">${h(sous)}</span>` : ""}</article>`;
}

function grille(films, m) {
  return films.length ? `<div class="grille">${films.map((f) => carte(f, m)).join("")}</div>`
    : `<p class="vide">Aucun film ne correspond. Enlève un filtre.</p>`;
}

/* ------------------------------------------------------------------ accueil */
function filtrer(films) {
  const F = W.filtres;
  return films.filter((f) => {
    const e = ed(f.cle);
    if (F.q && !norm(f.t + " " + (f.to || "") + " " + (f.r || []).join(" ")).includes(norm(F.q))) return false;
    if (F.genre && !(f.g || []).includes(F.genre)) return false;
    const dmin = minutes(F.dmin), dmax = minutes(F.dmax);
    if ((dmin || dmax) && !f.d) return false;
    if (dmin && f.d < dmin) return false;
    if (dmax && f.d > dmax) return false;
    if (F.tags.length) { const tg = tagsDe(f); if (!F.tags.every((t) => tg.includes(t))) return false; }   // toutes les étiquettes cochées
    if (F.sans.length) { const tw = twDe(f); if (F.sans.some((t) => tw.includes(t))) return false; }       // aucun avertissement exclu
    if (F.pf.length && !F.pf.some((p) => pfDe(f).includes(p))) return false;                      // sur au moins une plateforme cochée
    if (F.niveau && niveau(f) > +F.niveau) return false;                                          // pas trop pointu
    if (F.masquerVus && W.vus[f.cle] != null) return false;
    return true;
  });
}

// « 1h40 », « 1 h 40 », « 1:40 », « 100 », « 100 min », « 2h » → minutes (0 si vide ou illisible)
function minutes(t) {
  const x = String(t || "").toLowerCase().replace(/\s+/g, "");
  if (!x) return 0;
  let m = /^(\d{1,2})[h:](\d{0,2})/.exec(x);
  if (m) return +m[1] * 60 + (+m[2] || 0);
  m = /^(\d{2,3})/.exec(x);
  return m ? +m[1] : 0;
}
function trier(films, m) {
  const tri = W.filtres.tri || (m ? "pred" : "pub");
  const cle = {
    pred: (f) => W.vus[f.cle] != null ? -1 : (predire(f, m)?.p ?? pub(f)),
    moi: (f) => f.n || 0, pub, duree: (f) => -(f.d || 999), niveau: (f) => -(niveau(f) || 3),
  }[tri] || pub;
  return [...films].sort((a, b) => cle(b) - cle(a));
}

function panneauFiltres(films) {
  const F = W.filtres, tri = (a, b) => a.localeCompare(b, "fr");
  const tags = [...new Set(films.flatMap(tagsDe))].sort(tri);
  const tws = [...new Set(films.flatMap(twDe))].sort(tri);
  const presentes = new Set(films.flatMap(pfDe));
  const pfs = PF_PRINCIPALES.map(([n]) => n).filter((n) => presentes.has(n));
  const nb = F.tags.length + F.sans.length + F.pf.length;
  const cases = (vals, attr, coches, tw) => vals.map((v) => `<label class="case-puce"><input type="checkbox" ${attr}="${h(v)}"${coches.includes(v) ? " checked" : ""}>${puce(v, { tw, actif: coches.includes(v) })}</label>`).join("");
  if (!tags.length && !tws.length && !pfs.length) return "";
  return `<details class="panneau-filtres"${F.panneau ? " open" : ""}><summary class="bouton" data-panneau>Filtres${nb ? ` · ${nb}` : ""}</summary>
    ${tags.length ? `<div class="groupe-f"><span class="etiq">Mots-clés</span><div class="puces">${cases(tags, "data-ftag", F.tags)}</div></div>` : ""}
    ${tws.length ? `<div class="groupe-f"><span class="etiq">Sans ces avertissements</span><div class="puces">${cases(tws, "data-fsans", F.sans, true)}</div></div>` : ""}
    ${pfs.length ? `<div class="groupe-f"><span class="etiq">Sur mes plateformes</span><div class="puces">${pfs.map((v) => `<label class="case-puce"><input type="checkbox" data-fpf="${h(v)}"${F.pf.includes(v) ? " checked" : ""}><span class="puce${F.pf.includes(v) ? " actif" : ""}">${h(v)}</span></label>`).join("")}</div></div>` : ""}
    ${nb ? `<button class="bouton petit" data-effacer-filtres>Tout décocher</button>` : ""}
  </details>`;
}

function vueAccueil() {
  const m = modele();
  const perso = personne(), slug = quiEst();
  let haut = "";
  if (perso) {
    const spe = speciaux();
    const siens = (perso.films || []).map((c) => W.parCle.get(c) || filmProvisoire(c)).filter(Boolean).sort((a, b) => spe.has(b.cle) - spe.has(a.cle));
    if (!W.catalogue && (perso.films || []).some((c) => !W.parCle.has(c))) chargerCatalogue().then(() => rendre());
    haut = `<section class="perso"><h1>${h(perso.salut || "Salut " + perso.nom)}</h1>${perso.mot ? `<p class="mot">${h(perso.mot)}</p>` : ""}</section>
      ${siens.length ? `<section class="section"><h2>Pour toi</h2>${grille(siens, m)}</section>` : ""}`;
  }
  const films = filmsGeneraux();
  const genres = [...new Set(films.flatMap((f) => f.g || []))].sort((a, b) => a.localeCompare(b, "fr"));
  const F = W.filtres, tri = F.tri || (m ? "pred" : "pub");
  const liste = trier(filtrer(films), m);
  const titre = perso ? "Toute la liste" : (m ? "Pour toi" : "Les mieux notés");
  const nbNouveaux = films.filter((f) => (W.nouveaux || {})[f.cle]).length;
  $("#vue").innerHTML = `${haut}
    <section class="section">
      ${perso ? `<h2>${titre}</h2>` : `<h1 class="titre-page">${titre}</h1>${m ? "" : `<p class="sous">Coche ✓ les films vus et note-les : la liste se classera pour toi.</p>`}`}
      <div class="filtres">
        <input class="recherche" type="search" placeholder="Titre, réalisateur…" value="${h(F.q)}" data-f="q" aria-label="Rechercher">
        <select data-f="tri" aria-label="Trier">
          ${m ? `<option value="pred"${tri === "pred" ? " selected" : ""}>Pour toi</option>` : ""}
          <option value="pub"${tri === "pub" ? " selected" : ""}>IMDb / Letterboxd</option>
          <option value="moi"${tri === "moi" ? " selected" : ""}>${h(nomNote())}</option>
          <option value="niveau"${tri === "niveau" ? " selected" : ""}>Plus accessibles</option>
          <option value="duree"${tri === "duree" ? " selected" : ""}>Plus courts</option>
        </select>
        <select data-f="genre" aria-label="Genre"><option value="">Genres</option>${genres.map((g) => `<option${g === F.genre ? " selected" : ""}>${h(g)}</option>`).join("")}</select>
        <span class="fourchette" title="Durée : par exemple 1h40 et 1h50"><span>Durée</span><input data-fd="dmin" inputmode="text" placeholder="1h30" value="${h(F.dmin || "")}" aria-label="Durée minimum"><span>à</span><input data-fd="dmax" inputmode="text" placeholder="2h" value="${h(F.dmax || "")}" aria-label="Durée maximum"></span>
        <select data-f="niveau" aria-label="Exigence"><option value="">Exigence</option>${[1, 2, 3, 4].map((n) => `<option value="${n}"${+F.niveau === n ? " selected" : ""}>Jusqu'à : ${NIVEAUX[n].toLowerCase()}</option>`).join("")}</select>
        <button class="puce${F.masquerVus ? " actif" : ""}" data-f="masquerVus">Masquer vus</button>
      </div>
      ${nbNouveaux ? `<p class="mini">${nbNouveaux} nouveau${nbNouveaux > 1 ? "x" : ""} depuis ta dernière visite.</p>` : ""}
      ${panneauFiltres(films)}
      <div id="resultats">${films.length ? grille(liste, m) : `<p class="vide">${W.donnees.maj ? "La liste est vide pour l'instant." : "Aucune liste publiée pour l'instant."}${W.erreurDonnees ? `<br><span class="mini">${h(W.erreurDonnees)}</span>` : ""}</p>`}</div>
    </section>`;
}

/* ------------------------------------------------------------------ menu de note (après ✓) */
function ouvrirNoteur(cle) {
  const f = W.parCle.get(cle);
  if (!f) return;
  const z = $("#noteur");
  z.innerHTML = `<div class="noteur-boite" role="dialog" aria-label="Ta note pour ${h(f.t)}">
    <div><b>${h(f.t)}</b> <span class="mini">✓ vu · ta note ?</span></div>
    <div class="etoiles grande" title="Moitié gauche d'une étoile : demi-étoile">${boutonsEtoiles(W.vus[cle], "data-n-etoile")}</div>
    <input class="champ" data-avis="${h(cle)}" placeholder="Un petit avis ? (facultatif)" maxlength="280" value="${h(W.avis[cle] || "")}">
    <div class="actions-fiche"><button class="bouton plein" data-noteur-ok>OK</button><button class="bouton petit" data-noteur-annuler>Pas vu, finalement</button></div></div>`;
  z.hidden = false;
  z.dataset.cle = cle;
}
function fermerNoteur() { const z = $("#noteur"); z.hidden = true; z.innerHTML = ""; }

/* ------------------------------------------------------------------ fiche */
function ouvrirFiche(cle, edition) {
  const f = W.parCle.get(cle) || filmProvisoire(cle);
  if (f && !W.details && W.donnees.details) chargerDetails().then(() => { if (!$("#fenetre").hidden && $("#fenetre").dataset.cle === cle && !$("#fenetre [data-edit-film]")) ouvrirFiche(cle); });
  if (!f) return;
  const e = ed(cle), m = modele(), vu = W.vus[cle], pr = vu == null ? predire(f, m) : null;
  const slug = quiEst(), motPerso = slug && (e.mots || {})[slug], spe = speciaux().has(cle);
  const pf = pfPrincipales(f).map((p) => p.l ? `<img src="${IMG}w92${h(p.l)}" alt="${h(p.n)}" title="${h(p.n)}">` : `<span class="puce">${h(p.n)}</span>`).join("");
  const id = cle.split(":")[1], film = cle.startsWith("m:");
  const liens = [
    f.ba && `<a class="bouton petit" href="https://www.youtube.com/watch?v=${h(f.ba)}" target="_blank" rel="noopener">▶ Bande-annonce</a>`,
    film && `<a class="bouton petit lien-logo" href="https://letterboxd.com/tmdb/${h(id)}/" target="_blank" rel="noopener">${LOGO_LB}Letterboxd</a>`,
    f.im && `<a class="bouton petit lien-logo" href="https://www.imdb.com/title/${h(f.im)}/" target="_blank" rel="noopener">${LOGO_IMDB}</a>`,
  ].filter(Boolean).join("");
  const notes = [
    pr && `<span class="note-src">Note prédite <b>${virg(pr.p)}</b><span class="sur">/10</span></span>`,
    f.n && `<span class="note-src">${h(nomNote())} <b>${virg(f.n)}</b><span class="sur">/10</span></span>`,
    f.ni && `<span class="note-src">${LOGO_IMDB}<b>${virg(f.ni)}</b><span class="sur">/10</span></span>`,
    f.nl && `<span class="note-src">${LOGO_LB}<b>${virg(f.nl, 2)}</b><span class="sur">/5</span></span>`,
  ].filter(Boolean).join("");
  const liste = (a) => (a || []).map((x) => `<li>${h(x)}</li>`).join("");
  $("#fenetre").innerHTML = `<article class="fiche" role="dialog" aria-modal="true" aria-label="${h(f.t)}">
    <button class="fermer" data-fermer aria-label="Fermer">×</button>
    <div class="fiche-fond">${f.b ? `<img src="${IMG}w1280${h(f.b)}" alt="" crossorigin="anonymous" data-cadrer>` : ""}</div>
    <div class="fiche-corps">
      <div class="affiche">${f.p ? `<img src="${IMG}w342${h(f.p)}" alt="">` : `<div class="sans">${h(f.t)}</div>`}</div>
      <div>
        ${spe ? `<span class="spe-fiche">${svgIcone("etoile", 13)}Spécialement recommandé pour toi</span>` : ""}
        <h2>${h(f.t)}</h2>
        <div class="meta">${[f.a, (f.r || []).join(", "), duree(f.d), (f.g || []).slice(0, 3).join(", ")].filter(Boolean).map(h).join(" · ")}</div>
        <div class="notes">${notes}</div>
        ${niveau(f) ? `<div class="ci-ligne">${jauge(niveau(f))}<span>${NIVEAUX[niveau(f)]}</span></div>` : ""}
        ${edition ? `<div class="edition-fiche" data-edit-film="${h(cle)}">${champsFilm(cle)}
          <div class="actions-fiche"><button class="bouton plein" data-enregistrer-fiche>Enregistrer</button><button class="bouton petit" data-annuler-fiche>Fermer l'édition</button></div></div>` : `
        ${tagsDe(f).length ? `<div class="puces">${tagsDe(f).map((t) => puce(t)).join("")}</div>` : ""}
        ${motPerso ? `<p class="mot perso-mot"><span class="mini">Pour toi</span>${h(motPerso)}</p>` : ""}
        ${e.mot || f.cmt ? `<p class="mot">${h(e.mot || f.cmt)}</p>` : ""}
        ${(e.pour || []).length || (e.contre || []).length ? `<div class="pour-contre">
          <div><h3>Points forts</h3><ul>${liste(e.pour)}</ul></div>
          <div><h3>Points négatifs</h3><ul>${liste(e.contre)}</ul></div></div>` : ""}
        ${editeurActif() ? `<p><button class="bouton petit" data-editer-fiche>✎ Modifier (messages, points forts…)</button></p>` : ""}`}
        ${f.s ? `<p class="sous" style="margin:10px 0">${h(f.s)}</p>` : ""}
        ${twDe(f).length ? `<div class="tw-cache"><button class="puce tw" data-tw>${svgIcone("attention")}Avertissements (${twDe(f).length})</button><div class="puces" hidden style="margin-top:8px">${twDe(f).map((t) => puce(t, { tw: true })).join("")}</div></div>` : ""}
        ${pf ? `<div class="fournisseurs" style="margin-top:14px"><span class="mini">Sur</span>${pf}</div>` : ""}
        <div class="actions-fiche">${liens}</div>
        <div class="actions-fiche">
          <button class="bouton petit${vu != null ? " actif" : ""}" data-vu>${vu != null ? "✓ Vu" : "✓ J'ai vu"}</button>
          ${vu != null ? `<span class="etoiles" title="Moitié gauche d'une étoile : demi-étoile">${boutonsEtoiles(vu, "data-etoile")}</span>`
            : `<button class="bouton petit${estEnvie(cle) ? " actif" : ""}" data-envie>${svgIcone("signet", 14)}${estEnvie(cle) ? "À voir ✓" : "À voir"}</button>`}
        </div>
        ${vu != null ? `<input class="champ" data-avis="${h(cle)}" placeholder="Un petit avis ? (facultatif)" maxlength="280" value="${h(W.avis[cle] || "")}">` : ""}
        ${avisAmis(cle)}
        ${pr ? pourquoiPredite(f, pr) : ""}
      </div>
    </div></article>`;
  // v8 : le bouton Retour du téléphone ferme la fiche (au lieu de quitter le site)
  if ($("#fenetre").hidden && !history.state?.waFiche) { try { history.pushState({ waFiche: 1 }, ""); } catch { /* rien */ } }
  $("#fenetre").hidden = false;
  $("#fenetre").dataset.cle = cle;
  $("#fenetre").dataset.edition = edition ? "1" : "";
  document.body.style.overflow = "hidden";
}
function fermerFiche(depuisHistorique) {
  if (!depuisHistorique && history.state?.waFiche) { W.fermetureVoulue = true; history.back(); return; }   // le popstate ci-dessous ferme
  $("#fenetre").hidden = true; $("#fenetre").innerHTML = ""; document.body.style.overflow = ""; rendre();
}
window.addEventListener("popstate", () => {
  const fen = $("#fenetre");
  if (fen.hidden || fen.querySelector("[data-bienvenue]")) return;
  const voulue = W.fermetureVoulue; W.fermetureVoulue = false;
  if (!voulue && fen.dataset.edition && W.modifie && !confirm("Fermer sans enregistrer ?")) { try { history.pushState({ waFiche: 1 }, ""); } catch { /* rien */ } return; }
  fermerFiche(true);
});

function noter(cle, n10) {
  if (n10 == null) { delete W.vus[cle]; envoyerEtat(); }
  else { W.vus[cle] = n10; if (W.envies[cle] === 1) delete W.envies[cle]; ecrireJSON(CLE_ENVIES, W.envies); signalerVu(cle); }
  ecrireJSON(CLE_VUS, W.vus);
}
// note d'après l'endroit touché : moitié gauche d'une étoile = demi-étoile
function noteDuClic(ev, bouton) {
  const r = bouton.getBoundingClientRect(), i = +(bouton.dataset.etoile || bouton.dataset.nEtoile);
  return (ev.clientX && ev.clientX < r.left + r.width / 2) ? i * 2 - 1 : i * 2;
}

/* ------------------------------------------------------------------ mes films (vus, à voir, import, code) */
function vueVus(params) {
  const onglet = params.get("o") || "vus";
  const vus = Object.entries(W.vus).map(([c, n]) => ({ f: W.parCle.get(c), n })).filter((x) => x.f);
  const spe = speciaux();
  const envies = W.donnees.films.filter((f) => estEnvie(f.cle)).sort((a, b) => spe.has(b.cle) - spe.has(a.cle));
  const nav = `<div class="filtres"><a class="puce${onglet === "vus" ? " actif" : ""}" href="#/vus">Vus · ${vus.length}</a>
    <a class="puce${onglet === "envies" ? " actif" : ""}" href="#/vus?o=envies">À voir · ${envies.length}</a></div>`;
  if (onglet === "envies") {
    $("#vue").innerHTML = `<h1 class="titre-page">Mes films</h1>${nav}
      ${envies.length ? grille(envies, modele()) : `<p class="vide">Rien à voir pour l'instant. Sur une fiche, touche « À voir ».</p>`}`;
    return;
  }
  $("#vue").innerHTML = `<h1 class="titre-page">Mes films</h1>${nav}
    <div class="filtres">
      <label class="bouton">Importer Letterboxd (.zip)<input type="file" accept=".zip,.csv" data-import="lb" hidden></label>
      <label class="bouton">Importer IMDb (.csv)<input type="file" accept=".csv" data-import="imdb" hidden></label>
      <button class="bouton" data-code="creer">Copier mon code</button>
      ${quiEst() ? `<label class="case-partage"><input type="checkbox" data-partage ${lire(CLE_PARTAGE) === "1" ? "checked" : ""}> Montrer mes notes et mes avis aux autres visiteurs (avec mon prénom)</label>` : ""}
      <button class="bouton" data-code="saisir">J'ai un code</button>
    </div>
    ${vus.length ? `<div class="grille" style="margin-top:18px">${vus.sort((a, b) => b.n - a.n).map((x) => carte(x.f, null)).join("")}</div>` : `<p class="vide">Aucun film coché. Touche ✓ sur une affiche.</p>`}
    ${Object.keys(W.vus).length ? `<p style="margin-top:28px"><button class="bouton petit" data-effacer>Tout effacer</button></p>` : ""}`;
}

function lireCSV(texte) {
  const lignes = [];
  let ligne = [], champ = "", guill = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guill) {
      if (c === '"' && texte[i + 1] === '"') { champ += '"'; i++; } else if (c === '"') guill = false; else champ += c;
    } else if (c === '"') guill = true;
    else if (c === ",") { ligne.push(champ); champ = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && texte[i + 1] === "\n") i++; ligne.push(champ); lignes.push(ligne); ligne = []; champ = ""; }
    else champ += c;
  }
  if (champ || ligne.length) { ligne.push(champ); lignes.push(ligne); }
  const tete = (lignes.shift() || []).map((x) => x.trim());
  return lignes.filter((l) => l.length > 1).map((l) => Object.fromEntries(tete.map((t, i) => [t, l[i] ?? ""])));
}

function trouver(titre, annee, im) {
  if (im) { const f = W.donnees.films.find((x) => x.im === im); if (f) return f; }
  const n = norm(titre), a = +annee || 0;
  return W.donnees.films.find((f) => (norm(f.t) === n || norm(f.to) === n || (f.tx || []).some((x) => norm(x) === n))
    && (!a || !f.a || Math.abs(f.a - a) <= 1));
}

async function importer(fichier, type) {
  let lignes = [];
  if (type === "lb" && /\.zip$/i.test(fichier.name)) {
    if (!window.JSZip) { toast("Import indisponible hors ligne."); return; }
    const zip = await window.JSZip.loadAsync(fichier);
    const lire = async (nom) => { const z = zip.file(new RegExp("(^|/)" + nom + "$")); return z[0] ? lireCSV(await z[0].async("string")) : []; };
    const vus = await lire("watched.csv"), notes = await lire("ratings.csv");
    lignes = [...vus.map((r) => ({ t: r.Name, a: r.Year, n: 0 })), ...notes.map((r) => ({ t: r.Name, a: r.Year, n: +r.Rating * 2 }))];
  } else {
    const rows = lireCSV(await fichier.text());
    lignes = rows.map((r) => ({ t: r.Title || r.Name, a: r.Year, im: r.Const, n: r["Your Rating"] ? +r["Your Rating"] : (r.Rating ? +r.Rating * 2 : 0) }));
  }
  let ok = 0;
  for (const l of lignes) {
    const f = trouver(l.t, l.a, l.im);
    if (!f) continue;
    if (l.n || W.vus[f.cle] == null) { if (W.vus[f.cle] == null) ok++; W.vus[f.cle] = l.n || W.vus[f.cle] || 0; }
  }
  ecrireJSON(CLE_VUS, W.vus);
  toast(ok ? `${ok} film${ok > 1 ? "s" : ""} ajouté${ok > 1 ? "s" : ""}` : "Aucun film de la liste trouvé");
  rendre();
}

function creerCode() {
  const brut = Object.entries(W.vus).map(([c, n]) => c.replace(":", "") + (n ? "-" + Math.round(n * 2) : "")).join(".");
  return btoa(brut).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function lireCode(code) {
  const b = atob(code.trim().replace(/-/g, "+").replace(/_/g, "/"));
  const r = {};
  for (const x of b.split(".")) {
    const m = /^([mt])(\d+)(?:-(\d+))?$/.exec(x);
    if (m) r[m[1] + ":" + m[2]] = m[3] ? +m[3] / 2 : 0;
  }
  return r;
}

/* ------------------------------------------------------------------ aide et bienvenue
   v6 : l'aide tient en une page courte, avec des onglets pour le détail (mots-clés, avertissements, note prédite).
   Les textes se changent en mode éditeur ; « ![légende]() » réserve la place d'une capture d'écran, à ajouter depuis
   la page Aide en mode éditeur (invisible pour les visiteurs tant qu'elle est vide). */
const ETAPES = `<div class="etapes">
  <div><i>1</i><span>Ce sont les films que je conseille. Filtre-les par mots-clés, avertissements, plateformes, durée ou exigence.</span></div>
  <div><i>2</i><span>Coche ✓ ceux que tu as vus et note-les (ou importe tes notes Letterboxd, IMDb).</span></div>
  <div><i>3</i><span>Dès trois notes, chaque film affiche ta note prédite : la liste se classe pour toi.</span></div>
  </div>`;
const AIDE_DEFAUT = `Bienvenue ! Ce site, c'est la liste des films que je vous recommande. Tout est expliqué ici en bref ; les onglets au-dessus donnent le détail (mots-clés, avertissements, note prédite).

# Trouver un film
Dans l'onglet **Films**, il y a tous les films que je vous conseille. Vous pouvez les filtrer avec les **mots-clés** que j'ai moi-même choisis (l'onglet Mots-clés explique chacun).
![Les filtres]()
Vous pouvez aussi écarter les films qui ont des **avertissements** (trigger warnings) qui vous gênent, et ne garder que les films disponibles sur **vos plateformes** de streaming.
![Les avertissements]()
Vous pouvez chercher un film, trier la liste selon les notes **IMDb** et **Letterboxd** (des notes données par énormément de monde), ou selon **NOM_NOTE**, pour voir mes préférés en premier. Le filtre **Durée** accepte une fourchette : si vous avez entre 1h40 et 1h50, écrivez-la.

# L'exigence
Certains films de la liste sont plus exigeants, plus « cinéphiles », donc moins faits pour tout le monde. L'**exigence** va de **grand public** à **pour cinéphiles confirmés**, en passant par **facile d'accès**, **un peu exigeant** et **pour cinéphiles**. Pratique si vous ne voulez pas d'un film d'auteur un peu long où il ne se passe pas grand-chose, ou au contraire si vous en avez envie.

# Noter les films que vous avez vus
Touchez la **coche ✓** sur une affiche, ou mettez directement une note. Si vous êtes arrivés par un lien à votre nom, les films que vous voyez et notez m'arrivent en notification : j'aime bien savoir ce que vous avez vu, pour en parler avec vous.
Dès trois notes, une **note prédite** apparaît sur chaque film : la note que vous devriez lui donner, d'après les films que vous avez déjà notés. La liste se classe alors pour vous (l'onglet Note prédite explique le calcul).

# La fiche d'un film
En touchant un film, vous avez les infos classiques (année, réalisateur, durée, genres), son **exigence**, la **note prédite**, **NOM_NOTE**, la note **IMDb** sur 10 et la note **Letterboxd** sur 5, et un synopsis.
Vous y trouvez aussi les **mots-clés** que j'ai mis, **mon avis** (pourquoi je le conseille), ses **points forts** et ses **points négatifs**, les **avertissements**, la **bande-annonce** et les pages **IMDb** et **Letterboxd**. « À voir » le met de côté dans vos films à voir.
![Une fiche de film]()

# Mes films
L'onglet **Mes films** garde vos films à voir et vos films vus. Si vous avez un compte **Letterboxd** ou **IMDb**, importez-y vos notes d'un coup plutôt que de tout cocher à la main.
**Letterboxd** : Réglages › Données › Exporter tes données (fichier .zip, à importer tel quel).
**IMDb** : Tes notes › ⋯ › Exporter (fichier .csv).
Vos notes restent dans ce navigateur. Pour les retrouver sur un autre appareil, copiez votre code dans « Mes films » et collez-le de l'autre côté.

J'espère que vous trouverez dans cette liste des films qui vous plairont beaucoup. Bon film !`;
const AIDE_PRED = `# Comment se calcule la note prédite
Elle part de la **note du public** (moyenne d'IMDb et de Letterboxd, ramenée sur 10).
Puis elle tient compte de **ta façon de noter** : si tu notes en général plus haut, ou plus bas, que le public, la note suit.
Ensuite, elle regarde **les films proches** que tu as notés : même réalisateur, mêmes genres, mêmes mots-clés, mêmes acteurs. Si tu as adoré les films proches, la note monte ; si tu ne les as pas aimés, elle descend.
Enfin, si tu notes souvent comme moi, **ma note** compte un peu.

# Bon à savoir
Il faut au moins trois notes pour qu'elle apparaisse, et plus tu notes de films, plus elle est juste.
Sur chaque fiche, « Pourquoi cette note prédite ? » détaille le calcul pour ce film-là.
Tout se calcule dans ton navigateur : tes notes ne partent nulle part pour ça.`;
const AIDE_TW = `Les avertissements (trigger warnings) signalent ce qui peut heurter : violence, suicide, agression… Ils se lisent sur chaque fiche (ils sont repliés, pour ne rien dévoiler) et le filtre « Sans ces avertissements » cache les films concernés.
**Attention :** il se peut que j'en oublie. J'essaie d'être le plus complet possible pour vous éviter une mauvaise surprise, mais n'hésitez pas à vérifier sur d'autres sources (par exemple doesthedogdie.com) si un sujet vous touche particulièrement.`;
const texteAide = () => (W.edits.aide || AIDE_DEFAUT).replaceAll("NOM_NOTE", nomNote());
function miniMarkdown(t) {            // # titre, paragraphes, **gras**, [texte](lien), ![légende](image)
  const img = (alt, src) => src
    ? `<figure class="aide-img"><img src="${h(src)}" alt="${h(alt)}" loading="lazy">${alt ? `<figcaption>${h(alt)}</figcaption>` : ""}</figure>`
    : editeurActif() ? `<button class="aide-place" data-aide-image="${h(alt)}">${svgIcone("camera", 18)}Ajouter la capture : ${h(alt)}</button>` : "";
  const enLigne = (x) => h(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a class="lien" href="$2" target="_blank" rel="noopener">$1</a>');
  return String(t || "").split(/\n\s*\n/).map((bloc) => bloc.split("\n").map((l) => {
    const im = /^!\[([^\]]*)\]\(([^)\s]*)\)\s*$/.exec(l.trim());
    if (im) return `</p>${img(im[1], im[2])}<p class="sous">`;
    return l.startsWith("# ") ? `</p><h2 class="aide-h">${enLigne(l.slice(2))}</h2><p class="sous">` : enLigne(l);
  }).join("<br>"))
    .map((b) => `<p class="sous">${b}</p>`).join("").replace(/<br><\/p>/g, "</p>").replace(/<\/p><br>/g, "</p>").replace(/<p class="sous"><br>/g, '<p class="sous">').replace(/<p class="sous"><\/p>/g, "");
}
function vueAide(params) {
  const o = params?.get("o") || "aide";
  const onglets = [["aide", "En bref"], ["mots", "Mots-clés"], ["tw", "Avertissements"], ["pred", "Note prédite"]];
  const nav = `<div class="filtres onglets-aide">${onglets.map(([k, l]) => `<a class="puce${o === k ? " actif" : ""}" href="#/aide?o=${k}">${l}</a>`).join("")}</div>`;
  const utilises = (k) => [...new Set(Object.values(W.edits.films).flatMap((x) => x[k] || []))];
  const definitions = (vals, tw) => `<div class="definitions">${vals.map((t) => `<div class="def">${puce(t, { tw })}<p>${h(descDe(t) || (tw ? "" : "Pas encore d'explication."))}</p>
      ${!tw && DERANGEANTS.has(norm(t)) ? `<p class="panneau-texte">${svgIcone("attention", 14)}Ces films peuvent être plus dérangeants que les autres, souvent plus expérimentaux.</p>` : ""}</div>`).join("")}</div>`;
  let corps;
  if (o === "mots") {
    const vals = [...new Set([...propTags(), ...utilises("tags")])];
    corps = `<p class="sous">Chaque film porte quelques mots-clés, choisis à la main. Touche-les dans le panneau Filtres pour ne garder que les films qui les ont tous.</p>${definitions(vals, false)}`;
  } else if (o === "tw") {
    const vals = [...new Set([...propTw(), ...utilises("tw")])];
    corps = `<div class="aide-texte">${miniMarkdown(W.edits.aideTw || AIDE_TW)}</div>${definitions(vals, true)}`;
  } else if (o === "pred") {
    corps = `<div class="aide-texte">${miniMarkdown(W.edits.aidePred || AIDE_PRED)}</div>`;
  } else corps = `<div class="aide-texte">${miniMarkdown(texteAide())}</div>`;
  $("#vue").innerHTML = `<div class="accueil-intro" style="margin-top:0">
    <h1 class="titre-page">Aide</h1>${nav}${corps}
    ${editeurActif() ? `<p><a class="bouton petit" href="#/editeur?o=reglages">✎ Modifier les textes</a></p>` : ""}
    <p class="mini" style="margin-top:40px">Liste mise à jour le ${h(W.donnees.maj || "—")} · <a href="#/editeur">Mode éditeur</a></p></div>`;
}
// mode éditeur : une capture d'écran pour l'aide, réduite puis enregistrée dans le dépôt (data/aide/…)
async function ajouterImageAide(legende) {
  const choix = document.createElement("input");
  choix.type = "file"; choix.accept = "image/*";
  choix.onchange = async () => {
    const fichier = choix.files[0]; if (!fichier) return;
    try {
      toast("Envoi de l'image…");
      const bmp = await createImageBitmap(fichier);
      const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/jpeg", 0.86);
      const chemin = `data/aide/${slugifier(legende) || "image"}-${Date.now().toString(36)}.jpg`;
      await api("PUT", "/contents/" + chemin, { message: "Weather Advice : image de l'aide", content: url.split(",")[1] });
      const lien = `https://raw.githubusercontent.com/${depot()}/HEAD/${chemin}`;
      const champ = ["aide", "aideTw", "aidePred"].find((k) => (k === "aide" ? texteBrutAide() : W.edits[k] || "").includes(`![${legende}]()`)) || "aide";
      const base = champ === "aide" ? texteBrutAide() : W.edits[champ];
      W.edits[champ] = base.replace(`![${legende}]()`, `![${legende}](${lien})`);
      await enregistrer();
    } catch (e) { toast("Image non envoyée : " + e.message); }
  };
  choix.click();
}
const texteBrutAide = () => W.edits.aide || AIDE_DEFAUT;
function bienvenue() {
  $("#fenetre").innerHTML = `<article class="fiche accueil-intro" style="padding:26px 24px" role="dialog" aria-modal="true">
    <img src="icones/logo.svg" alt="" class="logo-bienvenue">
    <h1 class="titre-page">Weather Advice</h1>
    <p class="sous">${h(W.donnees.auteur ? "Les films que " + W.donnees.auteur + " vous recommande" : "Des films recommandés")}, et la note que tu devrais leur donner.</p>
    ${ETAPES}
    <div class="actions-fiche"><button class="bouton plein" data-bienvenue>Voir les films</button><a class="bouton" href="#/aide" data-bienvenue>Toute l'aide</a></div></article>`;
  $("#fenetre").hidden = false;
}

/* ------------------------------------------------------------------ mode éditeur
   Le jeton GitHub reste dans ce navigateur ; les modifications sont enregistrées dans data/edits.json du dépôt. */
function depot() {
  const s = lire(CLE_DEPOT);
  if (s) return s;
  const m = /^([\w-]+)\.github\.io$/i.exec(location.hostname);
  const rep = location.pathname.split("/").filter(Boolean)[0];
  return m ? m[1] + "/" + (rep || m[1] + ".github.io") : "";
}
async function api(methode, chemin, corps) {
  const r = await fetch("https://api.github.com/repos/" + depot() + chemin, {
    method: methode, cache: "no-store",
    headers: { Authorization: "Bearer " + lire(CLE_JETON), Accept: "application/vnd.github+json" },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  if (!r.ok) throw new Error(r.status === 401 ? "Jeton refusé" : r.status === 404 ? "Dépôt ou fichier introuvable" : "Erreur GitHub " + r.status);
  return r.json();
}
const b64 = (s) => { const o = new TextEncoder().encode(s); let b = ""; o.forEach((x) => { b += String.fromCharCode(x); }); return btoa(b); };
const deb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

async function connecterEditeur() {
  try {
    const r = await api("GET", "/contents/data/edits.json");
    W.sha = r.sha;
    W.edits = Object.assign({ films: {}, personnes: {}, tags: [], tw: [] }, JSON.parse(deb64(r.content)));
    if (corrigerNoms()) W.modifie = true;
  } catch (e) {
    if (!/introuvable/.test(e.message)) throw e;
    W.sha = "";                                   // pas encore de fichier : il sera créé au premier enregistrement
  }
  await chargerCatalogue();
}
async function enregistrer() {
  W.edits.maj = new Date().toISOString().slice(0, 10);
  const r = await api("PUT", "/contents/data/edits.json", {
    message: "Weather Advice : modifications", content: b64(JSON.stringify(W.edits, null, 1)), sha: W.sha || undefined,
  });
  W.sha = r.content.sha; W.modifie = false;
  toast("Enregistré");
  rendre();
}

function vueEditeur(params) {
  if (!lire(CLE_JETON) || W.sha == null) {
    $("#vue").innerHTML = `<div class="accueil-intro" style="margin-top:0"><h1 class="titre-page">Mode éditeur</h1>
      <p class="sous">Réservé au propriétaire de la liste. Colle un jeton GitHub qui a le droit d'écrire dans le dépôt.</p>
      <label class="etiq" for="jeton">Jeton GitHub</label><input class="champ" id="jeton" type="password" autocomplete="off" value="${h(lire(CLE_JETON))}">
      <label class="etiq" for="depot">Dépôt</label><input class="champ" id="depot" placeholder="pseudo/weather-advice" value="${h(depot())}">
      <p style="margin-top:14px"><button class="bouton plein" data-connexion>Se connecter</button></p>
      <p class="mini">Le jeton reste dans ce navigateur. Il n'est jamais publié.</p></div>`;
    return;
  }
  const onglet = params.get("o") || "films";
  const aRelire = W.donnees.films.filter((f) => !f.hors && !ed(f.cle).rev);
  const nav = `<div class="filtres"><a class="puce${onglet === "relire" ? " actif" : ""}" href="#/editeur?o=relire">À relire${aRelire.length ? ` (${aRelire.length})` : ""}</a>
    <a class="puce${onglet === "films" ? " actif" : ""}" href="#/editeur?o=films">Films</a>
    <a class="puce${onglet === "personnes" ? " actif" : ""}" href="#/editeur?o=personnes">Personnes</a>
    <a class="puce${onglet === "reglages" ? " actif" : ""}" href="#/editeur?o=reglages">Réglages</a>
    <span style="flex:1"></span><button class="bouton petit" data-deconnexion>Se déconnecter</button></div>`;
  const barre = `<div class="barre-edit"><button class="bouton plein" data-enregistrer${W.modifie ? "" : " disabled"}>Enregistrer</button>
    <span class="mini">${W.modifie ? "Modifications non enregistrées" : "Tout est enregistré"}</span></div>`;
  if (params.get("film")) { $("#vue").innerHTML = nav + editeurFilm(params.get("film")) + barre; return; }
  if (params.get("p")) { $("#vue").innerHTML = nav + editeurPersonne(params.get("p")) + barre; return; }
  if (onglet === "reglages") { $("#vue").innerHTML = nav + editeurReglages() + barre; return; }
  if (onglet === "relire") {
    // les films pas encore relus, les plus récents dans la liste d'abord (nouveaux films publiés par Silencio)
    const ordre = aRelire.slice().sort((a, b) => (a.rang ?? 999) - (b.rang ?? 999));
    $("#vue").innerHTML = nav + `<h1 class="titre-page">À relire</h1>
      <p class="sous">Les mots-clés et avertissements en pointillés sont posés automatiquement (genres, durée, mots-clés TMDB). Touche-en un pour le refuser, ajoute ce qui manque, puis « C'est bon ».</p>
      ${ordre.length ? `<p><button class="bouton petit" data-relu-tout>Tout marquer comme relu</button></p>${ordre.slice(0, 40).map(ligneRelire).join("")}${ordre.length > 40 ? `<p class="mini">Et ${ordre.length - 40} autres : ils apparaissent au fur et à mesure.</p>` : ""}`
        : `<p class="vide">Tout est relu. Les nouveaux films de la liste arriveront ici.</p>`}` + barre;
    return;
  }
  if (onglet === "personnes") {
    const ps = Object.entries(W.edits.personnes);
    $("#vue").innerHTML = nav + `<h1 class="titre-page">Personnes</h1>
      <div class="filtres"><input class="recherche" id="nouvelle" placeholder="Prénom"><button class="bouton" data-ajout-personne>+</button></div>
      ${ps.map(([s, p]) => `<div class="ligne-edit" style="grid-template-columns:1fr auto auto"><a href="#/editeur?p=${h(s)}"><b>${h(p.nom)}</b> <span class="mini">${(p.films || []).length} film(s)</span></a>
        <button class="bouton petit" data-copier="${h(s)}">Copier le lien</button><a class="bouton petit" href="#/editeur?p=${h(s)}">Modifier</a></div>`).join("") || `<p class="vide">Ajoute une personne pour créer son lien.</p>`}` + barre;
    return;
  }
  const q = norm(params.get("q") || "");
  const films = W.donnees.films.filter((f) => !f.hors && (!q || norm(f.t).includes(q)));
  $("#vue").innerHTML = nav + `<h1 class="titre-page">Films de la liste</h1>
    <div class="filtres"><input class="recherche" data-q-editeur placeholder="Chercher" value="${h(params.get("q") || "")}"></div>
    <p class="mini">Ctrl + clic (ou Maj + clic pour une plage) pour choisir plusieurs films et les modifier d'un coup.</p>
    ${films.map((f) => { const e = ed(f.cle); return `<div class="ligne-edit${(W.sel || new Set()).has(f.cle) ? " choisi" : ""}" data-sel="${h(f.cle)}">${f.p ? `<img src="${IMG}w92${h(f.p)}" alt="">` : "<span></span>"}
      <div><b>${h(f.t)}</b> <span class="mini">${h(f.a || "")}</span><div class="mini">${[...tagsDe(f), ...twDe(f).map((t) => "⚠ " + t)].map(h).join(", ") || "—"}</div></div>
      <a class="bouton petit" href="#/editeur?film=${encodeURIComponent(f.cle)}">Modifier</a></div>`; }).join("")}` + barre;
}

// une ligne de la page « À relire » : affiche, titre, mots-clés et avertissements (auto en pointillés)
function ligneRelire(f) {
  const e = ed(f.cle);
  const puces = (nom) => {
    const auto = autoDe(f, nom), mains = e[nom] || [], prop = nom === "tw" ? propTw() : propTags();
    const reste = prop.filter((x) => !mains.includes(x) && !auto.includes(x));
    return `<div class="puces" data-groupe="${nom}">${mains.map((t) => puce(t, { balise: "button", tw: nom === "tw", actif: true, attrs: `data-bascule="${h(t)}" title="Touche pour l'enlever"` })).join("")}
      ${auto.map((t) => puce(t, { balise: "button", tw: nom === "tw", actif: true, attrs: `data-bascule="${h(t)}" data-auto="1" title="Automatique : touche pour le refuser"` })).join("")}
      <select class="ajout-puce" data-ajout-puce="${nom}"><option value="">+ ${nom === "tw" ? "avertissement" : "mot-clé"}</option>${reste.map((x) => `<option>${h(x)}</option>`).join("")}</select></div>`;
  };
  return `<div class="ligne-relire" data-relire data-edit-film="${h(f.cle)}">${f.p ? `<img src="${IMG}w92${h(f.p)}" alt="">` : "<span></span>"}
    <div><a href="#/editeur?film=${encodeURIComponent(f.cle)}"><b>${h(f.t)}</b></a> <span class="mini">${h([f.a, (f.r || [])[0]].filter(Boolean).join(" · "))}</span>
      ${puces("tags")}${puces("tw")}</div>
    <button class="bouton petit" data-relu="${h(f.cle)}">C'est bon</button></div>`;
}
function champListe(nom, valeurs, proposes, etiquette, f) {
  const auto = f ? autoDe(f, nom) : [], e = f ? ed(f.cle) : {};
  const refuses = f ? (nom === "tw" ? e.twNon : e.non) || [] : [];
  const tous = [...new Set([...proposes, ...valeurs, ...auto])];
  const etat = (t) => auto.includes(t) ? ` data-auto="1" title="Posé automatiquement : touche pour le refuser"`
    : refuses.some((x) => norm(x) === norm(t)) ? ` data-refuse="1" title="Refusé : touche pour le remettre"` : "";
  return `<label class="etiq">${etiquette}${auto.length ? ` · <span class="auto-leg">pointillés = automatique</span>` : ""}</label><div class="puces" data-groupe="${nom}">
    ${tous.map((t) => puce(t, { balise: "button", tw: nom === "tw", actif: valeurs.includes(t) || auto.includes(t), attrs: `data-bascule="${h(t)}"${etat(t)}` })).join("")}
    <input class="champ" style="width:160px;min-height:30px;padding:4px 10px" placeholder="+ autre" data-libre="${nom}"></div>`;
}
function editeurFilm(cle) {
  const f = W.parCle.get(cle) || {}, e = ed(cle);
  return `<div data-edit-film="${h(cle)}"><h1 class="titre-page">${h(f.t || cle)}</h1>${champsFilm(cle)}
    <p><a class="bouton petit" href="#/editeur?o=films">‹ Films</a></p></div>`;
}
// les champs d'un film, dans le mode éditeur comme sur la fiche
function champsFilm(cle) {
  const f = W.parCle.get(cle) || {}, e = ed(cle);
  const ps = Object.entries(W.edits.personnes);
  const pourQui = ps.length ? `<label class="etiq">Pour une personne · le film passe en tête de sa page ; « spécialement » le met dans ses films à voir</label>
    <div class="pour-qui">${ps.map(([sl, p]) => {
      const a = (p.films || []).includes(cle), sp = (p.spe || []).includes(cle);
      return `<div class="ligne-pour" data-slug="${h(sl)}">
        <label class="case"><input type="checkbox" data-pour-film${a ? " checked" : ""}> ${h(p.nom)}</label>
        <label class="case"><input type="checkbox" data-spe${sp ? " checked" : ""}> ${svgIcone("etoile", 13)} spécialement</label>
        <input class="champ" data-mot-pour placeholder="Message pour ${h(p.nom)}" value="${h((e.mots || {})[sl] || "")}"></div>`;
    }).join("")}</div>` : `<p class="mini">Pour écrire à une personne en particulier, crée-la d'abord (Mode éditeur › Personnes).</p>`;
  return `<label class="etiq" for="mot-${h(cle)}">Message général · pour tout le monde</label>
    <textarea class="champ" id="mot-${h(cle)}" data-champ="mot" placeholder="${h(f.cmt || "Ce que tu veux dire de ce film")}">${h(e.mot || "")}</textarea>
    ${pourQui}
    <div class="pour-contre">
      <div><label class="etiq">Points forts · un par ligne</label><textarea class="champ" data-champ="pour">${h((e.pour || []).join("\n"))}</textarea></div>
      <div><label class="etiq">Points négatifs · un par ligne</label><textarea class="champ" data-champ="contre">${h((e.contre || []).join("\n"))}</textarea></div>
    </div>
    <label class="etiq">Niveau cinéphile${f.ci ? ` · calculé : ${f.ci}` : ""}</label>
    <div class="puces" data-niveau-film>${[1, 2, 3, 4, 5].map((n) => `<button class="puce${(e.ci || f.ci) === n ? " actif" : ""}" data-ci="${n}" title="${NIVEAUX[n]}">${n} · ${NIVEAUX[n]}</button>`).join("")}${e.ci ? `<button class="puce" data-ci="0">Revenir au calcul</button>` : ""}</div>
    ${champListe("tags", e.tags || [], propTags(), "Mots-clés", f.cle ? f : null)}
    ${champListe("tw", e.tw || [], propTw(), "Avertissements", f.cle ? f : null)}`;
}

function editeurReglages() {
  // toutes les étiquettes : proposées et déjà posées sur un film
  const utilisees = (cle) => Object.values(W.edits.films).flatMap((x) => x[cle] || []);
  const ligne = (k, v) => {
    const st = styleDe(v), prop = (k === "propTw" ? propTw() : propTags()).includes(v);
    return `<div class="ligne-style" data-style="${h(v)}">
      <span class="apercu">${puce(v, { tw: k === "propTw" })}</span>
      <span class="nuancier">${COULEURS.map((c) => `<button class="pastille-c${st.c === c ? " choisie" : ""}" style="--c:${c}" data-couleur="${c}" aria-label="Couleur ${c}"></button>`).join("")}
        <label class="pastille-c libre${st.c && !COULEURS.includes(st.c) ? " choisie" : ""}" style="--c:${h(st.c || "#ffffff")}" title="Autre couleur"><input type="color" data-couleur-libre value="${h(st.c || "#ffffff")}"></label>
        <button class="pastille-c aucune${st.c ? "" : " choisie"}" data-couleur="" aria-label="Sans couleur"></button></span>
      <details class="choix-icone"><summary class="icone-btn" aria-label="Icône">${st.i ? svgIcone(st.i, 16) : "<span class=\"mini\">icône</span>"}</summary>
        <div class="grille-icones"><button data-icone="" class="${st.i ? "" : "choisie"}" aria-label="Sans icône">∅</button>${Object.keys(ICONES).map((i) => `<button data-icone="${i}" class="${st.i === i ? "choisie" : ""}" aria-label="${i}" title="${i}">${svgIcone(i, 18)}</button>`).join("")}</div></details>
      ${prop ? `<button class="icone-btn" data-prop-suppr="${h(v)}" title="Ne plus proposer" aria-label="Ne plus proposer ${h(v)}">×</button>` : `<span class="mini">posée</span>`}
      <input class="champ desc-champ" data-desc="${h(v)}" placeholder="Explication (page Aide)" value="${h(descDe(v))}">
    </div>`;
  };
  const liste = (k, vals) => `<div class="styles" data-prop="${k}">${[...new Set([...vals, ...utilisees(k === "propTw" ? "tw" : "tags")])].map((v) => ligne(k, v)).join("")}
    <input class="champ" style="width:200px;min-height:34px;padding:4px 10px;margin-top:8px" placeholder="+ ajouter" data-prop-ajout="${k}"></div>`;
  return `<h1 class="titre-page">Réglages</h1>
    <label class="etiq" for="nomnote">Nom de ta note sur les fiches</label><input class="champ" id="nomnote" data-nomnote value="${h(nomNote())}" style="max-width:280px">
    <label class="etiq">Mots-clés · couleur, icône et explication</label>${liste("propTags", propTags())}
    <label class="etiq">Avertissements · icône et explication</label>${liste("propTw", propTw())}
    <label class="etiq" for="aide">Aide › En bref</label>
    <textarea class="champ" id="aide" data-aide="aide" style="min-height:300px">${h(W.edits.aide ?? AIDE_DEFAUT)}</textarea>
    <label class="etiq" for="aidetw">Aide › Avertissements (texte d'introduction)</label>
    <textarea class="champ" id="aidetw" data-aide="aideTw" style="min-height:120px">${h(W.edits.aideTw ?? AIDE_TW)}</textarea>
    <label class="etiq" for="aidepred">Aide › Note prédite</label>
    <textarea class="champ" id="aidepred" data-aide="aidePred" style="min-height:160px">${h(W.edits.aidePred ?? AIDE_PRED)}</textarea>
    <p class="mini"># Titre · une ligne vide entre deux paragraphes · **gras** · [texte](lien) · ![légende]() réserve une capture d'écran, à ajouter depuis la page Aide · NOM_NOTE = le nom de ta note. Vide = texte d'origine.</p>`;
}

function editeurPersonne(slug) {
  const p = W.edits.personnes[slug];
  if (!p) return `<p class="vide">Personne introuvable.</p>`;
  const choisis = (p.films || []).map((c) => W.parCle.get(c) || (W.catalogue || []).find((x) => x.cle === c) || { cle: c, t: c });
  return `<div data-edit-personne="${h(slug)}"><h1 class="titre-page">${h(p.nom)}</h1>
    <label class="etiq" for="salut">Salutation</label><input class="champ" id="salut" data-pchamp="salut" placeholder="Salut ${h(p.nom)}" value="${h(p.salut || "")}">
    <label class="etiq" for="pmot">Un mot</label><textarea class="champ" id="pmot" data-pchamp="mot">${h(p.mot || "")}</textarea>
    <label class="etiq">Films pour ${h(p.nom)} · en tête de sa page, même hors de la liste générale</label>
    ${choisis.map((f) => `<div class="ligne-pour" data-slug="${h(slug)}" data-cle-film="${h(f.cle)}"><span>${h(f.t)} <span class="mini">${h(f.a || "")}${W.parCle.has(f.cle) ? "" : " · visible après la prochaine publication Silencio"}</span></span>
      <label class="case"><input type="checkbox" data-spe${(p.spe || []).includes(f.cle) ? " checked" : ""}> ${svgIcone("etoile", 13)} spécialement</label>
      <input class="champ" data-mot-pour placeholder="Message pour ${h(p.nom)}" value="${h((ed(f.cle).mots || {})[slug] || "")}">
      <button class="bouton petit" data-retirer="${h(f.cle)}" aria-label="Retirer">−</button></div>`).join("")}
    <div class="filtres" style="margin-top:10px"><input class="recherche" list="cat" data-chercher-film placeholder="Ajouter un film (tous mes films notés)">
    <datalist id="cat">${[...W.donnees.films, ...(W.catalogue || [])].filter((f, i, a) => a.findIndex((x) => x.cle === f.cle) === i)
      .map((f) => `<option value="${h(f.t)} (${h(f.a || "")})" data-cle="${h(f.cle)}"></option>`).join("")}</datalist>
    <button class="bouton" data-ajouter-film>+</button></div>
    <p style="margin-top:16px" class="flex"><button class="bouton petit" data-copier="${h(slug)}">Copier le lien</button>
    <button class="bouton petit" data-suppr-personne="${h(slug)}">Supprimer</button> <a class="bouton petit" href="#/editeur?o=personnes">‹ Personnes</a></p></div>`;
}
const editeurActif = () => !!lire(CLE_JETON) && W.sha != null;
const propTags = () => W.edits.propTags || TAGS_DEFAUT;      // réglables dans Mode éditeur › Réglages
const propTw = () => W.edits.propTw || TW_DEFAUT;
function marquer() { W.modifie = true; const b = $("[data-enregistrer]"); if (b) { b.disabled = false; b.nextElementSibling.textContent = "Modifications non enregistrées"; } }
const editFilm = (cle) => (W.edits.films[cle] ||= {});
const slugifier = (s) => norm(s).slice(0, 24) || "ami";
function lienPersonne(slug) { return location.origin + location.pathname + "?pour=" + encodeURIComponent(slug); }

/* ------------------------------------------------------------------ sélection de plusieurs films (mode éditeur) */
let dernierChoisi = null;
// Maj + clic ne surligne pas le texte de la page
document.addEventListener("mousedown", (ev) => { if (editeurActif() && (ev.shiftKey || ev.ctrlKey || ev.metaKey) && ev.target.closest("[data-sel], .carte-film")) ev.preventDefault(); });
function choisirFilm(el, plage) {
  W.sel ||= new Set();
  const cle = el.dataset.sel || el.dataset.cle;
  const tous = $$("[data-sel], .carte-film").map((x) => x.dataset.sel || x.dataset.cle);
  if (plage && dernierChoisi && tous.includes(dernierChoisi)) {
    const [a, b] = [tous.indexOf(dernierChoisi), tous.indexOf(cle)].sort((x, y) => x - y);
    tous.slice(a, b + 1).forEach((c) => W.sel.add(c));
  } else if (W.sel.has(cle)) W.sel.delete(cle); else W.sel.add(cle);
  dernierChoisi = cle;
  $$("[data-sel], .carte-film").forEach((x) => x.classList.toggle("choisi", W.sel.has(x.dataset.sel || x.dataset.cle)));
  barreSelection();
}
function barreSelection() {
  let b = $("#barre-sel");
  const n = (W.sel || new Set()).size;
  if (!n) { b?.remove(); return; }
  if (!b) { b = document.createElement("div"); b.id = "barre-sel"; document.body.appendChild(b); }
  const opts = (vals) => vals.map((v) => `<option value="${h(v)}">${h(v)}</option>`).join("");
  const ps = Object.entries(W.edits.personnes);
  b.innerHTML = `<b>${n} film${n > 1 ? "s" : ""}</b>
    <select data-sel-champ="tags"><option value="">+ / − mot-clé</option>${opts(propTags())}</select>
    <select data-sel-champ="tw"><option value="">+ / − avertissement</option>${opts(propTw())}</select>
    <select data-sel-champ="ci"><option value="">Exigence</option>${[1, 2, 3, 4, 5].map((i) => `<option value="${i}">${i} · ${NIVEAUX[i]}</option>`).join("")}<option value="0">Revenir au calcul</option></select>
    ${ps.length ? `<select data-sel-champ="pour"><option value="">Pour…</option>${ps.map(([sl, p]) => `<option value="${h(sl)}">${h(p.nom)}</option>`).join("")}</select>` : ""}
    <button class="bouton plein petit" data-enregistrer${W.modifie ? "" : " disabled"}>Enregistrer</button><span class="mini">${W.modifie ? "non enregistré" : ""}</span>
    <button class="bouton petit" data-sel-action="vider">Désélectionner</button>`;
}
function appliquerSelection(champ, v) {
  const cles = [...(W.sel || [])];
  if (!v || !cles.length) return;
  if (champ === "ci") cles.forEach((c) => { const e = editFilm(c); if (+v) e.ci = +v; else delete e.ci; });
  else if (champ === "pour") {
    const p = W.edits.personnes[v], tous = cles.every((c) => (p.films || []).includes(c));
    p.films = tous ? (p.films || []).filter((c) => !cles.includes(c)) : [...new Set([...(p.films || []), ...cles])];
    if (tous) p.spe = (p.spe || []).filter((c) => !cles.includes(c));
    toast(`${tous ? "Retirés de" : "Ajoutés à"} la page de ${p.nom}`);
  } else {
    const eff = (c) => { const f = W.parCle.get(c); return f ? (champ === "tw" ? twDe(f) : tagsDe(f)) : ed(c)[champ] || []; };
    const kNon = champ === "tw" ? "twNon" : "non";
    const tous = cles.every((c) => eff(c).includes(v));    // tous l'ont déjà : on l'enlève à tous (et on refuse l'automatique)
    cles.forEach((c) => { const e = editFilm(c);
      if (tous) { e[champ] = (e[champ] || []).filter((x) => x !== v); e[kNon] = [...new Set([...(e[kNon] || []), v])]; }
      else { e[champ] = [...new Set([...(e[champ] || []), v])]; e[kNon] = (e[kNon] || []).filter((x) => norm(x) !== norm(v)); } });
    toast(`${v} : ${tous ? "retiré de" : "ajouté à"} ${cles.length} film${cles.length > 1 ? "s" : ""}`);
  }
  W.modifie = true;
  barreSelection();
}
function agirSelection(a) {
  if (a === "vider") { W.sel = new Set(); dernierChoisi = null; $$(".choisi").forEach((x) => x.classList.remove("choisi")); barreSelection(); }
}

/* ------------------------------------------------------------------ routeur et événements */
function rendre() {
  const [chemin, qs] = (location.hash.slice(1) || "/").split("?");
  const params = new URLSearchParams(qs || location.search);
  const page = chemin.replace(/^\//, "") || "accueil";
  $$("#nav a").forEach((a) => a.classList.toggle("actif", a.dataset.nav === page));
  if (page === "vus") vueVus(params);
  else if (page === "aide") vueAide(params);
  else if (page === "editeur") vueEditeur(params);
  else vueAccueil();
  if (typeof barreSelection === "function") barreSelection();
}

document.addEventListener("click", async (ev) => {
  const t = ev.target.closest("button, [data-cle], a, label") || ev.target;
  const fen = $("#fenetre");
  if (ev.target === fen && !fen.querySelector("[data-bienvenue]")) {
    if (fen.dataset.edition && W.modifie && !confirm("Fermer sans enregistrer ?")) return;
    return fermerFiche();
  }
  if (t.matches("[data-fermer]")) return fermerFiche();
  // ✓ en un clic sur l'affiche, puis le menu de note
  if (t.matches("[data-vu-rapide]")) { noter(t.dataset.vuRapide, 0); rendre(); return ouvrirNoteur(t.dataset.vuRapide); }
  if (t.matches("[data-renoter]")) return ouvrirNoteur(t.dataset.renoter);
  if (t.matches("[data-n-etoile]")) {
    const cle = $("#noteur").dataset.cle;
    noter(cle, noteDuClic(ev, t));
    $$("#noteur [data-n-etoile]").forEach((b, i) => { const n5 = W.vus[cle] / 2; b.className = n5 >= i + 1 ? "plein" : n5 >= i + 0.5 ? "demi" : ""; });
    return;
  }
  if (t.matches("[data-noteur-ok]") || t.matches("[data-noteur-annuler]") || ev.target === $("#noteur")) {
    if (t.matches("[data-noteur-annuler]")) noter($("#noteur").dataset.cle, null);
    fermerNoteur();
    if (!fen.hidden && fen.dataset.cle) return ouvrirFiche(fen.dataset.cle, fen.dataset.edition === "1");
    return rendre();
  }
  if (t.matches("[data-envie]")) { basculerEnvie(fen.dataset.cle); return ouvrirFiche(fen.dataset.cle); }
  if (t.matches("[data-effacer-filtres]")) { Object.assign(W.filtres, { tags: [], sans: [], pf: [] }); return rendre(); }
  if (t.matches("[data-panneau]")) { W.filtres.panneau = !t.parentElement.open; return; }
  if (t.matches("[data-bienvenue]")) { poser(CLE_BIENVENUE, "1"); fen.hidden = true; fen.innerHTML = ""; return; }
  if (t.matches("[data-aide-image]")) return ajouterImageAide(t.dataset.aideImage);
  // v6 : mode éditeur, Ctrl (ou Cmd) + clic choisit un film, Maj + clic toute une plage ; une barre agit sur tous
  if (editeurActif() && (ev.ctrlKey || ev.metaKey || ev.shiftKey) && t.closest("[data-sel], .carte-film")) {
    ev.preventDefault();
    return choisirFilm(t.closest("[data-sel], .carte-film"), ev.shiftKey);
  }
  if (t.matches("[data-sel-action]")) return agirSelection(t.dataset.selAction);
  if (t.matches(".carte-film") && !location.hash.startsWith("#/editeur")) return ouvrirFiche(t.dataset.cle);
  if (t.matches("[data-tw]")) { t.nextElementSibling.hidden = !t.nextElementSibling.hidden; return; }
  if (t.matches("[data-etoile]")) { const cle = fen.dataset.cle; noter(cle, noteDuClic(ev, t)); return ouvrirFiche(cle); }
  if (t.matches("[data-vu]")) {
    const cle = fen.dataset.cle, deja = W.vus[cle] != null;
    noter(cle, deja ? null : 0); ouvrirFiche(cle);
    return deja ? undefined : ouvrirNoteur(cle);
  }
  if (t.matches("[data-f='masquerVus']")) { W.filtres.masquerVus = !W.filtres.masquerVus; return rendre(); }
  if (t.matches("[data-code='creer']")) {
    const code = creerCode();
    try { await navigator.clipboard.writeText(code); toast("Code copié"); } catch { prompt("Ton code :", code); }
    return;
  }
  if (t.matches("[data-code='saisir']")) {
    const c = prompt("Colle ton code :");
    if (!c) return;
    try { Object.assign(W.vus, lireCode(c)); ecrireJSON(CLE_VUS, W.vus); toast("Notes récupérées"); rendre(); } catch { toast("Code illisible"); }
    return;
  }
  if (t.matches("[data-effacer]") && confirm("Effacer tous tes films cochés ?")) { W.vus = {}; ecrireJSON(CLE_VUS, {}); envoyerEtat(); return rendre(); }
  // éditeur
  if (t.matches("[data-connexion]")) {
    poser(CLE_JETON, $("#jeton").value.trim()); poser(CLE_DEPOT, $("#depot").value.trim());
    try { await connecterEditeur(); rendre(); } catch (e) { toast(e.message); }
    return;
  }
  if (t.matches("[data-deconnexion]")) { poser(CLE_JETON, ""); W.sha = null; location.hash = "#/"; return; }
  if (t.matches("[data-enregistrer]")) { try { await enregistrer(); } catch (e) { toast(e.message); } return; }
  if (t.matches("[data-editer-fiche]")) return ouvrirFiche(fen.dataset.cle, true);
  if (t.matches("[data-annuler-fiche]")) return ouvrirFiche(fen.dataset.cle, false);
  if (t.matches("[data-enregistrer-fiche]")) {
    try { await enregistrer(); ouvrirFiche(fen.dataset.cle, false); } catch (e) { toast(e.message); }
    return;
  }
  if (t.matches("[data-couleur]") || t.matches("[data-icone]")) {
    const nom = t.closest("[data-style]").dataset.style, st = { ...styleDe(nom) };
    if (t.matches("[data-couleur]")) st.c = t.dataset.couleur || undefined; else st.i = t.dataset.icone || undefined;
    W.edits.styles = { ...(W.edits.styles || {}), [nom]: JSON.parse(JSON.stringify(st)) };
    marquer(); return rendre();
  }
  if (t.matches("[data-prop-suppr]")) {
    const k = t.closest("[data-prop]").dataset.prop, v = t.dataset.propSuppr;
    W.edits[k] = (k === "propTw" ? propTw() : propTags()).filter((x) => x !== v); marquer(); return rendre();
  }
  if (t.matches("[data-ci]")) {
    const cle = t.closest("[data-edit-film]").dataset.editFilm, e = editFilm(cle), n = +t.dataset.ci;
    if (n) e.ci = n; else delete e.ci;
    marquer();
    if (t.closest("#fenetre")) return ouvrirFiche($("#fenetre").dataset.cle, true);
    return rendre();
  }
  if (t.matches("[data-bascule]")) {
    const groupe = t.closest("[data-groupe]").dataset.groupe, cle = t.closest("[data-edit-film]").dataset.editFilm;
    const e = editFilm(cle), v = t.dataset.bascule, kNon = groupe === "tw" ? "twNon" : "non";
    if (t.dataset.auto) e[kNon] = [...new Set([...(e[kNon] || []), v])];                 // refuser un automatique
    else if (t.dataset.refuse) e[kNon] = (e[kNon] || []).filter((x) => norm(x) !== norm(v));   // le remettre
    else e[groupe] = (e[groupe] || []).includes(v) ? e[groupe].filter((x) => x !== v) : [...(e[groupe] || []), v];
    marquer();
    const zone = t.closest("[data-relire]");
    if (zone) { zone.outerHTML = ligneRelire(W.parCle.get(cle)); return; }
    const bloc = t.closest("[data-groupe]"), f = W.parCle.get(cle);
    bloc.previousElementSibling.remove(); bloc.outerHTML = champListe(groupe, e[groupe] || [], groupe === "tw" ? propTw() : propTags(), groupe === "tw" ? "Avertissements" : "Mots-clés", f);
    return;
  }
  if (t.matches("[data-relu]")) {
    editFilm(t.dataset.relu).rev = 1; marquer();
    t.closest("[data-relire]").remove();
    return;
  }
  if (t.matches("[data-relu-tout]")) {
    if (!confirm("Marquer tous les films comme relus ? Leurs mots-clés automatiques restent affichés.")) return;
    W.donnees.films.forEach((f) => { if (!f.hors) editFilm(f.cle).rev = 1; }); marquer(); return rendre();
  }
  if (t.matches("[data-ajout-personne]")) {
    const nom = $("#nouvelle").value.trim(); if (!nom) return;
    let s = slugifier(nom), i = 2; while (W.edits.personnes[s]) s = slugifier(nom) + i++;
    W.edits.personnes[s] = { nom, films: [] }; marquer(); location.hash = "#/editeur?p=" + s; return;
  }
  if (t.matches("[data-copier]")) {
    const l = lienPersonne(t.dataset.copier);
    try { await navigator.clipboard.writeText(l); toast("Lien copié"); } catch { prompt("Lien :", l); }
    return;
  }
  if (t.matches("[data-suppr-personne]") && confirm("Supprimer cette personne et son lien ?")) {
    delete W.edits.personnes[t.dataset.supprPersonne]; marquer(); location.hash = "#/editeur?o=personnes"; return;
  }
  if (t.matches("[data-retirer]")) {
    const s = t.closest("[data-edit-personne]").dataset.editPersonne, p = W.edits.personnes[s];
    p.films = p.films.filter((c) => c !== t.dataset.retirer); p.spe = (p.spe || []).filter((c) => c !== t.dataset.retirer); marquer(); return rendre();
  }
  if (t.matches("[data-ajouter-film]")) {
    const champ = $("[data-chercher-film]"), opt = $$("#cat option").find((o) => o.value === champ.value);
    if (!opt) return toast("Choisis un film dans la liste proposée");
    const s = t.closest("[data-edit-personne]").dataset.editPersonne, p = W.edits.personnes[s];
    if (!(p.films ||= []).includes(opt.dataset.cle)) p.films.push(opt.dataset.cle);
    marquer(); return rendre();
  }
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape" && !$("#noteur").hidden) { fermerNoteur(); rendre(); return; }
  if (ev.key === "Escape" && !$("#fenetre").hidden && !$("[data-bienvenue]") && !($("#fenetre").dataset.edition && W.modifie)) fermerFiche();
  if (ev.key === "Enter" && ev.target.matches(".carte-film")) ouvrirFiche(ev.target.dataset.cle);
  if (ev.key === "Enter" && ev.target.matches("[data-libre]")) {
    const v = ev.target.value.trim(); if (!v) return;
    const groupe = ev.target.dataset.libre, cle = ev.target.closest("[data-edit-film]").dataset.editFilm, e = editFilm(cle);
    if (!(e[groupe] ||= []).includes(v)) e[groupe].push(v);
    const k = groupe === "tw" ? "propTw" : "propTags", prop = k === "propTw" ? propTw() : propTags();
    if (!prop.includes(v)) W.edits[k] = [...prop, v];             // une étiquette libre rejoint les propositions
    marquer();
    if (ev.target.closest("#fenetre")) ouvrirFiche($("#fenetre").dataset.cle, true); else rendre();
  }
  if (ev.key === "Enter" && ev.target.matches("[data-prop-ajout]")) {
    const v = ev.target.value.trim(), k = ev.target.dataset.propAjout, prop = k === "propTw" ? propTw() : propTags();
    if (v && !prop.includes(v)) { W.edits[k] = [...prop, v]; marquer(); }
    rendre(); $(`[data-prop-ajout="${k}"]`)?.focus();
  }
});

let attente;
document.addEventListener("input", (ev) => {
  const t = ev.target;
  if (t.matches("[data-f='q']")) {
    W.filtres.q = t.value; clearTimeout(attente);
    attente = setTimeout(() => { const m = modele(); $("#resultats").innerHTML = grille(trier(filtrer(filmsGeneraux()), m), m); }, 120);
  }
  if (t.matches("[data-q-editeur]")) { clearTimeout(attente); attente = setTimeout(() => { history.replaceState(null, "", "#/editeur?o=films&q=" + encodeURIComponent(t.value)); rendre(); $("[data-q-editeur]").focus(); }, 300); }
  if (t.matches("[data-champ]")) {
    const cle = t.closest("[data-edit-film]").dataset.editFilm, e = editFilm(cle), k = t.dataset.champ;
    e[k] = k === "mot" ? t.value : t.value.split("\n").map((x) => x.trim()).filter(Boolean); marquer();
  }
  if (t.matches("[data-mot-pour]")) {
    const sl = t.closest("[data-slug]").dataset.slug, cle = t.closest("[data-cle-film]")?.dataset.cleFilm || t.closest("[data-edit-film]").dataset.editFilm;
    const e = editFilm(cle); e.mots = { ...(e.mots || {}), [sl]: t.value };
    if (!t.value.trim()) delete e.mots[sl];
    marquer();
  }
  if (t.matches("[data-aide]")) {
    const k = t.dataset.aide, def = { aide: AIDE_DEFAUT, aideTw: AIDE_TW, aidePred: AIDE_PRED }[k];
    W.edits[k] = t.value.trim() === def.trim() || !t.value.trim() ? null : t.value; marquer();
  }
  if (t.matches("[data-nomnote]")) { W.edits.nomNote = t.value.trim() && t.value.trim() !== "Note Louison" ? t.value.trim() : null; marquer(); }
  if (t.matches("[data-desc]")) {
    const v = t.dataset.desc; W.edits.desc = { ...(W.edits.desc || {}), [v]: t.value };
    if (t.value === ((Object.entries(DESC_DEFAUT).find(([x]) => norm(x) === norm(v)) || [, ""])[1])) delete W.edits.desc[v];
    marquer();
  }
  if (t.matches("[data-fd]")) {
    W.filtres[t.dataset.fd] = t.value; clearTimeout(attente);
    attente = setTimeout(() => { const m = modele(); $("#resultats").innerHTML = grille(trier(filtrer(filmsGeneraux()), m), m); }, 250);
  }
  if (t.matches("[data-pchamp]")) { W.edits.personnes[t.closest("[data-edit-personne]").dataset.editPersonne][t.dataset.pchamp] = t.value; marquer(); }
});
document.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.matches("[data-partage]")) { poser(CLE_PARTAGE, t.checked ? "1" : "0"); envoyerEtat(500); toast(t.checked ? "Tes notes et avis seront visibles des autres visiteurs" : "Tes notes et avis restent privés"); return; }
  if (t.matches("[data-avis]")) {
    const cle = t.dataset.avis;
    if (t.value.trim()) W.avis[cle] = t.value.trim().slice(0, 280); else delete W.avis[cle];
    ecrireJSON(CLE_AVIS, W.avis);
    if (W.vus[cle] != null) signalerVu(cle);
  }
  if (t.matches("[data-ftag], [data-fsans], [data-fpf]")) {
    const [k, v] = t.dataset.ftag != null ? ["tags", t.dataset.ftag] : t.dataset.fsans != null ? ["sans", t.dataset.fsans] : ["pf", t.dataset.fpf];
    W.filtres[k] = t.checked ? [...W.filtres[k], v] : W.filtres[k].filter((x) => x !== v);
    W.filtres.panneau = true;
    return rendre();
  }
  if (t.matches("[data-pour-film], [data-spe]")) {
    const sl = t.closest("[data-slug]").dataset.slug, p = W.edits.personnes[sl];
    const cle = t.closest("[data-cle-film]")?.dataset.cleFilm || t.closest("[data-edit-film]").dataset.editFilm;
    const mettre = (k, oui) => { const a = p[k] || []; p[k] = oui ? [...new Set([...a, cle])] : a.filter((c) => c !== cle); };
    if (t.matches("[data-pour-film]")) { mettre("films", t.checked); if (!t.checked) mettre("spe", false); }
    else { mettre("spe", t.checked); if (t.checked) mettre("films", true); }
    marquer();
    if (t.closest("#fenetre")) ouvrirFiche($("#fenetre").dataset.cle, true); else rendre();
    return;
  }
  if (t.matches("[data-couleur-libre]")) {
    const nom = t.closest("[data-style]").dataset.style;
    W.edits.styles = { ...(W.edits.styles || {}), [nom]: { ...styleDe(nom), c: t.value } };
    marquer(); rendre();
  }
  if (t.matches("select[data-f]")) { W.filtres[t.dataset.f] = t.value; rendre(); }
  if (t.matches("[data-sel-champ]")) { appliquerSelection(t.dataset.selChamp, t.value); t.value = ""; return; }
  if (t.matches("[data-ajout-puce]")) {
    const ligne = t.closest("[data-relire]"), cle = ligne.dataset.editFilm, k = t.dataset.ajoutPuce, v = t.value;
    if (!v) return;
    const e = editFilm(cle); e[k] = [...new Set([...(e[k] || []), v])]; marquer();
    ligne.outerHTML = ligneRelire(W.parCle.get(cle)); return;
  }
  if (t.matches("[data-import]") && t.files[0]) importer(t.files[0], t.dataset.import).catch(() => toast("Fichier illisible"));
});
window.addEventListener("hashchange", () => {
  const fen = $("#fenetre");          // changer de page ferme la fiche ouverte
  if (!fen.hidden && fen.dataset.cle && !fen.querySelector("[data-bienvenue]")) { fen.hidden = true; fen.innerHTML = ""; delete fen.dataset.cle; document.body.style.overflow = ""; }
  rendre(); barreSelection();
});
document.addEventListener("load", (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.matches("[data-cadrer]")) return;
  try { const p = pointFort(img); img.style.objectPosition = `${p.x}% ${p.y}%`; } catch { img.style.objectPosition = "50% 30%"; }
}, true);
// de retour sur le site après un moment : on relit les données (un film ajouté entre-temps apparaît sans recharger)
let cacheLe = 0;
document.addEventListener("visibilitychange", async () => {
  if (document.hidden) { cacheLe = Date.now(); return; }
  if (Date.now() - cacheLe < 60000 || W.modifie || !$("#fenetre").hidden) return;
  await charger().catch(() => {});
  rendre();
});
window.addEventListener("beforeunload", (ev) => { if (W.modifie) { ev.preventDefault(); ev.returnValue = ""; } });

(async function demarrer() {
  await charger();
  if (lire(CLE_JETON)) {
    try { await connecterEditeur(); } catch (e) { if (location.hash.startsWith("#/editeur")) toast(e.message); }
  }
  rendre();
  (window.requestIdleCallback || setTimeout)(() => chargerDetails(), { timeout: 3000 });   // les fiches, en douce
  if (lire(CLE_ETAT) !== new Date().toISOString().slice(0, 10)) envoyerEtat(4000);
  if (!lire(CLE_BIENVENUE) && !location.hash.startsWith("#/editeur")) bienvenue();
})();
/* Recadrage sur les visages : dans une image recadrée (object-fit: cover ou background-size: cover), on garde le
   plus important à l'écran, surtout la tête des personnages. Repère les zones couleur peau (règles RVB et YCbCr),
   prend la fenêtre la plus dense ; sans peau, le tiers haut (là où sont les têtes, d'habitude). */
function pointFort(img) {
  const L = 72, H = Math.max(8, Math.round(L * (img.naturalHeight || 1) / (img.naturalWidth || 1)));
  const c = document.createElement("canvas"); c.width = L; c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(img, 0, 0, L, H);
  const d = x.getImageData(0, 0, L, H).data;            // lève une erreur si l'image n'autorise pas la lecture (CORS)
  const peau = new Float32Array(L * H);
  let n = 0;
  for (let i = 0; i < L * H; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const cb = 128 - 0.169 * r - 0.331 * g + 0.5 * b, cr = 128 + 0.5 * r - 0.419 * g - 0.081 * b;
    if (r > 80 && g > 35 && b > 20 && mx - mn > 15 && r > g && r > b && Math.abs(r - g) > 12 && cb > 77 && cb < 130 && cr > 135 && cr < 175) {
      const y = Math.floor(i / L);
      peau[i] = 1 + 0.6 * (1 - y / H);                    // un visage est plus souvent en haut qu'en bas
      n++;
    }
  }
  if (n < L * H * 0.004) return { x: 50, y: 30 };
  const R = Math.max(3, Math.round(L / 10));              // fenêtre glissante : la zone de peau la plus dense
  let best = -1, bx = L / 2, by = H / 3;
  for (let y = 0; y < H; y += 2) for (let x0 = 0; x0 < L; x0 += 2) {
    let s = 0;
    for (let yy = Math.max(0, y - R); yy < Math.min(H, y + R); yy++) for (let xx = Math.max(0, x0 - R); xx < Math.min(L, x0 + R); xx++) s += peau[yy * L + xx];
    if (s > best) { best = s; bx = x0; by = y; }
  }
  return { x: Math.round(bx / L * 100), y: Math.round(Math.max(0, by / H * 100 - 8)) };
}
// v8 : site hors ligne. Un petit service worker garde le site et les dernières données : il s'ouvre tout de suite,
// même sans réseau, puis se met à jour (voir sw.js)
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
