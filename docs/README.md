# Prometheus Station — build guide

A step-by-step guide for people who have **never used Linux**. Every command is given in full, with what you should see.

Start here: **[0. Before you start](00-before-you-start.md)**

| | Step | Script |
|---|---|---|
| 0 | [Before you start](00-before-you-start.md) — what you need, how to read the guide | — |
| 1 | [Prepare the SD card](01-prepare-the-sd-card.md) | — |
| 2 | [First boot](02-first-boot.md) | — |
| 3 | [Base system](03-base-system.md) | `01-systeme.sh` |
| 4 | [Encyclopedias](04-encyclopedias.md) | `02-encyclopedies.sh` |
| 5 | [Web portal and Wi-Fi](05-portal-and-hotspot.md) | `03-wifi-accueil.sh` |
| 6 | [Remote access](06-remote-access.md) *(optional)* | `04-tailscale.sh` |
| 7 | [Automatic Wi-Fi](07-automatic-wifi.md) | `05-wifi-auto.sh` |
| 8 | [E-ink screen](08-eink-screen.md) *(optional)* | `06-ecran.sh` |
| 9 | [Power](09-power.md) | `07-energie.sh`, `12-batterie.sh` *(X728 battery board)* |
| 10 | [Security](10-security.md) | `08-securite.sh` |
| 11 | [Backup](11-backup.md) | `09-sauvegarde.sh` |
| 12 | [Using the station](12-using-the-station.md) | — |
| 13 | [The crisis test](13-crisis-test.md) | — |
| 14 | [Troubleshooting](14-troubleshooting.md) | — |

**Phase 2 — Long-range radio (Meshtastic and MeshCore)**

| | Step | Script |
|---|---|---|
| ★ | **[Radio for beginners](radio-for-beginners.md)** — never used a radio? Start here: what it does, the two networks, channels, your first message, the words you will meet | — |
| 15 | [Meshtastic radios](15-meshtastic-radios.md) — the T-Beam, the T-Echo, their buttons, settings and updates | `10-radio.sh` |
| 16 | [Radio and message board](16-radio-message-board.md) — the board on the air, both ways | — |
| 17 | [The Radio page](17-radio-page.md) — every channel, direct messages, settings, switching between Meshtastic and MeshCore, updating the radios | — |
| 18 | [The radio pages](18-mesh-section.md) — simple by default (messages, radios around, channels, name, range, backups); every setting, statistics, a workshop for any board and remote administration in advanced mode | — |

**Towards the case**

| | Step | Script |
|---|---|---|
| 19 | [A screen and a keyboard on the station](19-screen-and-keyboard.md) — the station's pages full screen, without a phone | `11-ecran-local.sh` |

How it works inside, and what comes next: **[Reference](REFERENCE.md)**. The hardware: **[HARDWARE.md](../HARDWARE.md)**.

## How this guide was written

The station was rebuilt from an empty card in October 2026. Every step was run on the real station, and every check shown is one that passed. What has **not** been tested is said so, where it matters.

Later, a ready-made card image may make all this unnecessary. For now, you build it yourself.

## Contributing

Found a mistake, built one, adapted it to another language? Open an issue or a pull request on [the repository](https://github.com/Guillain-RDCDE/Prometheus-Station).
