// Prometheus Station - section Mesh : ce que toutes ses pages partagent (plan Mesh, 19/10/2026).
// En-tete, mode simple / avance, ordres a la radio (prometheus-admin -> prometheus-radio), outil radio
// (operations longues, detail qui defile), petits graphiques. Necessite /langue.js puis /commun.js.
// $, el, LOC, ecart, maintenant, virgule, ilya, heure, heureSec, dateCourte, duree, octets, lire, envoyer, deuxTemps,
// texteRadio, suivreJournal : dans /commun.js (charge avant ce fichier), communs a tout le site.
// Distance et direction entre deux positions GPS (sans carte : « 2,3 km au nord-est »)
function distance(a, b) {
  var R = 6371, r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  var km = 2 * R * Math.asin(Math.sqrt(h));
  var y = Math.sin(dLon) * Math.cos(b.lat * r), x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos(dLon);
  var cap = (Math.atan2(y, x) / r + 360) % 360;
  var DIR = LANGUE === 'en' ? ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
                             : ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'];
  var txt = km < 1 ? Math.round(km * 1000) + ' m' : virgule(km) + ' km';
  return txt + ' ' + DIR[Math.round(cap / 45) % 8];
}
function sauts(n) {
  if (n === null || n === undefined) return '';
  return n === 0 ? T('en direct', 'direct') : n + T(' relais', n > 1 ? ' hops' : ' hop');
}
// Le signal d'une radio entendue en direct : en mots en mode simple (fort, bon, faible), en dB en mode avance.
// SNR (rapport signal/bruit) : au-dessus de 5 dB tres clair, de -5 a 5 correct, en dessous a la limite (LoRa descend a -20).
function signal(snr) {
  if (typeof snr !== 'number') return '';
  if (MODE === 'complet') return 'SNR ' + virgule(snr) + ' dB';
  return snr > 5 ? T('signal fort', 'strong signal') : snr > -5 ? T('signal correct', 'fair signal') : T('signal faible', 'weak signal');
}
function ligneEtat(nom, valeur, classe) {
  var d = el('div'); d.appendChild(el('dt', '', nom)); d.appendChild(el('dd', classe || '', valeur)); return d;
}
var RESEAUX = { meshtastic: 'Meshtastic', meshcore: 'MeshCore' };

// ----- Mode simple / avance (29/11/2026). Simple par defaut : l'essentiel, sans jargon. L'avance (tous les reglages,
// modules, statistiques, atelier, a distance, journal technique, details techniques) s'allume seulement dans
// Parametres > Radio > Mode avance (reglage de la station mesh.avance) : jamais depuis les pages elles-memes.
// MODE garde ses anciens noms ('leger' | 'complet') : les pages et la classe body.complet n'ont pas change.
// La derniere valeur connue est gardee par l'appareil, pour que la page s'affiche tout de suite dans le bon mode.
var MODE = 'leger';
try { MODE = localStorage.getItem('mesh-avance') === '1' ? 'complet' : 'leger'; } catch (e) {}
function appliquerMode(m) {
  var change = m !== MODE;
  MODE = m;
  try { localStorage.setItem('mesh-avance', m === 'complet' ? '1' : '0'); } catch (e) {}
  document.body.classList.toggle('complet', m === 'complet');
  if (change) document.dispatchEvent(new Event('mode'));
}

// En haut de chaque page : retour (a la page Radio, ou aux Parametres depuis la page Radio), titre, etat en une ligne
function entete(page, titreFr, titreEn) {
  var z = $('entete');
  var accueil = page === 'index';
  var retour = el('a', 'retour', accueil ? T('‹ Paramètres', '‹ Settings') : T('‹ Radio', '‹ Radio'));
  retour.href = accueil ? '/parametres/#radio' : './';
  z.appendChild(retour);
  z.appendChild(el('h1', '', T(titreFr, titreEn)));
  var r = el('p', 'reseau', '…'); r.id = 'reseau'; z.appendChild(r);
  appliquerMode(MODE);
  document.title = accueil ? T(titreFr, titreEn) : T(titreFr, titreEn) + ' · Radio';
}

// ----- Briques de la presentation (29/11/2026, meme langage que les Parametres) : des groupes de lignes avec une
// icone, un titre, une phrase, une valeur ou un nombre, et le chevron « › » quand la ligne mene ailleurs.
var ICONES = {
  messages: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  autour: '<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2"/>',
  canaux: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  nom: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  portee: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  sauvegardes: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
  reglages: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  modules: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  stats: '<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>',
  atelier: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  distance: '<path d="M5 12.6a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01"/>',
  technique: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  etat: '<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/>'
};
function icone(nom) {
  var s = el('span', 'icone');
  s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONES[nom] || '') + '</svg>';
  return s;
}
// Une ligne qui mene a une page : o = {href, icone, titre, sous, badge (nombre), doux (badge gris), valeur, id}
function ligneNav(o) {
  var a = el('a', 'ligne'); a.href = o.href;
  if (o.id) a.id = o.id;
  if (o.icone) a.appendChild(icone(o.icone));
  var n = el('span', 'nom', o.titre);
  var sous = el('small', '', o.sous || ''); sous.hidden = !o.sous; n.appendChild(sous);
  a.appendChild(n);
  var v = el('span', 'valeur', o.valeur || ''); v.hidden = !o.valeur; a.appendChild(v);
  var b = el('span', 'badge' + (o.doux ? ' doux' : ''), o.badge === undefined ? '' : String(o.badge)); b.hidden = !o.badge; a.appendChild(b);
  a.appendChild(el('span', 'chevron', '›'));
  return a;
}
// Met a jour une ligne deja dessinee (rafraichissement toutes les 15 s, sans tout redessiner)
function majLigne(id, o) {
  var a = $(id); if (!a) return;
  if (o.sous !== undefined) { a.querySelector('.nom small').textContent = o.sous; a.querySelector('.nom small').hidden = !o.sous; }
  if (o.valeur !== undefined) { a.querySelector('.valeur').textContent = o.valeur; a.querySelector('.valeur').hidden = !o.valeur; }
  if (o.badge !== undefined) { a.querySelector('.badge').textContent = String(o.badge); a.querySelector('.badge').hidden = !o.badge; }
}

// ----- La portee et le reseau de la radio de la station, en mots (accueil Radio, page Portee et reseau)
var PORTEES_MESHTASTIC = { courte: ['ShortTurbo', 'ShortFast', 'ShortSlow'], moyenne: ['MediumFast', 'MediumSlow'],
                           longue: ['LongFast', 'LongModerate', 'LongTurbo'], tres: ['LongSlow', 'VeryLongSlow'] };
var NOMS_PORTEE = { courte: ['Courte portée', 'Short range'], moyenne: ['Portée moyenne', 'Medium range'], longue: ['Longue portée', 'Long range'], tres: ['Très longue portée', 'Very long range'] };
function porteeMeshtastic(preset) {
  for (var k in PORTEES_MESHTASTIC) if (PORTEES_MESHTASTIC[k].indexOf(preset) >= 0) return k;
  return '';
}
// Le reglage europeen recommande de MeshCore (celui du reseau francais) : 869,618 MHz, 62,5 kHz, SF8, CR8
var MESHCORE_EUROPE = { freq: 869.618, bw: 62.5, sf: 8, cr: 8 };
function meshcoreEurope(moi) { return /^869\.618/.test(String(moi.region || '')) && moi.preset === '62.5 kHz · SF8 · CR8'; }
function porteeEnMots() {
  var moi = ((station || {}).details || {}).moi || {};
  if (!moi.preset && !moi.region) return '';
  if (reseauActuel() === 'meshcore') return meshcoreEurope(moi) ? T('Réglage européen recommandé', 'Recommended European setting') : T('Réglage personnalisé', 'Custom setting');
  var p = porteeMeshtastic(moi.preset), r = String(moi.region || '');
  return [p ? T(NOMS_PORTEE[p][0], NOMS_PORTEE[p][1]) : moi.preset, /^EU/.test(r) ? T('Europe', 'Europe') : r].filter(Boolean).join(' · ');
}

// L'aide « ? » : deplie une explication de deux phrases
function aides(racine) {
  (racine || document).querySelectorAll('[data-aide]').forEach(function (b) {
    if (b.dataset.lie) return;
    b.dataset.lie = '1';
    b.onclick = function () { var a = $(b.dataset.aide); a.hidden = !a.hidden; b.setAttribute('aria-expanded', String(!a.hidden)); };
  });
}
function titreAvecAide(parent, fr, en, aideFr, aideEn, classe) {
  var id = 'aide-' + Math.random().toString(36).slice(2, 8);
  var h = el('h2', 'avec-aide' + (classe ? ' ' + classe : ''));
  h.appendChild(el('span', '', T(fr, en)));
  var b = el('button', 'aide-bouton', '?'); b.type = 'button'; b.dataset.aide = id; b.setAttribute('aria-expanded', 'false');
  h.appendChild(b);
  parent.appendChild(h);
  var p = el('p', 'aide', T(aideFr, aideEn)); p.id = id; p.hidden = true;
  parent.appendChild(p);
  aides(parent);
  return h;
}

// ----- Echanges avec la station (par /commun.js : session expiree -> connexion, station muette -> phrase lisible)
function api(chemin) { return lire('/admin-api' + chemin); }
// Un ordre a la radio : la reponse vient en general tout de suite ; sinon on la redemande (2 minutes au plus)
function ordre(action, p) {
  return envoyer('/admin-api/mesh/ordre', { action: action, p: p || {} }).then(function (x) {
    if (x.code === 202) return attendreReponse(x.d.id, Date.now() + 120000);
    if (!x.ok) throw new Error(x.erreur || T('Refusé.', 'Refused.'));
    return x.d.r || {};
  });
}
function attendreReponse(id, fin) {
  return new Promise(function (ok, ko) {
    (function tour() {
      api('/mesh/reponse?id=' + id).then(function (d) {
        if (!d.attente) { if (d.ok) ok(d.r || {}); else ko(new Error(TE(d.erreur) || T('Refusé.', 'Refused.'))); return; }
        if (Date.now() > fin) { ko(new Error(T('La radio ne répond pas.', 'The radio does not answer.'))); return; }
        setTimeout(tour, 1500);
      }).catch(ko);
    })();
  });
}
// Etat de la radio (le meme que la page Radio d'avant) : etat, details, reseau, reglages Mesh, garde-fou
var station = null;
function chargerStation() {
  return api('/radio').then(function (d) {
    station = d; ecart = d.maintenant - Date.now() / 1000;
    var moi = (d.details || {}).moi || {}, r = (d.reseau || {}).reseau || 'meshtastic', er = texteRadio(d.etat);
    appliquerMode((d.mesh || {}).avance === true ? 'complet' : 'leger');
    var txt = er.genre === 'eteinte' ? T('Désactivée dans les Paramètres', 'Turned off in Settings')
      : er.genre === 'bien' ? er.court + T(' · réseau ', ' · network ') + RESEAUX[r] + (MODE === 'complet' ? [moi.materiel, moi.version, moi.preset, moi.region].filter(Boolean).map(function (x) { return ' · ' + x; }).join('') : '')
      : er.court + ' · ' + er.detail;
    var gf = texteGardeFou(d.garde_fou);
    if (gf) txt += gf.court;
    if ($('reseau')) {
      var z = $('reseau'); z.innerHTML = '';
      z.appendChild(el('i', 'point ' + (gf && gf.genre === 'abandon' ? 'alerte' : er.genre)));
      z.appendChild(document.createTextNode(txt));
      z.className = 'reseau' + (gf && gf.genre === 'abandon' ? ' avertir' : er.genre === 'alerte' ? ' alerte' : '');
    }
    document.body.classList.toggle('sous-meshcore', r === 'meshcore');
    return d;
  });
}
// Garde-fou d'un reglage risque (garde-fou.json, ecrit par radio_gardefou.py ; « garde_fou » de /admin-api/radio).
// Son champ etat : 'surveille' (les 3 minutes qui suivent le reglage ; en_cours vrai tant que l'ecriture dure),
// 'restauration-demandee' (la radio ne revient pas : remise des reglages d'avant demandee), 'abandon' (toujours
// muette apres 3 demandes : il faut agir).
// -> null, ou {court : ajout a la ligne du haut, texte : la phrase complete, genre : 'ecriture' | 'surveille' | 'remise' | 'abandon'}
function texteGardeFou(g) {
  if (!g) return null;
  var raison = g.raison ? ' (' + g.raison + ')' : '';
  if (g.etat === 'abandon') return { genre: 'abandon', court: T(' · la radio ne revient pas', ' · the radio does not come back'),
    texte: T('La radio ne revient pas : remettez une sauvegarde depuis Sauvegardes, ou rebranchez-la.', 'The radio does not come back: put a backup back from Backups, or plug it in again.') };
  if (g.etat === 'restauration-demandee') return { genre: 'remise', court: T(' · remise des réglages d’avant', ' · putting the previous settings back'),
    texte: T('La radio ne répondait plus après un réglage risqué', 'The radio stopped answering after a risky setting') + raison + T(' : la station lui remet ses réglages d’avant.', ': the station is putting its previous settings back.') };
  if (g.en_cours) return { genre: 'ecriture', court: T(' · réglage risqué en cours d’écriture', ' · risky setting being written'),
    texte: T('Réglage risqué en cours d’écriture', 'Risky setting being written') + raison + T(' : la station surveille la radio et remettra seule ses réglages d’avant si elle ne revient pas.', ': the station watches the radio and will put its previous settings back by itself if it does not come back.') };
  return { genre: 'surveille', court: T(' · réglage risqué en cours de vérification', ' · risky setting being checked'),
    texte: T('Réglage risqué écrit ', 'Risky setting written ') + ilya(g.heure) + raison + T(' : si la radio ne revient pas, la station remet seule ses réglages d’avant.', ': if the radio does not come back, the station puts its previous settings back by itself.') };
}
function reseauActuel() { return station ? (station.reseau || {}).reseau || 'meshtastic' : 'meshtastic'; }
function radioPrete() { return station && station.etat.active && station.etat.etat === 'ok'; }

// Message de resultat sous un formulaire
function dire(zone, ok, texte) {
  if (typeof zone === 'string') zone = $(zone);
  if (!zone) return;
  zone.className = ok ? 'note' : 'erreur';
  zone.textContent = texte;
}
function apresEcriture(r) {
  var t = T('Fait.', 'Done.');
  if (r && r.sauvegarde) t += T(' Réglages d’avant gardés (', ' Previous settings kept (') + r.sauvegarde + ').';
  if (r && r.redemarre) t += T(' La radio redémarre : environ 30 secondes sans radio.', ' The radio restarts: about 30 seconds without radio.');
  if (r && r.risques && r.risques.length) t += T(' Réglage risqué : si la radio ne revient pas d’ici 3 minutes, la station remet seule ses réglages d’avant.', ' Risky setting: if the radio does not come back within 3 minutes, the station puts its previous settings back by itself.');
  return t;
}

// ----- Reglages courants de la radio de la station (pages Nom et position, Sauvegardes, Tous les reglages)
// Un reglage de la radio (formulaires du haut de la page) : le resultat s'ecrit sous le formulaire
function envoyerRadio(action, p, idRes, form) {
  var b = form && form.querySelector('.bouton'); if (b) b.disabled = true;
  dire(idRes, true, T('Envoi à la radio…', 'Sending to the radio…'));
  return ordre(action, p).then(function (r) { dire(idRes, true, apresEcriture(r)); return r; })
    .catch(function (e) { dire(idRes, false, e.message); }).then(function (r) { if (b) b.disabled = false; return r; });
}

// Actions sur la radio de la station
function actionsRadio(z) {
  titreAvecAide(z, 'La radio de la station', 'The station radio', 'Redémarrer, mettre à l’heure, s’annoncer. Les remises à zéro (mode avancé) sont précédées d’une sauvegarde qu’on peut remettre ensuite.', 'Restart, set the clock, announce itself. Factory resets (advanced mode) are preceded by a backup that can be put back afterwards.');
  var d = el('div'); z.appendChild(d);
  var res = el('p', 'note'); res.id = 'act-res';
  var meshcore = reseauActuel() === 'meshcore';
  var liste = [['redemarrer', T('Redémarrer', 'Restart'), true], ['heure', T('Mettre à l’heure de la station', 'Set the station\'s time'), false],
               ['annonce', T('S’annoncer maintenant', 'Announce now'), false], ['sauvegarder', T('Sauvegarder les réglages', 'Back up the settings'), false]];
  if (!meshcore) liste = liste.concat([['oublier-tout', T('Oublier toutes les radios', 'Forget all radios'), true, true], ['eteindre', T('Éteindre la radio', 'Turn the radio off'), true, true],
                                       ['usine', T('Remise à zéro (garde l’identité)', 'Factory reset (keeps identity)'), true, true], ['usine-complete', T('Remise à zéro complète (nouvelle identité)', 'Full factory reset (new identity)'), true, true]]);
  else liste = liste.concat([['cle', T('Afficher la clé privée', 'Show the private key'), false, true], ['usine', T('Remise à zéro', 'Factory reset'), true, true]]);
  liste.forEach(function (a) {
    var b = el('button', 'bouton secondaire petit' + (a[3] ? ' complet-seul' : ''), a[1]); b.type = 'button';
    var faire = function () {
      var action = meshcore && a[0] === 'annonce' ? ['demande', { quoi: 'annonce' }] : ['action', { quoi: a[0] }];
      dire(res, true, T('Envoi…', 'Sending…'));
      ordre(action[0], action[1]).then(function (r) {
        if (r.cle) { dire(res, true, T('Clé privée (à garder secrète) : ', 'Private key (keep it secret): ') + r.cle); return; }
        dire(res, true, apresEcriture(r));
      }).catch(function (e) { dire(res, false, e.message); });
    };
    if (a[2]) deuxTemps(b, { texte: T('Toucher encore : ', 'Tap again: ') + a[1].toLowerCase(), action: faire }); else b.onclick = faire;
    d.appendChild(b);
  });
  d.appendChild(res);
}

// La raison d'une sauvegarde, lisible : « Avant : nom de la radio », « À la demande » ; les noms techniques des
// reglages (config.lora.region) seulement en mode avance
function raisonSauvegarde(s) {
  var r = s.raison || s.fichier;
  if (MODE !== 'complet' && /config\.|module\./.test(r)) r = 'avant : ' + T('un réglage de la radio', 'a radio setting');
  r = r.replace(/^avant : /, T('Avant : ', 'Before: ')).replace(/^à la demande$/, T('À la demande', 'On request'));
  return r;
}
// Sauvegardes prises avant chaque changement (pages Sauvegardes et Tous les reglages ; tout : les 30, pas seulement 5) ; les remettre passe par l'outil radio (la radio est arretee un moment)
function sauvegardes(z, recharger, tout) {
  if (!tout) titreAvecAide(z, 'Sauvegardes des réglages', 'Settings backups', 'Les réglages gardés avant chaque changement fait ici (30 au plus par réseau). En remettre une redonne à la radio tous ses réglages d’alors, identité comprise.', 'The settings kept before every change made here (30 at most per network). Putting one back gives the radio all its settings of that time, identity included.');
  var d = el('div', 'lignes'); z.appendChild(d);
  blocOutil(z);
  finOutil = function () { setTimeout(recharger, 5000); };
  api('/mesh/sauvegardes').then(function (r) {
    var l = r.sauvegardes.filter(function (s) { return s.reseau === reseauActuel(); });
    if (!l.length) { d.appendChild(el('p', 'rien', T('Aucune sauvegarde pour l’instant.', 'No backup yet.'))); return; }
    l.forEach(function (s, i) {
      var li = el('div', 'ligne-m' + (i > 4 && !tout ? ' complet-seul' : '')), h = el('div', 'haut');
      h.appendChild(el('span', 'nom', raisonSauvegarde(s))); h.appendChild(el('span', 'quand', dateCourte(s.heure)));
      li.appendChild(h);
      var b = el('button', 'lien', T('Remettre ces réglages', 'Put these settings back')); b.type = 'button'; b.dataset.outil = '1';
      deuxTemps(b, { texte: T('Toucher encore : la radio sera coupée 1 à 3 minutes', 'Tap again: the radio will be off for 1 to 3 minutes'), action: function () {
        lancerOutil('restaurer', JSON.stringify({ fichier: s.fichier }));
      } });
      var liens = el('div', 'liens'); liens.appendChild(b); liens.appendChild(el('span', 'heure complet-seul', s.fichier)); li.appendChild(liens);
      d.appendChild(li);
    });
  });
}

// ----- Resultats arrives par radio (traceroute, telemetrie, reglages lus a distance...)
function suivreResultats(rappel, periode) {
  var depuis = maintenant() - 5;
  (function tour() {
    api('/mesh/resultats?depuis=' + depuis).then(function (d) {
      (d.resultats || []).forEach(function (r) { depuis = Math.max(depuis, r.heure); rappel(r); });
    }).catch(function () {}).then(function () { setTimeout(tour, periode || 3000); });
  })();
}

// ----- Outil radio : operations longues (flashage, reseau, remise de sauvegarde), un ordre a la fois
var occupe = false;
function blocOutil(parent) {
  var html = '<p class="resultat-outil" id="resultat-outil" hidden></p><p class="consigne" id="consigne" hidden></p>' +
    '<form class="code-ble" id="form-code" hidden><label for="code">' + T('Code affiché sur l’écran de la radio de la station', 'Code shown on the screen of the station\'s radio') +
    '</label><div class="ligne-code"><input class="champ" id="code" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="123456"><button class="bouton">' + T('Envoyer', 'Send') + '</button></div></form>' +
    '<pre class="console" id="console-outil" hidden></pre><button class="lien-detail" id="voir-outil" type="button" hidden>' + T('Voir le détail de la dernière opération', 'Show the details of the last operation') + '</button>';
  var d = el('div'); d.innerHTML = html; parent.appendChild(d);
  $('form-code').onsubmit = function (ev) {
    ev.preventDefault();
    var code = $('code').value.replace(/\D/g, '');
    if (code.length !== 6) return;
    envoyer('/admin-api/radio/code', { code: code }).then(function (r) {
      if (!r.ok) { resultatOutil(false, r.erreur); return; }
      $('code').value = ''; $('form-code').hidden = true;
    });
  };
  $('voir-outil').onclick = function () { lireOutil().then(function (t) { if (t) montrerOutil(t); }); };
  lireOutil().then(function (t) {
    if (t && !/### FIN -?\d+\s*$/.test(t)) suivreOutil(null);
    else if (t) $('voir-outil').hidden = false;
  });
}
var JOURNAL_OUTIL = '/ajouter/radio-outil.txt';
function lireOutil() { return lireJournal(JOURNAL_OUTIL); }
function montrerOutil(texte) {
  var c = $('console-outil'), enBas = c.scrollTop + c.clientHeight >= c.scrollHeight - 30;
  c.hidden = false; $('voir-outil').hidden = true;
  c.textContent = texte.replace(/\n?### FIN -?\d+\s*$/, '') || T('Lancement…', 'Starting…');
  if (enBas) c.scrollTop = c.scrollHeight;
  var attend = /CODE À TAPER/.test(texte) && !/code reçu|### FIN/.test(texte.slice(texte.lastIndexOf('CODE À TAPER')));
  if (attend && $('form-code').hidden) { $('form-code').hidden = false; $('code').focus(); }
  if (!attend) $('form-code').hidden = true;
  // L'outil attend un geste sur la radio (« APPUYEZ … ») : la consigne, en clair, au-dessus du detail
  var lignes = texte.split('\n'), derniere = '';
  lignes.forEach(function (l) { if (/APPUYEZ|BRANCHEZ|MAINTENEZ/.test(l)) derniere = l; });
  var faite = derniere && lignes.slice(lignes.indexOf(derniere) + 1).some(function (l) { return /mode mise à jour|répond|écrit|reconnue|^== /.test(l); });
  $('consigne').hidden = !derniere || faite || /### FIN/.test(texte);
  if (!$('consigne').hidden) $('consigne').textContent = consigne(derniere);
}
// Le geste demande par l'outil, en clair (l'outil l'ecrit en majuscules dans son detail)
function consigne(l) {
  var techo = /T-ECHO/.test(l);
  if (/DEUX FOIS/.test(l)) return techo ? T('Appuyez deux fois rapidement sur le bouton reset du T-Echo (en haut à gauche) : son écran se fige.', 'Press the T-Echo\'s reset button twice quickly (top left): its screen freezes.')
    : T('Appuyez deux fois rapidement sur le bouton reset de la carte : elle passe en mode mise à jour (souvent une diode qui pulse).', 'Press the board\'s reset button twice quickly: it enters update mode (often a pulsing LED).');
  if (/UNE FOIS/.test(l)) return techo ? T('Appuyez une fois sur le bouton reset du T-Echo (en haut à gauche).', 'Press the T-Echo\'s reset button once (top left).')
    : T('Appuyez une fois sur le bouton reset de la carte.', 'Press the board\'s reset button once.');
  if (/MAINTENEZ/.test(l)) return T('Débranchez la carte, maintenez son bouton BOOT enfoncé, rebranchez-la, puis relâchez le bouton.', 'Unplug the board, hold its BOOT button, plug it back in, then release the button.');
  if (/BRANCHEZ/.test(l)) return T('Branchez la carte sur une prise USB de la station.', 'Plug the board into a USB port of the station.');
  return l.replace(/^==\s*/, '');
}
function boutonsOutil() {
  document.querySelectorAll('[data-outil]').forEach(function (b) { b.disabled = occupe || b.dataset.bloque === '1'; });
  document.dispatchEvent(new Event('outil'));
}
function resultatOutil(ok, texte) {
  var r = $('resultat-outil'); r.hidden = false; r.className = 'resultat-outil ' + (ok ? 'bien' : 'alerte'); r.textContent = texte;
}
var finOutil = null;   // une page peut y mettre ce qu'elle fait a la fin d'une operation (finOutil(reussi))
// Suivi d'une operation de l'outil radio par son journal (/commun.js, suivreJournal) : le bouton se libere toujours,
// qu'elle finisse, qu'elle ne demarre pas ou que la station ne reponde pas.
function suiviOutil(o) {
  function libre() { occupe = false; boutonsOutil(); }
  return Object.assign({
    surTexte: montrerOutil,
    surFin: function (code) {
      libre();
      resultatOutil(code === 0, code === 0 ? T('Terminé.', 'Done.') : T('Échec : le détail est ci-dessous.', 'Failed: details below.'));
      if (finOutil) finOutil(code === 0);
    },
    surRien: function (raison) {
      libre();
      if (raison === 'pas-demarre') resultatOutil(false, T('L’opération n’a pas démarré (une autre est peut-être en cours). Réessayez dans un moment.', 'The operation did not start (another one may be running). Try again in a moment.'));
    },
    surPanne: function (message) { libre(); resultatOutil(false, message); },
    // Une autre operation radio tourne : celle-ci est gardee et partira juste apres (prometheus-commande)
    surAttente: function (message) { var r = $('resultat-outil'); r.hidden = false; r.className = 'resultat-outil'; r.textContent = message; }
  }, o);
}
// debutAvant : null = reprise a l'ouverture de la page (une operation est peut-etre en cours)
function suivreOutil(debutAvant) {
  occupe = true; boutonsOutil();
  $('resultat-outil').hidden = true;
  suivreJournal(JOURNAL_OUTIL, suiviOutil({ debutAvant: debutAvant }));
}
function lancerOutil(ordre_, corps) {
  if (occupe) return;
  occupe = true; boutonsOutil();
  $('resultat-outil').hidden = true;
  $('console-outil').textContent = T('Lancement…', 'Starting…'); $('console-outil').hidden = false;
  $('console-outil').scrollIntoView({ behavior: 'smooth', block: 'center' });
  suivreJournal(JOURNAL_OUTIL, suiviOutil({ lancer: function () { return commander('radio-' + ordre_, corps); } }));
}

// ----- Petits graphiques : une mesure par graphique, une seule echelle, bulle au survol
// points : [{x: heure, y: valeur}] ; o : {min, max, limite, format(y), barres, largeur (secondes d'une barre)}
function graphe(zone, points, o) {
  o = o || {};
  zone.innerHTML = '';
  zone.className = 'graphe';
  var pts = points.filter(function (p) { return typeof p.y === 'number' && !isNaN(p.y); });
  if (!pts.length) { zone.appendChild(el('p', 'rien', T('Pas encore de relevé sur cette période.', 'No reading yet for this period.'))); return; }
  // Dessine a la largeur reelle : pas d'etirement, le texte garde sa forme
  var L = Math.max(280, Math.round(zone.getBoundingClientRect().width) || 640), H = 150, g = 36, b = 20, h = 6;
  var x0 = o.debut || pts[0].x, x1 = o.fin || pts[pts.length - 1].x;
  if (x1 <= x0) x1 = x0 + 1;
  var ys = pts.map(function (p) { return p.y; });
  var min = o.min !== undefined ? o.min : Math.min.apply(null, ys), max = o.max !== undefined ? o.max : Math.max.apply(null, ys);
  if (o.limite !== undefined) max = Math.max(max, o.limite * 1.15);
  if (max <= min) max = min + 1;
  var X = function (x) { return g + (x - x0) / (x1 - x0) * (L - g - 6); }, Y = function (y) { return h + (1 - (y - min) / (max - min)) * (H - h - b); };
  var f = o.format || function (y) { return virgule(y); };
  var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + L + ' ' + H); svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', o.titre || '');
  function n(tag, attrs, texte) { var e = document.createElementNS(ns, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (texte !== undefined) e.textContent = texte; svg.appendChild(e); return e; }
  n('line', { x1: g, x2: L - 6, y1: H - b, y2: H - b, class: 'axe' });
  [min, max].forEach(function (v) { n('text', { x: g - 6, y: Y(v) + 4, 'text-anchor': 'end' }, f(v)); });
  n('text', { x: g, y: H - 4 }, heure(x0));
  n('text', { x: L - 6, y: H - 4, 'text-anchor': 'end' }, heure(x1));
  if (o.limite !== undefined) {
    n('line', { x1: g, x2: L - 6, y1: Y(o.limite), y2: Y(o.limite), class: 'limite' });
    n('text', { x: L - 8, y: Y(o.limite) - 4, 'text-anchor': 'end' }, o.texteLimite || f(o.limite));
  }
  if (o.barres) {
    var larg = Math.max(2, (X(x0 + (o.largeur || 3600)) - X(x0)) - 2);
    pts.forEach(function (p) {
      var y = Y(Math.max(min, p.y)), hb = Math.max(1, H - b - y);
      n('rect', { x: X(p.x), y: H - b - hb, width: larg, height: hb, rx: Math.min(2, larg / 2), class: 'barre' });
    });
  } else {
    // La courbe s'interrompt sur un trou (pas de releve) au lieu de tirer un trait ; peu de points : on les montre
    var trou = Math.max((x1 - x0) / 40, 600);
    n('path', { d: pts.map(function (p, i) { return (i && p.x - pts[i - 1].x < trou ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join(' '), class: 'courbe' });
    if (pts.length < 80) pts.forEach(function (p) { n('circle', { cx: X(p.x), cy: Y(p.y), r: 2.5, class: 'point' }); });
  }
  var viseur = n('line', { x1: 0, x2: 0, y1: h, y2: H - b, class: 'viseur', visibility: 'hidden' });
  var point = n('circle', { r: 4, class: 'point', visibility: 'hidden' });
  zone.appendChild(svg);
  var bulle = el('div', 'bulle'); bulle.hidden = true; zone.appendChild(bulle);
  function montrer(ev) {
    var r = svg.getBoundingClientRect(), cx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
    var xv = x0 + (cx / r.width * L - g) / (L - g - 6) * (x1 - x0), proche = pts[0];
    pts.forEach(function (p) { if (Math.abs(p.x - xv) < Math.abs(proche.x - xv)) proche = p; });
    var px = X(proche.x + (o.barres ? (o.largeur || 3600) / 2 : 0));
    viseur.setAttribute('x1', px); viseur.setAttribute('x2', px); viseur.setAttribute('visibility', 'visible');
    point.setAttribute('cx', px); point.setAttribute('cy', Y(proche.y)); point.setAttribute('visibility', o.barres ? 'hidden' : 'visible');
    bulle.hidden = false; bulle.textContent = heure(proche.x) + ' · ' + f(proche.y) + (o.unite || '');
    bulle.style.left = (px / L * r.width) + 'px'; bulle.style.top = (Y(proche.y) / H * r.height) + 'px';
  }
  function cacher() { viseur.setAttribute('visibility', 'hidden'); point.setAttribute('visibility', 'hidden'); bulle.hidden = true; }
  svg.addEventListener('mousemove', montrer); svg.addEventListener('touchstart', montrer, { passive: true });
  svg.addEventListener('touchmove', montrer, { passive: true }); svg.addEventListener('mouseleave', cacher);
}
