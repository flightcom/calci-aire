// Robot courriel → Telegram du club Calci-Aire
// À installer sur script.google.com, connecté au compte Gmail du robot.
// Guide d'installation : voir README.md dans ce dossier.
//
// Secrets — à définir dans Paramètres du projet → Propriétés du script :
//   BOT_TOKEN : le jeton donné par @BotFather
//   CHAT_ID   : l'identifiant du groupe (nombre négatif, ex. -1001234567890)
//   TOPIC_ID  : l'identifiant du sujet « Treuil » (laisser vide pour le sujet Général)

// Seuls ces expéditeurs peuvent déclencher une annonce (adresses en minuscules).
var AUTHORIZED_SENDERS = [
  'sebastien.moreau@protonmail.com',
  // 'adresse.du.responsable.treuil@exemple.fr',
  // 'adresse.de.la.liste@exemple.fr',
];

// Le courriel n'est relayé que si son objet contient l'un de ces mots.
var SUBJECT_KEYWORDS = ['treuil'];

var POLL_QUESTION = 'Qui vient à la séance ?';
var POLL_OPTIONS = ['✅ Je viens', '❌ Je ne viens pas', '🤔 Pas encore sûr'];

var PROCESSED_LABEL = 'envoye-telegram';
var IGNORED_LABEL = 'ignore-telegram';
var MAX_BODY_CHARS = 1500;
var MIN_IMAGE_BYTES = 15 * 1024; // ignore les logos de signature et pixels de tracking
var MAX_IMAGES = 5;

// Fonction principale, appelée par le déclencheur : relaie les nouveaux
// courriels autorisés vers Telegram, étiquette et archive le reste.
function checkEmails() {
  var processed = getOrCreateLabel(PROCESSED_LABEL);
  var ignored = getOrCreateLabel(IGNORED_LABEL);
  var threads = GmailApp.search(
    'in:inbox -label:' + PROCESSED_LABEL + ' -label:' + IGNORED_LABEL, 0, 10);

  threads.forEach(function (thread) {
    var msg = thread.getMessages()[0];
    var sender = extractEmail(msg.getFrom());
    var subject = cleanSubject(msg.getSubject());

    var authorized = AUTHORIZED_SENDERS.indexOf(sender) !== -1;
    var matches = SUBJECT_KEYWORDS.some(function (kw) {
      return subject.toLowerCase().indexOf(kw.toLowerCase()) !== -1;
    });

    if (authorized && matches) {
      postAnnouncement(subject, cleanBody(msg.getPlainBody()), imageAttachments(msg));
      thread.addLabel(processed);
    } else {
      thread.addLabel(ignored);
    }
    thread.moveToArchive();
  });
}

function postAnnouncement(subject, body, images) {
  var text = '📣 ' + subject + '\n\n' + body;
  telegram('sendMessage', {
    chat_id: prop('CHAT_ID'),
    message_thread_id: prop('TOPIC_ID'),
    text: text.substring(0, 4000),
  });
  // Une image qui échoue ne doit pas bloquer le reste de l'annonce
  // (sinon le courriel resterait non étiqueté et serait reposté au passage suivant).
  (images || []).forEach(function (img) {
    try {
      telegram('sendPhoto', {
        chat_id: prop('CHAT_ID'),
        message_thread_id: prop('TOPIC_ID'),
        photo: img,
      });
    } catch (e) {
      Logger.log('Image non envoyée (' + img.getName() + ') : ' + e);
    }
  });
  telegram('sendPoll', {
    chat_id: prop('CHAT_ID'),
    message_thread_id: prop('TOPIC_ID'),
    question: POLL_QUESTION,
    options: JSON.stringify(POLL_OPTIONS),
    is_anonymous: false, // les organisateurs voient QUI vient
  });
}

// ---------------------------------------------------------------------------
// Fonctions d'installation — à exécuter une seule fois, voir README.md
// ---------------------------------------------------------------------------

// Étape de configuration : envoyez d'abord un message dans le sujet « Treuil »
// du groupe, puis exécutez cette fonction et lisez le journal d'exécution
// pour trouver les valeurs de CHAT_ID et TOPIC_ID.
function findIds() {
  var updates = telegram('getUpdates', {});
  updates.forEach(function (u) {
    var m = u.message || u.channel_post;
    if (!m) return;
    Logger.log('chat_id=' + m.chat.id + ' (' + (m.chat.title || 'privé') + ')' +
      '  topic_id=' + (m.message_thread_id || '(général)') +
      '  texte=' + (m.text || '').substring(0, 40));
  });
  if (!updates.length) {
    Logger.log('Aucun message vu. Envoyez un message dans le groupe puis réessayez. ' +
      'Le bot doit être admin du groupe pour voir les messages.');
  }
}

// Poste un message + sondage d'essai dans le sujet configuré.
function testAnnouncement() {
  postAnnouncement('Séance treuil (essai)', 'Ceci est un essai du robot — tout fonctionne 🎉');
}

// Active la surveillance de la boîte toutes les 5 minutes.
function installTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('checkEmails').timeBased().everyMinutes(5).create();
}

// ---------------------------------------------------------------------------
// Utilitaires
// ---------------------------------------------------------------------------

function telegram(method, params) {
  Object.keys(params).forEach(function (k) {
    if (params[k] === undefined || params[k] === null || params[k] === '') delete params[k];
  });
  var resp = UrlFetchApp.fetch(
    'https://api.telegram.org/bot' + prop('BOT_TOKEN') + '/' + method,
    { method: 'post', payload: params, muteHttpExceptions: true });
  var data = JSON.parse(resp.getContentText());
  if (!data.ok) throw new Error('Telegram ' + method + ' : ' + resp.getContentText());
  return data.result;
}

function prop(name) {
  return PropertiesService.getScriptProperties().getProperty(name);
}

// Les images du courriel (jointes ou intégrées au corps), hors imagettes de signature.
function imageAttachments(msg) {
  return msg.getAttachments({ includeInlineImages: true, includeAttachments: true })
    .filter(function (a) {
      return a.getContentType().indexOf('image/') === 0 && a.getSize() >= MIN_IMAGE_BYTES;
    })
    .slice(0, MAX_IMAGES);
}

function extractEmail(from) {
  var m = from.match(/<([^>]+)>/);
  return (m ? m[1] : from).trim().toLowerCase();
}

// Retire les préfixes de transfert/réponse : « Fwd: », « Tr: », « Re: »…
function cleanSubject(subject) {
  return (subject || '').replace(/^\s*((re|fwd?|tr)\s*:\s*)+/i, '').trim();
}

// Retire les chevrons de citation, l'en-tête de transfert et le pied de page
// Google Groups, compacte les sauts de ligne, tronque.
function cleanBody(body) {
  var text = (body || '').trim();
  // Chevrons de citation ajoutés par le transfert (« > » en début de ligne)
  text = text.replace(/^[ \t]*>+[ \t]?/gm, '');
  // Si c'est un transfert, ne garder que ce qui suit le marqueur de transfert,
  // et retirer les lignes De:/Date:/À:/Objet: de son en-tête (au début seulement,
  // pour ne pas toucher au corps de l'annonce).
  var marker = text.match(
    /^[-‐]{4,}.*(message transféré|forwarded message|message d'origine|original message).*$/im);
  if (marker) {
    text = text.substring(text.indexOf(marker[0]) + marker[0].length);
    text = text.replace(/^(\s*(de|from|date|à|to|cc|objet|subject)\s*:.*\n)+/i, '');
  }
  // Pied de page Google Groups (désabonnement, lien vers la discussion…)
  var footer = text.search(
    /^(vous recevez ce message, car vous êtes abonné|you received this message because you are subscribed)/im);
  if (footer !== -1) {
    text = text.substring(0, footer);
  }
  // Séparateur de signature « -- » resté orphelin en fin de message
  text = text.replace(/\n--[ \t]*\s*$/, '');
  text = text.replace(/\n{3,}/g, '\n\n').trim();
  if (text.length > MAX_BODY_CHARS) {
    text = text.substring(0, MAX_BODY_CHARS) + '\n[…]';
  }
  return text;
}

function getOrCreateLabel(name) {
  return GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name);
}