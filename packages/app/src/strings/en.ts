/**
 * All Ply64 user-facing strings live here, in English.
 * Never hard-code user-visible text in components.
 */
export const en = {
  appName: "Ply64",
  tagline: "Free chess for Windows and the web.",
  documentTitleSuffix: "Ply64",

  nav: {
    label: "Main navigation",
    home: "Home",
    openMenu: "Open navigation",
    collapseSidebar: "Collapse sidebar",
    expandSidebar: "Expand sidebar",
    bottomLabel: "Primary sections",
    play: "Play",
    puzzles: "Puzzles",
    learn: "Learn",
    friends: "Friends",
    analysis: "Analysis",
    profile: "Profile",
    settings: "Settings",
  },

  a11y: {
    skipToContent: "Skip to main content",
    mainContent: "Main content",
  },

  titleBar: {
    minimize: "Minimize",
    maximize: "Maximize",
    restore: "Restore",
    close: "Close",
  },

  pages: {
    home: {
      title: "Home",
      subtitle: "Your next game starts here.",
    },
    play: {
      title: "Play",
      subtitle: "Pick a time control and start a game.",
    },
    local: {
      title: "Local game",
      subtitle: "Two players, one board, on this device.",
    },
    bots: {
      title: "Play a bot",
      subtitle: "Choose a bot, your colour and a time control. Bot games work offline.",
    },
    puzzles: {
      title: "Puzzles",
      subtitle: "Train your tactics with short, sharp positions.",
    },
    learn: {
      title: "Learn",
      subtitle: "Interactive lessons from the first move to checkmate.",
    },
    friends: {
      title: "Friends",
      subtitle: "Find friends, send challenges and play private duels.",
    },
    analysis: {
      title: "Analysis",
      subtitle: "Review your games move by move.",
    },
    profile: {
      title: "Profile",
      subtitle: "Your ratings, history and achievements.",
    },
    settings: {
      title: "Settings",
      subtitle: "Change how Ply64 looks and behaves.",
    },
    notFound: {
      title: "Page not found",
      description: "This page does not exist. Use the menu to go back.",
      action: "Go to Home",
    },
  },

  home: {
    playCard: {
      title: "Play chess",
      description: "Choose a time control and jump straight into a game.",
      action: "Play",
      timeControlLabel: "Quick time controls",
    },
    dailyPuzzle: {
      title: "Daily puzzle",
      description: "A new tactic every day.",
      empty: "The daily puzzle arrives with the puzzle update.",
    },
    friendsOnline: {
      title: "Friends online",
      empty: "No friends yet. Add a friend to see who is online.",
      action: "Open Friends",
    },
    streak: {
      title: "Streak",
      value: "0 days",
      description: "Play a game or solve a puzzle to start a streak.",
    },
  },

  play: {
    tabsLabel: "Play modes",
    tabs: {
      online: "Online",
      bots: "Bots",
      friend: "Friend",
    },
    timeControlsLabel: "Time controls",
    groups: {
      bullet: "Bullet",
      blitz: "Blitz",
      rapid: "Rapid",
      daily: "Daily",
    },
    findMatch: "Find match",
    onlineNote: "Online play arrives in a later update. Clicks do nothing yet.",
    botsTitle: "Play against a bot",
    botsDescription: "20 bots in five levels, from first steps to full engine strength. No account needed.",
    botsAction: "Choose a bot",
    friendTitle: "Play a friend",
    friendDescription: "Private duels with friends will arrive with the friends update.",
    localTitle: "Play on this device",
    localDescription: "Two players, one board. Works offline, no account needed.",
    localAction: "Play locally",
  },

  board: {
    label: "Chess board",
    themes: {
      classic: "Classic Green",
      wood: "Wood",
      blue: "Blue",
      gray: "Gray",
      rose: "Rose",
      contrast: "High Contrast",
    },
    pieceSets: {
      classic: "Classic",
      bold: "Bold",
      flat: "Flat",
    },
    effects: {
      high: "High",
      medium: "Medium",
      low: "Low",
    },
    animation: {
      off: "Off",
      fast: "Fast",
      normal: "Normal",
      slow: "Slow",
    },
    moveInput: {
      both: "Drag or click",
      drag: "Drag only",
      click: "Click only",
    },
    promotion: {
      title: "Choose a piece",
      queen: "Promote to queen",
      rook: "Promote to rook",
      bishop: "Promote to bishop",
      knight: "Promote to knight",
    },
    themeLabel: "Board theme",
    pieceSetLabel: "Piece set",
    coordinatesLabel: "Coordinates",
    coordinatesDescription: "Show file and rank labels on the board.",
    moveInputLabel: "Move input",
    moveInputDescription: "How you move pieces on the board.",
    animationLabel: "Animation speed",
    autoQueenLabel: "Auto-queen",
    autoQueenDescription: "Promote to a queen without asking.",
    confirmResignLabel: "Confirm resign",
    confirmResignDescription: "Ask before you resign a game.",
    highlightLabel: "Highlight last move",
    highlightDescription: "Mark the squares of the last move.",
    effectsLabel: "Effects quality",
    effectsDescription: "Low turns off particles and drag shadows for slower PCs.",
    lowFpsSuggestion:
      "The board is running below 50 fps. Try Effects quality: Low in Settings, Board & Pieces.",
  },

  sound: {
    enabledLabel: "Sound effects",
    enabledDescription: "Play sounds during games.",
    volumeLabel: "Volume",
    volumeValue: (percent: number) => `${percent}%`,
  },

  game: {
    setupTitle: "Start a local game",
    setupDescription: "Choose a time control, then pass the device between players.",
    start: "Start game",
    white: "White",
    black: "Black",
    toMoveWhite: "White to move",
    toMoveBlack: "Black to move",
    check: "Check",
    whiteClock: "White clock",
    blackClock: "Black clock",
    moveList: "Moves",
    noMoves: "No moves yet.",
    moveNumber: "Move number",
    flip: "Flip board",
    takeback: "Take back",
    resign: "Resign",
    draw: "Draw",
    newGame: "New game",
    changeTimeControl: "Change time control",
    untimed: "No clock",
    resignConfirmTitle: "Resign the game?",
    resignConfirmBody: "The other player wins. You cannot undo this.",
    resignConfirmAction: "Resign",
    cancel: "Cancel",
    results: {
      checkmateWhite: "Checkmate. White wins.",
      checkmateBlack: "Checkmate. Black wins.",
      stalemate: "Draw by stalemate.",
      threefold: "Draw by threefold repetition.",
      fiftyMove: "Draw by the fifty-move rule.",
      insufficient: "Draw by insufficient material.",
      agreedDraw: "Draw by agreement.",
      resignWhite: "White resigned. Black wins.",
      resignBlack: "Black resigned. White wins.",
      timeoutWhite: "White ran out of time. Black wins.",
      timeoutBlack: "Black ran out of time. White wins.",
    },
  },

  bots: {
    levelsLabel: "Bot levels",
    levelName: (level: number, name: string) => `Level ${level} · ${name}`,
    ratingRange: (min: number, max: number) => `Approx. rating ${min}-${max}`,
    approxRating: (rating: number) => `Approx. ${rating}`,
    chooseTitle: "Choose your opponent",
    chooseDescription: "Pick a level and a bot. Each bot has its own style and timing.",
    optionsTitle: "Game options",
    playAs: "Play as",
    white: "White",
    black: "Black",
    random: "Random",
    timeControlLabel: "Time control",
    timeOddsLabel: "Time odds",
    odds: {
      none: "Even",
      human: "You get double time",
      bot: "Bot gets double time",
    },
    takebacks: "Takebacks",
    hints: "Hints",
    chat: "Bot chat",
    on: "On",
    off: "Off",
    start: "Start game",
    you: "You",
    yourMove: "Your move",
    thinking: "Bot is thinking…",
    botToMove: "Bot to move",
    loadingEngine: "Loading the chess engine…",
    engineFallback: "The chess engine could not load. The bot plays a simple move instead.",
    hint: "Hint",
    hintLoading: "Looking for a hint…",
    hintShown: "Hint arrow shown on the board.",
    hintUnavailable: "Turn on hints in the game setup to use this button.",
    drawDeclined: "The bot declined your draw offer.",
    drawAccepted: "The bot accepted your draw offer.",
    chatPrefix: (name: string) => `${name}:`,
    practiceRating: "Practice rating",
    practiceDelta: (delta: number) => `${delta >= 0 ? "+" : ""}${delta}`,
    practiceNote: "Practice games never change your online rating.",
    botProfile: (rating: number) => `Bot · approx. ${rating}`,
    changeBot: "Change bot",
    result: {
      checkmateWin: "Checkmate. You win!",
      checkmateLose: (bot: string) => `Checkmate. ${bot} wins.`,
      resigned: (bot: string) => `You resigned. ${bot} wins.`,
      timeoutYou: (bot: string) => `You ran out of time. ${bot} wins.`,
      timeoutBot: (bot: string) => `${bot} ran out of time. You win!`,
    },
  },

  puzzles: {
    emptyTitle: "Puzzles are not ready yet",
    emptyDescription: "Puzzle training, streaks and the daily puzzle arrive with the puzzle update.",
  },

  learn: {
    emptyTitle: "Lessons are not ready yet",
    emptyDescription: "Interactive lessons arrive with the learning update.",
  },

  friends: {
    emptyTitle: "No friends yet",
    emptyDescription: "Share your friend code to get started. Friend codes arrive with the friends update.",
  },

  analysis: {
    emptyTitle: "No game to analyse yet",
    emptyDescription: "After you play a game, you can review it here move by move.",
  },

  profile: {
    guestTitle: "You are playing as a guest",
    guestDescription: "Create an account to save your ratings, history and profile.",
  },

  settings: {
    sectionsLabel: "Settings sections",
    sections: {
      account: "Account",
      security: "Security",
      appearance: "Appearance",
      board: "Board & Pieces",
      sound: "Sound",
      privacy: "Privacy",
      notifications: "Notifications",
      desktop: "Desktop",
    },
    account: {
      title: "Account settings arrive with the account update.",
      description: "Sign in, e-mail, username and password settings will live here.",
    },
    security: {
      title: "Security settings arrive with the account update.",
      description: "Two-factor authentication, sessions and sign-in history will live here.",
    },
    appearance: {
      themeLabel: "Theme",
      themeDescription: "Choose how Ply64 looks. Dark is the default.",
      dark: "Dark",
      light: "Light",
      system: "System",
      systemHint: "System follows your Windows or browser theme.",
    },
    board: {
      description: "Board theme, piece set, coordinates, move input, animation and effects.",
      title: "Board settings arrive with the board update.",
    },
    sound: {
      title: "Sound settings arrive with the board update.",
      description: "Move, capture, check and game-end sounds.",
    },
    privacy: {
      title: "Privacy settings arrive with the account update.",
      description: "Profile visibility and data controls will live here.",
    },
    notifications: {
      title: "Notification settings arrive with the friends update.",
      description: "Challenge, friend request and daily game alerts will live here.",
    },
    desktop: {
      versionLabel: "App version",
      electronLabel: "Electron",
      title: "Desktop settings arrive with the desktop update.",
      description: "Startup, tray, update channel and logs will live here.",
    },
  },

  toasts: {
    onlineNotReady: "Online play is not available yet.",
  },

  errors: {
    boundaryTitle: "Something went wrong",
    boundaryDescription: "Ply64 hit an unexpected error. Reload the window to try again.",
    reload: "Reload",
  },

  common: {
    close: "Close",
    cancel: "Cancel",
  },
} as const;

export type Strings = typeof en;
