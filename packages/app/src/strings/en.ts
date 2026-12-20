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
    botsDescription: "Twenty bots with different strengths will arrive with the bot update.",
    friendTitle: "Play a friend",
    friendDescription: "Private duels with friends will arrive with the friends update.",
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
      title: "Board settings arrive with the board update.",
      description: "Board themes, piece sets, coordinates and move input will live here.",
    },
    sound: {
      title: "Sound settings arrive with the board update.",
      description: "Move, capture and game-end sounds will live here.",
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
  },
} as const;

export type Strings = typeof en;
