# Stupid Questions

If you're like me, you have too many LLM windows open. They're bloated too; they take a long time to load. Enter "Stupid Questions," an Alfred 6 workflow that gets an answer to your stupid question. Other than of course running through your chosen LLM (you'll use an API key for that), nothing is saved locally. My stupid questions are often "what is the name of the actor in that one space movie from the 90s" - questions I'd be embarrassed to remember that I asked. So, no logs.

In a spurt of nostalgia I decided to implement some winamp style skins for the window that homage various messaging apps (and tools) over the years. 

| | | |
|---|---|---|
| ![Messages](screenshots/messages.png) | ![AIM](screenshots/aim.png) | ![IRC](screenshots/irc.png) |
| ![BBS](screenshots/bbs.png) | ![WarGames](screenshots/wargames.png) | ![Nokia SMS](screenshots/nokia.png) |
| ![Neopets](screenshots/neopets.png) | ![RuneScape](screenshots/runescape.png) | |

## Install

1. Download `Stupid Questions.alfredworkflow` from the [latest release](https://github.com/johnbeeler/alfred-stupid-questions/releases/latest).
2. Double-click it.
3. Fill in the configuration (below).

It needs Alfred 6 with the Powerpack. The window is built with the Alfred UI toolkit.

## Setup

The workflow talks to any service with an OpenAI-style *chat completions* endpoint.

| Setting | What to enter |
|---|---|
| API Endpoint | The chat completions address, such as `https://api.openai.com/v1/chat/completions`, `https://api.anthropic.com/v1/chat/completions`, `https://openrouter.ai/api/v1/chat/completions`, or `http://localhost:11434/v1/chat/completions` for Ollama |
| API Key | Your key for that service. Leave it empty for local models |
| Model ID | The exact model name. A small, fast model suits this best |
| Keyword | `sq` by default |
| Theme | Any of the themes below, or *Random each time* |
| Sounds | Untick for silence |
| External | Open in its own window, or inside Alfred's |
| Auto-close | Minutes of no use before the window closes itself. 10 by default, 0 to keep it open |
| Instructions | The system prompt. The default asks for the shortest possible answer |
| Timeout | Seconds to wait before giving up |

## Use

- `sq why is the sky blue` and Return. The answer arrives as a message.
- Type in the field at the bottom for a follow-up. The conversation lasts until you close the window.
- The field holds about three lines. Return sends; ⌥Return or ⇧Return starts a new line.
- **⌘T** switches the open window to the next theme.
- **⌘⇧C** copies the last answer.

## Themes

| Kind | Themes |
|---|---|
| Bubbles | Messages, Neon, Rainbow, Skype, BlackBerry Messenger |
| Instant messengers | AIM, ICQ, MSN Messenger, Yahoo! Messenger, Google Talk, MySpace IM |
| Chat rooms and services | AOL Chat Room, IRC, BBS, Prodigy, CompuServe CB, Usenet, Omegle, The Palace, Comic Chat |
| Games | Battle.net, RuneScape, Neopets, Quake Console |
| Terminals | Unix talk, WarGames (WOPR), Alien (MU/TH/UR 6000), The Matrix, Text Adventure |
| Devices and oddities | Nokia SMS, Pager, Teletext, Clippy (Windows 95) |

WarGames, MU/TH/UR, The Matrix and CompuServe get a CRT treatment: scanlines, glow, flicker, and answers that appear one character at a time.

The pager shows only the newest message, on one scrolling line. That is the joke.

## Sounds

No sound files are included. A theme is silent unless it has sounds of its own. The one exception is Messages, which plays the send and receive sounds that already ship with macOS.

To give a theme sounds, open:

`~/Library/Application Support/Alfred/Workflow Data/com.stupidqs.alfredworkflow/sounds/`

There is one folder per theme (created the first time you ask a question). Put `send`, `receive` or `error` files in it, as wav, mp3, m4a, aiff or caf. They survive reinstalling the workflow.

### AIM and ICQ sounds

[`get-sounds.sh`](get-sounds.sh) downloads the classic AIM and ICQ send and receive sounds into the right folders for you. Run it in Terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/johnbeeler/alfred-stupid-questions/main/get-sounds.sh | bash
```

The sounds come from [AIM and ICQ Sounds for Pidgin](https://github.com/Xylemon/AIM-and-ICQ-Sounds-for-Pidgin), not from this project. They belong to their original owners and are for your own personal use. Any sounds you have already added are kept.

## Adding a theme

A theme is one entry in `THEMES` in [`src/answer.alfredui/scripts/lib.js`](src/answer.alfredui/scripts/lib.js) and one block of CSS in [`src/answer.alfredui/chat.css`](src/answer.alfredui/chat.css). The comments at the top of `THEMES` list the options. Add it to the Theme popup in `src/info.plist` too.

Run `./build.sh` to package `src/` into `Stupid Questions.alfredworkflow`.

## How it works

The chat is a web view inside an Alfred UI window. Scripts in `src/answer.alfredui/scripts/` send the question with `curl`, poll the streamed reply, and redraw the page when the answer is complete. The conversation lives in the workflow's cache folder and is wiped at each launch.

## Credits and disclaimers

- Based on [Brain Outsourcing](https://github.com/alfredapp/brain-outsourcing-workflow) by Vítor Galvão / Running with Crayons Ltd, used under the BSD 3-Clause licence. The icon is from that workflow.
- The themes are affectionate imitations made from colours, fonts and layout. They contain no original artwork, logos, fonts or sounds. All product names belong to their owners, and this project is not affiliated with or endorsed by any of them.
- The Quake console theme uses [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P), included under the SIL Open Font License.
- Built with [Claude Code](https://claude.com/claude-code).

## Licence

BSD 3-Clause. See [LICENSE](LICENSE).
