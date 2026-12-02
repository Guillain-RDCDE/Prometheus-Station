// Verification des pages dans un vrai navigateur (Chrome sans fenetre), 27/11/2026.
//   node tests/web/navigateur.mjs [--web DOSSIER] [--captures DOSSIER] [--seulement mot] [--etat fichier.json]
// Un petit serveur sert web/ tel quel et joue la station (reponses realistes de prometheus-admin, etat.json,
// journaux) ; Chrome ouvre chaque page, on releve toute exception ou erreur de la console, on verifie que les
// donnees sont bien affichees (ni « undefined », ni « NaN », ni « … » la ou une donnee etait donnee), et on joue
// quelques gestes (bouton en deux temps, session expiree, station muette). Captures en theme « nuit » a regarder.
// Sort avec le code 1 a la moindre faute. Chrome et le serveur sont arretes a la fin, meme en cas d'erreur.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const arg = (nom, defaut) => { const i = process.argv.indexOf('--' + nom); return i > 0 ? process.argv[i + 1] : defaut; };
const WEB = path.resolve(arg('web', path.join(ICI, '..', '..', 'installation', 'web')));
const CAPTURES = path.resolve(arg('captures', path.join(os.tmpdir(), 'prometheus-captures')));
const SEULEMENT = arg('seulement', '');
const ETAT = JSON.parse(fs.readFileSync(arg('etat', path.join(ICI, 'donnees', 'etat.json')), 'utf8'));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
fs.mkdirSync(CAPTURES, { recursive: true });
const attendre = ms => new Promise(r => setTimeout(r, ms));
const maintenant = () => Date.now() / 1000;

// ===================================================================== La station, jouee
let sc = {};   // scenario de la page en cours (remis a zero avant chaque page)
function scenarioDeBase() {
  return { theme: 'neutre', radioActive: true, radioEtat: 'ok', reseau: 'meshtastic', sessionExpiree: false, effacerRefuse: false,
    systemeMuet: false, journalMaj: null, lecturesMaj: 0, commandes: [], delaiEcriture: 0, ordres: [], corps: [], systemeAJour: 0,
    mesh: { historique_jours: 90, distance: true, toutes_cartes: false, trajet: true, couleurs: true, attenuer: true, masquer: true, masques: ['nom:Bavard'] } };
}
function radioPublique() {
  return { active: sc.radioActive, peut: true, qui: 'tous', delai: 60, etat: sc.radioActive ? sc.radioEtat : 'eteinte', nom: 'Prometheus 7a3c',
    attente: 1, reseau: sc.reseau, max: 228, maj: '', attenuer: sc.attenuer !== false, couleurs: sc.attenuer !== false, sans_emojis: sc.sansEmojis === true };
}
const n = () => Math.round(maintenant());
function reglages() {
  return {
    annonce: { active: true, texte: 'Eau potable à la mairie de 9 h à 12 h.', couleur: 'info', defile: false, ecran: true, vitesse: 'normale' },
    registre: { active: true, lieu: true }, urgence: { active: true },
    entraide: { active: true, categories: ['eau', 'nourriture', 'sante', 'abri', 'energie', 'transport', 'outils', 'competences', 'autre'], duree: 72 },
    radio: { active: sc.radioActive, qui: 'tous', delai: 60, ecran_minutes: 2 }, ecran: { active: false, veille: 5 }, eink: { active: false },
    balise: { active: false, texte: '{nom} · wifi {wifi}', heures: 3, canal: 0, urgence_seulement: true },
    mesh: sc.mesh,
    recherches: { epingles: [{ titre: 'Potabilisation', lien: '/encyclopedies/content/wikipedia_fr_all_maxi/Potabilisation' }] }
  };
}
function radioAdmin() {
  const t = n();
  return {
    maintenant: t, etat: radioPublique(), reseau: { reseau: sc.reseau }, garde_fou: sc.gardeFou || null, mesh: sc.mesh,
    details: {
      heure: t - 20, depuis: t - 7170,
      moi: { id: '!a1b2c3d4', nom: 'Prometheus', preset: 'LongFast', region: 'EU_868', lat: 46.5, lon: -1.78, batterie: 101, occupation: 3.2,
             emission: 0.8, materiel: 'TBEAM', version: '2.7.15', cle: 'c3RhdGlvbi1jbGUtcHVibGlxdWU=' },
      noeuds: [
        { id: '!11223344', nom: 'Relais du clocher', court: 'RC', vu: t - 300, snr: 6.5, sauts: 0, lat: 46.51, lon: -1.77, materiel: 'HELTEC_V3', batterie: 87, role: 'ROUTER', cle: 'abc=', allumee: 90000 },
        { id: '!55667788', nom: 'Jeanne', court: 'JN', vu: t - 90000, sauts: 2 }
      ],
      canaux: [{ index: 0, nom: 'LongFast' }]
    },
    journal: [{ sens: 'recu', nom: 'Jeanne', texte: 'Bonjour la station', heure: t - 500, canal: 0, snr: 4.5 }, { sens: 'emis', texte: 'Bien reçu', heure: t - 400, canal: 0 },
              { sens: 'recu', nom: 'Loin', texte: 'Bonjour de loin', heure: t - 300, canal: 0, snr: -3, sauts: 3, chemin: 'ec46d45c2667' },
              { sens: 'recu', nom: 'Loin', texte: 'Encore moi, meme chemin', heure: t - 200, canal: 0, snr: -4, sauts: 3, chemin: 'ec46d45c2667' },
              { sens: 'recu', nom: 'Jeanne', texte: 'Mon compte : instagram.com/jeanne_44 <b>pas gras</b>', heure: t - 100, canal: 0, snr: 2 },
              { sens: 'recu', nom: 'Bavard', texte: 'Un', heure: t - 90, canal: 0 }, { sens: 'recu', nom: 'Bavard', texte: 'Deux', heure: t - 80, canal: 0 },
              { sens: 'recu', nom: 'Alice', texte: '@[Bob] tu es où ?', heure: t - 70, canal: 0 },
              { sens: 'recu', nom: 'Alice', texte: '@[prometheus] tu me reçois ?', heure: t - 60, canal: 0 },
              { sens: 'recu', nom: 'Bavard', texte: 'Trois', heure: t - 50, canal: 0 }],
    outil: { sauvegardes: { meshtastic: t - 86400, meshcore: 0 }, versions: { meshtastic: ['2.7.15'], meshcore: ['1.10.0'] }, radios: [] }
  };
}
const SCHEMA = {
  config: { lora: [{ nom: 'region', type: 'choix', valeurs: ['UNSET', 'EU_868'] }, { nom: 'hop_limit', type: 'entier' }, { nom: 'tx_enabled', type: 'bool' }],
            device: [{ nom: 'role', type: 'choix', valeurs: ['CLIENT', 'ROUTER'] }] },
  module: { telemetry: [{ nom: 'device_update_interval', type: 'entier' }], mqtt: [{ nom: 'enabled', type: 'bool' }] },
  drapeaux: {}
};
const LU = {
  proprietaire: { long: 'Prometheus', court: 'PRO', licence: false, muet: false }, position: { fixe: false }, messages_prets: 'Je vais bien|Besoin d’aide',
  config: { lora: { region: 'EU_868', hop_limit: 3, tx_enabled: true, use_preset: true, modem_preset: 'LONG_FAST', tx_power: 0 }, device: { role: 'CLIENT' } },
  module: { telemetry: { device_update_interval: 900 }, mqtt: { enabled: false } },
  canaux: [{ index: 0, role: 1, reglages: { name: '', psk: 'AQ==', module_settings: { position_precision: 13 } } },
           { index: 1, role: 2, reglages: { name: 'Famille', psk: 'c2VjcmV0LWNsZS1kZS0zMi1vY3RldHMtISEhISEhISE=', module_settings: {} } }],
  url: 'https://meshtastic.org/e/#CgMSAQESBggBQANIAQ'
};
// La meme radio sous MeshCore (config-lire) : un reglage radio qui n'est pas le reglage europeen recommande
const LU_MC = { moi: { name: 'Prometheus', adv_lat: 0, adv_lon: 0, radio_freq: 869.525, radio_bw: 250, radio_sf: 11, radio_cr: 5, tx_power: 22, max_tx_power: 22 }, appareil: {},
  // Comme sur la vraie radio le 30/11 : le canal public en double (0 et 36, meme secret), un canal prive, un « #canal »
  canaux: [{ index: 0, nom: 'Public', secret: '8b3387e9c5cdea6ac9e5edbaa115cd72' }, { index: 1, nom: 'Famille', secret: '00112233445566778899aabbccddeeff' },
           { index: 2, nom: '#secours', secret: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d' }, { index: 3, nom: '', secret: '00000000000000000000000000000000' },
           { index: 36, nom: 'Public', secret: '8B3387E9C5CDEA6AC9E5EDBAA115CD72' }] };
const CATALOGUE = '<?xml version="1.0"?><feed>' + [['wikipedia_fr_all_maxi', 'Wikipédia', 'fra', 2600000], ['mdwiki_en_all_maxi', 'MDWiki', 'eng', 73000], ['wikem_en_all_maxi', 'WikEM', 'eng', 4000]]
  .map(x => `<entry><name>${x[0]}</name><title>${x[1]}</title><summary>Résumé</summary><language>${x[2]}</language><articleCount>${x[3]}</articleCount>` +
    `<link type="text/html" href="/encyclopedies/content/${x[0]}_2026-05"/></entry>`).join('') + '</feed>';

function api(meth, u, corps) {
  const t = n(), p = u.pathname, q = u.searchParams;
  if (sc.sessionExpiree && p.startsWith('/admin-api/') && p !== '/admin-api/etat') return [401, { erreur: 'Connectez-vous d’abord.' }];
  switch (p) {
    case '/api/reglages': return [200, reglages()];
    case '/api/radio': return [200, radioPublique()];
    case '/api/panneau': return [200, { texte: '# Bienvenue\nLa station est **ouverte** à tous.\n- Eau à la mairie\n- Soins au gymnase' }];
    case '/api/heure': case '/api/recherche': return [200, {}];
    case '/api/messages': return meth === 'POST' ? [200, { id: 'm3' }] : [200, { maintenant: t, admin: sc.messagesAdmin === true, radio: radioPublique(), messages: [
      { id: 'm2', nom: 'Lucie', texte: 'Quelqu’un a du lait pour bébé ?', heure: t - 600, radio: 'attente' }, { id: 'm1', nom: '', texte: 'Bonjour à tous', heure: t - 90000 },
      { id: 'm0', nom: sc.sansEmojis ? 'Alice 🇫🇷⛺' : 'Alice', texte: '@[Bob] tu me reçois ?', heure: t - 90100, radio: 'recu' },
      { id: 'm9', nom: 'Alice', texte: '@[prometheus 7A3C] bonjour la station', heure: t - 90200, radio: 'recu' },
      Object.assign({ id: 'm8', nom: 'Bob', texte: 'Bien reçu', heure: t - 90300, radio: 'recu' }, sc.messagesAdmin === true ? { chemin: 'ec46d45c2667', sauts: 3, snr: -3 } : {})] }];
    case '/api/messages/vider': return [200, { annules: 1 }];
    case '/api/registre': return meth === 'POST' ? [200, { id: 'f9', cle: 'k9' }] : [200, { active: true, lieu: true, admin: false, fiches: [
      { id: 'f1', type: 'sauf', nom: 'Marie Dupont', lieu: 'Gymnase', message: 'Je vais bien.', heure: t - 3600 },
      { id: 'f2', type: 'cherche', nom: 'Paul Martin', lieu: '', message: 'Vu près du pont.', heure: t - 7200 }] }];
    case '/api/entraide': return meth === 'POST' ? [200, { id: 'a9', cle: 'k9' }] : [200, { active: true, duree: 72, maintenant: t, admin: false,
      categories: ['eau', 'nourriture', 'sante'], annonces: [{ id: 'a1', type: 'propose', categorie: 'eau', texte: 'Je peux filtrer de l’eau.', nom: 'Jean', contact: 'tente 4', heure: t - 1800 }] }];
    case '/api/registre/effacer': case '/api/entraide/effacer': return sc.effacerRefuse ? [403, { erreur: 'Effacement refusé.' }] : [200, {}];
    case '/api/registre/vider': case '/api/entraide/vider': return [200, {}];
    case '/admin-api/etat': return [200, { connecte: false, defini: true }];
    case '/admin-api/sante': return [200, { temperature: 52, tension: 'ok', allumee: 200000, personnes: 3, batterie: { pourcent: 76, tension: 4.1, secteur: false, restant: 27000 } }];
    case '/admin-api/energie': return [200, { sobre: false, ecran_installe: false, extinction: 120, restant: 7170 }];
    case '/admin-api/recherches': return [200, { epingles: reglages().recherches.epingles, sujets: [{ titre: 'Potabilisation', lien: '/encyclopedies/content/wikipedia_fr_all_maxi/Potabilisation', n: 12 }] }];
    case '/admin-api/balise': return [200, { apercu: 'Prometheus · wifi Prometheus-Station', octets: 36, max: 228, coupe: false, position: false, derniere: t - 3000, canaux: [{ index: 0, nom: 'Principal' }] }];
    case '/admin-api/radio': return [200, radioAdmin()];
    case '/admin-api/mesh/schema': return [200, SCHEMA];
    case '/admin-api/mesh/fond': return [200, { cotes: [[[1.5, 48.5], [3, 47.5], [4.5, 46.5]]], frontieres: [], regions: [], fleuves: [[[2, 47], [3, 47.2]]], routes: [],
      terres: [[[[1, 46], [5, 46], [5, 49], [1, 49]]]], lacs: [[[[2.5, 47.5], [2.7, 47.5], [2.7, 47.7]]]],
      villes: [{ nom: 'Villeneuve', lon: 3.2, lat: 47.6, habitants: 250000 }, { nom: 'Hameau-sur-Mer', lon: 2.1, lat: 48.2, habitants: 6000 }] }];
    case '/admin-api/mesh/trajet': return [200, { places: 2, nommes: 2, km: 210, station: null, liste: { quand: t - 3600, nombre: 38591 }, etapes: [
      { id: 'ec46', nom: 'Relais <b>Cap</b>', lat: 48.42, lon: 2.1, source: 'public', certitude: 'sur', km: null },
      { id: 'd45c', nom: '', lat: null, lon: null, source: '', certitude: '', km: null },
      { id: '2667', nom: 'Relais-Ville', lat: 46.67, lon: 4.6, source: 'entendu', certitude: 'probable', km: 210 }] }];
    case '/admin-api/mesh/resultats': return [200, { resultats: [] }];
    case '/admin-api/mesh/sauvegardes': return [200, { sauvegardes: [{ reseau: 'meshtastic', fichier: 'meshtastic-2026-11-26-1200.yaml', raison: 'avant : région', heure: t - 86400 }] }];
    case '/admin-api/mesh/atelier': return [200, { maintenant: t, ports: ['/dev/ttyACM0'], station: '/dev/ttyACM0', atelier: { radios: [], disques: [], vues: {} },
      outil: { versions: { meshtastic: ['2.7.15'], meshcore: ['1.10.0'] } }, catalogue: {}, suivies: { meshtastic: [], meshcore: [] }, toutes_cartes: false }];
    case '/admin-api/mesh/historique': {
      const quoi = q.get('quoi');
      if (quoi === 'stats') return [200, { donnees: [0, 1, 2, 3].map(i => ({ source: 'station', heure: t - 3600 * (4 - i), emission: 0.5 + i / 10, occupation: 3 + i, entendus_1h: 2 + i, tension: 4.1 }))
        .concat([{ source: 'radio', heure: t - 600, noiseFloor: -112 }]) }];
      if (quoi === 'comptes') return [200, { donnees: { par_genre: [{ port: 'TEXT_MESSAGE_APP', sens: 'recu', n: 12 }, { port: 'POSITION_APP', sens: 'emis', n: 3 }],
        par_radio: [{ id: '!11223344', nom: 'Relais du clocher', n: 30, snr: 5.5, vu: t - 300 }], par_tranche: [{ sens: 'recu', heure: t - 7200, n: 5 }, { sens: 'recu', heure: t - 3600, n: 8 }],
        pas: 3600, total: 123, premier: t - 3 * 86400, taille: 2400000 } }];
      if (quoi === 'paquets') return [200, { donnees: [{ heure: t - 100, sens: 'recu', port: 'TEXT_MESSAGE_APP', de: '!11223344', nom: 'Relais du clocher', a: '^all', snr: 5, rssi: -90, sauts: 0, canal: 0, resume: { texte: 'Bonjour' } }] }];
      return [200, { donnees: [] }];
    }
    case '/admin-api/mesh/ordre': {
      sc.ordres.push(corps.action); sc.corps.push(corps);
      if (corps.action === 'config-lire') return [200, { ok: true, r: sc.reseau === 'meshcore' ? LU_MC : LU }];
      if (corps.action === 'config-ecrire') return [200, { ok: true, r: { sauvegarde: 'meshtastic-2026-11-27.yaml', redemarre: true } }, sc.delaiEcriture];
      return [200, { ok: true, r: {} }];
    }
    case '/admin-api/reglages':
      if (corps.section === 'mesh') { Object.assign(sc.mesh, corps.valeurs); return [200, sc.mesh]; }
      return [200, {}];
    case '/admin-api/theme': case '/admin-api/wifi': case '/admin-api/energie': return [200, {}];
  }
  return null;
}
function fichierStation(meth, u, req, res) {
  const p = u.pathname;
  if (sc.sessionExpiree && /^\/(ajouter|parametres)\//.test(p) && !/\.(html|js|css)$/.test(p) && !p.endsWith('/')) {
    res.writeHead(302, { Location: '/connexion.html?retour=' + p }); res.end(); return true;
  }
  if (p.startsWith('/ajouter/commande/')) {
    // Ordre numerote <ordre>@<numero> : la station repond dans /ajouter/resultats/<numero>.json (prometheus-commande)
    const [ordre, numero] = decodeURIComponent(p.slice(18)).split('@');
    sc.commandes.push(ordre);
    if (sc.systemeMuet && ordre === 'systeme') { req.socket.destroy(); return true; }
    if (ordre === 'systeme' && sc.journalMaj) sc.lecturesMaj = 0, sc.majLancee = true;
    if (numero) (sc.resultats = sc.resultats || {})[numero] = { ordre, etat: /^(systeme|mettre-a-jour|radio-)/.test(ordre) ? 'lance' : 'fait', message: '' };
    res.writeHead(201); res.end(); return true;
  }
  if (p.startsWith('/ajouter/resultats/')) {
    const r = (sc.resultats || {})[p.slice(19).replace(/\.json$/, '')];
    if (!r) { res.writeHead(404); res.end(); return true; }   // pas encore ecrit : la page relit
    res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(r)); return true;
  }
  const texte = (code, t, type = 'text/plain; charset=utf-8') => { res.writeHead(code, { 'Content-Type': type, Date: new Date().toUTCString() }); res.end(t); return true; };
  if (p === '/ajouter/etat.json') {
    const e = JSON.parse(JSON.stringify(ETAT)); e.horodatage = maintenant(); e.systeme.a_jour = sc.systemeAJour; e.systeme.paquets = sc.systemeAJour ? ['nginx', 'firmware-brcm80211'] : [];
    return texte(200, JSON.stringify(e), 'application/json');
  }
  if (p === '/ajouter/maj-systeme.txt') {
    if (!sc.journalMaj) return texte(200, '== 20/11/2026 10:00 mise à jour\nRien à faire.\n### FIN 0\n');
    const etapes = sc.majLancee ? sc.journalMaj.apres : sc.journalMaj.avant;
    return texte(200, etapes[Math.min(sc.lecturesMaj++, etapes.length - 1)]);
  }
  if (p === '/ajouter/radio-outil.txt') return texte(200, '== 26/11/2026 12:00 sauvegarde\nRéglages gardés.\n### FIN 0\n');
  if (p === '/ajouter/doublons.json') return texte(200, JSON.stringify({ groupes: [{ garder: 'Candide - Voltaire.pdf', doublons: ['Candide - Voltaire (1).pdf'], taille: 3039000, empreinte: 'e1' }] }), 'application/json');
  if (p === '/bibliotheque/livres.json') return texte(200, JSON.stringify([{ titre: 'Candide', auteur: 'Voltaire', format: 'PDF', lien: '/bibliotheque/lire-pdf.html?l=1' },
    { titre: 'Projet Gutenberg', auteur: 'Classiques', format: 'ZIM', lien: '/encyclopedies/content/gutenberg_fr_all_2026-01/' }]), 'application/json');
  if (p.startsWith('/encyclopedies/catalog/')) return texte(200, CATALOGUE, 'application/xml');
  if (p.startsWith('/encyclopedies/suggest')) return texte(200, JSON.stringify([{ kind: 'path', path: 'Potabilisation', value: 'Potabilisation de l’eau' }]), 'application/json');
  if (p === '/theme.css') return texte(200, fs.readFileSync(path.join(WEB, 'themes', sc.theme + '.css')), 'text/css');
  // vendor/ est telecharge a l'installation (03-wifi-accueil.sh), absent du depot : un QR code de remplacement
  if (p === '/vendor/qrcode.js' && !fs.existsSync(path.join(WEB, 'vendor', 'qrcode.js')))
    return texte(200, 'window.qrcode = function () { return { addData: function () {}, make: function () {}, createSvgTag: function () { return \'<svg viewBox="0 0 1 1"></svg>\'; }, getModuleCount: function () { return 21; }, isDark: function () { return false; } }; };' +
      ' qrcode.stringToBytesFuncs = { \'UTF-8\': function (s) { return s; } };', 'text/javascript');
  return false;
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.mjs': 'text/javascript' };
const serveur = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://station'), meth = req.method;
  let corps = '';
  req.on('data', c => { corps += c; });
  req.on('end', () => {
    let d = {}; try { d = corps ? JSON.parse(corps) : {}; } catch (e) { d = corps; }
    const r = (u.pathname.startsWith('/api/') || u.pathname.startsWith('/admin-api/')) && api(meth, u, d);
    if (r) {
      const envoi = () => { res.writeHead(r[0], { 'Content-Type': 'application/json', Date: new Date().toUTCString() }); res.end(JSON.stringify(r[1])); };
      return r[2] ? setTimeout(envoi, r[2]) : envoi();
    }
    if (fichierStation(meth, u, req, res)) return;
    let f = path.join(WEB, decodeURIComponent(u.pathname));
    if (!f.startsWith(WEB)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end('introuvable'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(f));
  });
});

// ===================================================================== Chrome, par le protocole DevTools
async function lancerChrome() {
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'prometheus-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profil, '--no-first-run',
    '--no-default-browser-check', '--hide-scrollbars', '--lang=fr-FR', 'about:blank'], { stdio: 'ignore' });
  // Chrome ecrit son port quand il est pret : jusqu'a 60 s (la machine de GitHub est parfois lente a le lancer).
  // Le fichier peut exister encore vide : on attend qu'il contienne un numero.
  const fichierPort = path.join(profil, 'DevToolsActivePort');
  let port = '';
  for (let i = 0; i < 600 && !/^\d+$/.test(port); i++) {
    await attendre(100);
    try { port = fs.readFileSync(fichierPort, 'utf8').split('\n')[0].trim(); } catch (e) { port = ''; }
    if (chrome.exitCode !== null) throw new Error('Chrome s’est arrete au demarrage (code ' + chrome.exitCode + ')');
  }
  if (!/^\d+$/.test(port)) throw new Error('Chrome n’a pas donne son port en 60 s');
  return { chrome, profil, port };
}
// Les echanges avec Chrome lui-meme (pas avec les pages essayees) : 3 tentatives sur une erreur reseau. Le 30/11, sur un
// Mac tres charge (un autre programme a 330 % du processeur), une connexion a 127.0.0.1 a expire au hasard.
async function fetchChrome(url, o) {
  for (let i = 1; ; i++) {
    try { return await fetch(url, Object.assign({ signal: AbortSignal.timeout(20000) }, o)); }
    catch (e) { if (i >= 3) throw e; await attendre(1000 * i); }
  }
}
async function ouvrirOnglet(port) {
  const t = await (await fetchChrome(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
  let id = 0; const attente = new Map(), ecoutes = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && attente.has(m.id)) { attente.get(m.id)(m); attente.delete(m.id); }
    else if (m.method) ecoutes.forEach(f => f(m));
  };
  const cmd = (method, params = {}) => new Promise((ok, ko) => {
    const i = ++id; attente.set(i, m => (m.error ? ko(new Error(method + ' : ' + m.error.message)) : ok(m.result)));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  return { cmd, ecouter: f => ecoutes.push(f), fermer: async () => { ws.close(); await fetchChrome(`http://127.0.0.1:${port}/json/close/${t.id}`); } };
}

// ===================================================================== Les pages
// Le texte de la page sans scripts ni styles : on y cherche « undefined », « NaN », « [object »
const TEXTE_PAGE = `(() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style,template').forEach(x => x.remove());
  const t = c.textContent, f = []; const m = /.{0,40}\\b(undefined|NaN|\\[object \\w+\\])\\b.{0,40}/.exec(t); if (m) f.push('texte suspect : « ' + m[0].replace(/\\s+/g, ' ') + ' »');
  document.querySelectorAll('input,textarea').forEach(i => { if (/undefined|NaN/.test(i.value)) f.push('champ ' + (i.id || i.name) + ' = ' + i.value); });
  return f; })()`;
const remplis = sels => `(() => { const f = []; ${JSON.stringify(sels)}.forEach(s => { const e = document.querySelectorAll(s); if (!e.length) f.push(s + ' : absent');
  e.forEach(x => { const t = x.textContent.trim(); if (!t || t === '…') f.push(s + ' : vide (« ' + t + ' »)'); }); }); return f; })()`;
// v : expression qui doit valoir vrai ; texte : ce qu'on attendait
const vrai = (expr, texte) => `(() => { try { return (${expr}) ? [] : [${JSON.stringify(texte)} + ' — trouvé : ' + JSON.stringify(String((() => { try { return ${expr.split('===')[0]}; } catch (e) { return e.message; } })()).slice(0, 120))]; } catch (e) { return [${JSON.stringify(texte)} + ' — ' + e.message]; } })()`;
const txt = s => `(document.querySelector(${JSON.stringify(s)}) || {}).textContent`;

const PAGES = [
  // ----- Pages des visiteurs
  { nom: 'accueil', url: '/', verifs: [vrai(`!document.getElementById('porte-registre').hidden`, 'la porte du registre est ouverte')] },
  { nom: 'connexion', url: '/connexion.html', capture: 'connexion.png',
    verifs: [vrai(`document.querySelector('.carte-connexion .phare').naturalWidth > 0 && /Paramètres de la station/.test(${txt('#titre')}) && document.getElementById('zone-mdp2').hidden`, 'une carte, le phare, un seul champ')],
    gestes: async p => {
      await p.eval(`document.getElementById('voir').click()`);
      const f = [await p.verif(vrai(`document.getElementById('mdp').type == 'text' && ${txt('#voir')} == 'Cacher'`, '« Afficher » montre ce qu’on tape'))];
      await p.eval(`document.getElementById('voir').click()`);
      f.push(await p.verif(vrai(`document.getElementById('mdp').type == 'password'`, '« Cacher » le cache de nouveau')));
      return f;
    } },
  { nom: 'connexion (nuit)', url: '/connexion.html', theme: 'nuit', capture: 'connexion-nuit.png' },
  { nom: 'panneau', url: '/panneau/', verifs: [remplis(['#panneau'])] },
  { nom: 'urgence', url: '/urgence/', verifs: [vrai(`document.querySelectorAll('#urgences a').length > 0`, 'des raccourcis d’urgence')] },
  { nom: 'messages', url: '/messages/', verifs: [vrai(`document.querySelectorAll('#fil .msg').length === 5`, '5 messages'), remplis(['#fil .date']),
    vrai(`document.querySelectorAll('#fil .msg.entre-autres').length === 1 && /@\\[Bob\\]/.test(document.querySelector('#fil .msg.entre-autres').textContent)`, 'seul le message radio adressé à quelqu’un d’autre est grisé (pas celui adressé à la station)'),
    vrai(`document.querySelectorAll('#fil .msg .puce-exp').length === 3`, 'une pastille devant les 3 messages radio, aucune devant les messages écrits sur place'),
    vrai(`/^puce-exp exp-(\\d)\\|(?!puce-exp exp-\\1)(puce-exp exp-\\d)\\|\\2$/.test([].map.call(document.querySelectorAll('#fil .msg .puce-exp'), function (p) { return p.className; }).join('|'))`, 'Bob a sa couleur, Alice une autre, la même pour ses 2 messages'),
    vrai(`getComputedStyle(document.querySelector('#fil .msg .puce-exp')).width === '10px'`, 'pastille de 10 px'),
    vrai(`getComputedStyle(document.querySelector('#fil .msg .puce-exp')).backgroundColor !== 'rgba(0, 0, 0, 0)'`, 'pastille colorée (les couleurs viennent de style.css)'),
    vrai(`!document.getElementById('filtre').hidden && [].map.call(document.getElementById('filtre-qui').options, function (o) { return o.textContent; }).join('|') === 'Tous les messages|Alice (2)|Bob (1)'`, 'le filtre du haut : tout le monde, puis les personnes, celle qui a le plus écrit d’abord'),
    vrai(`${txt('#qui-texte')} === 'Votre prénom :'`, 'un visiteur n’a pas de nom par défaut'),
    vrai(`document.querySelectorAll('#fil .plus').length === 0`, 'pas de bouton « + trajet » pour un visiteur')],
    gestes: async p => {
      const choisir = v => p.eval(`(function () { var s = document.getElementById('filtre-qui'); s.value = ${JSON.stringify(v)}; s.dispatchEvent(new Event('change')); })()`);
      await choisir('nom:Alice');
      const un = await p.verif(vrai(`[].map.call(document.querySelectorAll('#fil .msg .entete-msg b'), function (b) { return b.textContent; }).join('|') === 'Alice|Alice'`, 'filtre sur Alice : ses 2 messages seulement'));
      const puce = await p.verif(vrai(`/exp-\\d/.test(document.getElementById('filtre-puce').className) && !document.getElementById('filtre-puce').hidden`, 'la pastille d’Alice à côté du filtre'));
      await choisir('');
      return [un, puce, await p.verif(vrai(`document.querySelectorAll('#fil .msg').length === 5`, 'filtre retiré : les 5 messages reviennent'))];
    } },
  { nom: 'messages (administrateur : le nom de la station par défaut)', url: '/messages/?depuis=parametres', scenario: { messagesAdmin: true },
    verifs: [vrai(`${txt('#qui-texte')} === 'Vous écrivez en tant que Prometheus 7a3c'`, 'l’administrateur écrit par défaut au nom de la station'),
      vrai(`!document.getElementById('qui-changer').hidden && document.getElementById('nom').hidden`, 'le bouton « changer » reste là'),
      vrai(`document.querySelectorAll('#fil .plus').length === 1 && document.querySelector('#fil .plus').textContent === '+ trajet'`, 'un bouton « + trajet » sur le message radio passé par des relais')],
    gestes: async p => {
      await p.eval(`document.querySelector('#fil .plus').click()`);
      return [await p.verif(vrai(`document.querySelectorAll('#fil .trajet:not([hidden]) .etapes li').length === 4`, 'trajet ouvert : 3 relais + la station')),
        await p.verif(vrai(`document.querySelectorAll('#fil .trajet svg circle.relais').length === 2`, 'la carte du trajet')),
        await p.verif(vrai(`getComputedStyle(document.querySelector('#fil .trajet')).display === 'grid'`, 'le panneau a ses styles (trajet.css)'))];
    } },
  { nom: 'messages (noms sans émojis)', url: '/messages/', scenario: { sansEmojis: true },
    verifs: [vrai(`[].map.call(document.querySelectorAll('#fil .msg .entete-msg b'), function (b) { return b.textContent; }).join('|') === 'Bob|Alice|Alice|Anonyme|Lucie'`, 'le nom « Alice 🇫🇷⛺ » est affiché « Alice »'),
      vrai(`/\\|Alice \\(1\\)/.test([].map.call(document.getElementById('filtre-qui').options, function (o) { return o.textContent; }).join('|'))`, 'dans le filtre aussi')] },
  { nom: 'messages sans le grisé', url: '/messages/', scenario: { attenuer: false }, verifs: [vrai(`document.querySelectorAll('#fil .msg').length === 5 && !document.querySelector('#fil .entre-autres') && !document.querySelector('#fil .puce-exp') && document.getElementById('filtre').hidden`, 'réglages éteints : rien de grisé, aucune pastille, pas de filtre')] },
  { nom: 'ecran', url: '/ecran/', attente: 1500, verifs: [remplis(['#heure', '#date']),
    vrai(`[...document.querySelectorAll('.pave .info')].some(x => /Meshtastic/.test(x.textContent))`, 'l’état de la radio sur un pavé')] },
  { nom: 'ajouter', url: '/ajouter/', verifs: [vrai(`/3,0 Mo/.test(${txt('#doublons')})`, 'la taille du doublon en Mo (règle des 1000)')],
    gestes: async p => {
      await p.eval(`document.querySelector('#doublons .bouton').click()`);
      return [await p.verif(vrai(`document.querySelector('#doublons .bouton').classList.contains('confirmer') && /Toucher encore/.test(${txt('#doublons .bouton')})`, '1er toucher : bouton armé'))];
    } },
  { nom: 'encyclopedies', url: '/encyclopedies/', verifs: [vrai(`document.querySelectorAll('#liste li').length === 3`, '3 encyclopédies')],
    gestes: async p => {
      await p.eval(`const r = document.getElementById('recherche'); r.value = 'eau'; r.dispatchEvent(new Event('input'))`); await attendre(800);
      return [await p.verif(vrai(`document.querySelectorAll('#resultats li').length >= 1`, 'des résultats de recherche'))];
    } },
  { nom: 'bibliotheque', url: '/bibliotheque/', verifs: [vrai(`document.querySelectorAll('#livres li').length === 2`, '2 livres')] },
  { nom: 'registre (effacement refusé)', url: '/registre/', avant: `localStorage.setItem('cles-registre', JSON.stringify({ f1: 'cle-f1' }))`,
    scenario: { effacerRefuse: true }, erreursPermises: [/status of 403/],
    verifs: [vrai(`document.querySelectorAll('.fiche').length === 2`, '2 fiches')],
    gestes: async p => {
      const b = `document.querySelector('.fiche .effacer')`;   // seule la fiche f1 a sa cle sur ce telephone
      const f = [await p.verif(vrai(`/ma fiche/.test(${b}.textContent)`, '« Effacer ma fiche » sur la fiche de ce téléphone'))];
      await p.eval(`${b}.click()`);
      f.push(await p.verif(vrai(`/Toucher encore/.test(${b}.textContent)`, '1er toucher : « Toucher encore »')));
      await p.eval(`${b}.click()`); await attendre(800);
      f.push(await p.verif(vrai(`JSON.parse(localStorage.getItem('cles-registre')).f1 === 'cle-f1'`, 'la clé reste sur le téléphone quand la station refuse')));
      f.push(await p.verif(vrai(`/Effacement refusé/.test(document.body.textContent)`, 'le refus est dit')));
      return f;
    } },
  { nom: 'entraide (effacement accepté)', url: '/entraide/', avant: `localStorage.setItem('cles-entraide', JSON.stringify({ a1: 'cle-a1' }))`,
    verifs: [vrai(`document.querySelectorAll('.fiche').length === 1`, '1 annonce')],
    gestes: async p => {
      const b = `document.querySelector('.fiche .effacer')`;
      await p.eval(`${b}.click()`); await p.eval(`${b}.click()`); await attendre(800);
      return [await p.verif(vrai(`!JSON.parse(localStorage.getItem('cles-entraide')).a1`, 'la clé est retirée après un effacement réussi'))];
    } },
  // ----- Parametres
  { nom: 'parametres accueil (nuit, radio qui démarre)', url: '/parametres/', theme: 'nuit', largeur: 1100, capture: 'parametres-accueil-nuit.png',
    scenario: { radioEtat: 'eteinte' }, attente: 2500,
    verifs: [remplis(['#etat-texte', '.tuile-chiffre', '#val-stockage', '#val-energie', '#sante-allumee']),
      vrai(`${txt('#val-radio')} === 'Démarrage…'`, 'la ligne Radio dit « Démarrage… »'),
      vrai(`${txt('#tuile-radio .tuile-chiffre')} === 'Démarrage…' && !document.getElementById('tuile-radio').classList.contains('alerte')`, 'la tuile Radio dit « Démarrage… », sans alerte'),
      vrai(`/allumée depuis 2 j 8 h/.test(${txt('#etat-texte')})`, 'durée d’allumage « 2 j 8 h »'),
      vrai(`/extinction 2 h/.test(${txt('#val-energie')}) && /Extinction dans 2 h si/.test(${txt('#note-extinction')})`, 'extinction « 2 h » (7170 s : plus « 1 h 60 »)')] },
  { nom: 'parametres accueil (neutre, mobile)', url: '/parametres/', largeur: 400, capture: 'parametres-accueil-neutre.png', attente: 3000,
    verifs: [vrai(`${txt('#val-radio')} === 'Prometheus 7a3c'`, 'la ligne Radio donne le nom de la radio'), vrai(`${txt('#tuile-radio .tuile-chiffre')} === 'En marche'`, 'tuile Radio « En marche »'),
      vrai(`document.querySelectorAll('#vue-accueil details.section[data-section]:not([open])').length === 4`, 'les 4 familles fermées par défaut')] },
  { nom: 'parametres accueil : une recherche ouvre la famille trouvée', url: '/parametres/', attente: 1500,
    gestes: async p => {
      await p.eval(`(() => { const i = document.getElementById('chercher'); i.value = 'sauvegarde'; i.dispatchEvent(new Event('input')); })()`);
      const ouvert = await p.verif(vrai(`document.querySelector('.famille-systeme').open && document.querySelectorAll('#vue-accueil details.section:not([hidden])').length === 1`, 'la recherche ouvre « Système et sécurité », seule visible'));
      await p.eval(`(() => { const i = document.getElementById('chercher'); i.value = ''; i.dispatchEvent(new Event('input')); })()`);
      return ouvert.concat(await p.verif(vrai(`document.querySelectorAll('#vue-accueil details.section[data-section]:not([open])').length === 4`, 'recherche effacée : les 4 familles refermées')));
    } },
  { nom: 'parametres stockage (nuit)', url: '/parametres/#stockage', theme: 'nuit', largeur: 1100, capture: 'parametres-stockage-nuit.png', attente: 2000,
    verifs: [remplis(['#legende-place small', '#liste-fichiers .sous', '#sauvegarde-date']), vrai(`/127 Go/.test(${txt('#legende-place')})`, 'taille « 127 Go »'),
      vrai(`/3 Ko/.test(${txt('#sauvegarde-date')})`, 'sauvegarde « 3 Ko »')],
    gestes: async p => {
      const b = `document.querySelector('#liste-fichiers .supprimer')`;
      await p.eval(`${b}.click()`);
      const f = [await p.verif(vrai(`${b}.classList.contains('confirmer') && ${b}.textContent === 'Confirmer'`, '1er toucher arme « Supprimer »'))];
      await p.capture('parametres-stockage-arme-nuit.png');
      await attendre(5300);
      f.push(await p.verif(vrai(`${b}.textContent === 'Supprimer' && !${b}.classList.contains('confirmer')`, 'revient seul après 5 s')));
      return f;
    } },
  { nom: 'parametres confirmation « tout effacer » (nuit)', url: '/parametres/#effacer', theme: 'nuit', largeur: 420, attente: 1500, capture: 'parametres-effacer-nuit.png',
    gestes: async p => {
      await p.eval(`document.getElementById('bouton-effacer-tout').click()`); await attendre(300);
      await p.capture('parametres-effacer-nuit.png');
      return [await p.verif(vrai(`getComputedStyle(document.getElementById('confirmation-effacer')).backgroundColor !== 'rgb(255, 245, 245)'`, 'le fond de la confirmation suit le thème nuit'))];
    } },
  { nom: 'parametres mise à jour : station muette', url: '/parametres/#logiciels', scenario: { systemeMuet: true, systemeAJour: 2 }, attente: 1500,
    erreursPermises: [/ERR_EMPTY_RESPONSE|Failed to fetch|ERR_CONNECTION/],
    gestes: async p => {
      await p.eval(`document.getElementById('bouton-systeme').click()`); await attendre(1500);
      return [await p.verif(vrai(`!document.getElementById('bouton-systeme').disabled && ${txt('#bouton-systeme')} === 'Mettre à jour'`, 'le bouton ne reste pas sur « Lancement… »')),
              await p.verif(vrai(`/ne répond pas/.test(${txt('#resultat-maj')}) && !document.getElementById('resultat-maj').hidden`, 'la panne est dite'))];
    } },
  { nom: 'parametres mise à jour : bilan en clair', url: '/parametres/#logiciels', scenario: { systemeAJour: 2, journalMaj: {
      avant: ['== 20/11/2026 10:00 mise à jour\nRien.\n### FIN 0\n'],
      apres: ['== 27/11/2026 10:00 mise à jour\nUnpacking nginx (1.26)', '== 27/11/2026 10:00 mise à jour\nUnpacking nginx (1.26)\nSetting up nginx (1.26)\nSetting up firmware-brcm80211 (1)\n### FIN 0\n'] } },
    attente: 1500,
    gestes: async p => {
      await p.eval(`document.getElementById('bouton-systeme').click()`); await attendre(7000);
      return [await p.verif(vrai(`/Tout s’est bien passé/.test(${txt('#resultat-maj')}) && /2 programmes mis à jour \\(serveur web, pilotes du wifi et du Bluetooth\\)/.test(${txt('#resultat-maj')})`, 'bilan en clair sous le détail')),
              await p.verif(vrai(`/Setting up nginx/.test(${txt('#console-maj')})`, 'le détail reste affiché'))];
    } },
  { nom: 'parametres session expirée', url: '/parametres/', scenario: { sessionExpiree: true }, attente: 2500, erreursPermises: [/status of 401/], sansTexte: true,
    verifs: [vrai(`location.pathname === '/connexion.html' && new URLSearchParams(location.search).get('retour') === '/parametres/'`, 'retour à la connexion avec l’adresse de retour')] },
  { nom: 'parametres radio : options des messages', url: '/parametres/#radio', capture: 'parametres-radio.png', attente: 2000,
    verifs: [vrai(`document.querySelectorAll('#vue-radio .section').length == 5 && !document.querySelector('#vue-radio > h2') && !document.querySelector('#vue-radio > .puces') && document.querySelectorAll('#vue-radio .segment').length == 6`, 'refonte : 5 cartes à bandeau, aucun titre ni choix hors carte, 6 sélecteurs segmentés'),
      vrai(`/Prometheus 7a3c/.test(${txt('#radio-etat')}) && document.getElementById('radio-statut').classList.contains('bien') && /En marche/.test(${txt('#radio-statut')})`, 'la radio : son nom en titre, « En marche » en vert dessous'),
      vrai(`document.querySelector('#radio-qui .choisie') && document.querySelector('#balise-heures .choisie') && document.querySelector('#mesh-histo .choisie')`, 'chaque sélecteur montre le choix en service'),
      vrai(`[...document.querySelectorAll('#vue-radio .sous.valeur')].every(x => getComputedStyle(x).whiteSpace == 'normal' && +getComputedStyle(x).fontWeight < 500)`, 'les phrases sous les interrupteurs : en entier, pas en gras'),
      vrai(`document.getElementById('mesh-couleurs').checked && document.getElementById('mesh-attenuer').checked && document.getElementById('mesh-masquer').checked && /1 expéditeur masqué/.test(${txt('#val-masques')})`, 'les 3 options des messages, et le nombre d’expéditeurs masqués')],
    gestes: async p => {
      await p.eval(`document.getElementById('mesh-attenuer').click()`); await attendre(500);
      return [await p.verif(vrai(`!document.getElementById('mesh-attenuer').checked && document.getElementById('mesh-masquer').checked`, 'option éteinte d’un toucher (la station l’a enregistrée : la page relue la garde éteinte)'))];
    } },
  { nom: 'parametres radio (nuit)', url: '/parametres/#radio', theme: 'nuit', capture: 'parametres-radio-nuit.png', attente: 2000 },
  { nom: 'parametres encyclopédies (retirée, version à lettre)', url: '/parametres/#contenus', attente: 1800,
    verifs: [vrai(`(() => { const l = [...document.querySelectorAll('#liste-contenus .ligne')].map(x => x.textContent); const w = l.find(t => /WikEM/.test(t)), g = l.find(t => /Gutenberg/.test(t)); return /Plus mis à jour/.test(w) && /retiré de la bibliothèque Kiwix/.test(w) && /novembre 2026/.test(g) && /À jour/.test(g) && !l.some(t => t.trim().endsWith('?')); })()`, 'WikEM « Plus mis à jour », Gutenberg 2026-11a « À jour » (novembre 2026), plus de « ? »'),
      vrai(`/Tout est à jour/.test(${txt('#bouton-contenus')}) && document.getElementById('bouton-contenus').disabled`, 'rien à faire : le bouton le dit, il ne propose pas une mise à jour sans fin')] },
  { nom: 'parametres : toutes les pages en cartes', url: '/parametres/', attente: 2000,
    verifs: [vrai(`(() => { const f = []; document.querySelectorAll('section.vue:not(#vue-accueil)').forEach(v => { [...v.children].forEach(c => { if (!c.matches('.entete, h1, .aide.seule, .pages-reglages, script, #ecran-absent')) f.push(v.id + ' > ' + c.tagName + '.' + c.className); }); if (!v.querySelector('.pages-reglages .section h2')) f.push(v.id + ' sans carte'); }); return f.length ? f.join(' | ') : ''; })() == ''`, 'chaque page des Paramètres : rien hors des cartes (titre, choix, champ, bouton, note)'),
      vrai(`[...document.querySelectorAll('.pages-reglages .puces:not(.cases):not(.choix-multiples)')].every(z => z.classList.contains('segment'))`, 'chaque choix unique est un sélecteur segmenté')] },
  { nom: 'parametres énergie (note vide)', url: '/parametres/#energie', attente: 1800,
    gestes: async p => {
      await p.eval(`document.getElementById('note-extinction').textContent = ''`); await attendre(100);
      return [await p.verif(vrai(`document.getElementById('note-extinction').closest('.groupe').getBoundingClientRect().height < 1`, 'une note vide (extinction « Jamais ») ne laisse pas de ligne vide'))];
    } },
  { nom: 'parametres annonce (pages en cartes, nuit)', url: '/parametres/#annonce', theme: 'nuit', capture: 'parametres-annonce-nuit.png', attente: 1800,
    verifs: [vrai(`document.querySelector('#annonce-couleur .choisie') && document.querySelector('#annonce-vitesse .choisie') && getComputedStyle(document.querySelector('#annonce-couleur .choisie')).backgroundColor !== getComputedStyle(document.querySelector('#annonce-couleur')).backgroundColor`, 'les choix de l’annonce : le choix en service ressort')] },
  { nom: 'parametres entraide (choix multiples)', url: '/parametres/#entraide', attente: 1800,
    verifs: [vrai(`document.querySelectorAll('#entraide-categories .puce.choisie').length == 9 && document.querySelector('#entraide-duree .choisie')`, 'catégories cochées et durée en service')] },
  { nom: 'parametres radio (grand écran)', url: '/parametres/#radio', largeur: 1360, attente: 2000,
    verifs: [vrai(`getComputedStyle(document.querySelector('#vue-radio .pages-reglages')).display == 'block' && [...document.querySelectorAll('#vue-radio .segment')].every(z => { const b = [...z.children].map(x => x.getBoundingClientRect().top); return Math.max(...b) - Math.min(...b) < 2; })`, 'grand écran : une seule colonne, chaque sélecteur sur une seule ligne')] },
  { nom: 'affiche', url: '/parametres/affiche.html', attente: 1200 },
  // ----- Section Mesh
  // ----- Radio (refonte du 29/11/2026) : accueil simple par defaut, avance seulement par le reglage mesh.avance
  { nom: 'mesh accueil (simple)', url: '/parametres/mesh/', capture: 'mesh-accueil.png', attente: 2000,
    verifs: [vrai(`!document.querySelector('.navmesh') && !document.querySelector('.mode') && document.querySelectorAll('#g-utiliser .ligne').length == 3 && document.querySelectorAll('#g-radio .ligne').length == 3`, 'pas d’onglets ni de bascule Léger/Complet : 3 lignes « Utiliser », 3 « Ma radio »'),
      vrai(`document.querySelector('#g-avance').offsetParent == null && document.querySelector('.bandeau-avance').offsetParent == null && document.querySelector('p.discret').offsetParent != null`, 'le bloc Avancé est caché ; la phrase dit où l’allumer'),
      vrai(`/En marche · réseau Meshtastic/.test(${txt('#reseau')}) && !/LongFast|EU_868|TBEAM/.test(${txt('#reseau')}) && document.querySelector('#reseau .point.bien')`, 'la ligne d’état en mots, sans jargon, avec un point vert'),
      vrai(`${txt('#n-messages')} !== '–' && ${txt('#n-radios')} == '1' && /^\\d{2}:\\d{2}$/.test(${txt('#n-dernier')})`, 'les trois chiffres : messages du jour, radios entendues en 24 h, dernier message'),
      vrai(`/Longue portée · Europe/.test(${txt('#l-portee')}) && /Prometheus/.test(${txt('#l-nom')}) && /Dernière le/.test(${txt('#l-sauvegardes')})`, 'Ma radio : portée en mots, nom, dernière sauvegarde'),
      vrai(`document.querySelector('#maj-radio').hidden`, 'pas de mise à jour proposée quand la radio est à jour')] },
  { nom: 'mesh accueil (avancé)', url: '/parametres/mesh/', capture: 'mesh-accueil-avance.png', attente: 2000,
    scenario: { mesh: { historique_jours: 90, distance: true, toutes_cartes: false, trajet: true, couleurs: true, attenuer: true, masquer: true, masques: [], avance: true } },
    verifs: [vrai(`document.querySelector('#g-avance').offsetParent != null && [...document.querySelectorAll('#g-avance .ligne')].filter(l => !l.hidden).length == 7 && document.querySelector('p.discret').offsetParent == null`, 'mode avancé : le bloc Avancé et ses 7 pages (Modules sous Meshtastic)'),
      vrai(`/TBEAM/.test(${txt('#reseau')}) && /LongFast/.test(${txt('#reseau')})`, 'mode avancé : le détail technique sur la ligne d’état')],
    gestes: async p => {
      await p.eval(`document.getElementById('b-simple').click()`); await attendre(800);
      return [await p.verif(vrai(`document.querySelector('#g-avance').offsetParent == null && document.querySelector('p.discret').offsetParent != null`, '« Revenir au mode simple » : le bloc Avancé disparaît'))];
    } },
  { nom: 'mesh accueil (avancé, nuit)', url: '/parametres/mesh/', theme: 'nuit', capture: 'mesh-accueil-avance-nuit.png', attente: 2000,
    scenario: { mesh: { avance: true, masques: [] } },
    verifs: [vrai(`document.querySelector('#g-avance').offsetParent != null && document.querySelector('.bandeau-avance').offsetParent != null`, 'thème nuit, mode avancé : le bloc Avancé et le bandeau')] },
  { nom: 'mesh portée et réseau (nuit)', url: '/parametres/mesh/portee.html', theme: 'nuit', capture: 'mesh-portee-nuit.png', attente: 1800,
    verifs: [vrai(`document.querySelector('#c-portee .choisie').dataset.cle == 'longue'`, 'thème nuit : la portée lue')] },
  { nom: 'mesh nom et position', url: '/parametres/mesh/identite.html', capture: 'mesh-identite.png', attente: 1800,
    verifs: [vrai(`document.getElementById('nom').value == 'Prometheus' && document.getElementById('court').value == 'PRO' && !document.getElementById('pos-on').checked && document.getElementById('zone-pos').hidden`, 'le nom lu dans la radio, pas de position')],
    gestes: async p => {
      await p.eval(`document.getElementById('pos-on').click(); document.getElementById('lat').value = '95'; document.getElementById('lon').value = '-1,78'; document.getElementById('ecrire').click()`); await attendre(400);
      const f = [await p.verif(vrai(`/latitude \\(entre -90 et 90\\)/.test(${txt('#res')}) && !document.getElementById('zone-pos').hidden`, 'une latitude impossible est refusée, en clair'))];
      await p.eval(`document.getElementById('nom').value = 'Phare du bourg'; document.getElementById('lat').value = '46,5'; document.getElementById('ecrire').click()`); await attendre(1200);
      f.push(await p.verif(vrai(`/Fait/.test(${txt('#res')})`, 'enregistré : « Fait »')));
      const c = sc.corps;
      f.push(c.some(x => x.action === 'proprietaire' && x.p.long === 'Phare du bourg' && x.p.court === 'PRO') && c.some(x => x.action === 'position' && x.p.fixe === true && x.p.lat === 46.5 && x.p.lon === -1.78)
        ? [] : ['ordres envoyés à la radio — trouvé : ' + JSON.stringify(c).slice(0, 200)]);
      return f;
    } },
  { nom: 'mesh portée et réseau', url: '/parametres/mesh/portee.html', capture: 'mesh-portee.png', attente: 1800,
    verifs: [vrai(`document.querySelector('#c-portee .choisie').dataset.cle == 'longue' && document.querySelector('#c-puissance .choisie').dataset.cle == 'max' && document.querySelector('#c-reseau .choisie').dataset.cle == 'meshtastic' && document.getElementById('region').value == 'EU_868'`, 'ce qui est en service : Longue, Maximum, Meshtastic, Europe'),
      vrai(`document.getElementById('b-reseau').hidden`, 'pas de bouton de changement de réseau tant qu’on n’en a pas choisi un autre')],
    gestes: async p => {
      await p.eval(`document.querySelector('#c-portee [data-cle=courte]').click(); document.getElementById('ecrire').click()`); await attendre(300);
      const f = [await p.verif(vrai(`/Attention/.test(${txt('#res')}) && document.getElementById('ecrire').classList.contains('confirmer')`, 'changer la portée : avertissement, et un 2e toucher demandé'))];
      await p.eval(`document.getElementById('ecrire').click()`); await attendre(1200);
      const c = sc.corps;
      f.push(c.some(x => x.action === 'config-ecrire' && JSON.stringify(x.p) === JSON.stringify({ sections: { 'config.lora': { use_preset: true, modem_preset: 'SHORT_FAST' } } }))
        ? [] : ['écriture de la portée — trouvé : ' + JSON.stringify(c).slice(0, 300)]);
      await p.eval(`document.querySelector('#c-reseau [data-cle=meshcore]').click()`); await attendre(200);
      f.push(await p.verif(vrai(`!document.getElementById('b-reseau').hidden && /Passer sur MeshCore/.test(${txt('#b-reseau')})`, 'toucher MeshCore : le bouton « Passer sur MeshCore » apparaît')));
      await p.eval(`document.getElementById('b-reseau').click()`); await attendre(200); await p.eval(`document.getElementById('b-reseau').click()`); await attendre(1500);
      f.push(await p.verif(vrai(`document.getElementById('console-outil').offsetParent != null`, 'deux touchers : le changement de réseau part, son détail s’affiche')));
      const o = sc.commandes;
      f.push(o.includes('radio-reseau') ? [] : ['ordre radio-reseau — trouvé : ' + JSON.stringify(o)]);
      return f;
    } },
  { nom: 'mesh portée et réseau (MeshCore)', url: '/parametres/mesh/portee.html', scenario: { reseau: 'meshcore' }, attente: 1800,
    verifs: [vrai(`document.querySelector('#c-portee .choisie').dataset.cle == 'actuel' && document.querySelectorAll('#c-portee .option').length == 2 && document.getElementById('zone-region').hidden`, 'MeshCore hors du réglage européen : « Actuel » choisi, pas de pays')],
    gestes: async p => {
      await p.eval(`document.querySelector('#c-portee [data-cle=europe]').click(); document.getElementById('ecrire').click()`); await attendre(200);
      await p.eval(`document.getElementById('ecrire').click()`); await attendre(1200);
      const c = sc.corps;
      return [c.some(x => x.action === 'config-ecrire' && JSON.stringify(x.p) === JSON.stringify({ valeurs: { radio: { freq: 869.618, bw: 62.5, sf: 8, cr: 8 } } }))
        ? [] : ['écriture du réglage européen — trouvé : ' + JSON.stringify(c).slice(0, 300)]];
    } },
  { nom: 'mesh sauvegardes', url: '/parametres/mesh/sauvegardes.html', capture: 'mesh-sauvegardes.png', attente: 1800,
    verifs: [vrai(`/Avant : région/.test(${txt('#contenu')}) && document.querySelectorAll('#contenu .ligne-m').length == 1 && !document.querySelector('#contenu h2')`, 'la sauvegarde, sa raison en clair, sans titre en double')],
    gestes: async p => {
      await p.eval(`document.getElementById('b-sauver').click()`); await attendre(800);
      const c = sc.corps;
      return [await p.verif(vrai(`/Sauvegardé/.test(${txt('#res')})`, '« Sauvegarder maintenant » : « Sauvegardé »')),
        c.some(x => x.action === 'action' && x.p.quoi === 'sauvegarder') ? [] : ['ordre de sauvegarde — trouvé : ' + JSON.stringify(c)]];
    } },
  { nom: 'mesh état et réseau (nuit)', url: '/parametres/mesh/etat.html', theme: 'nuit', capture: 'mesh-etat-nuit.png', attente: 2000,
    verifs: [remplis(['#reseau', '#etat dd']), vrai(`/Connectée depuis/.test(${txt('#etat')}) && /2 h(?! 60)/.test(${txt('#etat')})`, 'connectée depuis « 2 h » (7170 s)')] },
  { nom: 'mesh état et réseau (radio qui démarre)', url: '/parametres/mesh/etat.html', scenario: { radioEtat: 'eteinte' }, attente: 1500,
    verifs: [vrai(`/se connecte à la radio/.test(${txt('#reseau')})`, 'la ligne du haut dit que la radio démarre'),
      vrai(`/Démarrage…/.test(${txt('#etat')})`, 'l’état dit « Démarrage… »')] },
  { nom: 'mesh accueil (garde-fou abandonné)', url: '/parametres/mesh/', attente: 1500,
    scenario: { gardeFou: { etat: 'abandon', heure: n() - 1900, raison: 'région', fichier: 'meshtastic-2026-11-27.yaml', demandes: 3 } },
    verifs: [vrai(`/rebranchez-la/.test(${txt('#garde-fou')}) && document.getElementById('garde-fou').className === 'avertir' && !document.getElementById('garde-fou').hidden`, 'abandon : la consigne, en orange'),
      vrai(`/ne revient pas/.test(${txt('#reseau')})`, 'la ligne du haut le dit')] },
  { nom: 'mesh noeuds', url: '/parametres/mesh/noeuds.html', capture: 'mesh-autour.png', attente: 1500, verifs: [vrai(`document.querySelectorAll('#liste .ligne-m').length === 2`, '2 radios'),
    vrai(`/signal fort/.test(${txt('#liste')}) && !/SNR|HELTEC/.test(${txt('#liste')})`, 'mode simple : le signal en mots, sans dB ni nom de carte')] },
  { nom: 'mesh noeuds (avancé)', url: '/parametres/mesh/noeuds.html', attente: 1500, scenario: { mesh: { avance: true, masques: [] } },
    verifs: [vrai(`/SNR 6,5 dB/.test(${txt('#liste')}) && /HELTEC_V3/.test(${txt('#liste')})`, 'mode avancé : le SNR en dB et la carte')] },
  { nom: 'mesh messages (avancé)', url: '/parametres/mesh/messages.html', attente: 1500, scenario: { mesh: { avance: true, trajet: true, masquer: true, masques: [] } },
    verifs: [vrai(`/SNR -4,0 dB/.test(${txt('#journal')}) && [...document.querySelectorAll('#journal .actions-msg')].every(a => !a.hidden) && !document.querySelector('.haut-liste').offsetParent && /LongFast/.test(${txt('#journal')})`, 'mode avancé : la ligne du signal, les actions toujours visibles, le canal')] },
  { nom: 'mesh messages (une seule personne)', url: '/parametres/mesh/messages.html', attente: 1500,
    verifs: [vrai(`!document.getElementById('filtre-exp').hidden && document.getElementById('filtre-exp-qui').options[0].textContent === 'Tous les messages'`, 'le filtre « une seule personne » au-dessus du journal'),
      vrai(`/^Tous les messages\\|.*Loin \\(2\\)/.test([].map.call(document.getElementById('filtre-exp-qui').options, function (o) { return o.textContent; }).join('|'))`, 'chaque personne avec son nombre de messages')],
    gestes: async p => {
      const choisir = v => p.eval(`(function () { var s = document.getElementById('filtre-exp-qui'); s.value = ${JSON.stringify(v)}; s.dispatchEvent(new Event('change')); })()`);
      const avant = await p.eval(`document.querySelectorAll('#journal .ligne-m').length`);
      await choisir('nom:Loin');
      const un = await p.verif(vrai(`[].map.call(document.querySelectorAll('#journal .ligne-m .texte'), function (t) { return t.textContent; }).join('|') === 'Encore moi, meme chemin|Bonjour de loin'`, 'filtre sur Loin : ses 2 messages seulement'));
      const puce = await p.verif(vrai(`/exp-\\d/.test(document.querySelector('#filtre-exp .puce-exp').className)`, 'sa pastille à côté du filtre'));
      await choisir('');
      return [un, puce, await p.verif(vrai(`document.querySelectorAll('#journal .ligne-m').length === ${avant}`, 'filtre retiré : tous les messages reviennent'))];
    } },
  { nom: 'mesh messages', url: '/parametres/mesh/messages.html', capture: 'mesh-messages.png', attente: 1500,
    verifs: [vrai(`/Bonjour la station/.test(${txt('#journal')})`, 'le journal radio'),
      vrai(`document.querySelectorAll('#journal .plus').length === 2`, 'un bouton « + trajet » par message passé par des relais'),
      vrai(`(() => { const a = document.querySelector('#journal a.lien-texte'); return a && a.href == 'https://instagram.com/jeanne_44' && a.target == '_blank' && /noopener/.test(a.rel) && document.querySelectorAll('#journal a').length == 1 && !document.querySelector('#journal .texte b') && a.parentNode.textContent.includes('<b>pas gras</b>'); })()`, 'un lien dans un message est cliquable, le reste reste du texte'),
      vrai(`!/SNR/.test(${txt('#journal')}) && /via 3 relais/.test(${txt('#journal')}) && !/LongFast/.test(${txt('#journal')}) && [...document.querySelectorAll('#journal .actions-msg')].every(a => a.hidden)`, 'mode simple : ni SNR ni canal unique, « via 3 relais », actions cachées'),
      vrai(`(() => { const p = [...document.querySelectorAll('#journal .ligne-m')].map(l => [l.querySelector('b').textContent, (l.querySelector('.puce-exp') || {}).className || '']); const c = n => p.filter(x => x[0] == n).map(x => x[1]); return new Set(c('Jeanne')).size == 1 && new Set(c('Loin')).size == 1 && c('Jeanne')[0] !== c('Loin')[0] && c('Jeanne')[0].startsWith('puce-exp exp-') && c('La station')[0] == ''; })()`, 'une pastille de couleur par expéditeur, la même pour ses messages, aucune pour la station')],
    gestes: async p => {
      await p.eval(`[...document.querySelectorAll('#journal .ligne-m')].find(l => /Bonjour la station/.test(l.textContent)).querySelector('.texte').click()`); await attendre(200);
      const toucher = await p.verif(vrai(`[...document.querySelectorAll('#journal .ligne-m')].find(l => /Bonjour la station/.test(l.textContent)).querySelector('.actions-msg').hidden == false && [...document.querySelectorAll('#journal .actions-msg')].filter(a => !a.hidden).length == 1`, 'toucher un message montre ses actions, et seulement les siennes'));
      await p.eval(`document.querySelector('#journal .plus').click()`); await attendre(800);
      await p.eval(`afficherJournal()`); await attendre(500);        // le rafraichissement des 15 s : le panneau reste ouvert
      const lignes = `[...document.querySelectorAll('#journal .ligne-m')]`, deAlice = t => `${lignes}.find(l => l.querySelector('.texte').textContent.startsWith('${t}'))`;
      const masques = [await p.verif(vrai(`document.querySelectorAll('#journal .ligne-masquee').length == 1 && /3 messages de Bavard masqués/.test(${txt('#journal .ligne-masquee')}) && !${lignes}.some(l => l.querySelector('b').textContent == 'Bavard') && document.querySelector('#journal .ligne-masquee') == document.querySelector('#journal').firstElementChild`, 'expéditeur masqué : une seule ligne, en tête (son dernier message), aucun de ses messages')),
        await p.verif(vrai(`${deAlice('@[Bob]')}.classList.contains('entre-autres') && !${deAlice('@[prometheus]')}.classList.contains('entre-autres') && !document.querySelectorAll('#journal .entre-autres b')[1]`, 'en gris : le message adressé à Bob, pas celui adressé à la station'))];
      await p.eval(`[...document.querySelectorAll('#journal .ligne-masquee .lien')].find(b => b.textContent == 'Afficher').click()`); await attendre(300);
      masques.push(await p.verif(vrai(`document.querySelectorAll('#journal .ligne-m.deplie').length == 3 && /Replier/.test(${txt('#journal .ligne-masquee')})`, 'Afficher : ses 3 messages dépliés sous la ligne')));
      await p.eval(`[...document.querySelector(${JSON.stringify('#journal')}).querySelectorAll('.ligne-m')].find(l => l.querySelector('b').textContent == 'Jeanne').querySelector('.lien').click()`); await attendre(500);
      masques.push(await p.verif(vrai(`document.querySelectorAll('#journal .ligne-masquee').length == 2 && /2 messages de Jeanne masqués/.test(${txt('#journal')}) && !${lignes}.some(l => l.querySelector('b').textContent == 'Jeanne' && !l.classList.contains('deplie'))`, 'Masquer Jeanne : ses 2 messages repliés à leur tour')));
      await p.eval(`[...document.querySelectorAll('#journal .ligne-masquee')].find(l => /Bavard/.test(l.textContent)).querySelectorAll('.lien')[1].click()`); await attendre(500);
      masques.push(await p.verif(vrai(`document.querySelectorAll('#journal .ligne-masquee').length == 1 && ${lignes}.filter(l => l.querySelector('b').textContent == 'Bavard' && !l.classList.contains('deplie')).length == 3`, 'Ne plus masquer Bavard : ses 3 messages reviennent')));
      await p.eval(`[...document.querySelectorAll('#journal .ligne-masquee')][0].querySelectorAll('.lien')[1].click()`); await attendre(500);
      return [toucher, ...masques, await p.verif(vrai(`document.querySelectorAll('#journal .trajet:not([hidden])').length === 1`, 'même chemin : seul le message touché s’ouvre, et le reste au rafraîchissement')),
        await p.verif(vrai(`document.querySelectorAll('.trajet .etapes li').length === 4`, 'trajet : 3 relais + la station')),
        await p.verif(vrai(`/Relais <b>Cap<\\/b>/.test(${txt('.trajet .etapes')}) && !document.querySelector('.trajet .etapes b b')`, 'un nom de radio reste du texte')),
        await p.verif(vrai(`document.querySelectorAll('.trajet svg circle.relais').length === 2 && document.querySelectorAll('.trajet svg .trou').length === 1`, 'carte : 2 relais situés, pointillés sur le trou')),
        await p.verif(vrai(`document.querySelectorAll('.trajet svg .c-cotes').length === 1 && document.querySelectorAll('.trajet svg .c-terres').length === 1 && document.querySelectorAll('.trajet svg .c-lacs').length === 1 && document.querySelector('.trajet .nom-ville.grande').textContent === 'Villeneuve' && document.querySelector('.trajet .nom-ville.petite').textContent === 'Hameau-sur-Mer' && /GeoNames/.test(${txt('.trajet svg')})`, 'carte : mer, terres, lac, côtes, villes selon leur taille, attribution')),
        await p.verif(vrai(`/au moins 210 km/.test(${txt('.trajet .titre')})`, 'le total des kilomètres'))];
    } },
  { nom: 'mesh canaux', url: '/parametres/mesh/canaux.html', capture: 'mesh-canaux.png', attente: 1500, verifs: [vrai(`/Famille/.test(${txt('#contenu')})`, 'les canaux'),
    vrai(`/Public : tout le monde peut lire/.test(${txt('#contenu')}) && /Privé : seuls ceux qui ont la clé/.test(${txt('#contenu')}) && !/bits|#0/.test(${txt('#contenu')})`, 'mode simple : qui peut lire, en mots ; ni bits ni numéro')],
    gestes: async p => {
      const b = `[...document.querySelectorAll('.lien.danger')][0]`;
      await p.eval(`${b}.click()`);
      return [await p.verif(vrai(`${b}.classList.contains('confirmer')`, 'supprimer un canal : 1er toucher arme'))];
    } },
  { nom: 'mesh canaux (MeshCore)', url: '/parametres/mesh/canaux.html', scenario: { reseau: 'meshcore' }, attente: 1800,
    verifs: [vrai(`(() => { const l = [...document.querySelectorAll('#contenu .ligne-m')].map(x => x.querySelector('.infos').textContent); return l.length == 4 && /^Public/.test(l[0]) && /^Privé/.test(l[1]) && /^Ouvert/.test(l[2]) && /^Public/.test(l[3]); })()`, 'MeshCore : public ou privé d’après la clé (le doublon du canal public reste « Public »), « #canal » ouvert')] },
  { nom: 'mesh configuration (écriture longue)', url: '/parametres/mesh/config.html', capture: 'mesh-config.png', scenario: { delaiEcriture: 9500 }, attente: 1500,
    verifs: [remplis(['#contenu .section-config summary b'])],
    gestes: async p => {
      await p.eval(`const s = document.getElementById('c-config-lora-region'); s.value = 'UNSET'; s.dispatchEvent(new Event('change'))`);
      const b = `[...document.querySelectorAll('.barre-ecrire .bouton')].find(x => !x.classList.contains('secondaire'))`;
      await p.eval(`${b}.click()`);
      const f = [await p.verif(vrai(`${b}.classList.contains('confirmer') && /Attention/.test(${txt('#ecr-res')})`, 'réglage risqué : avertissement et 2e toucher demandé'))];
      await p.eval(`${b}.click()`); await attendre(8800);
      f.push(await p.verif(vrai(`${b}.textContent === 'Écriture…' && ${b}.disabled`, 'pendant une écriture de plus de 8 s, le bouton dit toujours « Écriture… »')));
      await attendre(1500);
      f.push(await p.verif(vrai(`${b}.textContent === 'Écrire dans la radio' && /Fait/.test(${txt('#ecr-res')})`, 'après l’écriture : « Fait » et le bouton revient')));
      return f;
    } },
  { nom: 'mesh modules', url: '/parametres/mesh/modules.html', attente: 1500, verifs: [remplis(['#contenu .section-config summary b'])] },
  { nom: 'mesh statistiques', url: '/parametres/mesh/stats.html', attente: 1500, verifs: [vrai(`/2,4 Mo/.test(${txt('#resume')})`, 'taille de l’historique « 2,4 Mo »')] },
  { nom: 'mesh atelier', url: '/parametres/mesh/atelier.html', attente: 1500 },
  { nom: 'mesh à distance', url: '/parametres/mesh/distance.html?id=!11223344', attente: 1500 },
  { nom: 'mesh journal technique', url: '/parametres/mesh/technique.html', attente: 1500, verifs: [vrai(`/Bonjour/.test(${txt('#paquets')})`, 'un paquet')] }
];

// ===================================================================== Deroulement
let fautesTotal = 0;
const { chrome, profil, port } = await lancerChrome();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:' + serveur.address().port;
try {
  for (const page of PAGES) {
    if (SEULEMENT && !page.nom.includes(SEULEMENT)) continue;
    sc = Object.assign(scenarioDeBase(), page.scenario || {}, { theme: page.theme || 'neutre' });
    const o = await ouvrirOnglet(port), fautes = [];
    o.ecouter(m => {
      const permis = t => (page.erreursPermises || []).some(r => r.test(t));
      if (m.method === 'Runtime.exceptionThrown') {
        const d = m.params.exceptionDetails, t = ((d.exception && d.exception.description) || d.text) + ' @' + (d.url || '') + ':' + d.lineNumber;
        if (!permis(t)) fautes.push('exception : ' + t.split('\n')[0]);
      }
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
        const t = m.params.args.map(a => a.value || a.description).join(' ');
        if (!permis(t)) fautes.push('console.error : ' + t);
      }
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
        const t = m.params.entry.text + ' ' + (m.params.entry.url || '');
        if (!permis(t)) fautes.push('console : ' + t);
      }
    });
    await o.cmd('Runtime.enable'); await o.cmd('Log.enable'); await o.cmd('Page.enable');
    // Les pages suivent la langue du navigateur : --lang ne suffit pas partout (Chrome de GitHub, sous Linux, reste
    // en anglais). Les verifications sont ecrites en francais : on donne le francais a chaque page, quelle que soit la machine.
    await o.cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try { if (!localStorage.getItem('langue')) localStorage.setItem('langue', 'fr'); } catch (e) {}" });
    await o.cmd('Emulation.setDeviceMetricsOverride', { width: page.largeur || 420, height: 900, deviceScaleFactor: 1, mobile: false });
    if (page.avant) await o.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.origin === '${BASE}') { ${page.avant} }` });
    await o.cmd('Page.navigate', { url: BASE + page.url });
    await attendre(page.attente || 1200);
    const p = {
      eval: async e => { const r = await o.cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text); return r.result.value; },
      // Une verification est rejouee (toutes les 250 ms, 8 s au plus) tant qu'elle echoue : la machine peut etre
      // chargee, on n'attend jamais un temps fixe pour conclure qu'une chose ne s'est pas faite
      verif: async (e, delai = 8000) => {
        const fin = Date.now() + delai; let r;
        for (;;) {
          try { r = (await p.eval(e)) || []; } catch (x) { r = ['verification impossible : ' + x.message.split('\n')[0]]; }
          if (!r.length || Date.now() > fin) return r;
          await attendre(250);
        }
      },
      capture: async nom => { const r = await o.cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }); fs.writeFileSync(path.join(CAPTURES, nom), Buffer.from(r.data, 'base64')); }
    };
    try {
      await p.verif(`document.readyState === 'complete' ? [] : ['page pas encore chargee']`, 10000);
      if (!page.sansTexte) fautes.push(...await p.verif(TEXTE_PAGE));
      for (const v of page.verifs || []) fautes.push(...await p.verif(v));
      if (page.gestes) (await page.gestes(p)).forEach(x => fautes.push(...x));
      if (!page.sansTexte) fautes.push(...await p.verif(TEXTE_PAGE));
      if (page.capture && !/effacer/.test(page.capture)) await p.capture(page.capture);
    } catch (e) { fautes.push('verification impossible : ' + e.message.split('\n')[0]); }
    await o.fermer();
    fautesTotal += fautes.length;
    console.log((fautes.length ? '✖ ' : '✔ ') + page.nom + (page.capture ? '  [' + path.join(CAPTURES, page.capture) + ']' : ''));
    [...new Set(fautes)].forEach(f => console.log('    - ' + f));
  }
} finally {
  chrome.kill(); serveur.close();
  await attendre(500);
  fs.rmSync(profil, { recursive: true, force: true });
}
console.log(fautesTotal ? `\n${fautesTotal} faute(s).` : '\nAucune faute.');
process.exit(fautesTotal ? 1 : 0);
