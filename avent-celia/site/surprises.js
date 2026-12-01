/* ═══════════════════════════════════════════════════════════════════════════
   ✏️  LE FICHIER À PERSONNALISER
   ═══════════════════════════════════════════════════════════════════════════

   Tout le contenu du calendrier est ici, avec le dossier photos/.
   Les autres fichiers (index.html, style.css, app.js) n'ont pas besoin
   d'être touchés.

   ── Comment écrire ────────────────────────────────────────────────────────
   • Les textes courts vont entre guillemets droits :  "Mon titre"
     (si le texte contient lui-même un guillemet ", écris \" ).
   • Les textes longs (texte, poeme) vont entre accents graves :  `…`
     On peut y aller à la ligne et mettre des apostrophes librement.
       → un retour à la ligne s'affiche tel quel
       → une ligne vide = un nouveau paragraphe (ou une nouvelle strophe)
       → **mots en gras**    *mots en italique*
       → seul caractère interdit entre accents graves : l'accent grave ` .
   • Garde les virgules en fin de ligne, et les { } [ ] tels quels.
   • Un champ laissé vide ("" , `` ou []) n'est tout simplement pas affiché.
   • Une case entièrement vide affiche « Cette surprise est encore en train
     d'être emballée… » : rien ne casse si tu n'as pas fini à temps.

   ── Les champs d'une surprise ─────────────────────────────────────────────
   jour        1 à 24 (ne pas changer)
   type        l'étiquette et l'icône en haut de la surprise :
                 "declaration"  Déclaration       "souvenir"   Souvenir
                 "poeme"        Poème             "photo"      Photo
                 "bon"          Bon cadeau        "attention"  Petite attention
                 "mystere"      Top secret
   titre       le titre de la surprise
   texte       le message principal
   poeme       un poème (centré, en italique)
   photo       "photos/jour-03.jpg"
               ou plusieurs : ["photos/jour-03-a.jpg", "photos/jour-03-b.jpg"]
   legende     la légende manuscrite sous la photo
               (plusieurs photos : ["légende 1", "légende 2"])
   consignes   une petite liste qu'elle peut cocher :
               ["Première chose", "Deuxième chose"]
   bon         un bon cadeau à utiliser ensemble : titre, details, validite.
               Elle peut le marquer « utilisé », et tous ses bons sont
               regroupés dans « Mes bons cadeaux », sous le calendrier.
   lien        un bouton vers une chanson, une vidéo, une réservation…
               { texte: "Écouter notre chanson", url: "https://…" }
   signature   ta signature pour ce jour-là (sinon celle du réglage général)

   Mise en scène (facultatif) :
   ambiance    ""          classique : bordeaux, crème et or
               "voyage"    tons chauds, arche et lanternes
               "feerie"    nuit étoilée et feu d'artifice
               "noel"      rayons dorés et grande fête
   revelation  ""          la surprise s'affiche directement
               "sceau"     une enveloppe scellée qu'elle ouvre en touchant le sceau
               "grattage"  un ticket doré à gratter du bout du doigt
   secret      ce qui apparaît sous le ticket à gratter (un mot, une phrase)
               — utilisé seulement avec revelation: "grattage"

   Pour tout prévisualiser avant de l'envoyer : voir LISEZ-MOI.md.
   ═══════════════════════════════════════════════════════════════════════════ */


/* ── Réglages généraux ──────────────────────────────────────────────────── */

window.CALENDRIER = {
  prenom: "Célia",
  annee: 2026,

  // Le message d'accueil, en haut de la page.
  messageAccueil: "24 jours, 24 petites attentions, et une seule personne à qui je veux les offrir : **toi**. ❤️",

  // Un petit nom glissé dans quelques messages (« Patience, mon cœur… »).
  // Laisse "" pour ne rien ajouter.
  petitNom: "",

  // Ta signature par défaut, en bas de chaque surprise (ex : "Ton amoureux").
  // Laisse "" pour ne rien afficher.
  signature: "",

  // true  : si elle oublie un jour, la case reste ouvrable les jours suivants.
  // false : une case ne s'ouvre que le jour même (et reste consultable ensuite
  //         si elle a été ouverte).
  rattrapage: true,

  // Un dernier mot, affiché sous le calendrier une fois la 24e case ouverte.
  messageFinal: {
    titre: "",
    texte: ``,
  },

  // La petite phrase tout en bas de la page.
  piedDePage: "Fait avec tout mon amour",
};


/* ── Les 24 surprises ───────────────────────────────────────────────────── */
/* Les « idées » en commentaire ne sont que des pistes : change le type,
   remplis ce que tu veux, laisse vide le reste.                            */

window.SURPRISES = [

  // ── 1er décembre ──────────────────────── idée : une déclaration pour lancer le calendrier
  {
    jour: 1,
    type: "declaration",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 2 décembre ────────────────────────── idée : un bon McDo
  {
    jour: 2,
    type: "bon",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 3 décembre ────────────────────────── idée : le souvenir de notre rencontre
  {
    jour: 3,
    type: "souvenir",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 4 décembre ────────────────────────── idée : un poème
  {
    jour: 4,
    type: "poeme",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 5 décembre ────────────────────────── idée : un bon cinéma
  {
    jour: 5,
    type: "bon",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 6 décembre ────────────────────────── idée : une photo qu'elle adore
  {
    jour: 6,
    type: "photo",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 7 décembre ────────────────────────── idée : une petite attention (notre chanson ?)
  {
    jour: 7,
    type: "attention",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 8 décembre ────────────────────────── idée : une déclaration
  {
    jour: 8,
    type: "declaration",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 9 décembre ────────────────────────── idée : un bon massage
  {
    jour: 9,
    type: "bon",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 10 décembre ───────────────────────── idée : un souvenir
  {
    jour: 10,
    type: "souvenir",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 11 décembre ───────────────────────── idée : un poème
  {
    jour: 11,
    type: "poeme",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 12 décembre ── ✦ CASE SPÉCIALE : la consigne mystère ✦
  // Elle s'ouvre comme une enveloppe scellée (revelation: "sceau").
  // Le texte ci-dessous est une PROPOSITION : réécris-le avec tes mots.
  // Il dit quoi emporter, sans jamais dire où l'on va.
  {
    jour: 12,
    type: "mystere",
    titre: "Mission top secrète",
    texte: `Ta mission, si tu l'acceptes : préparer ta valise… avec quelques ajouts un peu inattendus.

            Ne pose pas de questions. Fais-moi confiance. 🤫`,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [
      "🧥 Ta doudoune la plus chaude",
      "🧣 Des vêtements bien chauds : pulls, écharpe, bonnet, gants",
      "👟 Des chaussures confortables, prêtes à marcher beaucoup",
    ],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "sceau", secret: "",
    signature: "",
  },

  // ── 13 décembre ───────────────────────── idée : un mot la veille du départ
  {
    jour: 13,
    type: "attention",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ══ 14 → 19 décembre : le voyage ═════════════════════════════════════════
  // Ces six cases ont l'ambiance « voyage » (tons chauds, arche, lanternes).
  // Elle n'est visible qu'à l'ouverture : rien ne se devine sur le calendrier.
  // Le calendrier fonctionne hors connexion une fois visité, même là-bas.
  // Si la destination doit rester secrète jusqu'au départ, mets au jour 14 :
  //   revelation: "grattage", secret: "le nom de la ville"
  // ═════════════════════════════════════════════════════════════════════════

  // ── 14 décembre ───────────────────────── idée : un mot à lire pendant le trajet
  {
    jour: 14,
    type: "attention",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 15 décembre ───────────────────────── idée : un bon pour une activité sur place
  {
    jour: 15,
    type: "bon",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 16 décembre ───────────────────────── idée : une déclaration
  {
    jour: 16,
    type: "declaration",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 17 décembre ───────────────────────── idée : un bon pour un dîner en terrasse
  {
    jour: 17,
    type: "bon",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 18 décembre ───────────────────────── idée : un souvenir ou un poème
  {
    jour: 18,
    type: "souvenir",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 19 décembre ───────────────────────── idée : un mot pour le dernier jour là-bas
  {
    jour: 19,
    type: "attention",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ══ 20 décembre : la surprise après le voyage ════════════════════════════
  // Ticket doré à gratter + feu d'artifice : mets dans « secret » ce qu'elle
  // découvrira en grattant (la destination ?), et le reste dans titre/texte,
  // qui n'apparaissent qu'une fois le ticket gratté.
  // Pour un autre jour, déplace les trois réglages
  //   ambiance: "feerie", revelation: "grattage", secret: "…"
  // sur la case de ton choix (et remets-les à "" ici).
  // ═════════════════════════════════════════════════════════════════════════
  {
    jour: 20,
    type: "attention",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "feerie", revelation: "grattage", secret: "",
    signature: "",
  },

  // ── 21 décembre ───────────────────────── idée : un bon shopping
  {
    jour: 21,
    type: "bon",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 22 décembre ───────────────────────── idée : un souvenir en photos
  {
    jour: 22,
    type: "souvenir",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 23 décembre ───────────────────────── idée : un bon pour une activité ensemble
  {
    jour: 23,
    type: "bon",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 24 décembre ───────────────────────── idée : la grande lettre de Noël
  {
    jour: 24,
    type: "declaration",
    titre: "",
    texte: ``,
    poeme: ``,
    photo: "",
    legende: "",
    consignes: [],
    bon: { titre: "", details: "", validite: "" },
    lien: { texte: "", url: "" },
    ambiance: "noel", revelation: "", secret: "",
    signature: "",
  },

];
