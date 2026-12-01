# Calendrier de l'Avent pour Célia

Un petit site, pensé pour le téléphone : 24 cases du 1er au 24 décembre 2026,
une nouvelle case chaque jour, des animations à chaque ouverture, et un sapin
dont les boules s'allument au fil des surprises.

```
avent-celia/
├── LISEZ-MOI.md        ce guide (à ne pas mettre en ligne)
└── site/               LE dossier à mettre en ligne
    ├── surprises.js    ✏️  tout le contenu : c'est le seul fichier à modifier
    ├── photos/         📷 tes photos
    ├── index.html, style.css, app.js, sw.js, manifest.webmanifest, icons/
```

---

## Aujourd'hui, c'est le 1er décembre : le plus court chemin

1. Remplis au moins **la case 1** dans `site/surprises.js`.
2. Mets le dossier `site` en ligne (voir « Mettre en ligne », 5 minutes).
3. Envoie le lien à Célia.
4. Remplis les cases suivantes à ton rythme et remets le dossier en ligne :
   elle ne voit jamais que les cases déjà ouvertes, et reçoit automatiquement
   la dernière version. Il suffit qu'une case soit prête avant son jour.

Une case pas encore remplie affiche simplement « Cette surprise est encore en
train d'être emballée… » : rien ne casse.

---

## Personnaliser les surprises

Ouvre `site/surprises.js` avec n'importe quel éditeur de texte (Bloc-notes,
TextEdit en mode texte brut, VS Code…). Chaque jour ressemble à ceci :

```js
{
  jour: 9,
  type: "bon",
  titre: "",
  photo: "",
  legende: "",
  texte: `Vin chaud, gaufres, lumières… et toi à mon bras 🎄`,
  liste: [],
  consignes: [],
  poeme: ``,
  bon: { titre: "Un marché de Noël", details: "", validite: "" },
  recuperer: "",
  lien: { texte: "", url: "" },
  texteFin: ``,
  ambiance: "", revelation: "", secret: "",
  signature: "",
},
```

Remplis ce que tu veux, laisse le reste vide : un champ vide n'est pas affiché.
On peut tout combiner dans une même case (photo + texte + bon, par exemple).

Les champs, dans l'ordre où ils s'affichent :

| Champ | Ce que ça affiche |
|---|---|
| `type` | L'étiquette en haut : `lettre`, `declaration`, `souvenir`, `poeme`, `photo`, `bon`, `cadeau` (à récupérer), `attention`, `mission`, `mystere` |
| `titre` | Le grand titre (facultatif) |
| `photo` | `"photos/jour-03.jpg"`, ou plusieurs : `["photos/a.jpg", "photos/b.jpg"]` (elle les fait glisser) |
| `legende` | La légende manuscrite sous la photo (plusieurs photos : `["…", "…"]`) |
| `texte` | Le message. Entre accents graves `` ` ``, sur plusieurs lignes si tu veux |
| `liste` | Une liste numérotée : `["…", "…"]` |
| `consignes` | Une petite liste qu'elle peut cocher : `["…", "…"]` |
| `poeme` | Un poème, centré et en italique. Une ligne vide = une nouvelle strophe |
| `bon` | Un bon cadeau (titre, détails, validité). Elle peut le marquer « utilisé », et retrouve tous ses bons dans **Mes bons cadeaux**, sous le calendrier |
| `recuperer` | Un cadeau à venir chercher auprès de toi : `"Une lettre"`. Une étiquette « À récupérer » s'affiche, qu'elle peut marquer « récupéré » |
| `lien` | Un bouton vers une chanson, une vidéo, une réservation : `{ texte: "Écouter notre chanson", url: "https://…" }` |
| `texteFin` | Un dernier mot, affiché après tout le reste |
| `signature` | Ta signature pour ce jour-là (sinon la signature générale) |

**Mise en forme** dans les textes : `**en gras**`, `*en italique*`. Un retour à
la ligne s'affiche tel quel, une ligne vide crée un nouveau paragraphe.

**Les pièges à éviter** : garder la virgule à la fin de chaque ligne, ne pas
effacer les `{ }` et `[ ]`, et ne pas utiliser l'accent grave `` ` `` à
l'intérieur d'un texte. Si tu fais une faute de frappe, la page l'indique avec
le numéro de la ligne à corriger.

### Réglages généraux (en haut de `surprises.js`)

- `messageAccueil` : le message d'accueil (déjà rempli avec ta phrase).
- `petitNom` : un surnom glissé dans quelques messages (« Patience, mon cœur… »).
- `signature` : ta signature par défaut sous chaque surprise.
- `rattrapage` : `true` (conseillé) : si elle oublie un jour, la case reste
  ouvrable ensuite. `false` : une case ne s'ouvre que le jour même.
- `messageFinal` : l'écran final, en plein écran avec confettis et feu
  d'artifice, qui s'affiche quand elle referme la 24e case. Il reste ensuite
  sous le calendrier, avec un bouton pour le revoir.

### Les photos

Mets-les dans `site/photos/`, en **JPG** (pas de HEIC iPhone), environ 1600 px
de large, avec des noms simples sans espace ni accent (`jour-03.jpg`). Les
majuscules comptent. Plus de détails dans `site/photos/LISEZ-MOI.txt`.

---

## Les cases spéciales

| Jour | Mise en scène |
|---|---|
| **12** | Une enveloppe « Confidentiel » scellée à la cire : elle brise le sceau pour lire la consigne, présentée en liste à cocher. |
| **14 → 20** | Ambiance `voyage` : tons chauds, arche et lanternes, visibles seulement à l'ouverture. |
| **19** | La case vedette : sur le calendrier, elle est plus grande, dorée, avec un cœur qui bat et un reflet qui passe. À l'ouverture : ambiance `amour` (or et rose) et canons à confettis. |
| **21, 22** | Ambiance `feerie` : nuit étoilée et feu d'artifice. |
| **24** | Ambiance `noel`, puis l'écran final « Joyeux Noël » quand elle referme la case. |

Ces effets sont utilisables sur n'importe quelle case :

- `ambiance` : `""` (bordeaux et or), `"voyage"`, `"amour"`, `"feerie"`, `"noel"`
- `revelation` : `""`, `"sceau"` (enveloppe scellée), `"grattage"` (ticket doré à gratter, qui cache le champ `secret`)

---|---|
| **12** | **La consigne mystère.** Elle arrive sous forme d'enveloppe « Confidentiel » scellée à la cire ; elle brise le sceau pour lire. Un texte est proposé (doudoune, vêtements chauds, chaussures confortables, sans dire où vous allez), avec une liste à cocher : réécris-le à ta façon. |
| **14 → 19** | **Le voyage.** Ambiance `voyage` : tons chauds, arche et lanternes, visibles seulement à l'ouverture. Rien ne se devine sur le calendrier. |
| **20** | **La surprise d'après.** Ticket doré à gratter du bout du doigt, puis feu d'artifice. Écris dans `secret` ce qu'elle découvre en grattant, et le reste dans `titre` / `texte`, qui n'apparaissent qu'après. Pour la révéler un autre jour, déplace les trois réglages `ambiance: "feerie", revelation: "grattage", secret: "…"` sur la bonne case. |
| **24** | Ambiance `noel` : rayons dorés, grande fête. |

Ces effets sont utilisables sur n'importe quelle case :

- `ambiance` : `""` (bordeaux et or), `"voyage"`, `"feerie"`, `"noel"`
- `revelation` : `""`, `"sceau"` (enveloppe scellée), `"grattage"` (ticket à gratter, avec `secret`)

Si la destination du voyage doit elle aussi rester secrète jusqu'au départ,
mets au jour 14 : `revelation: "grattage", secret: "…"`.

---

## Deux versions : pour toi et pour elle

Dans `site/index.html`, la ligne `window.MODE_CALENDRIER = '';` choisit la version :

| Valeur | Version |
|---|---|
| `'elle'` | La version à lui envoyer : seule la case du jour s'ouvre, les adresses de test (`?apercu`, `?date=`) sont ignorées. |
| `'moi'` | Ta version : toutes les cases s'ouvrent, rien n'est enregistré, un bandeau « Version pour moi » s'affiche. |
| `''` | Version de travail : les adresses de test ci-dessous fonctionnent. |

Le plus simple : deux copies du dossier `site` (l'une en `'elle'`, l'autre en
`'moi'`) mises en ligne comme deux sites séparés. Ce qui est ouvert est
mémorisé sur le téléphone qui l'ouvre, jamais dans les fichiers : son
téléphone à elle part toujours de zéro.

## Tout vérifier avant de l'envoyer

Ouvre `site/index.html` dans le navigateur d'un ordinateur (double-clic), puis
ajoute à la fin de l'adresse :

| Adresse | Effet |
|---|---|
| `index.html?apercu` | Toutes les cases s'ouvrent, rien n'est enregistré, les cases encore vides sont comptées et les photos mal nommées signalées |
| `index.html?date=12` | Fait comme si on était le 12 décembre |
| `index.html?reset` | Efface la progression enregistrée sur cet appareil |

Une fois en ligne, ça marche pareil : `https://ton-site.netlify.app/?apercu`.
Si tu testes sur son téléphone, fais-le seulement avec `?apercu` ou `?date=` :
ces deux modes n'enregistrent rien.

---

## Mettre en ligne

### Avec Netlify Drop (gratuit, sans rien installer)

1. Va sur **https://app.netlify.com/drop** et connecte-toi (compte gratuit :
   sans compte, le site n'est conservé que temporairement).
2. Fais glisser le dossier **`site`** (pas `avent-celia`) dans la zone de dépôt.
3. Netlify donne une adresse du type `https://nom-au-hasard.netlify.app`.
   Tu peux la changer dans les réglages du site (*Site configuration → Change
   site name*), par exemple `pour-celia-2026`.
4. **Pour mettre à jour** après avoir rempli de nouvelles cases : dans l'onglet
   *Deploys* du site, fais à nouveau glisser le dossier `site`.

N'importe quel hébergement de site statique convient aussi (GitHub Pages,
Vercel, Cloudflare Pages…). Attention : le dépôt GitHub où se trouve ce
calendrier est **public**. N'y mets ni tes photos ni tes textes, ou passe-le en
privé avant.

---

## L'offrir

- Envoie-lui le lien.
- Conseille-lui de l'ajouter à son écran d'accueil dès le premier jour : sur
  iPhone, dans Safari, bouton *Partager* → *Sur l'écran d'accueil* ; sur
  Android, dans Chrome, menu ⋮ → *Ajouter à l'écran d'accueil*. Le calendrier
  s'ouvre alors comme une vraie appli.
- Après une première visite, il fonctionne **hors connexion** (pratique
  pendant le voyage) : les photos sont gardées sur le téléphone.

## Bon à savoir

- Les cases se déverrouillent à minuit, selon la date et l'heure du téléphone.
- Ce qu'elle a ouvert, coché ou utilisé est gardé **sur son téléphone**
  seulement. Sur iPhone, l'icône de l'écran d'accueil a sa propre mémoire,
  distincte de Safari : mieux vaut qu'elle utilise toujours la même.
- Le contenu des surprises est dans `surprises.js`, lisible par quelqu'un qui
  irait fouiller le code de la page. Pour une curieuse qui n'ouvre que le
  calendrier, tout reste secret jusqu'au jour J.
- Le site n'envoie rien nulle part et ne demande aucune donnée.
