# Radio for beginners

*Never used a radio? Start here.* This page explains, in plain words, what the station's radio does and how to send your first message. You need no licence and no technical knowledge. The chapters that follow ([15](15-meshtastic-radios.md) to [18](18-mesh-section.md)) give every detail for those who want them.

## What it is

A small radio, about the size of a matchbox, is plugged into the station. It sends **short text messages**, without internet, without a phone network, over **several kilometres**.

The trick is that the radios **pass messages on for each other**. If your neighbour's radio can hear you, and someone further away can hear your neighbour, your message hops from one to the next. That is called a **mesh** network. The more radios there are around, the further a message goes: messages from more than 400 km away have reached the station this way, through 14 relays.

```
you ──── neighbour ──── hilltop relay ──── a town 30 km away
```

It is **free and legal** in Europe: these radios use a frequency band (868 MHz) open to everyone, with low power. The only rule is not to talk all the time: a radio may only transmit a small share of each hour. The station keeps an eye on that for you.

## Two networks: Meshtastic and MeshCore

There are two big free networks, and they **do not talk to each other**. Your radio has to be on the same one as the people you want to reach.

| | **Meshtastic** | **MeshCore** |
|---|---|---|
| Who uses it | the most widespread, many hikers and preppers | growing fast in France, with fixed relays on rooftops and hills |
| How messages travel | every radio passes messages on (up to 3 hops) | fixed **repeaters** pass messages on, handheld radios do not; messages go much further |
| Good for | a group that brings its own radios | reaching far, where repeaters exist |

The station can be on either. It switches in two taps and keeps the settings of both (Radio › *Range and network*). If you do not know: look at what people around you use. In much of western France today, that is MeshCore.

## Channels: who reads your message

A **channel** is like a group chat.

- The **public channel** is read by **everyone** on the same network in range. Anything you write there is public, like shouting in the street. Never put a name, an address or a phone number there.
- A **private channel** has a secret key: only the radios that have the key can read it. Share it with a **QR code** (Radio › *Channels*): the other person scans it with their radio's phone app.
- A **direct message** goes to one radio only, and only that radio can read it.

## Your first message

1. The radio is plugged into the station (see [chapter 15](15-meshtastic-radios.md)).
2. In **Settings › Station › Radio**, switch **Turned on**. After half a minute, the line shows the radio's name in green.
3. Tap **Open the radio**, then **Messages**.
4. Leave *To: everyone*, write a few words (*Hello from the station, can anyone hear me?*), tap **Send**.
5. Wait. Answers can take a minute: the network is slow on purpose, it trades speed for distance.

Messages that arrive show who sent them and when. A message that came through relays says *via N relays*. In Settings › Radio you can turn on a **coloured dot per sender**, **grey out** messages people send each other in public, and **hide** someone who writes too much (see [chapter 18](18-mesh-section.md#reading-a-busy-channel)).

## When nobody answers

- **Nobody in range.** Indoors, the radio hears much less. Put the station near a window, or higher up. A radio on a hill hears ten times further than one in a cellar.
- **Not the same network.** Meshtastic and MeshCore do not hear each other. Ask what the others use.
- **Not the same settings.** All radios of a network must use the same *range* (Radio › *Range and network*; Meshtastic calls it a *preset*, LongFast by default). Leave *Long* unless your group agreed on another one.
- **Radio › *Around me*** lists every radio the station has heard. If it is empty, the station hears nobody yet.

## Words you will meet

| Word | What it means |
|---|---|
| **Node** | any radio on the network |
| **Relay**, **hop** | a radio that passed your message on; *3 hops* = it went through 3 radios |
| **Repeater** | a fixed radio, often on a roof or a hill, that only passes messages on (MeshCore) |
| **Channel** | a group chat; public, or private with a key |
| **SNR** | how clearly the last radio was heard. Above 0 dB: clear. Below −10 dB: barely |
| **RSSI** | how strong the signal was. Closer to 0 is stronger (−60 dBm is very close, −120 dBm is the limit) |
| **LoRa** | the radio technique these networks use: very slow, very far, very little power |
| **868 MHz** | the frequency band open to everyone in Europe (915 MHz in America) |
| **Airtime** | the share of time your radio transmits; Europe allows only a small share of each hour |

## Going further

The station can do much more: change every setting of the radio, see statistics, install the software on other people's radios without internet, look after a repeater. All of this is in the radio's **advanced mode**, turned on in Settings › Radio ([chapter 18](18-mesh-section.md)). You never need it to send and read messages.
