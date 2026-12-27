// ★ SINGLE SOURCE OF TRUTH — Edit all Biennale details here once.

export const EVENT_CONFIG = {
  // Core Identity
  kicker: "HIGHER SECONDARY",
  title: "STUDENTS' BIENNALE",
  shortTitle: "Biennale '27",
  theme: "Feel the Aura",
  organizer: "SSF Thenhippalam Division Committee",
  organizerShort: "SSF Thenhippalam Division",
  tagline: "Redefining student culture through quiet mastery, dignity, and mutual respect.",

  // Date & Venue (keep +05:30 so countdown is locked to IST everywhere)
  dateISO: "2027-01-09T15:00:00+05:30",
  dateDisplay: "January 09, 2027",
  dayDisplay: "Saturday",
  timeDisplay: "3:00 PM IST",
  venue: "Palappettippara",
  venueSubtext: "Thenhippalam · Malappuram District, Kerala",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Palappettippara+Thenhippalam",

  // Contact & Socials (update WhatsApp helpline number when ready)
  instagramHandle: "ssf_thenhippalam_division",
  instagramUrl: "https://instagram.com/ssf_thenhippalam_division",
  helplineLabel: "Division Helpdesk",
  helplinePhone: "+91 85477 40338", // TODO: replace with real coordinator number
  whatsappGroupUrl: "https://chat.whatsapp.com/EMbfrYjXT2yA90IpVRXHed?s=cl&p=a&iam=2", // TODO: optionally paste WhatsApp community link to show after signup

  // Assets (placed inside /public/images/)
  assets: {
    logoWhite: "/images/logo-white.png", // White text logo (pure black bg auto-blends out)
    logoDark: "/images/logo-dark.png",
    ogPoster: "/images/og-poster.jpg",
  },

  // Rocket Launch Intro
  rocketIntro: {
    enabled: true,
    showOncePerSession: false, // Set false if you want it to play on every refresh
    countdownText: "LAUNCHING TO PALAPPETTIPPARA",
  },

  // XP & Gamification Settings (ready for future Arena games & referrals)
  xp: {
    registrationBonus: 25,
    referralBonus: 15, // Shown as upcoming in Arena / Hub
    nextMilestone: 100,
    ranks: [
      { min: 0, label: "Observer" },
      { min: 25, label: "Rung 1 · Initiated" },
      { min: 75, label: "Rung 2 · Seeker" },
      { min: 150, label: "Rung 3 · Catalyst" },
      { min: 250, label: "Rung 4 · Vanguard" },
    ],
  },

  // Feature Flags (switch to true as you launch later phases)
  features: {
    ticketGeneration: false,
    leaderboard: false,
    liveArenaGames: false,
  },

  // Ticker Strip
  tickerItems: [
    "FEEL THE AURA",
    "JANUARY 09, 2027",
    "3:00 PM · PALAPPETTIPPARA",
    "HIGHER SECONDARY STUDENTS' BIENNALE",
    "REGISTER & EARN +25 XP",
    "SSF THENHIPPALAM DIVISION",
  ],

  // Hero Highlights
  heroPills: [
    { label: "Creative Stages", value: "Live Talks & Art" },
    { label: "Pre-Event XP", value: "+25 on Signup" },
    { label: "Interactive", value: "Quizzes & Hunt" },
  ],

  // Etched Wall Manifesto (adapted from the Biennale poster theme)
  manifesto: {
    label: "THE MANIFESTO",
    heading: "True Aura isn't noise. It's depth.",
    paragraphs: [
      "True aura is not proven through arrogance or loud dominance, but through respect, inner talent, and calm excellence.",
      "What emerges now is a generation of higher secondary students that prioritizes clarity over ego, dignity over spectacle, and craft over trends.",
      "This Biennale is a space built around humility, conversation, creativity, and bold ideas — where quiet minds command the room.",
    ],
    etchedBackgroundLines: [
      "TRUE AURA IS NOT PROVEN THROUGH ARROGANCE · RESPECT · INNER TALENT · EXCELLENCE",
      "A GENERATION THAT PRIORITIZES HUMILITY AND DIGNITY · MUTUAL RESPECT · CLARITY",
      "GRACE IN CONDUCT RATHER THAN LOUD SHOW · HIGHER SECONDARY STUDENTS BIENNALE",
      "FEEL THE AURA · PALAPPETTIPPARA · JANUARY 09 2027 · SSF THENHIPPALAM DIVISION",
    ],
  },

  // Scroll Journey / Program Experiences
  programHighlights: [
    {
      index: "01",
      title: "Opening Aura Dialogue",
      tag: "Main Stage",
      time: "03:00 PM",
      description:
        "Setting the tone for the evening — high-energy keynotes reframing student ambition, purpose, and creative confidence.",
    },
    {
      index: "02",
      title: "Creative Biennale Pavilions",
      tag: "Curated Spaces",
      time: "04:00 PM",
      description:
        "Immersive art installations, student stories, interactive concept walls, and visual exhibits across Palappettippara.",
    },
    {
      index: "03",
      title: "Campus Voices & Debates",
      tag: "Live Forum",
      time: "05:00 PM",
      description:
        "Unfiltered conversations with Plus One & Plus Two changemakers, mentors, and young thinkers shaping tomorrow.",
    },
    {
      index: "04",
      title: "Grand Hunt Finale & Awards",
      tag: "Closing Hour",
      time: "06:30 PM",
      description:
        "Unlock the final venue clue on-site, celebrate top XP climbers, and recognize standout Schools & Units.",
    },
  ],

  // Modular Pre-Event Engagement Hub (future-ready!)
  // Change status to "live" and attach a route/action when each module launches
  arenaModules: [
    {
      id: "archetype-quiz",
      title: "Find Your Aura Quiz",
      category: "5-Card Visual Quiz",
      xpReward: "+30 XP",
      status: "coming_soon",
      accent: "amber",
      description:
        "Rapid visual dilemmas that stamp your unique Biennale Archetype badge onto your digital pass.",
    },
    {
      id: "treasure-hunt",
      title: "7 Rungs Treasure Hunt",
      category: "Hybrid Clue Hunt",
      xpReward: "+120 XP",
      status: "coming_soon",
      accent: "crimson",
      description:
        "Hidden Easter eggs on this site, Instagram story riddles, and a final physical QR scan at Palappettippara.",
    },
    {
      id: "daily-quizzes",
      title: "Speed Aura Quizzes",
      category: "Daily Drops",
      xpReward: "+15 XP / Drop",
      status: "coming_soon",
      accent: "cyan",
      description:
        "Quick current affairs, logic, and campus trivia drops unlocking every 48 hours until January 9.",
    },
    {
      id: "etched-wall",
      title: "The Etched Wall",
      category: "Student Voices",
      xpReward: "+10 XP",
      status: "coming_soon",
      accent: "violet",
      description:
        "Submit one sharp line defining what gives someone true aura. Featured lines join the concrete wall.",
    },
    {
      id: "referral-ladder",
      title: "Squad Referral Ladder",
      category: "Bring Your Crew",
      xpReward: "+15 XP / Friend",
      status: "ready",
      accent: "amber",
      description:
        "Your unique referral link is already live inside your Student Hub. Share early to prepare your squad climb.",
    },
    {
      id: "leaderboard",
      title: "Division XP Leaderboard",
      category: "Unit & Individual",
      xpReward: "Top Honours",
      status: "coming_soon",
      accent: "cyan",
      description:
        "Live rankings by individual delegate, Sector/Unit, and Higher Secondary School. Launches next phase.",
    },
  ],

  // Registration Form Dropdown Options
  registration: {
    classes: ["Plus One", "Plus Two"],
    streams: [
      "Science (Biology)",
      "Science (Computer)",
      "Commerce",
      "Humanities",
      "Vocational / Other",
    ],
    schools: [
      "Najath Higher Secondary School, Peruvallur",
      "P K M M HSS, Edarikode",
      "A R Nagar HSS, Chendappuraya",
      "Moonniyur HSS, Alinchuvadu",
      "Crescent Residential HSS, Velimukku",
      "Oriental HSS, Tirurangadi",
      "Govt HSS, Tirurangadi",
      "NEM HSS, Chemmad",
      "Kuthubuzzaman EM HSS, Chemmad",
      "S N M HSS, Parappanangadi",
      "BEM HSS, Parappanangadi",
      "MSI HSS, Kundoor",
      "Govt HSS, Peruvallur",
      "MA HSS, Kodinhi",
      "St. Pauls EM HSS, Kohinoor",
      "GV HSS, Chelari",
      "Al Ihsan HSS, Vengara",
      "Boys HSS, Vengara",
      "Rajas HSS, Kottakkal",
      "Ideal HSS, Vengara",
      "Govt Vocational HSS, Vengara",
      "NNM HSS, Chelembra",
      "GM HSS CU Campus",
    ],
    // ★ Replace these sample sectors & units with Thenhippalam Division's exact list
    sectors: {
      "Parambil Peedika": ["Chathrathodi", "Farooqabad", "Kozhipparambath Madu", "Kunnath Mahallu", "Parambil Peedika", "Vattaparambu"],
      "Koomanna": ["Koomanna Chinakkal", "Palappettippara", "Super Bazar", "Vadeesunna Koomanna", "Valiyaparambu", "Varappara"],
      "Velimukku": ["Kaliyattamukku", "MH Nagar", "Muttichira", "Palakkal", "Thalappara", "UH Nagar", "Velimukku East", "Velimukku", "Velimukku Alungal", "Velimukku Koofa"],
      "Moonniyur": ["Alinchuvadu", "Areeppara", "Chenakkal", "Chuzhali", "Kundamkadavu", "Kunnath Paramb", "Parakkadavu", "Parakkavu", "Pulicheri", "Salamath Nagar"],
      "Chelari": ["Arangatt Parambu", "Chelari", "Cherakkode", "Mundiyanmad", "Padikkal Town", "Palliyalmad", "Panakkad", "Rahmaniyya Nagar", "Vaikath Padam"],        "Thenhippalam": ["Alungal", "Chenakkalangadi", "Devathiyal", "Hajiyar Valav", "Isra", "Kadakkattupara", "Neerolpalam", "Panambra", "Puthoor Pallikkal", "U City Chenakkal", "Y M Nagar"],
      "Chelembra East": ["Chakkulangara", "Chelupadam", "Kolakkattuchali", "Kottakatt Palliyali", "Paingottoor", "Panayappuram", "Thayyilappota"],
      "Chelembra West": ["Idimuzhikkal", "Kuttiparamba", "Kuttipala", "Parayil", "Perunneri", "Poyilthodi", "Pullipparambu", "Spinning Mill"],
      "Peruvallur": ["Chengani", "KK Padi", "Kollam China", "Mollapadi", "Nadukkara", "Pottammalmadu", "Sidheeqabad"],
      "Kadappadi": ["Kadappadi", "Karuvankallu", "Kunnathparamba", "Palappetty", "Punnath", "Rahmathabad"],
    },
  },
};

// Helper to compute a student's rank label from XP
export function getRankForXp(xp = 0) {
  const ranks = EVENT_CONFIG.xp.ranks;
  let current = ranks[0];
  let next = null;
  for (let i = 0; i < ranks.length; i++) {
    if (xp >= ranks[i].min) {
      current = ranks[i];
      next = ranks[i + 1] || null;
    }
  }
  return { current, next };
}