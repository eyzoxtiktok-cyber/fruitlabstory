# FruitLab Stories — suivi de la version autonome 8.0

## Audit et limites de la livraison
Le site Manus public présente un accès sécurisé et annonce un flux Claude. Les captures décrivent un ancien flux manuel ChatGPT (idée, histoire, personnages, scènes, vidéos, publication). Pas de session ni de dépôt Manus, pas d'accès à ses scripts privés, sauvegardes, données, stockage, performances ou API. Le répertoire livré initialement est un starter Next.js App Router, Tailwind, Drizzle, PostgreSQL sans tables, page de test et route health. Ces fondations et le contrôle santé sont conservés. Aucun projet historique ni donnée distante modifiés. Aucun fichier MASTER V8.0 distinct dans ce répertoire. Cette version reprend les exigences visibles et l'identité sombre/violette, pas le prompt original ou ses définitions canoniques. Les 52 sections réelles du MASTER restent à obtenir et à auditer. Les 56 rubriques de la demande ne doivent pas être confondues avec elles.

## Lots / architecture et fichiers
1. Fondations partielles. Point de retour temporaire sandbox avant intervention : /tmp/fruitlab-before.tgz et /tmp/fruitlab-before.dump (non déployés). src/db/schema.ts, src/app/api/studio/route.ts : drizzle-kit push additif, fruit_spaces (UUID secret du cookie HttpOnly SameSite Lax, document JSONB structuré, révision optimiste, date) et fruit_assets (UUID, propriétaire FK, type, base64 privé). Sauvegarde automatique différée, détection de conflits, pas de synchronisation multi-appareil. 4 Mo de texte par espace, 20 Mo par média. Pas d’authentification de compte, récupération ou purge complète. Avant production publique : comptes, quotas, limitation distribuée, validation approfondie des schémas et fichiers, stockage objet et sauvegardes durables, audit npm et sécurité. Le cookie est le seul accès : ne pas le supprimer. Pas de conversion V7 effectuée.
2. Interface réalisée en grande partie : src/app/layout.tsx, page.tsx, dashboard.tsx, globals.css, catalog.ts, tools.tsx, public/*.webp et studio.jpg. Une route / avec vues client, pas de liens profonds. Inter, Lucide, JSZip, PapaParse installés via npm. Neuf points d’entrée vers des flux de profondeur variable. Six illustrations de styles originales, autres aperçus à importer.
3. Narration partielle : src/app/api/story/route.ts = 20 trames éditées, tournantes et répétables, pas une IA. Sélection et découpage déterministes ; synopsis local juxtaposé à l’idée, dialogues génériques à retravailler. src/app/api/writer/route.ts = module de règles globales + scénario + scènes, sortie structurée via Responses, facultatif, non testé en ligne, pas un orchestrateur asynchrone. Alternative par copie d’un brief ChatGPT et import JSON. Mise à jour : obtenir le MASTER, archiver le fichier canonique côté serveur hors espace public, versionner et tester ses modules puis les sélectionner par version du projet, sans remplacer les anciennes règles. Actuellement version enregistrée mais pas de moteur multi-version ou éditeur admin.
4. Production partielle : src/app/studio.tsx et production.ts. 12 étapes, fiches/voix, un locuteur et un clip par scène, prompts dérivés, images et vidéos importées, contrôles de base. Changements de scénario libre non propagés automatiquement au découpage. Les verrouillages locaux ne figent pas toutes les dépendances. Historique limité aux huit derniers instantanés volontaires ou de certaines actions. Une validation est déclarative, à revérifier après modification.
5. Finalisation partielle : plan manuel, publication préparée, quatre blocs, script CSV, SRT estimé, JSON, Markdown, texte, ZIP avec médias disponibles. Pas de rendu, publication directe, analyse audio ni PDF. WebM reste WebM, vérifier les extensions vidéo à la remise. JSON exporté référence les médias privés, le ZIP contient les fichiers eux-mêmes.
6. Intelligence éditoriale partielle : tools.tsx ; transcription et optimisation par rythme, notes de veille manuelles, CSV et ratios, fiches A/B, bible et réemploi basique du casting. Pas de collecte temps réel, diagnostic IA, ni de mémoire sémantique.
7. Qualité en cours : tests/fruitlab.mjs + tests Chromium isolés effectués. Vraie production SaaS et migration non validées.

## Matrice provisoire des exigences visibles (pas la matrice MASTER)
Toutes absentes du starter sauf infrastructure. I = interface dashboard, T = outils, S = studio, C = catalogue, P = production, B = API espace, N = API story/writer. Données persistées via B sauf indication. Chaque ligne donne un contrôle à prévoir ou conserver, pas une affirmation de test réussi.

|N°|Fonction / composants et données|Reste à intégrer ou contrôle cible|
|---|---|---|
|01|Audit starter et captures|Accès dépôt Manus, sauvegarde réelle et MASTER|
|02|I T S parcours principal|Rejouer une production réelle|
|03|N instructions partielles, version projet|Modules authentiques, restauration admin|
|04|C T préférences|Vérifier tous réglages techniques|
|05|I thème et barre mobile|Audit accessibilité complet|
|06|I navigation groupée|Liens profonds et médias globaux|
|07|I récents et archivage|Mesures agrégées réelles|
|08|I T neuf entrées|Approfondir référence, optimisation et tendances|
|09|T configuration, préréglage|Plusieurs profils et groupes manquants|
|10|C I 40 noms, descriptions courtes, favoris|Fiches MASTER, comparaison, 34 aperçus|
|11|T I style 41+, caméra, palette|Édition et contraintes de compatibilité|
|12|C I 37 univers|Descriptions et 40 conflits canoniques absents|
|13|C T 15 formats|Combinaisons et guide par format|
|14|N S dix pistes, historique|Diversité garantie, scores, variantes et sélection fine|
|15|T N trois angles|Images seules, réécriture par intention|
|16|T transcription temporaire|Analyse vidéo multimodale et transformations|
|17|C S 15 familles et 3 hooks|Score et recommandations par hook|
|18|S timeline|Courbe de tension narrative non réalisée|
|19|C S six choix dans le registre|Suivi spatial des indices|
|20|C T huit fins|Variantes et résolution vérifiée|
|21|C S durées, clips et chevauchement uniforme|Ajustement clip par clip et validation sources|
|22|S étapes et progression déclarative|Revalidation dépendances et annulation complète|
|23|S T fiches et bibliothèque|Identité stable étendue et variantes tenues|
|24|N conflit humain dans instructions|Contrôle de conformité a posteriori|
|25|P S planches autonomes|Vérifier gabarit canonique et séparation|
|26|S registre texte et noms|États avant/après et alertes objets non réalisés|
|27|S édition, ordre, copie scène|Multi-clips et glisser-déposer|
|28|P S images de départ|Géométrie et distribution par scène|
|29|S P voix et intensité 1–8|Contrôles complets d'attribution|
|30|S réplique, compteur|Débit, pauses, réécriture ciblée|
|31|P S quatre modes, @image1, longueur|Compaction et scission, contraintes MASTER|
|32|N génération puis assemblage|File persistante, reprise, modèles par étape|
|33|S verrouillage local et versions|Diff et invalidation sélective|
|34|S P autoévaluation pondérée et alertes|Justifications IA et contrôles techniques exhaustifs|
|35|T I bible et épisodes, réutilisation à effectif égal|Canon validé et cohérence chronologique|
|36|T sources manuelles et date de saisie|Flux récents vérifiés et comparaison|
|37|S P timeline, transitions, CSV|Analyse des métadonnées des médias|
|38|P S SRT à partir des répliques|Éditeur de sous-titres, styles et VTT|
|39|S N texte modifiable et statut|Variantes SEO par plateforme|
|40|P cadrage central seulement|Générateurs miniature et story absents|
|41|T CSV et calcul de ratios|Graphes, médianes et diagnostics|
|42|T fiche de test manuelle|Duplication contrôlée et comparaison calculée|
|43|B projets et préférences|Mémoire éditoriale paramétrable absente|
|44|T N trame directe|Trois degrés et reprise persistante|
|45|I recherche Ctrl/Cmd K|Interpréteur des commandes naturelles|
|46|P quatre blocs, CSV, ZIP, SRT|Tester tous médias, PDF facultatif|
|47|B JSONB et révisions|Évoluer vers stockage objet, sauvegarde hors site|
|48|B sessions anonymes et fichiers privés|Comptes, quotas, purge, durcissement|
|49|N limite locale d'appels IA et budget de sortie|Profils et coût réel fournisseur|
|50|I S responsive|Tests assistifs et tactile réel|
|51|tests/fruitlab.mjs et Chromium|Compléter 22 scénarios contractuels|
|52|Aucune V7 accessible|Import versionné et comparaison sur copie|
|53|T S N transfert manuel et connecteur texte|Tester modèle autorisé ; aucune API image, vidéo ou réseau social|
|54|Suivi partiel|Ne pas certifier conformité intégrale|
|55|Ce fichier|Reprendre lot 1 à réception des sources|
|56|Rapport et guide ci-dessous|Déploiement Manus non effectué|

## Vérifications réelles
- Génération de types Next, TypeScript sans émission, build de production, démarrage et /api/health : réussis. Node 22 : `node --experimental-strip-types tests/fruitlab.mjs` avec serveur local port 3000. Ce test crée ses propres espaces anonymes, vérifier qu'on cible la base d'essai.
- Assertions réussies : tailles des six catalogues, score maximum, durées 8–180 et exemple 78 brut / 75 net, ratios manquants/nuls/>100 %, 10 pitches distincts, config style 11 trois personnages, 19 + 35 Villa, absence de répliques en 30 s silencieux. Isolation lecture de données et de fichier entre deux cookies, conflit de révision 409, refus 403 du connecteur désactivé. Ce n'est pas un audit de sécurité complet.
- Playwright Chromium temporaire /tmp/fruit-test/check.cjs et more.cjs : accueil sans débordement horizontal aux largeurs 360, 390, 430, 768, 1024 et 1440 ; sur 360, dix titres, sélection, rechargement, reprise et téléchargement ZIP. Erreur initiale de redirection vers la liste corrigée et retestée. ZIP brouillon ouvert, UTF-8, onze couples PNG/MP4, onze correspondances de planches et onze références uniques @image1 sans @image2. Sur ordinateur : style personnalisé créé, sélectionné et persistant, Cat Drama + Reality Cam, verrouillage de formulaire, scène 4 éditée sans altération des autres actions, import CSV synthétique et 120 %. Tests effectués dans des sessions séparées des utilisateurs.
- Non exécutés intégralement : 3 fiches MASTER, 6 package style 11 avec médias, 9–10 régénération IA ciblée, 12 incohérence d'accessoire, 13 synchronisation/voix, 14 continuité de série complète, 16 veille en ligne, 18 panne et reprise IA, 19 toutes interactions à toutes tailles, 20 audit complet, 21–22 non-régression et migration Manus. Pas de test facturable ni génération externe de médias utilisateur.

## Guide et exploitation
Accueil → Guide de démarrage. Créer une histoire → sélectionner le flux → mode Expert pour caméra ou univers → générer localement ou copier le brief dans ChatGPT, importer la réponse structurée → produire → relire et modifier les scènes → planches puis images dans GPT Image → une image par clip Grok → importer → vérifier Montage et Publication → Export. Enregistrer un point de restauration avant changements importants. Attendre « Enregistré » avant de fermer. Ne pas effacer le cookie.

Installation indépendante : Node 22, npm ci, PostgreSQL avec DATABASE_URL côté serveur. Sur base vierge seulement, examiner puis appliquer npx drizzle-kit push. Compiler et exécuter Next derrière HTTPS. Pour l'écriture facultative, après autorisation de facturation, définir OPENAI_API_KEY et FRUITLAB_AI_WORKSPACE côté serveur (identifiant public affiché dans Paramètres), éventuellement FRUITLAB_MODEL compatible Responses et JSON Schema strict. Redémarrer et consentir à l'envoi explicite du brief, jamais de média automatique. Pas d'autre connexion tierce active. Ne pas exposer le service publiquement avant les mesures de sécurité du lot 1. Prévisualisation de travail : https://3000-iz5mheqvpn7bl14a3zd0v.e2b.app. Prochaine action : récupérer les accès et le document de référence, faire une matrice source exacte, puis fiabiliser comptes, stockage et pipeline avant migration sur copie.
