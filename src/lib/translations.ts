export const t = {
  de: {
    // Navigation
    games: "Spiele",
    aim: "Aim",
    puzzle: "Puzzle",
    speed: "Speed",
    topPlayers: "Top Spieler",
    tournaments: "Turniere",
    chat: "Chat",
    vip: "VIP",
    rules: "Regeln",
    support: "Support",
    language: "Sprache",

    // Header
    login: "Anmelden",
    register: "Registrieren",
    start: "Start",
    balance: "Guthaben",
    wallet: "Wallet",
    logout: "Abmelden",

    // Home
    heroTitle: "Nur KÖNNEN zählt.",
    heroSub: "Echte 1v1 Duelle gegen echte Gegner. Kein Glück, kein Zufall.",
    startPlaying: "Jetzt starten",
    discoverGames: "Spiele entdecken",
    hotRightNow: "Hot Right Now",
    popular: "Beliebt",
    allGames: "Alle Spiele",

    // Games
    from: "Ab",
    online: "Online",
    players: "Spieler",
    playNow: "Jetzt spielen",

    // Auth Modal
    welcomeBack: "Willkommen zurück",
    createAccount: "Konto erstellen",
    email: "E-Mail",
    password: "Passwort",
    username: "Benutzername",
    confirmPassword: "Passwort bestätigen",
    forgotPassword: "Passwort vergessen?",
    noAccount: "Noch kein Konto?",
    hasAccount: "Bereits ein Konto?",
    orContinueWith: "oder fortfahren mit",
    verifyEmail: "E-Mail bestätigen",
    enterCode: "Code eingeben",
    codeSent: "Wir haben dir einen 6-stelligen Code gesendet",
    resendCode: "Code erneut senden",
    resendIn: "Erneut senden in",

    // Footer
    terms: "AGB",
    privacy: "Datenschutz",
    imprint: "Impressum",

    // Misc
    loading: "Lädt...",
    error: "Fehler",
    success: "Erfolg",
  },
  en: {
    // Navigation
    games: "Games",
    aim: "Aim",
    puzzle: "Puzzle",
    speed: "Speed",
    topPlayers: "Top Players",
    tournaments: "Tournaments",
    chat: "Chat",
    vip: "VIP",
    rules: "Rules",
    support: "Support",
    language: "Language",

    // Header
    login: "Login",
    register: "Register",
    start: "Start",
    balance: "Balance",
    wallet: "Wallet",
    logout: "Logout",

    // Home
    heroTitle: "Only SKILL matters.",
    heroSub: "Real 1v1 duels against real opponents. No luck, no chance.",
    startPlaying: "Start Playing",
    discoverGames: "Discover Games",
    hotRightNow: "Hot Right Now",
    popular: "Popular",
    allGames: "All Games",

    // Games
    from: "From",
    online: "Online",
    players: "Players",
    playNow: "Play Now",

    // Auth Modal
    welcomeBack: "Welcome back",
    createAccount: "Create account",
    email: "Email",
    password: "Password",
    username: "Username",
    confirmPassword: "Confirm password",
    forgotPassword: "Forgot password?",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    orContinueWith: "or continue with",
    verifyEmail: "Verify email",
    enterCode: "Enter code",
    codeSent: "We sent you a 6-digit code",
    resendCode: "Resend code",
    resendIn: "Resend in",

    // Footer
    terms: "Terms",
    privacy: "Privacy",
    imprint: "Imprint",

    // Misc
    loading: "Loading...",
    error: "Error",
    success: "Success",
  },
} as const;

export type TranslationKey = keyof typeof t.de;
