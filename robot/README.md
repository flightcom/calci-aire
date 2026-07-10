# Robot courriel → Telegram

Quand un courriel de lancement de séance treuil arrive dans la boîte Gmail du robot,
celui-ci publie l'annonce dans le sujet « Treuil » du groupe Telegram, suivie d'un
sondage non anonyme « Qui vient à la séance ? ».

Aucun serveur à gérer : le script `Code.gs` tourne gratuitement sur Google Apps Script,
rattaché à un compte Gmail dédié.

## Installation (une seule fois, ~20 minutes)

### 1. Le compte Gmail du robot

Créez un compte Gmail dédié (ex. `calciaire.robot@gmail.com`). C'est lui qui
recevra les courriels de séance.

### 2. Le bot Telegram

1. Dans Telegram, ouvrez [@BotFather](https://t.me/BotFather) → `/newbot` →
   choisissez un nom (ex. « Calci-Aire Robot ») et un identifiant (ex. `calciaire_bot`).
2. **Conservez le jeton** (`123456:ABC-DEF…`) — c'est le `BOT_TOKEN`.
3. Ajoutez le bot au groupe du club et **promouvez-le administrateur**
   (nécessaire pour qu'il voie les messages à l'étape 4).

### 3. Le script

1. Allez sur [script.google.com](https://script.google.com) **connecté au compte robot** →
   Nouveau projet → collez le contenu de `Code.gs`.
2. Paramètres du projet (⚙️) → Propriétés du script → ajoutez la propriété
   `BOT_TOKEN` avec le jeton de BotFather.

### 4. Identifiants du groupe et du sujet

1. Envoyez n'importe quel message **dans le sujet « Treuil »** du groupe.
2. Dans l'éditeur de script, exécutez la fonction `findIds` (à la première exécution,
   Google demande d'autoriser l'accès — c'est normal, acceptez).
3. Le journal d'exécution affiche `chat_id=…` et `topic_id=…` : ajoutez-les dans les
   Propriétés du script sous `CHAT_ID` et `TOPIC_ID`.

### 5. Filtres

En haut de `Code.gs`, adaptez :

- `AUTHORIZED_SENDERS` : les adresses autorisées à déclencher une annonce
  (le responsable treuil, la liste de diffusion, votre adresse pour les transferts…)
- `SUBJECT_KEYWORDS` : les mots-clés d'objet (par défaut `treuil`)

Un courriel est relayé seulement si **l'expéditeur est autorisé ET l'objet contient
un mot-clé**. Tout le reste est étiqueté `ignore-telegram` et archivé sans suite.

### 6. Test puis mise en service

1. Exécutez `testAnnouncement` : un message d'essai + sondage doivent apparaître
   dans le sujet Treuil.
2. Exécutez `installTrigger` : le robot vérifie désormais sa boîte **toutes les
   5 minutes**, pour toujours.
3. Test de bout en bout : envoyez (ou transférez) un courriel avec « treuil » dans
   l'objet à l'adresse du robot, et attendez au plus 5 minutes.

## Comment alimenter le robot en courriels

Trois canaux possibles, cumulables — le script les traite tous pareil :

1. **CC du responsable** : la personne qui lance les séances ajoute l'adresse du
   robot en copie de son courriel habituel. Le plus propre.
2. **Abonnement à la liste** : demander au gestionnaire de la liste de diffusion
   d'abonner l'adresse du robot, comme un membre ordinaire.
3. **Transfert manuel** : transférer le courriel reçu vers l'adresse du robot
   (utile depuis Proton Mail gratuit, qui n'offre pas de transfert automatique).
   Le script nettoie l'en-tête de transfert et le préfixe « Fwd: » automatiquement.

## Maintenance

- **Changer le sondage** : `POLL_QUESTION` / `POLL_OPTIONS` en haut du script.
- **Voir ce qui a été traité** : dans le Gmail du robot, étiquettes
  `envoye-telegram` (relayé) et `ignore-telegram` (rejeté par les filtres).
- **En cas de souci** : éditeur de script → Exécutions, pour voir les erreurs.
- Le jeton du bot n'est **jamais dans ce dépôt** : il ne vit que dans les
  Propriétés du script. Si le jeton fuit, `/revoke` dans BotFather et mettre à
  jour la propriété.