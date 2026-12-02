#!/bin/bash
# Prometheus Station - etape 3 : wifi ouvert, portail d'accueil, bibliotheque, page Ajouter
# A lancer sur le Pi, depuis le dossier "installation" : sudo bash 03-wifi-accueil.sh
set -euo pipefail
ICI=$(cd "$(dirname "$0")" && pwd)
# Module commun des programmes, table des dossiers, liste de la sauvegarde : commun.sh (le meme pour chaque etape)
. "$ICI/commun.sh"
WEB=/var/www/prometheus

echo "== Serveur web (nginx)"
export DEBIAN_FRONTEND=noninteractive
apt-get -y install nginx

echo "== Pages de la station"
mkdir -p "$WEB/vendor" "$WEB/bibliotheque" "$WEB/ajouter" "$WEB/encyclopedies"
mkdir -p "$WEB/themes"
cp "$ICI"/web/themes/*.css "$WEB/themes/"
# Jeu de couleurs choisi sur la page Mises a jour (Ocean par defaut) ; garde au fil des reinstallations
THEME=$(cat /srv/prometheus/.admin/theme 2>/dev/null || cat /srv/prometheus/.theme 2>/dev/null || echo neutre)
[ -f "$WEB/themes/$THEME.css" ] || THEME=neutre
cp "$WEB/themes/$THEME.css" "$WEB/theme.css"
cp "$ICI/web/index.html" "$ICI/web/style.css" "$ICI/web/logo.svg" "$ICI/web/connexion.html" "$ICI/web/langue.js" "$ICI/web/panneau.js" "$ICI/web/annonce.js" "$ICI/web/commun.js" "$ICI/web/trajet.js" "$ICI/web/trajet.css" "$ICI/web/communaute.css" "$ICI/web/apple-touch-icon.png" "$ICI/web/favicon.svg" "$ICI/web/favicon.ico" "$WEB/"
# Annonce, Retrouver ses proches, Entraide, Urgence (eteintes au depart, Parametres > Communaute)
for P in registre entraide urgence; do mkdir -p "$WEB/$P"; cp "$ICI/web/$P/index.html" "$WEB/$P/"; done
mkdir -p "$WEB/panneau"
cp "$ICI/web/panneau/index.html" "$WEB/panneau/"
rm -f "$WEB/logo.png"   # ancien logo sur fond blanc, remplace par logo.svg
cp "$ICI/web/bibliotheque/index.html" "$ICI/web/bibliotheque/lire.html" "$ICI/web/bibliotheque/lire-pdf.html" "$WEB/bibliotheque/"
cp "$ICI/web/ajouter/index.html" "$WEB/ajouter/"
rm -f "$WEB/ajouter/maj.html"   # remplacee par /parametres/
mkdir -p "$WEB/parametres"
cp "$ICI/web/parametres/index.html" "$ICI/web/parametres/affiche.html" "$ICI/web/parametres/radio.html" "$WEB/parametres/"
# Section Mesh (plan Mesh, 19/10/2026) : la station Meshtastic / MeshCore complete
mkdir -p "$WEB/parametres/mesh"
cp "$ICI"/web/parametres/mesh/* "$WEB/parametres/mesh/"
# Accueil en gros paves de l'ecran de la mallette (etape 11) : maquette, sans lien depuis les autres pages
mkdir -p "$WEB/ecran"
cp "$ICI/web/ecran/index.html" "$WEB/ecran/"
mkdir -p "$WEB/messages"
cp "$ICI/web/messages/index.html" "$WEB/messages/"
mkdir -p "$WEB/encyclopedies"
cp "$ICI/web/encyclopedies/index.html" "$WEB/encyclopedies/"
# Lecteur de livres EPUB, garde sur la station pour marcher sans internet
curl -fsSL -o "$WEB/vendor/epub.min.js" https://cdn.jsdelivr.net/npm/epubjs@0.3.93/dist/epub.min.js
curl -fsSL -o "$WEB/vendor/jszip.min.js" https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js
# QR code de l'affiche a imprimer (Parametres > Affiche), lui aussi garde sur la station
curl -fsSL -o "$WEB/vendor/qrcode.js" https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js
# Liseuse PDF de la bibliotheque : pdf.js (Mozilla, licence Apache 2.0), version « legacy » pour les telephones
# un peu anciens, avec ses polices, ses tables de caracteres et ses decodeurs d'images (PDF scannes) : environ 6 Mo
PDFJS=6.5.438
rm -rf /tmp/pdfjs && mkdir -p /tmp/pdfjs
curl -fsSL https://registry.npmjs.org/pdfjs-dist/-/pdfjs-dist-$PDFJS.tgz | tar xz -C /tmp/pdfjs
rm -rf "$WEB/vendor/pdfjs" && mkdir -p "$WEB/vendor/pdfjs"
cp /tmp/pdfjs/package/legacy/build/pdf.min.mjs /tmp/pdfjs/package/legacy/build/pdf.worker.min.mjs /tmp/pdfjs/package/LICENSE "$WEB/vendor/pdfjs/"
cp -r /tmp/pdfjs/package/cmaps /tmp/pdfjs/package/standard_fonts /tmp/pdfjs/package/wasm "$WEB/vendor/pdfjs/"
rm -rf /tmp/pdfjs
chown -R root:root "$WEB"   # les pages ; la liste des livres et les resultats des ordres : table des dossiers (fin d'etape)
find "$WEB" -type f -exec chmod 644 {} +
chown prometheus:prometheus "$WEB/theme.css"   # le serveur du mot de passe change les couleurs
# Choix des couleurs garde par le serveur du mot de passe (ancien emplacement : /srv/prometheus/.theme)
mkdir -p /srv/prometheus/.admin
echo "$THEME" > /srv/prometheus/.admin/theme
rm -f /srv/prometheus/.theme

echo "== Dossiers de la bibliotheque, du depot, des ordres (proprietaires et droits : table des dossiers)"
appliquer_dossiers

echo "== Programmes : liste des livres et rangement automatique"
install -m 755 "$ICI/prometheus-index-livres" /usr/local/bin/prometheus-index-livres
install -m 755 "$ICI/prometheus-ranger" /usr/local/bin/prometheus-ranger
install -m 755 "$ICI/prometheus-doublons" /usr/local/bin/prometheus-doublons
install -m 755 "$ICI/prometheus-etat" /usr/local/bin/prometheus-etat
install -m 755 "$ICI/prometheus-commande" /usr/local/bin/prometheus-commande
# Version a jour du programme de telechargement (il appelle aussi la liste des livres)
sed -n "/^cat > \/usr\/local\/bin\/prometheus-telecharger <<'EOF'$/,/^EOF$/p" "$ICI/02-encyclopedies.sh" | sed '1d;$d' > /tmp/prometheus-telecharger
install -m 755 /tmp/prometheus-telecharger /usr/local/bin/prometheus-telecharger
runuser -u prometheus -- /usr/local/bin/prometheus-index-livres

cat > /etc/systemd/system/prometheus-ranger.path <<'EOF'
[Unit]
Description=Prometheus Station - surveille le depot de fichiers

[Path]
DirectoryNotEmpty=/srv/prometheus/depot

[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/prometheus-ranger.service <<'EOF'
[Unit]
Description=Prometheus Station - range les fichiers recus
# Plusieurs livres envoyes d'un coup le relancent a chaque arrivee : sans cette ligne, systemd le bloquait
# au-dela de 5 lancements en 10 s et les fichiers suivants restaient dans le depot sans etre ranges
StartLimitIntervalSec=0

[Service]
Type=oneshot
ExecStart=/usr/local/bin/prometheus-ranger
EOF

echo "== Boutons de la page Mises a jour (un fichier depose = un ordre)"
cat > /etc/systemd/system/prometheus-commande.path <<'EOF'
[Unit]
Description=Prometheus Station - surveille les ordres de la page Mises a jour

[Path]
DirectoryNotEmpty=/srv/prometheus/commande

[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/prometheus-commande.service <<'EOF'
[Unit]
Description=Prometheus Station - execute un ordre de la page Mises a jour

[Service]
Type=oneshot
ExecStart=/usr/local/bin/prometheus-commande
EOF

echo "== Mot de passe des pages d'administration (un seul champ, pas d'identifiant)"
install -m 755 "$ICI/prometheus-admin" /usr/local/bin/prometheus-admin
rm -f /etc/nginx/prometheus.htpasswd   # ancienne fenetre du navigateur, remplacee
# Panneau d'accueil (le phare de l'accueil) : un texte de depart, jamais ecrase s'il existe deja
# (.admin, messages, panneau, communaute : crees avec leurs droits par la table des dossiers, plus haut)
[ -f /srv/prometheus/panneau/panneau.txt ] || cp "$ICI/panneau-depart.txt" /srv/prometheus/panneau/panneau.txt
cat > /etc/systemd/system/prometheus-admin.service <<'EOF'
[Unit]
Description=Prometheus Station - mot de passe des pages d'administration

[Service]
User=prometheus
ExecStart=/usr/local/bin/prometheus-admin
# Droit de regler l'horloge (heure donnee par le premier telephone quand il n'y a pas internet)
AmbientCapabilities=CAP_SYS_TIME
CapabilityBoundingSet=CAP_SYS_TIME
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
cat > /usr/local/bin/prometheus-mot-de-passe <<'EOF'
#!/bin/bash
# Mot de passe oublie : sudo prometheus-mot-de-passe
# Efface le mot de passe ; la page de connexion proposera d'en choisir un nouveau.
rm -f /srv/prometheus/.admin/mot-de-passe /srv/prometheus/.admin/sessions.json
echo "Mot de passe efface. Ouvrez la page Ajouter de la station pour en choisir un nouveau."
EOF
chmod 755 /usr/local/bin/prometheus-mot-de-passe

echo "== Encyclopedies : adresses sans date (les raccourcis de la page Urgence survivent aux mises a jour)"
K=/etc/systemd/system/prometheus-kiwix.service
if [ -f "$K" ] && ! grep -q -- '--nodatealiases' "$K"; then
  sed -i 's|kiwix-serve |kiwix-serve --nodatealiases |' "$K"
  systemctl daemon-reload
  systemctl restart prometheus-kiwix
fi

echo "== Configuration du serveur web"
cat > /etc/nginx/sites-available/prometheus <<'EOF'
# Kiwix enferme ses pages dans un « bac a sable » (en-tete Content-Security-Policy: sandbox ...). Un onglet ouvert
# depuis une page (un PDF de la bibliotheque post-catastrophe, par exemple) en heritait, et Chrome refuse d'afficher
# un PDF dans un bac a sable (ERR_BLOCKED_BY_CLIENT). On laisse les nouveaux onglets en sortir ; le reste ne change pas.
# Seulement quand Kiwix envoie cet en-tete (ses pages HTML) : jamais sur les PDF ou les images.
map $upstream_http_content_security_policy $csp_kiwix {
    ""                    "";
    "~^(?<csp>.*?);?\s*$" "$csp allow-popups-to-escape-sandbox;";
}

# Pages, styles et programmes des pages : le navigateur redemande a chaque fois s'ils ont change (reponse « 304 »
# sans le fichier s'il n'a pas change). Sans cela, apres une mise a jour, il pouvait garder l'ancienne feuille de style
# avec la nouvelle page (vu le 27/11/2026 : carte du trajet en taches noires). Une regle generale (map + add_header
# dans « server »), jamais un bloc « location » : un bloc par extension passerait devant /parametres/ et sa connexion.
# Kiwix (/encyclopedies) garde ses propres consignes.
map $uri $cache_pages {
    ~^/encyclopedies                 "";
    ~(\.(html|css|js|mjs)|/)$         "no-cache";
    default                          "";
}

# Toute adresse inconnue (captive.apple.com, google.com...) renvoie vers l'accueil :
# c'est ce qui fait s'ouvrir la page toute seule sur les telephones.
server {
    listen 80 default_server;
    server_name _;
    return 302 http://$server_addr/;
}

server {
    listen 80;
    # Toute adresse en .local : le nom de la station se regle dans Parametres > Wi-Fi (http://<nom>.local)
    server_name ~^[0-9.]+$ ~\.local$ localhost;
    root /var/www/prometheus;
    index index.html;
    charset utf-8;
    # Voir « map $uri $cache_pages » plus haut (sans effet dans les blocs qui ont leur propre add_header)
    add_header Cache-Control $cache_pages;

    # Notre page Encyclopedies remplace celle de Kiwix
    location = /encyclopedies { return 301 /encyclopedies/; }
    location = /encyclopedies/ { try_files /encyclopedies/index.html =404; }

    # Les articles : Kiwix, plus un bouton flottant pour revenir a la recherche
    # Les couleurs changent depuis la page Mises a jour : jamais de vieille copie en cache
    location ~ ^/(style|theme)\.css$ {
        add_header Cache-Control "no-cache";
    }

    location /encyclopedies/content/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_hide_header Content-Security-Policy;
        add_header Content-Security-Policy $csp_kiwix;
        proxy_read_timeout 300s;
        proxy_set_header Accept-Encoding "";
        sub_filter_once on;
        sub_filter '</body>' '<a href="/encyclopedies/" aria-label="Rechercher" style="position:fixed;right:18px;bottom:18px;z-index:2147483647;width:52px;height:52px;border-radius:26px;background:#111;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.25)"><svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="6.5"/><path d="M13.5 13.5 18 18"/></svg></a><script src="/annonce.js"></script></body>';
    }

    # Le reste de Kiwix (catalogue, recherche, images)
    location /encyclopedies {
        proxy_pass http://127.0.0.1:8080;
        proxy_read_timeout 300s;
    }

    location /bibliotheque/livres/ {
        alias /srv/prometheus/bibliotheque/;
        types { application/epub+zip epub; application/pdf pdf; }
    }

    # pdf.js est fait de modules (.mjs) : le navigateur ne les charge que s'ils sont annonces comme du JavaScript
    location /vendor/pdfjs/ {
        types { application/javascript mjs js; application/wasm wasm; }
        default_type application/octet-stream;
    }

    location /ajouter/ {
        auth_request /_auth;
        error_page 401 = @connexion;
    }

    location /parametres/ {
        auth_request /_auth;
        error_page 401 = @connexion;
    }
    location = /ajouter/maj.html { return 301 /parametres/; }

    # Remettre une sauvegarde : le fichier choisi sur la page est depose ici, puis verifie et remis par prometheus-restaurer
    location = /parametres/restaurer {
        auth_request /_auth;
        alias /srv/prometheus/restauration/sauvegarde.tar.gz;
        dav_methods PUT;
        client_max_body_size 10m;
        client_body_temp_path /srv/prometheus/.envoi;
        limit_except PUT { deny all; }
    }

    # Sauvegardes des reglages (etape 9), a telecharger depuis Parametres > Sauvegarde
    location /parametres/sauvegardes/ {
        auth_request /_auth;
        error_page 401 = @connexion;
        alias /srv/prometheus/sauvegardes/;
        add_header Content-Disposition "attachment";
    }

    location @connexion {
        return 302 /connexion.html?retour=$uri;
    }

    # Verification du mot de passe par le petit serveur prometheus-admin
    location = /_auth {
        internal;
        proxy_pass http://127.0.0.1:8091/verif;
        proxy_pass_request_body off;
        proxy_set_header Content-Length "";
        # La verification recoit l'en-tete de taille de l'envoi : sans cette ligne, un livre de plus d'1 Mo
        # etait refuse (413 dans la verification, donc erreur 500 sur la page)
        client_max_body_size 0;
    }

    # Tableau des messages et heure : pour tous les visiteurs
    location /api/ {
        proxy_pass http://127.0.0.1:8091/api/;
        proxy_set_header X-Real-IP $remote_addr;
        client_max_body_size 4k;
    }

    location /admin-api/ {
        proxy_pass http://127.0.0.1:8091/;
        proxy_set_header X-Real-IP $remote_addr;
        client_max_body_size 64k;   # le texte du panneau d'accueil
    }

    location /ajouter/commande/ {
        auth_request /_auth;
        alias /srv/prometheus/commande/;
        dav_methods PUT;
        client_max_body_size 1k;
        limit_except PUT { deny all; }
    }

    location /ajouter/depot/ {
        auth_request /_auth;
        alias /srv/prometheus/depot/;
        dav_methods PUT;
        dav_access user:rw group:r all:r;
        client_max_body_size 0;
        client_body_temp_path /srv/prometheus/.envoi;
        client_body_timeout 1h;
        limit_except PUT { deny all; }
    }
}
EOF
ln -sf /etc/nginx/sites-available/prometheus /etc/nginx/sites-enabled/prometheus
rm -f /etc/nginx/sites-enabled/default
nginx -t

echo "== Wifi ouvert 'Prometheus-Station' qui s'allume tout seul a chaque demarrage"
# (si le script est relance, on ne touche pas au wifi deja cree)
nmcli -t -f NAME connection show | grep -qx prometheus-wifi || \
nmcli connection add type wifi ifname wlan0 con-name prometheus-wifi autoconnect yes \
  ssid Prometheus-Station \
  802-11-wireless.mode ap 802-11-wireless.band bg 802-11-wireless.channel 6 \
  802-11-wireless.powersave 2 \
  ipv4.method shared ipv4.addresses 10.42.0.1/24 ipv6.method disabled

echo "== Portail : toute adresse demandee par un telephone connecte mene a la station"
mkdir -p /etc/NetworkManager/dnsmasq-shared.d
cat > /etc/NetworkManager/dnsmasq-shared.d/prometheus.conf <<'EOF'
address=/#/10.42.0.1
EOF

systemctl daemon-reload
systemctl enable --now prometheus-ranger.path prometheus-commande.path
# Livres en double deja presents : signales des maintenant sur la page Ajouter
/usr/local/bin/prometheus-doublons >/dev/null
systemctl enable --now prometheus-admin.service
systemctl restart prometheus-admin.service
systemctl enable nginx
systemctl restart nginx
[ "$(nmcli -g connection.autoconnect connection show prometheus-wifi)" = yes ] && nmcli connection up prometheus-wifi

appliquer_dossiers   # le contenu cree pendant l'etape (panneau, couleurs) a ses bons proprietaires
echo "== Etape 3 terminee. Ouvrir http://<station>/ajouter/ pour choisir le mot de passe."
