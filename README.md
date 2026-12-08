<div align="center">

![Prometheus Station — knowledge, even when everything goes dark](social-preview.png)

### 🔥 A lighthouse when everything burns

</div>

<!-- opening -->
> A battery-powered box that serves all of Wikipedia with no internet and no network at all.
>
> A Raspberry Pi with offline Wikipedia, medical and repair references, books and a message board, on its own Wi-Fi; a mesh radio carries the board over kilometres; solar power comes next; a build anyone can repeat.
>
> Designed for the day the infrastructure isn’t there. Part of the work of [Guillain d’Erceville](https://github.com/Guillain-RDCDE), forward deployed engineer.
<!-- opening -->

---

## The vision

When civilization's infrastructure collapses—whether by earthquake, war, censorship, or chaos—knowledge becomes the foundation for survival and rebuilding.

**Prometheus Station is a seed vault for human knowledge.**

A self-sufficient knowledge hub that works when the internet doesn't. When cell towers are rubble. When libraries are ash. When asking Google isn't an option.

This is more than emergency medicine. It's the collective wisdom needed to rebuild: how to purify water, grow food, generate power, treat illness, educate children, and maintain the thin veneer we call civilization.

**No internet. No monthly fees. No dependency on infrastructure that can fail.**

Just the accumulated knowledge of humanity, ready to restart civilization from scratch if needed.

---

## 📱 What it looks like

Join the open Wi-Fi with any phone: the home page opens by itself. No app, no account, no internet.

<table>
<tr>
<td align="center" valign="top"><img src="docs/images/home.png" width="200" alt="Home: emergency, encyclopedias, library, messages"><br><sub>Home: emergency, encyclopedias, library, messages</sub></td>
<td align="center" valign="top"><img src="docs/images/encyclopedias-search.png" width="200" alt="One search across every encyclopedia"><br><sub>One search across every encyclopedia</sub></td>
<td align="center" valign="top"><img src="docs/images/article.jpg" width="200" alt="An article, read offline"><br><sub>An article, read offline</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="docs/images/emergency.png" width="200" alt="Emergency: first aid in one tap"><br><sub>Emergency: first aid in one tap</sub></td>
<td align="center" valign="top"><img src="docs/images/library.png" width="200" alt="Library: books read in the browser"><br><sub>Library: books read in the browser</sub></td>
<td align="center" valign="top"><img src="docs/images/messages.png" width="200" alt="Message board"><br><sub>Message board</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="docs/images/find-loved-ones.png" width="200" alt="Find your loved ones"><br><sub>Find your loved ones</sub></td>
<td align="center" valign="top"><img src="docs/images/mutual-aid.png" width="200" alt="Mutual aid: needs and offers"><br><sub>Mutual aid: needs and offers</sub></td>
<td align="center" valign="top"><img src="docs/images/welcome-board.png" width="200" alt="Welcome board and rules"><br><sub>Welcome board and rules</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="docs/images/settings.png" width="200" alt="Settings, grouped and simple"><br><sub>Settings, grouped and simple</sub></td>
<td align="center" valign="top"><img src="docs/images/settings-announcement.png" width="200" alt="A scrolling announcement on every page"><br><sub>A scrolling announcement on every page</sub></td>
<td align="center" valign="top"><img src="docs/images/poster.png" width="200" alt="A poster to print, with the Wi-Fi QR code"><br><sub>A poster to print, with the Wi-Fi QR code</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="docs/images/mesh-node.png" width="200" alt="The radio pages: every radio around, what to ask it, its signal over a week"><br><sub>The radio pages: every radio around, what to ask it, its signal over a week</sub></td>
<td align="center" valign="top"><img src="docs/images/radio-techo-board-message.jpg" width="200" alt="A board message on a handheld Meshtastic radio"><br><sub>A board message on a handheld Meshtastic radio</sub></td>
<td align="center" valign="top"><img src="docs/images/radio-eink-message.png" width="200" alt="A radio message on the station's e-ink screen"><br><sub>A radio message on the station's e-ink screen</sub></td>
</tr>
</table>

<sub>Screenshots in English with sample data. Every page is available in French and English.</sub>

---

## 🛠️ Build your own

**[Step-by-step build guide](docs/README.md)** — written for people who have never used Linux: from an empty memory card to a working station, every command given in full, every check shown.

- **[Hardware](HARDWARE.md)** — what it is made of, why, and what it costs.
- **[Reference](docs/REFERENCE.md)** — what is inside, how it works, and the project status.

**Status (November 2026):** the knowledge station works and passed its crisis test (on battery, phone in airplane mode, no internet). **Phase 2 is well under way:** a LoRa radio puts the message board on the air, both ways, with handheld radios ([chapters 15 and 16](docs/15-meshtastic-radios.md)), and the keeper's Radio page switches it in one tap between the two big free mesh networks, **Meshtastic** and **MeshCore**, keeping each one's settings and identity ([chapter 17](docs/17-radio-page.md)). The **radio pages** make it a complete mesh-radio post, **simple by default** for people who never used a radio, with every setting, statistics, a workshop that installs any supported board without internet and remote administration in **advanced mode** ([chapter 18](docs/18-mesh-section.md)); never used a radio? **[Radio for beginners](docs/radio-for-beginners.md)** explains it in five minutes. **Since November 2026** the station lives in a small metal case with its own 18650 battery board: **about 9 h 30** on its cells, and it keeps the time without internet ([step 9](docs/09-power.md)). Range tests come next. Solar power and a rugged case follow.

## 🏥 Medical disclaimer

**Critical notice:**

Medical content provided by Prometheus Station is for **reference and educational purposes only**.

- ✅ Use for field reference when professional care unavailable
- ✅ Training and education for medics and first responders
- ✅ Emergency preparedness planning
- ❌ NOT for self-diagnosis or self-treatment
- ❌ NOT a replacement for qualified medical professionals

**In emergencies:** Seek professional medical help when available. This system is a lifeline when nothing else exists, not a replacement for proper medical care.

Medical content comes from MDWiki, WikEM and Wikipedia, through Kiwix. Verify critical information from multiple sources.

---

## 📜 License

**MIT License**

Copyright © 2025 Guillain d'Erceville

**What this means:**
- ✅ Use freely for any purpose
- ✅ Modify and adapt to your needs
- ✅ Deploy in disaster zones without asking
- ✅ Build commercial products (though why?)
- ✅ Share and distribute
- ❌ Don't blame me if it achieves sentience

**Special grant to humanitarian organizations:**

MSF, ICRC, Red Cross, and all humanitarian organizations: You have explicit permission to use, modify, and deploy this system **without attribution requirements**. Save lives first. Credit never.

---

## 🙏 Standing on shoulders of giants

**This exists because of:**

- **[Kiwix](https://www.kiwix.org)** - Making offline knowledge possible
- **[Meshtastic](https://meshtastic.org)** - Resilient mesh communication
- **[Raspberry Pi Foundation](https://www.raspberrypi.org)** - Accessible computing
- **Wikipedia contributors** - Humanity's knowledge, freely shared
- **MDWiki, WikEM, iFixit, Project Gutenberg** - Medicine, repairs and books, freely shared
- **Open-source community** - Collective brilliance
- **Emergency responders worldwide** - Inspiration and purpose

---

## 📞 Contact & community

- **GitHub:** [@Guillain-RDCDE](https://github.com/Guillain-RDCDE)
- **Issues:** [Report problems or suggest improvements](https://github.com/Guillain-RDCDE/Prometheus-Station/issues)

**If you build this, share your experience.** Every deployment teaches us something.

---

---

<p align="center">If this project is useful to you, you can buy me a coffee :)<br><br><a href="https://ko-fi.com/guillainrdcde"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support me on Ko-fi"></a></p>
