// Shared by the other scripts, loaded with eval().
// Holds the themes and turns the conversation into the HTML page shown in
// the chat web view. Theme colours for the web page live in chat.css.
(function () {
  function envVar(varName) {
    return $.NSProcessInfo.processInfo.environment.objectForKey(varName).js
  }

  function readFile(path) {
    return $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, undefined).js
  }

  function writeFile(path, text) {
    $.NSFileManager.defaultManager.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(
      $(path).stringByDeletingLastPathComponent.js, true, undefined, undefined)

    $(text).writeToFileAtomicallyEncodingError(path, true, $.NSUTF8StringEncoding, undefined)
  }

  // ---------------------------------------------------------------- Themes
  //
  // style:   "bubbles" (speech bubbles) or "log" (lines of "name: text")
  // split:   two panes, your text on top and theirs below (Unix talk)
  // me/them: names shown in log themes. them(model) gets the Model ID.
  // title:   window title
  // banner:  strip above the chat (HTML, may use the model name)
  // intro:   system lines at the top of the chat
  // typing:  "dots", "text" or "cursor"
  // clock:   12 or 24 hour timestamps
  // window:  colours for the parts of the window outside the web page
  //          dark:   true, false, or null to follow the system
  //          bar:    title bar          barText: title colour
  //          bg:     behind the input   text:    typed text
  //          border: input outline      accent:  send button
  //          radius: input corner       mono:    monospaced input and title

  const xpBar = "#245edb"

  const THEMES = {
    messages: {
      style: "bubbles", typing: "dots", clock: 12,
      me: "You", them: model => model,
      title: model => model,
      window: {
        dark: null, bar: { light: "#ffffff88", dark: "#00000066" }, barText: "labelColor",
        bg: { light: "#ffffff", dark: "#1e1e1e" }, text: "labelColor", muted: "secondaryLabelColor",
        border: "separatorColor", accent: "systemBlueColor", radius: 17, mono: false
      }
    },

    neon: {
      style: "bubbles", typing: "dots", clock: 12,
      me: "You", them: model => model,
      title: model => `✦ ${model} ✦`,
      window: {
        dark: true, bar: "#0a0014", barText: "#ff4fd8",
        bg: "#0a0014", text: "#7df9ff", muted: "#b388ff",
        border: "#ff4fd8", accent: "#39ff14", radius: 17, mono: false
      }
    },

    rainbow: {
      style: "bubbles", typing: "dots", clock: 12,
      me: "You", them: model => model,
      title: model => `🌈 ${model}`,
      window: {
        dark: false, bar: "#fff4fb", barText: "#d6249f",
        bg: "#fffdf5", text: "#5b2a86", muted: "#b05cc5",
        border: "#ff8ad4", accent: "#ff5fa2", radius: 17, mono: false
      }
    },

    aim: {
      style: "log", typing: "text", clock: 12,
      me: "You", them: () => "SmarterChild",
      title: () => "SmarterChild - Instant Message",
      banner: () => "SmarterChild's Warning Level: 0%",
      window: {
        dark: false, bar: xpBar, barText: "#ffffff",
        bg: "#ece9d8", text: "#000000", muted: "#ffffffcc",
        border: "#7f9db9", accent: "#e8a200", radius: 2, mono: false, field: "#ffffff"
      }
    },

    icq: {
      style: "log", typing: "text", clock: 12,
      me: "You", them: model => model,
      title: model => `${model} - Message Session`,
      banner: model => `<span class="dot"></span>${model} <span class="dim">· Online · UIN 2001337</span>`,
      window: {
        dark: false, bar: xpBar, barText: "#ffffff",
        bg: "#d4d0c8", text: "#000000", muted: "#ffffffcc",
        border: "#808080", accent: "#2f9e2f", radius: 0, mono: false, field: "#ffffff"
      }
    },

    msn: {
      style: "log", typing: "text", clock: 12,
      me: "You", them: model => model,
      title: model => `${model} - Conversation`,
      banner: model => `<div class="to">To: <b>${model}</b></div><div class="tip">Never give out your password or credit card number in an instant message conversation.</div>`,
      window: {
        dark: false, bar: xpBar, barText: "#ffffff",
        bg: "#dfe8f6", text: "#000000", muted: "#ffffffcc",
        border: "#7b9ebd", accent: "#3a7bd5", radius: 3, mono: false, field: "#ffffff"
      }
    },

    bbm: {
      style: "bubbles", typing: "text", clock: 12,
      me: "You", them: model => model,
      title: model => model,
      banner: model => `<b>${model}</b><span class="dim">Available</span>`,
      window: {
        dark: true, bar: "#101214", barText: "#ffffff",
        bg: "#1c1f22", text: "#ffffff", muted: "#9aa3ab",
        border: "#4a5057", accent: "#35a7ff", radius: 4, mono: false
      }
    },

    myspace: {
      style: "log", typing: "text", clock: 12,
      me: "You", them: model => model,
      title: model => `MySpaceIM - ${model}`,
      banner: model => `<b>${model}</b> is in your extended network <span class="links">View Profile | Add to Friends | Block</span>`,
      window: {
        dark: false, bar: "#003399", barText: "#ffffff",
        bg: "#d5e8fb", text: "#000000", muted: "#ffffffcc",
        border: "#6698cb", accent: "#ff6600", radius: 2, mono: false, field: "#ffffff"
      }
    },

    irc: {
      style: "log", typing: "none", clock: 24,
      me: "you", them: model => model.replace(/[^A-Za-z0-9_\-\[\]|^]/g, "_"),
      title: () => "#stupid-questions",
      banner: () => "Topic: there are no stupid questions, only stupid answers",
      intro: model => ["* Now talking in #stupid-questions", `* ${model.replace(/[^A-Za-z0-9_\-\[\]|^]/g, "_")} sets mode: +v you`],
      window: {
        dark: false, bar: "#000080", barText: "#ffffff",
        bg: "#d4d0c8", text: "#000000", muted: "#ffffffcc",
        border: "#808080", accent: "#000080", radius: 0, mono: true, field: "#ffffff"
      }
    },

    bbs: {
      style: "log", typing: "cursor", clock: 24,
      me: "You", them: () => "SysOp",
      title: () => "STUPID QUESTIONS BBS · NODE 1",
      banner: () => "╔════════════════════════════════════╗\n║   STUPID QUESTIONS BBS  ·  NODE 1  ║\n╚════════════════════════════════════╝",
      intro: model => ["ATDT 555-0199", "CONNECT 14400/ARQ", `SysOp (${model}) has entered chat. Press ESC to hang up.`],
      window: {
        dark: true, bar: "#000000", barText: "#55ffff",
        bg: "#000000", text: "#55ff55", muted: "#00aa00",
        border: "#00aaaa", accent: "#ffff55", radius: 0, mono: true
      }
    },

    talk: {
      style: "log", split: true, typing: "cursor", clock: 24,
      me: "you", them: model => model,
      title: model => `talk ${model.replace(/\s+/g, "-")}@localhost`,
      intro: () => ["[Connection established]"],
      window: {
        dark: true, bar: "#000000", barText: "#33ff66",
        bg: "#000000", text: "#33ff66", muted: "#1f9940",
        border: "#1f9940", accent: "#33ff66", radius: 0, mono: true
      }
    },

    yahoo: {
      style: "log", typing: "text", clock: 12,
      me: "You", them: model => model,
      title: model => `${model} - Instant Message`,
      banner: model => `<b>${model}</b> <span class="dim">is available</span>`,
      intro: () => ["BUZZ!!!"],
      window: {
        dark: false, bar: "#5f0f9c", barText: "#ffffff",
        bg: "#ece6f5", text: "#000000", muted: "#ffffffcc",
        border: "#9b7fc4", accent: "#f7b500", radius: 3, mono: false, field: "#ffffff"
      }
    },

    aol: {
      style: "log", typing: "none", clock: 12,
      me: "You", them: model => model,
      title: () => "Stupid Questions - Chat Room",
      banner: () => "People Here: 2",
      intro: model => ['*** You are in "Stupid Questions". ***', `OnlineHost: ${model} has entered the room.`],
      window: {
        dark: false, bar: "#000080", barText: "#ffffff",
        bg: "#c0c0c0", text: "#000000", muted: "#ffffffcc",
        border: "#000000", accent: "#000080", radius: 0, mono: false, field: "#ffffff"
      }
    },

    gtalk: {
      style: "log", typing: "text", clock: 12,
      me: "me", them: model => model,
      title: model => model,
      banner: model => `<span class="dot"></span>${model}`,
      outro: timestamp => `Sent at ${clock(timestamp, 12)} on ${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date(timestamp).getDay()]}`,
      window: {
        dark: false, bar: "#c3d9ff", barText: "#1f3d7a",
        bg: "#ffffff", text: "#000000", muted: "#1f3d7a99",
        border: "#a7c0ea", accent: "#3b6fd1", radius: 2, mono: false
      }
    },

    skype: {
      style: "bubbles", typing: "dots", clock: 12,
      me: "You", them: model => model,
      title: model => model,
      banner: model => `<b>${model}</b><span class="dim">Online</span>`,
      window: {
        dark: false, bar: "#00aff0", barText: "#ffffff",
        bg: "#ffffff", text: "#000000", muted: "#ffffffcc",
        border: "#9bdcf5", accent: "#00aff0", radius: 17, mono: false
      }
    },

    nokia: {
      style: "log", typing: "text", clock: 24,
      me: "You", them: model => model,
      title: () => "Messages · Inbox",
      banner: () => "<span>▂▄▆█</span><span>Inbox</span><span>▮▮▮▯</span>",
      window: {
        dark: false, bar: "#2c3829", barText: "#c7f0d8",
        bg: "#43523d", text: "#2c3829", muted: "#c7f0d8aa",
        border: "#2c3829", accent: "#c7f0d8", radius: 6, mono: true, field: "#c7f0d8"
      }
    },

    // crt:      scanlines, glow, flicker and a darkened tube edge
    // teletype: answers are plain text, and the newest one appears a character
    //           at a time with a phosphor flash
    // prompt:   placeholder for the input field

    wargames: {
      style: "log", typing: "cursor", clock: 24, crt: true, teletype: true, prompt: "> _",
      me: "You", them: () => "WOPR",
      title: () => "WOPR",
      intro: () => ["LOGON: Joshua", "GREETINGS PROFESSOR FALKEN.", "SHALL WE ASK A STUPID QUESTION?"],
      window: {
        dark: true, bar: "#000000", barText: "#a8d8ff",
        bg: "#000000", text: "#a8d8ff", muted: "#5f87a8",
        border: "#5f87a8", accent: "#a8d8ff", radius: 0, mono: true
      }
    },

    mother: {
      style: "log", typing: "cursor", clock: 24, crt: true, teletype: true, prompt: "ENTER INQUIRY",
      me: "You", them: () => "MU/TH/UR",
      title: () => "MU/TH/UR 6000",
      banner: () => "<span>MU/TH/UR 6000</span><span>INTERFACE 2037</span>",
      intro: () => ["INTERFACE 2037 READY FOR INQUIRY"],
      window: {
        dark: true, bar: "#000000", barText: "#7dff9a",
        bg: "#000000", text: "#7dff9a", muted: "#3f9955",
        border: "#3f9955", accent: "#7dff9a", radius: 0, mono: true
      }
    },

    // backdrop: HTML drawn behind the chat      footer: strip below the chat
    // teletype: "plain" gives plain-text answers without the typing animation

    matrix: {
      style: "log", typing: "cursor", clock: 24, crt: true, teletype: true, prompt: "> _",
      me: "Neo", them: () => "Matrix",
      title: () => "The Matrix",
      intro: () => ["Wake up, Neo...", "The Matrix has you...", "Follow the white rabbit."],
      // Columns of falling glyphs, each with its own speed and head start
      backdrop: () => {
        const glyphs = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789"
        const random = limit => Math.floor(Math.random() * limit)
        const column = index => {
          const text = Array.from({ length: 14 + random(14) }, () => glyphs[random(glyphs.length)]).join("")
          return `<i style="left:${index * 5.5 + random(3)}%;animation-duration:${6 + random(9)}s;animation-delay:-${random(12)}s">${text}</i>`
        }

        return `<div class="rain">${Array.from({ length: 18 }, (unused, index) => column(index)).join("")}</div>`
      },
      window: {
        dark: true, bar: "#000000", barText: "#00ff41",
        bg: "#000000", text: "#00ff41", muted: "#008f11",
        border: "#008f11", accent: "#00ff41", radius: 0, mono: true
      }
    },

    clippy: {
      style: "bubbles", typing: "text", clock: 12,
      me: "You", them: () => "Clippy",
      title: () => "Office Assistant",
      intro: () => ["It looks like you're asking a stupid question. Would you like help?"],
      window: {
        dark: false, bar: "#000080", barText: "#ffffff",
        bg: "#c0c0c0", text: "#000000", muted: "#ffffffcc",
        border: "#000000", accent: "#000080", radius: 0, mono: false, field: "#ffffff"
      }
    },

    zork: {
      style: "log", typing: "cursor", clock: 24, teletype: "plain", prompt: ">",
      me: "You", them: () => "Narrator",
      title: () => "STUPID QUESTIONS I",
      banner: (model, messages) => {
        const answers = messages.filter(message => message.role === "assistant").length
        const moves = messages.filter(message => message.role === "user").length
        return `<span>West of Answer</span><span>Score: ${answers * 5}&nbsp;&nbsp;Moves: ${moves}</span>`
      },
      intro: () => [
        "STUPID QUESTIONS I: The Great Underground Answer",
        "Release 1 / Serial number 261119",
        "",
        "You are standing in an open field west of a white house, holding a stupid question. There is a small oracle here."
      ],
      window: {
        dark: true, bar: "#000000", barText: "#c0c0c0",
        bg: "#000000", text: "#c0c0c0", muted: "#808080",
        border: "#808080", accent: "#c0c0c0", radius: 0, mono: true
      }
    },

    teletext: {
      style: "log", typing: "cursor", clock: 24, teletype: "plain", prompt: "Stupid Question",
      me: "You", them: model => model,
      title: () => "P100 STUPIDFAX",
      banner: () => {
        const now = new Date()
        const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][now.getDay()]
        const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][now.getMonth()]
        return `<div class="hdr"><span>P100</span><span class="y">STUPIDFAX 100</span><span>${day} ${now.getDate()} ${month}</span><span class="y">${clock(now.getTime(), 24)}</span></div><div class="title">STUPID QUESTIONS</div>`
      },
      footer: () => '<span class="r">Ask</span><span class="g">Answer</span><span class="y">Weather</span><span class="c">Sport</span>',
      window: {
        dark: true, bar: "#000000", barText: "#ffff00",
        bg: "#000000", text: "#00ffff", muted: "#ffffff99",
        border: "#0000ff", accent: "#ff0000", radius: 0, mono: true
      }
    },

    prodigy: {
      style: "log", typing: "text", clock: 12,
      me: "YOU", them: model => model.toUpperCase(),
      title: () => "Bulletin Board",
      banner: () => '<div class="logo">STUPID QUESTIONS</div><div class="sub">BULLETIN BOARD · TOPIC: ANYTHING AT ALL</div>',
      footer: () => '<div class="ad">ADVERTISEMENT · Tired of stupid answers? Ask smarter questions! <b>[LOOK]</b></div><div class="cmd"><span>NEXT</span><span>BACK</span><span>JUMP</span><span>MENU</span><span>EXIT</span></div>',
      window: {
        dark: true, bar: "#000000", barText: "#ffff55",
        bg: "#0000a8", text: "#ffffff", muted: "#55ffff",
        border: "#55ffff", accent: "#ffff55", radius: 0, mono: false
      }
    },

    compuserve: {
      style: "log", typing: "cursor", clock: 24, crt: true, teletype: true, prompt: "!",
      me: "You", them: model => model,
      title: () => "CB Simulator",
      banner: () => "<span>CompuServe Information Service</span><span>CB-17</span>",
      intro: model => ["CB Simulator  Band A", "Welcome to channel 17. 2 users tuned in.", `(17,${model}) is listening. User ID 70001,1337`],
      window: {
        dark: true, bar: "#000000", barText: "#ffb000",
        bg: "#000000", text: "#ffb000", muted: "#a87400",
        border: "#a87400", accent: "#ffb000", radius: 0, mono: true
      }
    },

    // ImagiNation Network (earlier The Sierra Network): a purple lobby with name
    // buttons along the top, a portrait panel and button stack on the right,
    // and a grey chat box
    tsn: {
      style: "log", typing: "text", clock: 12,
      me: "You", them: model => model,
      title: () => "The Stupid Question Inn",
      banner: model => `<span>You</span><span class="sel">${model}</span><span class="count">웃= 2</span>`,
      footer: model => [
        '<div class="portrait">🧙</div>',
        `<div class="info"><b>${model}</b><br>Oracle<br>Lv 71 Wizard<br>Harmony</div>`,
        '<div class="btn">POSTS</div><div class="btn">SORT</div><div class="btn">SHOW SORT</div><div class="btn">OPTIONS</div><div class="btn">MAIN GATE</div>'
      ].join(""),
      intro: () => ["Welcome to The Stupid Question Inn."],
      window: {
        dark: false, bar: "#6a4ab0", barText: "#ffffff",
        bg: "#9a78d0", text: "#000000", muted: "#ffffffcc",
        border: "#3c2870", accent: "#3c2870", radius: 0, mono: false, field: "#c8c0c8"
      }
    },

    neopets: {
      style: "log", typing: "text", clock: 12,
      me: "you", them: model => model.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
      title: () => "Neoboards » Stupid Questions",
      banner: () => '<span><b>Neoboards</b> » Help » <u>Stupid Questions</u></span><span>NP: <b>1,337</b></span>',
      intro: () => ["Something has happened! You found a stupid question lying on the ground!"],
      window: {
        dark: false, bar: "#ffcc00", barText: "#000000",
        bg: "#ffffff", text: "#000000", muted: "#00000099",
        border: "#3366cc", accent: "#3366cc", radius: 3, mono: false
      }
    },

    runescape: {
      style: "log", typing: "none", clock: 12,
      me: "You", them: model => model,
      title: () => "Stupid Questions - World 301",
      // The game view above the chat box, with the last thing said floating overhead
      banner: (model, messages) => `<span>${messages.length > 0 ? escapeHtml(messages[messages.length - 1].content.replace(/[*_`#]/g, "").split("\n")[0].slice(0, 60)) : "Buying answers 10gp"}</span>`,
      footer: () => ["All", "Game", "Public", "Private", "Clan", "Trade"].map(tab => `<span>${tab}<b>On</b></span>`).join(""),
      intro: () => ["Welcome to Stupid Questions."],
      outro: (timestamp, messages) => {
        const level = messages.filter(message => message.role === "assistant").length + 1
        return `Congratulations, you just advanced a Curiosity level. Your Curiosity level is now ${level}.`
      },
      window: {
        dark: false, bar: "#3e3529", barText: "#ffff00",
        bg: "#c8b89a", text: "#000000", muted: "#ffff00aa",
        border: "#3e3529", accent: "#3e3529", radius: 0, mono: false
      }
    },

    pager: {
      style: "log", typing: "none", clock: 24,
      me: "You", them: model => model,
      title: () => "1 NEW PAGE",
      banner: () => "<span>◉ BEEPER 2000</span><span>ALPHANUMERIC</span>",
      window: {
        dark: true, bar: "#161616", barText: "#c8c8c8",
        bg: "#1f1f1f", text: "#d7e0c5", muted: "#8a8a8a",
        border: "#555555", accent: "#ff3b30", radius: 4, mono: true
      }
    }
  }

  const themeIds = Object.keys(THEMES)
  const themeFile = () => `${envVar("alfred_workflow_cache")}/theme.txt`
  const modelName = () => envVar("model_id") || "them"

  // The theme of the open window. Chosen at launch, changed by cycle-theme.
  function currentThemeId() {
    const saved = (readFile(themeFile()) || "").trim()
    return THEMES[saved] ? saved : "messages"
  }

  // requested: a theme id, "random", or "next"
  function setTheme(requested) {
    let id = requested

    if (requested === "random") id = themeIds[Math.floor(Math.random() * themeIds.length)]
    if (requested === "next") id = themeIds[(themeIds.indexOf(currentThemeId()) + 1) % themeIds.length]
    if (!THEMES[id]) id = "messages"

    writeFile(themeFile(), id)
    return id
  }

  // Updates for the native parts of the window, keyed by component id
  function windowUpdate() {
    const theme = THEMES[currentThemeId()]
    const colours = theme.window
    const font = size => ({ size: size, monospaced: colours.mono, weight: colours.mono ? "regular" : "semibold" })

    return {
      rootView: {
        background: colours.bar,
        appearance: colours.dark === null ? "inherit" : (colours.dark ? "dark" : "light")
      },
      headerLabel: { text: theme.title(modelName()), colour: colours.barText, font: font(13) },
      dividerView: { background: colours.border },
      bodyView: { background: colours.bg },
      composerView: { background: colours.bg },
      pillView: {
        background: colours.field || null,
        cornerradius: colours.radius,
        border: { width: 1, colour: colours.border }
      },
      promptField: {
        colour: colours.text,
        font: { size: 14, monospaced: colours.mono },
        placeholder: theme.prompt || (theme.split || currentThemeId() === "bbs" ? "> _" : "Stupid Question")
      },
      submitPromptButton: { contenttintcolour: colours.accent },
      copyButton: { contenttintcolour: colours.muted },
      themeButton: { contenttintcolour: colours.muted }
    }
  }

  // ----------------------------------------------------------------- Sounds
  //
  // A theme only makes noise when it has real sounds of its own. Drop
  // send.wav, receive.wav or error.wav (or .mp3 .m4a .aiff .caf) into
  //   <workflow data folder>/sounds/<theme id>/
  // The one built-in exception is Messages, whose actual send and receive
  // sounds already ship with macOS. Everything else stays silent.

  const BUILT_IN = {
    messages: {
      send: "/System/Library/PrivateFrameworks/IMDaemonCore.framework/Versions/A/Resources/Sent Message.aiff",
      receive: "/System/Library/PrivateFrameworks/ToneLibrary.framework/Versions/A/Resources/AlertTones/ReceivedMessage.caf"
    }
  }

  const soundTypes = ["wav", "mp3", "m4a", "aiff", "aif", "caf"]
  const soundsFolder = () => `${envVar("alfred_workflow_data")}/sounds`
  const fileExists = path => $.NSFileManager.defaultManager.fileExistsAtPath(path)

  // event: "send", "receive" or "error". Returns a `sound` action, or undefined for silence.
  function soundFor(event) {
    if (["0", "false"].includes(String(envVar("play_sounds")).toLowerCase())) return undefined // Sounds unticked in the configuration

    const themeId = currentThemeId()

    for (const type of soundTypes) {
      const custom = `${soundsFolder()}/${themeId}/${event}.${type}`
      if (fileExists(custom)) return { src: custom }
    }

    const builtIn = (BUILT_IN[themeId] || {})[event]

    return builtIn && fileExists(builtIn) ? { src: builtIn } : undefined
  }

  // Makes one folder per theme so there is an obvious place to drop sound files
  function prepareSoundsFolder() {
    const readme = `${soundsFolder()}/README.txt`
    if (fileExists(readme)) return

    for (const id of themeIds) {
      $.NSFileManager.defaultManager.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(
        `${soundsFolder()}/${id}`, true, undefined, undefined)
    }

    writeFile(readme, [
      "Stupid Questions: custom sounds",
      "",
      "Each folder here is a theme. Put up to three files in a theme's folder:",
      "",
      "  send.wav      played when your question is sent",
      "  receive.wav   played when the answer arrives",
      "  error.wav     played when the question could not be delivered",
      "",
      `Any of these formats work: ${soundTypes.join(", ")}.`,
      "A theme without its own files is silent.",
      ""
    ].join("\n"))
  }

  // Combines two { id: properties } maps without losing either side's keys
  function mergeIds(first, second) {
    const merged = Object.assign({}, first)
    for (const id of Object.keys(second)) merged[id] = Object.assign({}, merged[id], second[id])
    return merged
  }

  // --------------------------------------------------------------- Markdown

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
  }

  // Bold, italic, inline code and links. Everything else is escaped.
  function inlineMarkdown(text) {
    const codeSpans = []

    return escapeHtml(text.replace(/`([^`\n]+)`/g, (match, code) => {
      codeSpans.push(code)
      return `\u0000${codeSpans.length - 1}\u0000`
    }))
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/__([^_]+)__/g, "<strong>$1</strong>")
      .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?![*\w])/g, "$1<em>$2</em>")
      .replace(/(^|[^_\w])_([^_\s][^_]*)_(?![_\w])/g, "$1<em>$2</em>")
      .replace(/\u0000(\d+)\u0000/g, (match, index) => `<code>${escapeHtml(codeSpans[index])}</code>`)
  }

  // A small markdown subset: paragraphs, lists, headings and code blocks
  function markdownToHtml(markdown) {
    const html = []
    let paragraph = []
    let list = null // { tag, items }
    let fence = null // lines of an open code block

    const flushParagraph = () => {
      if (paragraph.length > 0) html.push(`<p>${paragraph.map(inlineMarkdown).join("<br>")}</p>`)
      paragraph = []
    }

    const flushList = () => {
      if (list) html.push(`<${list.tag}>${list.items.map(item => `<li>${inlineMarkdown(item)}</li>`).join("")}</${list.tag}>`)
      list = null
    }

    for (const line of markdown.replace(/\r/g, "").split("\n")) {
      if (fence) {
        if (/^\s*```/.test(line)) {
          html.push(`<pre><code>${escapeHtml(fence.join("\n"))}</code></pre>`)
          fence = null
        } else fence.push(line)
        continue
      }

      if (/^\s*```/.test(line)) { flushParagraph(); flushList(); fence = []; continue }

      const heading = line.match(/^\s*#{1,6}\s+(.*)$/)
      const item = line.match(/^\s*(?:([-*+])|(\d+)[.)])\s+(.*)$/)

      if (line.trim().length === 0) { flushParagraph(); flushList() }
      else if (heading) { flushParagraph(); flushList(); html.push(`<p><strong>${inlineMarkdown(heading[1])}</strong></p>`) }
      else if (item) {
        flushParagraph()
        const tag = item[1] ? "ul" : "ol"
        if (list && list.tag !== tag) flushList()
        if (!list) list = { tag: tag, items: [] }
        list.items.push(item[3])
      }
      else { flushList(); paragraph.push(line.replace(/^\s*>\s?/, "")) }
    }

    if (fence) html.push(`<pre><code>${escapeHtml(fence.join("\n"))}</code></pre>`) // Unclosed code block
    flushParagraph()
    flushList()

    return html.join("")
  }

  // Plain text for terminal themes. When animated, every character gets its
  // own position (--i) so chat.css can switch them on one after another.
  function teletypeHtml(markdown, animate) {
    // A terminal has no bold or links, so the markdown markers come off
    const text = markdown
      .replace(/^\s*```.*$/gm, "")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1 ($2)")
      .replace(/\*\*|__|`/g, "")
      .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?![*\w])/g, "$1$2")
      .replace(/^\s*#{1,6}\s+/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim()

    if (!animate) return `<p>${escapeHtml(text).replace(/\n/g, "<br>")}</p>`

    const characters = Array.from(text)
    const step = Math.min(28, 6000 / Math.max(characters.length, 1)) // Whole answer in six seconds at most

    const spans = characters.map((character, index) => {
      if (character === "\n") return "<br>"
      if (character === " ") return " "
      return `<span style="--i:${index}">${escapeHtml(character)}</span>`
    })

    return `<p class="teletype" style="--step:${step.toFixed(1)}ms">${spans.join("")}</p>`
  }

  // ------------------------------------------------------------------- Page

  function clock(timestamp, hours) {
    if (!timestamp) return ""

    const date = new Date(timestamp)
    const minutes = date.getMinutes().toString().padStart(2, "0")

    if (hours === 24) return `${date.getHours().toString().padStart(2, "0")}:${minutes}`
    return `${date.getHours() % 12 || 12}:${minutes} ${date.getHours() < 12 ? "AM" : "PM"}`
  }

  // messages: the conversation, including a question still waiting for its answer
  // options.typing: show that the answer is being written
  // options.failed: mark the last question as not delivered
  // options.note: small line at the end, such as an error message
  function renderPage(messages, options) {
    options = options || {}

    const themeId = currentThemeId()
    const theme = THEMES[themeId]
    const model = escapeHtml(modelName())
    const names = { user: escapeHtml(theme.me), assistant: escapeHtml(theme.them(modelName())) }
    const css = readFile("chat.css") || ""

    const meta = (role, timestamp) =>
      `<span class="meta"><span class="time">${clock(timestamp, theme.clock)}</span> <span class="who">${names[role]}</span></span>`

    const row = (message, index) => {
      const mine = message.role === "user"
      const last = index === messages.length - 1
      const classes = ["msg", mine ? "me" : "them", last ? "new" : "", mine && last ? "pending" : "", message.content.length <= 28 ? "short" : ""].join(" ")
      const body = mine
        ? `<p>${escapeHtml(message.content).replace(/\n/g, "<br>")}</p>`
        : (theme.teletype ? teletypeHtml(message.content, last && theme.teletype !== "plain") : markdownToHtml(message.content))

      // data-i (first letter of the name) and --len (message length) are hooks for chat.css
      const hooks = `data-i="${names[message.role].charAt(0).toUpperCase()}" style="--len:${message.content.length}"`

      return `<div class="${classes}" ${hooks}>${meta(message.role, message.time)} <div class="bubble">${body}</div></div>`
    }

    const typing = {
      dots: '<div class="msg them new"><div class="bubble typing"><span></span><span></span><span></span></div></div>',
      text: `<div class="typingline">${names.assistant} is typing a message…</div>`,
      cursor: `<div class="msg them">${meta("assistant", Date.now())} <div class="bubble"><span class="cursor"></span></div></div>`,
      none: ""
    }[theme.typing]

    const intro = (theme.intro ? theme.intro(modelName()) : []).map(line => `<div class="sys">${escapeHtml(line)}</div>`)
    const lastTime = messages.length > 0 ? messages[messages.length - 1].time : undefined
    const outro = theme.outro && lastTime && !options.typing ? `<div class="sys outro">${escapeHtml(theme.outro(lastTime, messages))}</div>` : ""
    const failed = options.failed ? '<div class="status failed">Not Delivered</div>' : ""
    const note = options.note ? `<div class="note">${escapeHtml(options.note)}</div>` : ""

    const pane = rows => `<div class="scroll"><div class="chat">${rows.join("")}</div></div>`
    let body

    if (theme.split) {
      // Your side on top, theirs below, each scrolling on its own
      const mine = messages.map((message, index) => message.role === "user" ? row(message, index) : "")
      const theirs = messages.map((message, index) => message.role === "user" ? "" : row(message, index))

      body = [
        pane(intro.concat(mine, failed)),
        `<div class="divider"><span>${names.assistant}</span></div>`,
        pane(theirs.concat(options.typing ? typing : "", note))
      ].join("")
    } else {
      const banner = theme.banner ? `<div id="banner">${theme.banner(model, messages)}</div>` : ""
      const rows = intro.concat(messages.map(row), options.typing ? typing : "", outro, failed, note)

      const backdrop = theme.backdrop ? theme.backdrop() : ""
      const footer = theme.footer ? `<div id="footer">${theme.footer(model, messages)}</div>` : ""

      body = backdrop + banner + pane(rows) + footer
    }

    return [
      '<!doctype html><html><head><meta charset="utf-8">',
      `<style>${css}</style></head>`,
      `<body class="t-${themeId} style-${theme.style}${theme.split ? " split" : ""}${theme.crt ? " crt" : ""}">${body}</body></html>`
    ].join("")
  }

  return {
    renderPage: renderPage,
    windowUpdate: windowUpdate,
    mergeIds: mergeIds,
    setTheme: setTheme,
    soundFor: soundFor,
    prepareSoundsFolder: prepareSoundsFolder,
    currentThemeId: currentThemeId,
    themeIds: themeIds
  }
})()
