# Prometheus Station - essais de la partie radio de prometheus-admin (la page), sans radio (27/11/2026).
#   cd tests/radio && python3 -m unittest -v
import http.client, json, os, threading, time, unittest
from unittest import mock

import aide

admin = aide.charger('prometheus-admin', 'admin_essai_page')
PAR_ID = '/dev/serial/by-id/'
TBEAM = PAR_ID + 'usb-1a86_USB_Single_Serial_5A7B012345-if00'
TECHO = PAR_ID + 'usb-RAKwireless_TTGO_eink_ABCDEF0123456789-if00'


class Page(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        aide.preparer()
        cls.serveur = admin.ThreadingHTTPServer(('127.0.0.1', 0), admin.Admin)
        threading.Thread(target=cls.serveur.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.serveur.shutdown()

    def setUp(self):
        os.umask(0o022)
        for d in ('ordres', 'reponses'):
            os.makedirs(os.path.join(aide.RADIO, d), exist_ok=True)
        os.makedirs(admin.DOSSIER, exist_ok=True)
        self.jeton = 'jeton-essai'
        with open(admin.SESSIONS, 'w') as f:
            json.dump({self.jeton: time.time() + 3600}, f)

    def poster(self, chemin, donnees):
        c = http.client.HTTPConnection('127.0.0.1', self.serveur.server_address[1], timeout=10)
        c.request('POST', chemin, json.dumps(donnees), {'Content-Type': 'application/json',
                                                         'Cookie': 'prometheus=' + self.jeton})
        rep = c.getresponse()
        return rep.status, rep.read()

    def test_fond_de_carte(self):
        import radio_fond as rf
        fichier = admin.pc.FOND_CARTE
        if os.path.exists(fichier):
            os.remove(fichier)
        q = lambda o, s_, e, n: {'o': [str(o)], 's': [str(s_)], 'e': [str(e)], 'n': [str(n)], 'tol': ['0.01']}
        self.assertEqual(admin.fond_carte(q(0, 40, 5, 45)), {'absent': True})         # pas encore telecharge
        self.assertIn('erreur', admin.fond_carte(q(0, 40, 90, 45)))                     # cadre trop grand
        self.assertIn('erreur', admin.fond_carte(q(5, 40, 0, 45)))                      # cadre a l'envers
        self.assertIn('erreur', admin.fond_carte({'o': ['x']}))
        os.makedirs(os.path.dirname(fichier), exist_ok=True)
        with open(fichier, 'w') as f:
            json.dump({'cotes': rf.morceaux([[1.0, 42.0], [2.0, 43.0]]), 'villes': [['Ville', 1.5, 42.5, 1, 1000]]}, f)
        r = admin.fond_carte(q(0, 40, 5, 45))
        self.assertEqual(r['cotes'], [[[1.0, 42.0], [2.0, 43.0]]])
        self.assertEqual(r['villes'], [{'nom': 'Ville', 'lon': 1.5, 'lat': 42.5, 'habitants': 1000}])
        self.assertEqual(admin.fond_carte(q(10, 40, 15, 45))['cotes'], [])            # hors du cadre

    def test_DEFAUT_ordre_lisible_par_tous(self):
        """Un ordre peut porter une cle de canal ou un mot de passe : 0600."""
        with mock.patch.object(admin, 'lire_json', return_value={'id': 'x', 'ok': True}):
            admin.ordre_mesh('canal', {'index': 1, 'psk': 'q83vEjRWeJq83vEjRWeJqw=='})
        fichiers = [os.path.join(aide.RADIO, 'ordres', f) for f in os.listdir(os.path.join(aide.RADIO, 'ordres'))]
        self.assertEqual(len(fichiers), 1)
        self.assertEqual(aide.mode(fichiers[0]), 0o600)

    def test_DEFAUT_code_bluetooth_lisible_par_tous(self):
        code, _ = self.poster('/radio/code', {'code': '123456'})
        self.assertEqual(code, 200)
        f = os.path.join(aide.RADIO, 'code-ble')
        self.assertEqual(aide.lire(f), '123456')
        self.assertEqual(aide.mode(f), 0o600)

    def test_port_station_et_radios_branchees(self):
        with open(os.path.join(aide.RADIO, 'reseau.json'), 'w') as f:
            json.dump({'reseau': 'meshtastic'}, f)
        import glob
        vrai = glob.glob
        faux = lambda m, *a, **k: [TBEAM, TECHO] if m.startswith('/dev/serial') else vrai(m, *a, **k)
        with mock.patch('glob.glob', side_effect=faux):
            self.assertEqual(admin.port_station(), os.path.basename(TBEAM))
        with mock.patch('glob.glob', side_effect=lambda m, *a, **k: [TECHO] if m.startswith('/dev/serial') else vrai(m, *a, **k)):
            self.assertEqual(admin.port_station(), '')

    def test_sauvegardes_mesh(self):
        d = os.path.join(aide.RADIO, 'mesh-sauvegardes')
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'meshtastic-2026-11-27-100000.yaml'), 'w') as f:
            f.write('# Prometheus Station - avant : canal 1\nowner: X\n')
        with open(os.path.join(d, 'meshcore-2026-11-27-110000.json'), 'w') as f:
            json.dump({'raison': 'avant : nom'}, f)
        liste = sorted(admin.sauvegardes_mesh(), key=lambda x: x['fichier'])
        self.assertEqual([(x['reseau'], x['raison']) for x in liste],
                         [('meshcore', 'avant : nom'), ('meshtastic', 'avant : canal 1')])

    def test_trajet_des_messages_du_tableau(self):
        # Le chemin vient du journal de la radio : meme texte, a 2 secondes pres ; rien pour les messages ecrits sur place
        with open(os.path.join(aide.RADIO, 'journal.json'), 'w') as f:
            json.dump([{'sens': 'recu', 'nom': 'Loin', 'texte': 'Bonjour', 'heure': 1000.4, 'sauts': 3, 'chemin': 'ec46d4', 'snr': -3},
                       {'sens': 'recu', 'nom': 'Loin', 'texte': 'Bonjour', 'heure': 5000.0, 'sauts': 1, 'chemin': 'aa', 'snr': 2},
                       {'sens': 'recu', 'nom': 'Voisin', 'texte': 'Direct', 'heure': 1000.0, 'sauts': 0, 'chemin': ''},
                       {'sens': 'emis', 'texte': 'Bonjour', 'heure': 1000.0}], f)
        m = admin.avec_trajets([{'id': 'a', 'heure': 1000.9, 'nom': 'Loin', 'texte': 'Bonjour', 'radio': 'recu'},
                                {'id': 'b', 'heure': 5001.0, 'nom': 'Loin', 'texte': 'Bonjour', 'radio': 'recu'},
                                {'id': 'c', 'heure': 1000.0, 'nom': 'Voisin', 'texte': 'Direct', 'radio': 'recu'},
                                {'id': 'd', 'heure': 1000.0, 'nom': 'Lucie', 'texte': 'Bonjour'},
                                {'id': 'e', 'heure': 9000.0, 'nom': 'Loin', 'texte': 'Bonjour', 'radio': 'recu'}])
        self.assertEqual([(x['id'], x.get('chemin'), x.get('sauts'), x.get('snr')) for x in m],
                         [('a', 'ec46d4', 3, -3), ('b', 'aa', 1, 2), ('c', None, None, None), ('d', None, None, None), ('e', None, None, None)])

    def test_le_nom_de_la_station_ne_part_pas_deux_fois(self):
        # « Envoyer aussi par radio » : le nom part devant le texte, sauf si c'est deja celui de la radio de la station
        import glob
        with open(os.path.join(aide.RADIO, 'etat.json'), 'w') as f:
            json.dump({'etat': 'ok', 'reseau': 'meshcore', 'nom': 'Prometheus Station'}, f)
        os.makedirs(os.path.join(aide.RADIO, 'a-envoyer'), exist_ok=True)
        os.makedirs(os.path.dirname(admin.MESSAGES), exist_ok=True)
        r = {'radio': {'active': True, 'qui': 'tous', 'delai': 0}, 'mesh': {}}
        partis = []
        for nom in (' prometheus station', 'Lucie'):
            for f in glob.glob(os.path.join(aide.RADIO, 'a-envoyer', '*.json')):
                os.remove(f)
            admin.DERNIER_MESSAGE.clear(); admin.DERNIER_RADIO.clear()
            with mock.patch.object(admin, 'reglages', return_value=r):
                code, corps = self.poster('/api/messages', {'nom': nom, 'texte': 'Bonjour', 'radio': True})
            self.assertEqual(code, 200, corps)
            partis += [json.load(open(f))['texte'] for f in glob.glob(os.path.join(aide.RADIO, 'a-envoyer', '*.json'))]
        self.assertEqual(partis, ['Bonjour', 'Lucie : Bonjour'])

    def test_max_selon_le_reseau(self):
        with open(os.path.join(aide.RADIO, 'etat.json'), 'w') as f:
            json.dump({'etat': 'ok', 'reseau': 'meshcore'}, f)
        with mock.patch.object(admin, 'reglages', return_value={'radio': {'active': True, 'qui': 'tous', 'delai': 60}}):
            self.assertLessEqual(admin.etat_radio(True)['max'], 160)


if __name__ == '__main__':
    unittest.main()
