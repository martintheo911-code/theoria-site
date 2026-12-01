/* ═══════════════════════════════════════════════════════════════════════════
   ✏️  LE FICHIER À PERSONNALISER
   ═══════════════════════════════════════════════════════════════════════════

   Tout le contenu du calendrier est ici, avec le dossier photos/.
   Les autres fichiers (index.html, style.css, app.js) n'ont pas besoin
   d'être touchés.

   ── Comment écrire ────────────────────────────────────────────────────────
   • Les textes courts vont entre guillemets droits :  "Mon titre"
     (si le texte contient lui-même un guillemet ", écris \" ).
   • Les textes longs (texte, poeme, texteFin) vont entre accents graves : `…`
     On peut y aller à la ligne et mettre des apostrophes librement.
       → un retour à la ligne s'affiche tel quel
       → une ligne vide = un nouveau paragraphe (ou une nouvelle strophe)
       → **mots en gras**    *mots en italique*
       → seul caractère interdit entre accents graves : l'accent grave ` .
   • Garde les virgules en fin de ligne, et les { } [ ] tels quels.
   • Un champ laissé vide ("" , `` ou []) n'est tout simplement pas affiché.
   • Une case entièrement vide affiche « Cette surprise est encore en train
     d'être emballée… » : rien ne casse si tu n'as pas fini à temps.

   ── Les champs d'une surprise, dans l'ordre où ils s'affichent ────────────
   jour        1 à 24 (ne pas changer)
   type        l'étiquette et l'icône en haut de la surprise :
                 "lettre"       Lettre              "declaration"  Déclaration
                 "souvenir"     Souvenir            "poeme"        Poème
                 "photo"        Photo               "bon"          Bon cadeau
                 "cadeau"       Cadeau à récupérer  "attention"    Petite attention
                 "mission"      Mission             "mystere"      Top secret
   titre       le grand titre (facultatif)
   photo       "photos/jour-03.jpg"
               ou plusieurs : ["photos/jour-03-a.jpg", "photos/jour-03-b.jpg"]
   legende     la légende manuscrite sous la photo
               (plusieurs photos : ["légende 1", "légende 2"])
   texte       le message principal
   liste       une liste numérotée : ["Premier point", "Deuxième point"]
   consignes   une liste qu'elle peut cocher : ["Première chose", "Deuxième chose"]
   poeme       un poème (centré, en italique)
   bon         un bon cadeau à utiliser ensemble : titre, details, validite.
               Elle peut le marquer « utilisé », et tous ses bons sont
               regroupés dans « Mes bons cadeaux », sous le calendrier.
   recuperer   un cadeau à venir chercher auprès de toi : "Une lettre".
               Une étiquette « À récupérer » s'affiche ; elle peut la marquer
               « récupéré ».
   lien        un bouton vers une chanson, une vidéo, une réservation…
               { texte: "Écouter notre chanson", url: "https://…" }
   texteFin    un dernier mot, affiché après tout le reste
   signature   ta signature pour ce jour-là (sinon celle du réglage général)

   Mise en scène (facultatif) :
   ambiance    ""          classique : bordeaux, crème et or
               "voyage"    tons chauds, arche et lanternes
               "amour"     or et rose, cœur qui bat, canons à confettis
               "feerie"    nuit étoilée et feu d'artifice
               "noel"      rayons dorés et grande fête
   revelation  ""          la surprise s'affiche directement
               "sceau"     une enveloppe scellée qu'elle ouvre en touchant le sceau
               "grattage"  un ticket doré à gratter du bout du doigt
   secret      ce qui apparaît sous le ticket à gratter (un mot, une phrase)
               — utilisé seulement avec revelation: "grattage"

   Sur le calendrier, la case 19 est mise en avant : plus grande, dorée et
   animée. Après la 24e case s'affiche l'écran final (voir messageFinal).

   Pour tout prévisualiser avant de l'envoyer : voir LISEZ-MOI.md.
   ═══════════════════════════════════════════════════════════════════════════ */


/* ── Réglages généraux ──────────────────────────────────────────────────── */

window.CALENDRIER = {
  prenom: "Célia",
  annee: 2026,

  // Le message d'accueil, en haut de la page.
  messageAccueil: "24 jours, 24 petites attentions, et une seule personne à qui je veux les offrir : **toi**. ❤️",

  // Un petit nom glissé dans quelques messages (« Patience, mon amour… »).
  // Laisse "" pour ne rien ajouter.
  petitNom: "",

  // Ta signature par défaut, en bas de chaque surprise.
  // Laisse "" pour ne rien afficher.
  signature: "",

  // true  : si elle oublie un jour, la case reste ouvrable les jours suivants.
  // false : une case ne s'ouvre que le jour même (et reste consultable ensuite
  //         si elle a été ouverte).
  rattrapage: true,

  // L'écran final : il s'affiche en plein écran, avec confettis et feu
  // d'artifice, quand elle referme la 24e case, puis reste sous le calendrier.
  // Laisse les deux vides pour ne pas avoir d'écran final.
  messageFinal: {
    titre: "",
    texte: ``,
  },

  // La petite phrase tout en bas de la page.
  piedDePage: "Fait avec tout mon amour",
};


/* ── Les 24 surprises ───────────────────────────────────────────────────── */

window.SURPRISES = [

  // ── 1er décembre ──────────────
  {
    jour: 1,
    type: "lettre",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 2 décembre ────────────────
  {
    jour: 2,
    type: "declaration",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 3 décembre ────────────────
  {
    jour: 3,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 4 décembre ────────────────
  {
    jour: 4,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 5 décembre ────────────────
  {
    jour: 5,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 6 décembre ────────────────
  {
    jour: 6,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 7 décembre ────────────────
  {
    jour: 7,
    type: "cadeau",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 8 décembre ────────────────
  {
    jour: 8,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 9 décembre ────────────────
  {
    jour: 9,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 10 décembre ───────────────
  {
    jour: 10,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 11 décembre ───────────────
  {
    jour: 11,
    type: "cadeau",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 12 décembre ───────────────
  // Case mystère : elle s'ouvre comme une enveloppe scellée (revelation: "sceau").
  {
    jour: 12,
    type: "mystere",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "sceau", secret: "",
    signature: "",
  },

  // ── 13 décembre ───────────────
  {
    jour: 13,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 14 décembre ───────────────
  // Du 14 au 20 : ambiance « voyage » (tons chauds, arche, lanternes).
  {
    jour: 14,
    type: "mission",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 15 décembre ───────────────
  {
    jour: 15,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 16 décembre ───────────────
  {
    jour: 16,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 17 décembre ───────────────
  {
    jour: 17,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 18 décembre ───────────────
  {
    jour: 18,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 19 décembre ───────────────
  // Case mise en avant sur le calendrier : plus grande, dorée, animée,
  // et canons à confettis à l'ouverture (ambiance « amour »).
  {
    jour: 19,
    type: "cadeau",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "amour", revelation: "", secret: "",
    signature: "",
  },

  // ── 20 décembre ───────────────
  {
    jour: 20,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "voyage", revelation: "", secret: "",
    signature: "",
  },

  // ── 21 décembre ───────────────
  {
    jour: 21,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "feerie", revelation: "", secret: "",
    signature: "",
  },

  // ── 22 décembre ───────────────
  {
    jour: 22,
    type: "bon",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "feerie", revelation: "", secret: "",
    signature: "",
  },

  // ── 23 décembre ───────────────
  {
    jour: 23,
    type: "cadeau",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "", revelation: "", secret: "",
    signature: "",
  },

  // ── 24 décembre ───────────────
  // Quand elle referme cette case, l'écran final s'affiche (messageFinal, en haut).
  {
    jour: 24,
    type: "cadeau",
    titre: "",
    photo: "",
    legende: "",
    texte: ``,
    liste: [],
    consignes: [],
    poeme: ``,
    bon: { titre: "", details: "", validite: "" },
    recuperer: "",
    lien: { texte: "", url: "" },
    texteFin: ``,
    ambiance: "noel", revelation: "", secret: "",
    signature: "",
  },

];
