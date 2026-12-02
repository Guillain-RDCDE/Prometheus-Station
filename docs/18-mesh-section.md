# 18. The radio pages — simple by default, everything in advanced mode

*Phase 2.* Sending messages is not enough on the day the internet is gone: someone has to look after the network itself. The **radio pages** turn the station into a full mesh-radio post: every radio it knows and what you can ask each one, every channel and its key, **every setting** of the radio, its modules, statistics kept for 90 days, the radios of other people configured over the air, and a workshop that installs Meshtastic or MeshCore on **any supported board** plugged into the station, without internet.

Open them from **Settings › Station › Radio › Open the radio**. They are protected by the station's password. Never used a radio? Read [Radio for beginners](radio-for-beginners.md) first.

<p>
<img src="images/mesh-home.png" width="200" alt="The radio's home page, simple mode">
<img src="images/mesh-range.png" width="200" alt="Range and network: choices in words">
<img src="images/mesh-name.png" width="200" alt="Name and position">
<img src="images/mesh-advanced.png" width="200" alt="Advanced mode, dark theme: the Advanced block">
</p>
<p>
<img src="images/mesh-node.png" width="200" alt="A radio's card: everything known about it, what you can ask it">
<img src="images/mesh-statistics.png" width="200" alt="Statistics: airtime against the legal limit, channel use, packets">
<img src="images/mesh-workshop.png" width="200" alt="Workshop: install any board without internet">
</p>

*(Screenshots with made-up names, places and keys.)*

## Simple and advanced

Since 29 November 2026 the radio pages are **simple by default**: what you need day to day, in plain words, without jargon (a signal is *strong*, *fair* or *weak*, not *6.5 dB*; a channel is *public* or *private*, not *a 256-bit key*).

**Advanced mode** shows everything, even what is used once a year: every single setting with its technical name, the keys, raw counters, and seven more pages. It is turned on in **Settings › Radio › Advanced mode**, and **only there**: the radio pages never offer it, so nobody switches to it by accident. When it is on, the radio's home page says so, with **Back to simple mode**.

## The pages

The **home page** shows three numbers (messages today, radios around, the last message), then two groups, and in advanced mode a third:

| Group | Page | What it does |
|---|---|---|
| **Use** | **Messages** | write to everyone on a channel or to one radio; read every channel. Tap a message: *Reply*, *Hide* its sender, *+ route* |
| | **Around me** | every radio the station knows: name, when heard, signal, hops, battery, distance and direction. Tap one for its **card** |
| | **Channels** | the channels and who can read them; add, edit, delete; the share link and its **QR code** |
| **My radio** | **Name and position** | the station's name, its short name (Meshtastic), and its position so the others see how far away it is |
| | **Range and network** | the network (Meshtastic or MeshCore, switched in two taps), the range (*Short*, *Long* — recommended —, *Very long*), the country, the power (*Economical* or *Maximum allowed*). Under MeshCore: the recommended European setting, or not |
| | **Backups** | the radio's settings saved before every change; *Back up now*; *Put these settings back* |
| **Advanced** *(advanced mode)* | **Every setting** | **every** setting of every section, with its technical name; the station radio's actions (restart, set the clock, announce, factory resets) |
| | **Modules** | the Meshtastic modules: telemetry, store & forward, range test, neighbour info, canned messages, alerts, detection sensor, MQTT, serial, remote hardware, audio, ambient lighting, people counter, status message, traffic management, TAK |
| | **Statistics** | airtime against the **10 % European limit**, channel use, radios heard per hour, packets per hour, packets by kind, radios heard, noise floor, raw counters |
| | **Workshop** | every radio plugged into the station: recognised, then updated or installed; **My boards**, the boards whose software the station keeps |
| | **Remote** | configure another Meshtastic radio over the air; log in to a MeshCore repeater or room server and send it commands |
| | **Technical log** | every packet heard or sent, live, decoded; export as JSON |
| | **State and network** | the radio in detail (connected since, battery, channel use, airtime, hardware), the network switch and the station radio's update — what [chapter 17](17-radio-page.md) calls the Radio page |

In advanced mode the simple pages also show their details: the signal in dB on each message and radio, the hardware, the channels' keys and numbers, *Search* in the whole message history.

When a newer version of the station radio's software is kept, the home page offers **Update** in both modes.

## Around me: what you can ask a radio

**Meshtastic.** *Traceroute* (the path out and back, with the signal at each hop), *Ask for position*, *Ask for metrics* (battery, channel use), *Ask for environment* or *its counters*, *Ask for its card*. Answers come back by radio within a minute or two and appear under the card; *No answer* says why (*the radio has nothing to give*: no GPS fix, for instance; *nothing received within 2 minutes*). *Favourite*, *Ignore* (its packets are dropped), *Forget* (removed from the station's list).

**MeshCore.** *Discover path*, *Ask for metrics*, and for a repeater or room server *Ask for status* and *Trace*; *Favourite*, *Reset path*, *Share* (re-sends its advert), *Export card* (a `meshcore://…` text another radio can import), *Forget*. With *add contacts by hand* (Every setting), radios that announce themselves wait under **Radios waiting** until you add or dismiss them. **Add a contact card** imports a `meshcore://…` card someone gave you.

**After switching network the list starts empty** (the radio's node list is erased with its software). *Announce now* (Every setting › The station radio) sends the station's card asking for an answer: the radios in range send theirs back at once.

## Every setting, explained (advanced mode)

On Meshtastic the setting forms are **generated from the radio software's own description of its settings**: there are 224 of them (107 in nine sections, 117 in sixteen modules), and when a future version adds one, it appears by itself. Each one has a plain name and a short explanation in English and French; one the station does not know yet still shows, with its technical name, in the Full version. MeshCore has fewer settings; they are all on one page: name and position, radio (frequency, bandwidth, SF, CR, power, companion relaying), contacts and adverts, telemetry, fine tuning, Bluetooth code, hardware variables.

- **Only what you change is written**, all at once (one restart of the radio, about 30 seconds). Changed settings are highlighted; *Cancel* reloads the radio's values.
- **The radio's settings are saved before every change** (the 30 last per network). *Settings backups*, at the bottom of the page, puts any of them back: the radio gets all its settings of that time, identity included, checked.
- Secrets (private key, channel keys, Wi-Fi and MQTT passwords, PIN codes) are **hidden by default**, with *Show* next to them. They never appear in the logs.

### Risky settings

Some settings are marked in red when you change them, and the write needs a second tap:

| Kind | Example | Why |
|---|---|---|
| **Link** | *Serial access*, *Power saving*, *Managed remotely*, the serial module taking the console | they can cut the station off from its own radio |
| **Network** | region, preset, bandwidth, SF, CR, the primary channel's key | every radio of a network must share them, or the station stops hearing the others |
| **Law** | *Override duty cycle*, transmit power | beyond what the law allows on 868 MHz in Europe |
| **Identity** | the private key | the radio becomes a different radio for everyone else |
| **Internet** | MQTT, the public map | sends the station's traffic to the internet |
| **Hardware** | pin numbers | a wrong pin can block a feature of the board |

**The safety net.** After a *link* setting is written, the station watches its radio — on Meshtastic and, since 27 November 2026, on MeshCore too (Bluetooth PIN, radio settings). If it does not come back within **3 minutes**, the station puts back the settings saved just before, **by itself**; if the radio no longer answers over its cable at all, it reinstalls its software first, then the settings, then checks its identity. Nobody needs to be there. If the radio tool is busy with another operation at that moment, the request waits and starts right after it. Still silent 10 minutes later, the station asks again, three times at most; then the Overview says so in orange (*the radio does not come back*): put a backup back from *Backups*, or plug the radio in again. A request that arrives after the radio came back on its own is ignored: it never undoes a setting that worked.

> Tested for real on MeshCore (27 November 2026): the frequency changed from this page, then the station's Bluetooth cut off on purpose. After 3 minutes the station asked for the previous settings by itself; the radio tool put them back (name, 869.618 MHz, 79 contacts), the radio answered again and the safety net cleared itself — nobody touched anything. The repeaters nearby were heard again straight away.

## Statistics (advanced mode)

Read every minute and kept **90 days** (Settings › Radio › *Radio: history kept*: 30 days, 90 days, 1 year or forever). The airtime chart shows the **10 % line**: in Europe the 869.4–869.65 MHz band allows each transmitter 10 % of the time. On MeshCore the airtime is worked out from the radio's own counters. One measure per chart, one scale, a value under your finger; the tables below give the same figures.

## Workshop: any board, without internet (advanced mode)

Plug a Meshtastic or MeshCore radio into a USB port of the station. It is **recognised**: Meshtastic (name, version, hardware), MeshCore *companion* over USB, or else the chip family (ESP32, ESP32-S3…, nRF52, RP2040) for a board whose software the station cannot talk to (MeshCore over Bluetooth, a repeater, an empty board). A board already in **update mode** (its USB drive) shows too.

Then choose: **network**, **update** (keeps everything) or **install from scratch** (erases the board), the **board** (from the catalogue; a board not recognised must be chosen on purpose, its name is printed on it or on its box), and for MeshCore the **firmware**: companion for the phone app, companion driven by cable, **repeater** or **room server**. For a repeater or room server you can give a name and an admin password; the station sets the recommended European radio settings through its serial console.

| Chip | How the station installs it |
|---|---|
| ESP32 (T-Beam, Heltec, Station G2…) | `esptool` through the cable. From scratch: erase, full image, and for Meshtastic its OTA and file-system parts at the offsets given by the release itself. A board with native USB may ask you to **hold BOOT while plugging it in** |
| nRF52 (T-Echo, RAK4631, T1000-E…) | update mode (by command on Meshtastic, by the « 1200 baud » signal, or **two quick presses on reset**), then the `.uf2` copied onto its USB drive. Only USB drives that carry `INFO_UF2.TXT` are ever written to |
| RP2040 | the same, with its `RPI-RP2` drive (hold BOOTSEL if needed) |
| STM32 (Wio-E5, RAK3172) | refused: these need an ST-Link programmer |

**Identity kept.** Before writing, the station saves what it can read (Meshtastic settings and identity; MeshCore companion identity, contacts and channels) and, after a from-scratch install on the same network, puts them back. A board new to the station gets the European region (EU_868) on Meshtastic, required before it may transmit, or the European MeshCore setting (869.618 MHz, 62.5 kHz, SF8, CR8).

**The station's own T-Beam is never touched by the Workshop**: the station remembers its USB serial number, so another board of the same make can never be mistaken for it. It is updated from the Overview. The T-Echo keep their tried operations of [chapter 17](17-radio-page.md#the-t-echo-meshtastic-meshcore-for-a-phone-or-meshcore-for-the-station).

### Software kept on the station

The station knows **the full list of boards** of both projects (the Meshtastic hardware list and the files of every MeshCore release: over 100 boards each). With internet, every day, it keeps the software of **your boards** only, so a station with two radios does not fill its card with a hundred others:

- **followed anyway**: the station's own radio, the T-Echo, and every board ever plugged into the station;
- **My boards**, in the Workshop: search a board (*Heltec*, *RAK*, *T-Deck*…), tick it, **Save and download (internet)**. The software arrives within minutes;
- **at installation**, before running `10-radio.sh`: write your boards in [`installation/cartes.txt`](../installation/cartes.txt), one per line, with the name the Workshop shows (`heltec-v3`, `rak4631` for Meshtastic; `Heltec_v3`, `RAK_4631` for MeshCore). They are added to *My boards*.

**Settings › Radio › Software of every board** keeps them all instead (about 830 MB per version, two versions kept), for a station meant to install whatever radio a neighbour brings. Every file is checked against its published SHA-256 fingerprint; the last two versions are kept.

## Remote (advanced mode, off by default)

Turn it on in **Settings › Radio › Remote administration**.

- **Meshtastic.** The other radio must trust the station: put the station's public key (shown on the page) in that radio's **Admin keys** (Security section), once, by cable or with the phone app. Then choose it, *Read* any section, change it and *Write to this radio* within 5 minutes of reading (the radio requires a recent read). Its information, name, restart, clock, forgetting its node list are also there. Every exchange goes over the radio network: from a few seconds to a minute.
- **MeshCore.** Choose a repeater or room server among the contacts, **log in** with its password (empty for guest), then *Status*, *Neighbours*, *Access list*, *Metrics*, and as administrator its **command line** (`get radio`, `set tx 20`, `advert`, `reboot`…), the answer coming back by radio.

## Route of a message (MeshCore, off by default)

Turn it on in **Settings › Radio › Route of messages**. In **Messages**, every MeshCore message that came through relays gets a small **+ route** button (in simple mode, tap the message to see it; in advanced mode it sits next to the signal and hop count). It opens:

- the **relays in order**, from the sender to the station, with the distance between each one and the total;
- a **map** of them, drawn by the station itself so it works offline: sea and land in colour, lakes, coasts, borders, regions, rivers and main roads from [Natural Earth](https://www.naturalearthdata.com) (public domain), every town over 5,000 people from [GeoNames](https://www.geonames.org) (CC BY 4.0), bigger and bolder as they grow, the relays joined in order, dotted where some are missing, and a scale;
- the reminder that the signal (SNR) only covers the **last hop**, from the last relay to the station.

How the station knows: every MeshCore relay adds the first 1, 2 or 3 bytes of its identity to a message sent to everyone, so the packet carries the list of relays it went through. The station looks for them among the radios it has **heard announcing themselves** (with their position), its contacts, and the **public list of MeshCore relays** ([map.meshcore.dev](https://map.meshcore.dev)). With internet, that list is downloaded when you turn the option on, then once a week by the daily software search (about 60 MB downloaded, 2.7 MB kept: only relays with a position heard in the last 60 days). The map background is downloaded once at the same time (about 120 MB, 14 MB kept: every line cut into small pieces and every land area into small tiles, so the station only reads what is on screen; it is made again by itself when a new version of the background comes out); no map server is ever called while you look at a route. Public tile servers were tried first: OpenStreetMap's own refuses such use, and the free ones now ask for a key. A short identifier can belong to several relays in the world: the station keeps the **shortest chain** from the sender to itself (a relay it heard itself gets a small advantage), never takes a hop longer than 300 km, and marks a relay **likely** when another one was possible at that step. A relay found nowhere stays *unknown*, with its identifier.

Direct messages routed along a known path, and every Meshtastic message, do not carry their relays: there is no button on them.

## Reading a busy channel

In **Messages**, a web address in a message (`https://…`, `www.…` or `instagram.com/…`) is a **link** that opens in a new tab; the rest of the message stays plain text. Three options in **Settings › Radio**, all off by default, help on a channel where many people write:

- **A colour per sender**: a small coloured dot in front of each name, always the same for the same person. The first ten senders each get their own colour; you see at once who sends many messages in a row.
- **Grey out talk between others**: on a channel, MeshCore users answer each other in public by starting with `@[Nickname]`. Such a message meant for someone else is shown smaller and in grey; one starting with the station's own name stays normal. It applies wherever radio messages are listed: the radio's *Messages* page, the last messages of *Status and network*, and the visitors' *Messages* page (so for every visitor).
- **Names without emojis**: many people put emojis in their radio name. With this option the names of senders are shown without them on the Messages pages; the text of the messages is untouched.
- **Hide senders**: a **Hide** button next to each name folds every message of that person into a single line (*12 messages from X hidden*), with **Show** to unfold them and **Unhide** to bring them back. The list is kept by the station, the same on every device; nothing is deleted.

## Technical log (advanced mode)

Every packet the station's radio heard or sent in the last six hours, newest first, refreshed every three seconds: time, heard/sent, kind, from and to, signal, hops, relaying radio, and its decoded content (text, position, card, metrics, route, neighbours, advert). Filter by kind or radio, *Pause*, *Export the last 24 h (JSON)*. Below, the details of the radio tool's last operation.

## How it works inside

The pages never talk to the radio themselves. They send **orders** to `prometheus-admin`, which drops them as files for the radio service `prometheus-radio`, the only program holding the radio; the answer comes back the same way, usually within a second. Long operations (installing a board, switching network, putting a backup back) go through the radio tool, as in chapter 17.

| Part | Role |
|---|---|
| `prometheus-radio` | holds the radio. Besides the message board: the Mesh orders (read and write the configuration in one transaction, channels, nodes, requests by radio, remote administration), the history, the backups before each change, the safety net |
| `prometheus-radio-outil` | adds `restaurer` (put a backup back, reinstalling the software if the radio no longer answers), `identifier` (recognise every plugged radio and update drive), `carte` (install or update any board), `relais` (download the public list of MeshCore relays, and the map background if missing), `fond` (download the map background again); `chercher` also builds the board catalogue and keeps the followed boards' software, and the relay list when *Route of messages* is on |
| `radio_trajet.py` | finds the relays of a message's route and where they are (shortest chain, distances) |
| `radio_fond.py` | the offline map background: Natural Earth and GeoNames reduced to small encoded pieces and tiles, and what lies in a given frame |
| `prometheus-admin` | `POST /mesh/ordre`, `GET /mesh/reponse`, `/mesh/resultats`, `/mesh/historique`, `/mesh/schema`, `/mesh/sauvegardes`, `/mesh/atelier`, `/mesh/trajet` (route of a message), `/mesh/fond` (map background in a frame), `POST /mesh/atelier/suivies` |

| Path | Content |
|---|---|
| `/srv/prometheus/radio/ordres/`, `reponses/` | orders from the pages and their answers (answers older than 10 minutes are removed) |
| `/srv/prometheus/radio/schema.json` | the description of every Meshtastic setting, written by the radio service from its library |
| `/srv/prometheus/radio/historique.db` | SQLite: packets heard and sent, statistics every minute, telemetry of the other radios. *Erase what visitors wrote* also blanks the texts in it |
| `/srv/prometheus/radio/resultats.json` | answers that came back by radio (traceroute, position, remote settings…) |
| `/srv/prometheus/radio/mesh-sauvegardes/` | the settings saved before each change, keys included: readable by the station only |
| `/srv/prometheus/radio/garde-fou.json` | present while the safety net is watching after a risky setting; its `etat` says where it is: `surveille` (watching), `restauration-demandee` (putting the previous settings back), `abandon` (gave up, a person must act) |
| `/srv/prometheus/radio/ordres/`, `reponses/` | the orders of the Mesh pages and their answers; they can hold keys (settings read, channels): readable by the station only |
| `/srv/prometheus/radio/relais-publics.json` | the public list of MeshCore relays with a position (name, place, last heard), for the route of messages |
| `/srv/prometheus/radio/fond-carte.json` | the offline map background (Natural Earth, GeoNames towns) |
| `/srv/prometheus/radio/catalogue.json`, `atelier.json`, `cartes-suivies.json` | the boards known, the radios recognised, *My boards* (also filled from `installation/cartes.txt`) |
| `/srv/prometheus/radio/logiciels/meshtastic/<version>/archives/`, `…/meshcore/<version>/cartes/` | the Workshop's software, by chip family (Meshtastic) and by board (MeshCore) |

The pages are in `/var/www/prometheus/parametres/mesh/`: `champs.js` holds the plain names and explanations of the settings, `formulaire.js` builds the forms from the radio's description.

## Tested, and not

**Tested for real, on the station's T-Beam and a T-Echo (October 2026):**

- reading every setting and module; writing a setting (the radio restarts and comes back with the new value) and putting it back; the name and short name, canned messages, a too-long short name refused;
- a channel created with a random 256-bit key and deleted, the primary channel unchanged;
- traceroute (out and back, with each signal), metrics and card requests answered by a T-Echo; a position request correctly reported as *nothing to give* (no GPS fix indoors); favourite;
- a risky setting written: the station watched its radio and stopped watching when it came back; then the radio **not coming back** simulated: the station ordered the restore by itself, the settings went back in and **the identity was checked**;
- putting a backup back by hand, on Meshtastic and on MeshCore (where a channel created since was removed and the identity kept);
- remote administration of a T-Echo: its information, name and screen section read over the air, a setting written over the air (acknowledged, then checked on the T-Echo by cable), its clock set;
- MeshCore: every setting read (40 channels on this firmware, all of them now saved), a `#channel` created and a setting changed, statistics every minute, an advert, a contact card exported; the switch Meshtastic → MeshCore → Meshtastic without anyone, both identities kept;
- the Workshop: every plugged radio recognised, the catalogue built (129 Meshtastic and 105 MeshCore boards), and a T-Echo **updated through the general path** (update mode by command, its drive found, the firmware copied, the T-Echo back with **its identity unchanged**); the files and offsets prepared for ESP32 boards (full image, OTA part at 0x260000, file system at 0x300000, as in Meshtastic's own installer);
- statistics and the technical log filling up; every page in English and French, simple and advanced, at phone width;
- the route of messages (27 November 2026): the public list downloaded (38,573 relays kept), and a message that had crossed 14 relays found **relay by relay, 14 out of 14, 480 km** to the station; with 1-byte identifiers, a coherent chain without zigzags, marked *likely*; a message received live kept its path; the map background built in a few minutes on the Raspberry Pi; 34 routes opened at once, every map drawn, 532 town names, none cut at the edge.

**Tried on the real station on 30 November 2026** (MeshCore, T-Beam): the home page, *Messages*, *Around me* (the real radios heard), *Channels*, *Name and position*, *Range and network* (the recommended European setting and the maximum of 20 dBm read from the radio), *Backups* and *Back up now* (twice: the backup holds the channel, the 136 contacts and the identity); advanced mode turned on in Settings, its seven pages opened, then *Back to simple mode*; the new sign-in page. It found two faults, fixed the same day: the home page showed the date of the settings kept for a network switch instead of the last backup; and a late Bluetooth answer once put the *Public* channel in slot 36 too (a false duplicate) — the station now checks the slot number in each answer and asks again. **Not tried on the real station:** the pages under Meshtastic (the station is on MeshCore), writing a new name or range (it would show to everyone on the network), and links, colours, grey and *Hide* on real messages (none had arrived since the board was cleared); all of these passed the automatic checks in a browser.

**Not tested for lack of hardware:** installing an ESP32 board other than the station's (the T-Beam is deliberately refused by the Workshop), an RP2040 board, a MeshCore repeater or room server set up through its serial console, logging in to a MeshCore repeater and the *Radios waiting* list (no other MeshCore radio in range with the antenna indoors). **Not tested on purpose:** keeping the software of every board (about 830 MB per version), MQTT. *My boards* and `cartes.txt` were tested (a list saved and the download run; the file read with comments, blank lines and a wrong name), without adding boards to the test station.

A T-Echo plugged into the station by USB **with no program connected** does not acknowledge what it receives (seen in chapter 17): remote administration and requests to it then end in *no answer*. On its own battery, or with a program connected, it answers.

## Troubleshooting

| Problem | Check |
|---|---|
| *The radio must be turned on and connected* | Settings › Radio › *Turned on*, and the radio connected (the line under the title says *On*) |
| A setting was written but nothing changed | the radio restarts after a write: wait 30 seconds, the page reloads by itself |
| The radio did not come back after a setting | wait 3 minutes: the station puts back the previous settings by itself (the line under the title says so while it watches). Otherwise, *Backups › Put these settings back* |
| *No answer* to a request or a remote setting | is the radio on and in range? A T-Echo on USB with no program connected does not answer. Remote Meshtastic: is the station's key in its admin keys? Read the section again (less than 5 minutes before writing) |
| *Around me* is empty after switching network | normal: *Every setting › Announce now*, the radios in range answer |
| A plugged board is not recognised | *Recognise the plugged-in radios*; a charge-only cable shows nothing; try another USB port |
| *Software … absent from the station* in the Workshop | tick the board under *My boards*, then *Save and download* with internet |
| The Workshop waits for *hold BOOT* or *press reset twice* | do it: the line above the window says which; the station retries for 3 to 5 minutes |
| What the radio service did | `sudo journalctl -u prometheus-radio -n 50` (every Mesh order is logged) |

Next: what comes after is in the [Reference](REFERENCE.md#status-november-2026).
