/* Weather Advice — les films que je conseille, et ceux que tu devrais aimer.
   Site statique : data/silencio.json (exporté par Silencio) + data/edits.json (écrit par le mode éditeur).
   Tout ce que le visiteur coche reste dans son navigateur (localStorage). */
"use strict";

const IMG = "https://image.tmdb.org/t/p/";
const CLE_VUS = "wa_vus", CLE_BIENVENUE = "wa_bienvenue", CLE_JETON = "wa_jeton", CLE_DEPOT = "wa_depot";
const TAGS_DEFAUT = ["Culte", "Contemplatif", "Feel-good", "Mindfuck", "Drôle", "Bouleversant", "Visuellement fou",
  "À voir au cinéma", "Lent", "Premier film", "Pour débuter", "Étrange"];
const TW_DEFAUT = ["Violence", "Gore", "Suicide", "Agression sexuelle", "Drogues", "Mort d'un animal",
  "Lumières stroboscopiques", "Harcèlement", "Maladie", "Insectes / araignées"];

const W = {
  donnees: { films: [], nom: "Weather Advice" },
  edits: { films: {}, personnes: {}, tags: [], tw: [] },
  catalogue: null,
  vus: lireJSON(CLE_VUS, {}),          // cle → note sur 10 (0 = vu sans note)
  filtres: { q: "", genre: "", duree: "", note: "", tags: [], tri: "", masquerVus: false },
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
};
const svgIcone = (k, taille = 14) => ICONES[k] ? `<svg class="ic" width="${taille}" height="${taille}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[k]}</svg>` : "";
const styleDe = (t) => (W.edits.styles || {})[t] || {};
// une étiquette ou un avertissement, avec sa couleur et son icône ; balise = "span" ou "button", attrs en plus
function puce(t, { tw = false, actif = false, balise = "span", attrs = "" } = {}) {
  const st = styleDe(t);
  const css = st.c ? ` style="--c:${h(st.c)}"` : "";
  return `<${balise} class="puce${tw ? " tw" : ""}${actif ? " actif" : ""}${st.c ? " coloree" : ""}"${css} ${attrs}>${svgIcone(st.i)}${h(t)}</${balise}>`;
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
async function lireDistant(chemin, t) {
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
  W.parCle = new Map(W.donnees.films.map((f) => [f.cle, f]));
}
const ed = (cle) => W.edits.films[cle] || {};
const pub = (f) => { // note publique sur 10 (IMDb et Letterboxd)
  const v = [f.ni, f.nl ? f.nl * 2 : null].filter((x) => x);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 6.5;
};
const filmsGeneraux = () => W.donnees.films.filter((f) => !f.hors);

/* ------------------------------------------------------------------ prédiction (dans le navigateur)
   On part de la note publique, on ajoute ton biais moyen, puis l'écart que tu as eu sur les films les plus proches
   (même réalisateur, genres, étiquettes, acteurs, thèmes). Si tu notes comme moi, ma note compte aussi un peu. */
function proximite(a, b) {
  let s = 0;
  const inter = (x, y) => (x || []).filter((v) => (y || []).includes(v)).length;
  s += 3 * inter(a.r, b.r);
  const g = inter(a.g, b.g); s += g ? g / Math.max(a.g.length, b.g.length) : 0;
  s += 0.8 * inter(ed(a.cle).tags, ed(b.cle).tags);
  s += 0.6 * inter(a.ac, b.ac);
  s += 0.25 * Math.min(4, inter(a.mc, b.mc));
  if (a.a && b.a && Math.abs(a.a - b.a) < 8) s += 0.2;
  return s;
}

function modele() {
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
  const base = pub(f) + m.biais;
  let num = 0, den = 0, meilleur = null;
  for (const x of m.notes) {
    if (x.f.cle === f.cle) continue;
    const s = proximite(f, x.f);
    if (s <= 0.3) continue;
    num += s * (x.n - pub(x.f) - m.biais); den += s;
    if (!meilleur || s > meilleur.s) meilleur = { s, x };
  }
  let p = base + (den ? num / (den + 2) : 0);
  if (f.n && m.accord) p += 0.6 * m.accord * (f.n - pub(f));
  p = Math.max(1, Math.min(10, p));
  let pq;
  if (meilleur && meilleur.s >= 3) pq = "Même réal. que " + meilleur.x.f.t;
  else if (meilleur && meilleur.s >= 1.2) pq = "Proche de " + meilleur.x.f.t + " (" + etoiles(meilleur.x.n) + ")";
  else if (m.accord > 0.4 && f.n >= 8) pq = "Tu notes comme moi";
  else pq = "Bien noté (" + virg(pub(f)) + ")";
  return { p, pq };
}

/* ------------------------------------------------------------------ rendu commun */
function carte(f, m) {
  const vu = W.vus[f.cle] != null;
  const pr = !vu ? predire(f, m) : null;
  const affiche = f.p ? `<img src="${IMG}w342${h(f.p)}" alt="" loading="lazy">` : `<div class="sans">${h(f.t)}</div>`;
  const pastille = vu ? (W.vus[f.cle] ? `<span class="vu-badge">${etoiles(W.vus[f.cle])}</span>` : `<span class="vu-badge">Vu</span>`)
    : pr ? `<span class="pastille">${virg(pr.p)}</span>` : "";
  const sous = pr ? pr.pq : vu ? "" : [f.a, f.r && f.r[0]].filter(Boolean).join(" · ");
  return `<article class="carte-film${vu ? " vu" : ""}" data-cle="${h(f.cle)}" tabindex="0" aria-label="${h(f.t)}">
    <div class="affiche">${affiche}${pastille}</div><b>${h(f.t)}</b>${sous ? `<span class="pq">${h(sous)}</span>` : ""}</article>`;
}

function grille(films, m) {
  return films.length ? `<div class="grille">${films.map((f) => carte(f, m)).join("")}</div>`
    : `<p class="vide">Aucun film ne correspond. Enlève un filtre.</p>`;
}

/* ------------------------------------------------------------------ accueil */
function filtrer(films) {
  const F = W.filtres;
  return films.filter((f) => {
    if (F.q && !norm(f.t + " " + (f.to || "") + " " + (f.r || []).join(" ")).includes(norm(F.q))) return false;
    if (F.genre && !(f.g || []).includes(F.genre)) return false;
    if (F.duree === "court" && !(f.d && f.d < 100)) return false;
    if (F.duree === "moyen" && !(f.d >= 100 && f.d <= 130)) return false;
    if (F.duree === "long" && !(f.d > 130)) return false;
    if (F.note && !((f.n || 0) >= +F.note)) return false;
    if (F.tags.length && !F.tags.every((t) => (ed(f.cle).tags || []).includes(t))) return false;
    if (F.masquerVus && W.vus[f.cle] != null) return false;
    return true;
  });
}

function trier(films, m) {
  const tri = W.filtres.tri || (m ? "pred" : "pub");
  const cle = {
    pred: (f) => W.vus[f.cle] != null ? -1 : (predire(f, m)?.p ?? pub(f)),
    moi: (f) => f.n || 0, pub, rang: (f) => -(f.rang ?? 999), duree: (f) => -(f.d || 999),
  }[tri] || pub;
  return [...films].sort((a, b) => cle(b) - cle(a));
}

function vueAccueil(params) {
  const m = modele();
  const pour = params.get("pour");
  const perso = pour && W.edits.personnes[pour];
  let haut = "";
  if (perso) {
    const siens = (perso.films || []).map((c) => W.parCle.get(c)).filter(Boolean);
    haut = `<section class="perso"><h1>${h(perso.salut || "Salut " + perso.nom)}</h1>${perso.mot ? `<p class="mot">${h(perso.mot)}</p>` : ""}</section>
      ${siens.length ? `<section class="section"><h2>Pour toi</h2>${grille(siens, m)}</section>` : ""}`;
  }
  const films = filmsGeneraux();
  const genres = [...new Set(films.flatMap((f) => f.g || []))].sort((a, b) => a.localeCompare(b, "fr"));
  const tags = [...new Set(films.flatMap((f) => ed(f.cle).tags || []))].sort((a, b) => a.localeCompare(b, "fr"));
  const F = W.filtres, tri = F.tri || (m ? "pred" : "pub");
  const liste = trier(filtrer(films), m);
  const titre = perso ? "Toute la liste" : (m ? "Pour toi" : "Les mieux notés");
  $("#vue").innerHTML = `${haut}
    <section class="section">
      ${perso ? `<h2>${titre}</h2>` : `<h1 class="titre-page">${titre}</h1><p class="sous">${m ? "Classés selon tes notes." : "Note quelques films vus pour avoir tes prédictions."}</p>`}
      <div class="filtres">
        <input class="recherche" type="search" placeholder="Titre, réalisateur…" value="${h(F.q)}" data-f="q" aria-label="Rechercher">
        <select data-f="tri" aria-label="Trier">
          ${m ? `<option value="pred"${tri === "pred" ? " selected" : ""}>Pour toi</option>` : ""}
          <option value="pub"${tri === "pub" ? " selected" : ""}>IMDb / Letterboxd</option>
          <option value="moi"${tri === "moi" ? " selected" : ""}>Ma note</option>
          <option value="rang"${tri === "rang" ? " selected" : ""}>Ordre de la liste</option>
          <option value="duree"${tri === "duree" ? " selected" : ""}>Plus courts</option>
        </select>
        <select data-f="genre" aria-label="Genre"><option value="">Genres</option>${genres.map((g) => `<option${g === F.genre ? " selected" : ""}>${h(g)}</option>`).join("")}</select>
        <select data-f="duree" aria-label="Durée">
          <option value="">Durée</option><option value="court"${F.duree === "court" ? " selected" : ""}>&lt; 1 h 40</option>
          <option value="moyen"${F.duree === "moyen" ? " selected" : ""}>1 h 40 – 2 h 10</option><option value="long"${F.duree === "long" ? " selected" : ""}>&gt; 2 h 10</option></select>
        <select data-f="note" aria-label="Ma note"><option value="">Ma note</option>${[9, 8, 7].map((n) => `<option value="${n}"${+F.note === n ? " selected" : ""}>${n}+</option>`).join("")}</select>
        <button class="puce${F.masquerVus ? " actif" : ""}" data-f="masquerVus">Masquer vus</button>
      </div>
      ${tags.length ? `<div class="puces" style="margin-bottom:16px">${tags.map((t) => puce(t, { balise: "button", actif: F.tags.includes(t), attrs: `data-tag="${h(t)}"` })).join("")}</div>` : ""}
      <div id="resultats">${films.length ? grille(liste, m) : `<p class="vide">${W.donnees.maj ? "La liste est vide pour l'instant." : "Aucune liste publiée pour l'instant."}${W.erreurDonnees ? `<br><span class="mini">${h(W.erreurDonnees)}</span>` : ""}</p>`}</div>
    </section>`;
}

/* ------------------------------------------------------------------ fiche */
function ouvrirFiche(cle, edition) {
  const f = W.parCle.get(cle);
  if (!f) return;
  const e = ed(cle), m = modele(), vu = W.vus[cle], pr = vu == null ? predire(f, m) : null;
  const pf = (f.pf || []).map((p) => p.l ? `<img src="${IMG}w92${h(p.l)}" alt="${h(p.n)}" title="${h(p.n)}">` : `<span class="puce">${h(p.n)}</span>`).join("");
  const id = cle.split(":")[1], film = cle.startsWith("m:");
  const liens = [
    f.ba && `<a class="bouton petit" href="https://www.youtube.com/watch?v=${h(f.ba)}" target="_blank" rel="noopener">▶ Bande-annonce</a>`,
    film && `<a class="bouton petit" href="https://letterboxd.com/tmdb/${h(id)}/" target="_blank" rel="noopener">Letterboxd</a>`,
    f.im && `<a class="bouton petit" href="https://www.imdb.com/title/${h(f.im)}/" target="_blank" rel="noopener">IMDb</a>`,
  ].filter(Boolean).join("");
  const notes = [
    f.n && `<span>Moi <b>${virg(f.n)}</b></span>`,
    pr && `<span>Pour toi <b>${virg(pr.p)}</b> <span class="mini">${h(pr.pq)}</span></span>`,
    f.ni && `<span>IMDb <b>${virg(f.ni)}</b></span>`,
    f.nl && `<span>LB <b>${virg(f.nl, 2)}</b></span>`,
  ].filter(Boolean).join("");
  const liste = (a) => (a || []).map((x) => `<li>${h(x)}</li>`).join("");
  const n5 = vu ? vu / 2 : 0;
  $("#fenetre").innerHTML = `<article class="fiche" role="dialog" aria-modal="true" aria-label="${h(f.t)}">
    <button class="fermer" data-fermer aria-label="Fermer">×</button>
    <div class="fiche-fond" style="${f.b ? `background-image:url('${IMG}w1280${h(f.b)}')` : ""}"></div>
    <div class="fiche-corps">
      <div class="affiche">${f.p ? `<img src="${IMG}w342${h(f.p)}" alt="">` : `<div class="sans">${h(f.t)}</div>`}</div>
      <div>
        <h2>${h(f.t)}</h2>
        <div class="meta">${[f.a, (f.r || []).join(", "), duree(f.d), (f.g || []).slice(0, 3).join(", ")].filter(Boolean).map(h).join(" · ")}</div>
        <div class="notes">${notes}</div>
        ${edition ? `<div class="edition-fiche" data-edit-film="${h(cle)}">${champsFilm(cle)}
          <div class="actions-fiche"><button class="bouton plein" data-enregistrer-fiche>Enregistrer</button><button class="bouton petit" data-annuler-fiche>Fermer l'édition</button></div></div>` : `
        ${(e.tags || []).length ? `<div class="puces">${e.tags.map((t) => puce(t)).join("")}</div>` : ""}
        ${e.mot || f.cmt ? `<p class="mot">${h(e.mot || f.cmt)}</p>` : ""}
        ${(e.pour || []).length || (e.contre || []).length ? `<div class="pour-contre">
          <div><h3>Points forts</h3><ul>${liste(e.pour)}</ul></div>
          <div><h3>Points négatifs</h3><ul>${liste(e.contre)}</ul></div></div>` : ""}
        ${editeurActif() ? `<p><button class="bouton petit" data-editer-fiche>✎ Points forts, points négatifs, message</button></p>` : ""}`}
        ${f.s ? `<p class="sous" style="margin:10px 0">${h(f.s)}</p>` : ""}
        ${(e.tw || []).length ? `<div class="tw-cache"><button class="puce tw" data-tw>Avertissements (${e.tw.length})</button><div class="puces" hidden style="margin-top:8px">${e.tw.map((t) => puce(t, { tw: true })).join("")}</div></div>` : ""}
        ${pf ? `<div class="fournisseurs" style="margin-top:14px">${pf}</div>` : ""}
        <div class="actions-fiche">${liens}</div>
        <div class="actions-fiche">
          <span class="etoiles" role="radiogroup" aria-label="Ta note" title="Deuxième appui : demi-étoile">${[1, 2, 3, 4, 5].map((i) =>
            `<button data-etoile="${i}" class="${n5 >= i ? "plein" : n5 >= i - 0.5 ? "demi" : ""}" aria-label="${i} étoile${i > 1 ? "s" : ""}">★</button>`).join("")}</span>
          <button class="bouton petit${vu != null ? " actif" : ""}" data-vu>${vu != null ? "✓ Vu" : "Vu"}</button>
        </div>
      </div>
    </div></article>`;
  $("#fenetre").hidden = false;
  $("#fenetre").dataset.cle = cle;
  $("#fenetre").dataset.edition = edition ? "1" : "";
  document.body.style.overflow = "hidden";
}
function fermerFiche() { $("#fenetre").hidden = true; $("#fenetre").innerHTML = ""; document.body.style.overflow = ""; rendre(); }

function noter(cle, n10) {
  if (n10 == null) delete W.vus[cle]; else W.vus[cle] = n10;
  ecrireJSON(CLE_VUS, W.vus);
}

/* ------------------------------------------------------------------ mes films (vus, import, code) */
function vueVus() {
  const liste = Object.entries(W.vus).map(([c, n]) => ({ f: W.parCle.get(c), n })).filter((x) => x.f);
  const ailleurs = Object.keys(W.vus).length - liste.length;
  $("#vue").innerHTML = `<h1 class="titre-page">Mes films</h1>
    <p class="sous">${liste.length ? liste.length + " vus dans la liste" + (ailleurs ? ` · ${ailleurs} autres retenus pour plus tard` : "") : "Aucun film coché pour l'instant."}</p>
    <div class="filtres">
      <label class="bouton">Importer Letterboxd (.zip)<input type="file" accept=".zip,.csv" data-import="lb" hidden></label>
      <label class="bouton">Importer IMDb (.csv)<input type="file" accept=".csv" data-import="imdb" hidden></label>
      <button class="bouton" data-code="creer">Copier mon code</button>
      <button class="bouton" data-code="saisir">J'ai un code</button>
    </div>
    ${liste.length ? `<div class="grille" style="margin-top:18px">${liste.sort((a, b) => b.n - a.n).map((x) => carte(x.f, null)).join("")}</div>` : ""}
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

/* ------------------------------------------------------------------ aide et bienvenue */
const ETAPES = `<div class="etapes">
  <div><i>1</i><span>Ouvre un film pour voir pourquoi je le conseille, où le regarder et sa bande-annonce.</span></div>
  <div><i>2</i><span>Coche ceux que tu as vus et note-les en étoiles. Ou importe ton historique Letterboxd ou IMDb depuis « Mes films ».</span></div>
  <div><i>3</i><span>Dès trois notes, la liste se classe pour toi : le chiffre sur l'affiche, c'est la note que tu devrais lui donner.</span></div>
  </div>`;
const AIDE_DEFAUT = `# Comment ça marche
1. Ouvre un film pour voir pourquoi je le conseille, où le regarder et sa bande-annonce.
2. Coche ceux que tu as vus et note-les en étoiles. Ou importe ton historique Letterboxd ou IMDb depuis « Mes films ».
3. Dès trois notes, la liste se classe pour toi : le chiffre sur l'affiche, c'est la note que tu devrais lui donner.

# Tes données
Tes notes restent dans ce navigateur. Pour les retrouver sur un autre appareil, copie ton code dans « Mes films » et colle-le de l'autre côté.

# Exporter depuis Letterboxd ou IMDb
**Letterboxd** : Réglages › Données › Exporter tes données (fichier .zip, à importer tel quel).
**IMDb** : Tes notes › ⋯ › Exporter (fichier .csv).`;
function miniMarkdown(t) {            // # titre, paragraphes, **gras**, [texte](lien)
  const enLigne = (x) => h(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a class="lien" href="$2" target="_blank" rel="noopener">$1</a>');
  return String(t || "").split(/\n\s*\n/).map((bloc) => bloc.split("\n").map((l) => l.startsWith("# ")
    ? `</p><h2 class="aide-h">${enLigne(l.slice(2))}</h2><p class="sous">` : enLigne(l)).join("<br>"))
    .map((b) => `<p class="sous">${b}</p>`).join("").replace(/<p class="sous"><\/p>/g, "").replace(/<br><\/p>/g, "</p>").replace(/<p class="sous"><br>/g, '<p class="sous">');
}
function vueAide() {
  $("#vue").innerHTML = `<div class="accueil-intro" style="margin-top:0">
    <h1 class="titre-page">Aide</h1>
    <div class="aide-texte">${miniMarkdown(W.edits.aide || AIDE_DEFAUT)}</div>
    ${editeurActif() ? `<p><a class="bouton petit" href="#/editeur?o=reglages">✎ Modifier l'aide</a></p>` : ""}
    <p class="mini" style="margin-top:40px">Liste mise à jour le ${h(W.donnees.maj || "—")} · <a href="#/editeur">Mode éditeur</a></p></div>`;
}
function bienvenue() {
  $("#fenetre").innerHTML = `<article class="fiche accueil-intro" style="padding:26px 24px" role="dialog" aria-modal="true">
    <img src="icones/logo.svg" alt="">
    <h1 class="titre-page">Weather Advice</h1>
    <p class="sous">${h(W.donnees.auteur ? "Les films que " + W.donnees.auteur + " conseille" : "Des films conseillés")}, et la note que tu devrais leur donner.</p>
    ${ETAPES}
    <button class="bouton plein" data-bienvenue>Voir les films</button>
    <p class="mini" style="margin-top:12px">Cette explication reste dans l'onglet Aide.</p></article>`;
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
  } catch (e) {
    if (!/introuvable/.test(e.message)) throw e;
    W.sha = "";                                   // pas encore de fichier : il sera créé au premier enregistrement
  }
  if (!W.catalogue) W.catalogue = await fetch("data/catalogue.json?t=" + Date.now()).then((x) => x.ok ? x.json() : []).catch(() => []);
}
async function enregistrer() {
  W.edits.maj = new Date().toISOString().slice(0, 10);
  const r = await api("PUT", "/contents/data/edits.json", {
    message: "Weather Advice : modifications", content: b64(JSON.stringify(W.edits, null, 1)), sha: W.sha || undefined,
  });
  W.sha = r.content.sha; W.modifie = false;
  toast("Enregistré · en ligne d'ici une minute");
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
  const nav = `<div class="filtres"><a class="puce${onglet === "films" ? " actif" : ""}" href="#/editeur?o=films">Films</a>
    <a class="puce${onglet === "personnes" ? " actif" : ""}" href="#/editeur?o=personnes">Personnes</a>
    <a class="puce${onglet === "reglages" ? " actif" : ""}" href="#/editeur?o=reglages">Réglages</a>
    <span style="flex:1"></span><button class="bouton petit" data-deconnexion>Se déconnecter</button></div>`;
  const barre = `<div class="barre-edit"><button class="bouton plein" data-enregistrer${W.modifie ? "" : " disabled"}>Enregistrer</button>
    <span class="mini">${W.modifie ? "Modifications non enregistrées" : "Tout est enregistré"}</span></div>`;
  if (params.get("film")) { $("#vue").innerHTML = nav + editeurFilm(params.get("film")) + barre; return; }
  if (params.get("p")) { $("#vue").innerHTML = nav + editeurPersonne(params.get("p")) + barre; return; }
  if (onglet === "reglages") { $("#vue").innerHTML = nav + editeurReglages() + barre; return; }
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
    ${films.map((f) => { const e = ed(f.cle); return `<div class="ligne-edit">${f.p ? `<img src="${IMG}w92${h(f.p)}" alt="">` : "<span></span>"}
      <div><b>${h(f.t)}</b> <span class="mini">${h(f.a || "")}</span><div class="mini">${[...(e.tags || []), ...(e.tw || []).map((t) => "⚠ " + t)].map(h).join(", ") || "—"}</div></div>
      <a class="bouton petit" href="#/editeur?film=${encodeURIComponent(f.cle)}">Modifier</a></div>`; }).join("")}` + barre;
}

function champListe(nom, valeurs, proposes, etiquette) {
  const tous = [...new Set([...proposes, ...valeurs])];
  return `<label class="etiq">${etiquette}</label><div class="puces" data-groupe="${nom}">
    ${tous.map((t) => puce(t, { balise: "button", tw: nom === "tw", actif: valeurs.includes(t), attrs: `data-bascule="${h(t)}"` })).join("")}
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
  return `<label class="etiq" for="mot-${h(cle)}">Message perso</label>
    <textarea class="champ" id="mot-${h(cle)}" data-champ="mot" placeholder="${h(f.cmt || "Ce que tu veux dire de ce film")}">${h(e.mot || "")}</textarea>
    <div class="pour-contre">
      <div><label class="etiq">Points forts · un par ligne</label><textarea class="champ" data-champ="pour">${h((e.pour || []).join("\n"))}</textarea></div>
      <div><label class="etiq">Points négatifs · un par ligne</label><textarea class="champ" data-champ="contre">${h((e.contre || []).join("\n"))}</textarea></div>
    </div>
    ${champListe("tags", e.tags || [], propTags(), "Étiquettes")}
    ${champListe("tw", e.tw || [], propTw(), "Avertissements")}`;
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
    </div>`;
  };
  const liste = (k, vals) => `<div class="styles" data-prop="${k}">${[...new Set([...vals, ...utilisees(k === "propTw" ? "tw" : "tags")])].map((v) => ligne(k, v)).join("")}
    <input class="champ" style="width:200px;min-height:34px;padding:4px 10px;margin-top:8px" placeholder="+ ajouter" data-prop-ajout="${k}"></div>`;
  return `<h1 class="titre-page">Réglages</h1>
    <label class="etiq">Étiquettes · couleur et icône</label>${liste("propTags", propTags())}
    <label class="etiq">Avertissements · couleur et icône</label>${liste("propTw", propTw())}
    <label class="etiq" for="aide">Page Aide</label>
    <textarea class="champ" id="aide" data-aide style="min-height:260px">${h(W.edits.aide ?? AIDE_DEFAUT)}</textarea>
    <p class="mini"># Titre · une ligne vide entre deux paragraphes · **gras** · [texte](lien). Vide = texte d'origine.</p>`;
}

function editeurPersonne(slug) {
  const p = W.edits.personnes[slug];
  if (!p) return `<p class="vide">Personne introuvable.</p>`;
  const choisis = (p.films || []).map((c) => W.parCle.get(c) || (W.catalogue || []).find((x) => x.cle === c) || { cle: c, t: c });
  return `<div data-edit-personne="${h(slug)}"><h1 class="titre-page">${h(p.nom)}</h1>
    <label class="etiq" for="salut">Salutation</label><input class="champ" id="salut" data-pchamp="salut" placeholder="Salut ${h(p.nom)}" value="${h(p.salut || "")}">
    <label class="etiq" for="pmot">Un mot</label><textarea class="champ" id="pmot" data-pchamp="mot">${h(p.mot || "")}</textarea>
    <label class="etiq">Films pour ${h(p.nom)} (en tête de sa page)</label>
    ${choisis.map((f) => `<div class="ligne-edit" style="grid-template-columns:1fr auto"><span>${h(f.t)} <span class="mini">${h(f.a || "")}${W.parCle.has(f.cle) ? "" : " · visible après la prochaine publication Silencio"}</span></span>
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

/* ------------------------------------------------------------------ routeur et événements */
function rendre() {
  const [chemin, qs] = (location.hash.slice(1) || "/").split("?");
  const params = new URLSearchParams(qs || location.search);
  const page = chemin.replace(/^\//, "") || "accueil";
  $$("#nav a").forEach((a) => a.classList.toggle("actif", a.dataset.nav === page));
  if (page === "vus") vueVus();
  else if (page === "aide") vueAide();
  else if (page === "editeur") vueEditeur(params);
  else vueAccueil(new URLSearchParams(location.search));
}

document.addEventListener("click", async (ev) => {
  const t = ev.target.closest("button, [data-cle], a, label") || ev.target;
  const fen = $("#fenetre");
  if (ev.target === fen && !fen.querySelector("[data-bienvenue]")) {
    if (fen.dataset.edition && W.modifie && !confirm("Fermer sans enregistrer ?")) return;
    return fermerFiche();
  }
  if (t.matches("[data-fermer]")) return fermerFiche();
  if (t.matches("[data-bienvenue]")) { poser(CLE_BIENVENUE, "1"); fen.hidden = true; fen.innerHTML = ""; return; }
  if (t.matches(".carte-film") && !location.hash.startsWith("#/editeur")) return ouvrirFiche(t.dataset.cle);
  if (t.matches("[data-tw]")) { t.nextElementSibling.hidden = !t.nextElementSibling.hidden; return; }
  if (t.matches("[data-etoile]")) {
    const cle = fen.dataset.cle, i = +t.dataset.etoile, avant = W.vus[cle] || 0;
    noter(cle, avant === i * 2 ? i * 2 - 1 : i * 2);   // second appui sur la même étoile : demi-étoile
    return ouvrirFiche(cle);
  }
  if (t.matches("[data-vu]")) { const cle = fen.dataset.cle; noter(cle, W.vus[cle] != null ? null : 0); return ouvrirFiche(cle); }
  if (t.matches("[data-f='masquerVus']")) { W.filtres.masquerVus = !W.filtres.masquerVus; return rendre(); }
  if (t.matches("[data-tag]")) { const g = t.dataset.tag, a = W.filtres.tags; W.filtres.tags = a.includes(g) ? a.filter((x) => x !== g) : [...a, g]; return rendre(); }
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
  if (t.matches("[data-effacer]") && confirm("Effacer tous tes films cochés ?")) { W.vus = {}; ecrireJSON(CLE_VUS, {}); return rendre(); }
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
    W.edits.styles = { ...(W.edits.styles || {}), [nom]: st };
    if (!st.c && !st.i) delete W.edits.styles[nom];
    marquer(); return rendre();
  }
  if (t.matches("[data-prop-suppr]")) {
    const k = t.closest("[data-prop]").dataset.prop, v = t.dataset.propSuppr;
    W.edits[k] = (k === "propTw" ? propTw() : propTags()).filter((x) => x !== v); marquer(); return rendre();
  }
  if (t.matches("[data-bascule]")) {
    const groupe = t.closest("[data-groupe]").dataset.groupe, cle = t.closest("[data-edit-film]").dataset.editFilm;
    const e = editFilm(cle), v = t.dataset.bascule;
    e[groupe] = (e[groupe] || []).includes(v) ? e[groupe].filter((x) => x !== v) : [...(e[groupe] || []), v];
    t.classList.toggle("actif"); marquer(); return;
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
    p.films = p.films.filter((c) => c !== t.dataset.retirer); marquer(); return rendre();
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
  if (t.matches("[data-aide]")) { W.edits.aide = t.value.trim() === AIDE_DEFAUT.trim() || !t.value.trim() ? null : t.value; marquer(); }
  if (t.matches("[data-pchamp]")) { W.edits.personnes[t.closest("[data-edit-personne]").dataset.editPersonne][t.dataset.pchamp] = t.value; marquer(); }
});
document.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.matches("[data-couleur-libre]")) {
    const nom = t.closest("[data-style]").dataset.style;
    W.edits.styles = { ...(W.edits.styles || {}), [nom]: { ...styleDe(nom), c: t.value } };
    marquer(); rendre();
  }
  if (t.matches("select[data-f]")) { W.filtres[t.dataset.f] = t.value; rendre(); }
  if (t.matches("[data-import]") && t.files[0]) importer(t.files[0], t.dataset.import).catch(() => toast("Fichier illisible"));
});
window.addEventListener("hashchange", rendre);
window.addEventListener("beforeunload", (ev) => { if (W.modifie) { ev.preventDefault(); ev.returnValue = ""; } });

(async function demarrer() {
  await charger();
  if (lire(CLE_JETON)) {
    try { await connecterEditeur(); } catch (e) { if (location.hash.startsWith("#/editeur")) toast(e.message); }
  }
  rendre();
  if (!lire(CLE_BIENVENUE) && !location.hash.startsWith("#/editeur")) bienvenue();
})();
