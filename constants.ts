
import { ShopItem, ShopConversation, Quest } from './types';

export const DAILY_CHALLENGE_REWARDS = [
    { count: 7, reward: 100 },
];

export const QUEST_REWARDS: { [key: string]: number } = {
    common: 12,
    rare: 20,
    epic: 30,
};

export const QUEST_RARITY_CONFIG: { [key in Quest['rarity']]: { name: string, colors: string } } = {
    common: { name: 'Common', colors: 'border-gray-500 bg-gray-800/60' },
    rare: { name: 'Rare', colors: 'border-sky-500 bg-sky-900/40' },
    epic: { name: 'Epic', colors: 'border-purple-500 bg-purple-900/40' },
    legendary: { name: 'Legendary', colors: 'border-amber-400 bg-amber-900/40' }
};

// FIX: Added and exported RARITY_CONFIG for the investment feature.
export const RARITY_CONFIG: { [key in Quest['rarity']]: { title: string, frameColor: string, titleColor: string } } = {
    common: { title: 'Market Murmurs', frameColor: 'border-gray-500', titleColor: 'text-gray-300' },
    rare: { title: 'Solid Intel', frameColor: 'border-sky-500', titleColor: 'text-sky-300' },
    epic: { title: 'Major Breakthrough', frameColor: 'border-purple-500', titleColor: 'text-purple-300' },
    legendary: { title: 'Game-Changer', frameColor: 'border-amber-400', titleColor: 'text-amber-300' }
};

export const QUEST_COUNT = 7;

export const OFFLINE_QUESTS: Quest[] = [
  // Common
  { text: "Complete a 15-minute Pomodoro session.", rarity: 'common' },
  { text: "Accumulate 30 minutes of focus time using the Pomodoro timer.", rarity: 'common' },
  { text: "Make and prioritize the top 3 tasks on To-Do List.", rarity: 'common' },
  { text: "Spend 7 minutes planning your tasks for tomorrow.", rarity: 'common' },
  { text: "Take a 5-minute break to stretch and walk around.", rarity: 'common' },
  { text: "Write a 3 grateful thing today.", rarity: 'common' },
  { text: "Tidy up your physical workspace for 5 minutes.", rarity: 'common' },
  { text: "Drink a full glass of water.", rarity: 'common' },
  { text: "Organize your book and note.", rarity: 'common' },
  { text: "Read Al-Quran for 10 minutes.", rarity: 'common' },

  // Rare
  { text: "Complete a 50-minute Pomodoro session.", rarity: 'rare' },
  { text: "Accumulate 75 minutes of focus time using the Pomodoro timer.", rarity: 'rare' },
  { text: "Complete one 25-minute Pomodoro session without interruption.", rarity: 'rare' },
  { text: "Read an FAA Handbook or a book chapter for 15 minutes.", rarity: 'rare' },
  { text: "Organize your digital desktop or a specific project folder.", rarity: 'rare' },
  { text: "Break down a large task into smaller, manageable sub-tasks.", rarity: 'rare' },
  { text: "Clean up your physical workspace for 10 minutes.", rarity: 'rare' },
  { text: "Watch an Aviation or Educational video related to [Important To Study].", rarity: 'rare' },
  { text: "Complete a to-do list item that has been postponed for over a week.", rarity: 'rare' },
  { text: "Dedicate 20 minute to walking and get fresh air.", rarity: 'rare' },
  { text: "Read Al-Quran for 15 minutes.", rarity: 'rare' },

  // Epic
  { text: "Complete two 50-minute Pomodoro sessions.", rarity: 'epic' },
  { text: "Accumulate 150 minutes of focus time throughout the day.", rarity: 'epic' },
  { text: "Complete two 25-minute Pomodoro sessions back-to-back (with a short break).", rarity: 'epic' },
  { text: "Dedicate a 50-minute session to your most Urgent and Important task.", rarity: 'epic' },
  { text: "Plan your entire week, assigning tasks to specific time blocks.", rarity: 'epic' },
  { text: "Finish a major task that you've been procrastinating on for a long time.", rarity: 'epic' },
  { text: "Create a detailed mind map for a complex project or topic.", rarity: 'epic' },
  { text: "Get to the gym and train for 1 Hour", rarity: 'epic' },
];

export const SHOP_ITEMS: ShopItem[] = [
  // Common
  { id: 'util_focus_water', name: 'Focus Water', price: 40, rarity: 'common', emojiIcon: '💧', description: '+10% bonus on next Pomodoro.', type: 'consumable' },
  { id: 'util_lucky_coin', name: 'Lucky Coin', price: 25, rarity: 'common', emojiIcon: '🪙', description: '10% chance next Pomodoro drops x2 coins.', type: 'consumable' },
  { id: 'task_mini_snack', name: 'Mini Snack', price: 20, rarity: 'common', emojiIcon: '🥨', description: '+2 minutes to next break.', type: 'consumable' },
  { id: 'util_quick_refresh', name: 'Quick Refresh', price: 49, rarity: 'common', emojiIcon: '🔄', description: 'Reset the shop without waiting for 50 Minutes!', type: 'consumable' },
  { id: 'util_challenge_reset', name: 'Challenge Reset Charm', price: 80, rarity: 'common', emojiIcon: '✨', description: 'Resets all daily quests immediately.', type: 'consumable' },
  { id: 'challenge_jeopardy', name: 'Jeopardy Quest', price: 60, rarity: 'common', emojiIcon: '❓', description: '“Double or nothing. Feeling lucky?”', type: 'consumable' },
  { id: 'sound_pack_classic', name: 'Classic Chime', price: 150, rarity: 'common', emojiIcon: '🔔', description: 'A timeless, elegant chime for your sessions.', type: 'sound-pack' },
  { id: 'random_common_book', name: 'Common Journal', price: 150, rarity: 'common', emojiIcon: '📓', description: 'Unlocks a random common book you don\'t own.', type: 'book-cover' },

  // Rare
  { id: 'booster_espresso_shot', name: 'Espresso Shot', price: 110, rarity: 'rare', emojiIcon: '☕', description: '+20% bonus on next Pomodoro.', type: 'consumable' },
  { id: 'util_golden_lucky_coin', name: 'Golden Bag', price: 65, rarity: 'rare', emojiIcon: '💰', description: '25% chance next Pomodoro drops x2 coins.', type: 'consumable' },
  { id: 'util_youtube_video', name: 'Youtube Video', price: 45, rarity: 'rare', emojiIcon: '📺', description: '+5 minutes to next break.', type: 'consumable' },
  { id: 'util_refresh_shop', name: 'Refresh Shop', price: 100, rarity: 'rare', emojiIcon: '🛍️', description: 'Instantly refreshes the shop without waiting 50 minutes.', type: 'consumable' },
  { id: 'util_grand_challenge_reset', name: 'Grand Challenge Reset', price: 160, rarity: 'rare', emojiIcon: '🌟', description: 'A more potent charm to reset daily quests immediately.', type: 'consumable' },
  { id: 'theme_my_workplace', name: 'My Workplace Theme', price: 200, rarity: 'rare', emojiIcon: '💼', description: 'Modern blue-gray theme with clean minimal UI.', type: 'theme' },
  { id: 'theme_soft_dark', name: 'Soft Dark Theme', price: 200, rarity: 'rare', emojiIcon: '🌑', description: 'Minimalist Dark theme for focus.', type: 'theme' },
  { id: 'theme_light_blue', name: 'Light Blue Theme', price: 200, rarity: 'rare', emojiIcon: '💧', description: 'Calm ocean palette, helps reduce visual strain.', type: 'theme' },
  { id: 'util_lucky_dice', name: 'Lucky Dice', price: 140, rarity: 'rare', emojiIcon: '🎲', description: 'Randomly grants a Common or Rare item instantly.', type: 'consumable' },
  { id: 'random_rare_book', name: 'Rare Manuscript', price: 300, rarity: 'rare', emojiIcon: '📜', description: 'Unlocks a random rare book you don\'t own.', type: 'book-cover' },
  

  // Epic
  { id: 'booster_alchemy', name: 'Alchemy', price: 260, rarity: 'epic', emojiIcon: '⚗️', description: '+40% bonus on next Pomodoro.', type: 'consumable' },
  { id: 'util_bank_fortune', name: "Bank Fortune's", price: 150, rarity: 'epic', emojiIcon: '🏦', description: '60% chance next Pomodoro drops x2 coins.', type: 'consumable' },
  { id: 'theme_summer', name: 'Summer Theme', price: 650, rarity: 'epic', emojiIcon: '☀️', description: 'Warm gradient color, with a sun and beach sticker.', type: 'theme' },
  { id: 'theme_fall', name: 'Fall Theme', price: 600, rarity: 'epic', emojiIcon: '🍂', description: 'Brown-orange gradient with a cozy leaf sticker.', type: 'theme' },
  { id: 'theme_spring', name: 'Spring Theme', price: 600, rarity: 'epic', emojiIcon: '🌸', description: 'Pastel green-pink gradient with a flower sticker.', type: 'theme' },
  { id: 'anim_sparkle', name: 'Sparkle Immersion', price: 450, rarity: 'epic', emojiIcon: '✨', description: 'Add an immersive sparkle near the Central Panel.', type: 'timer-skin' },
  { id: 'anim_rgb', name: 'RGB Immersion', price: 500, rarity: 'epic', emojiIcon: '🌈', description: 'Add an outer RGB effect on events.', type: 'timer-skin' },
  { id: 'sound_pack_forest', name: 'Forest Calm', price: 550, rarity: 'epic', emojiIcon: '🌳', description: 'A gentle stream and bird calls for a peaceful transition.', type: 'sound-pack' },
  { id: 'sound_pack_retro', name: 'Retro Pack', price: 600, rarity: 'epic', emojiIcon: '🕹️', description: 'The sound of nostalgia in the 80s.', type: 'sound-pack' },

  // Legendary
  { id: 'theme_aviation', name: 'Aviation Theme', price: 1000, rarity: 'legendary', emojiIcon: '✈️', description: 'A sleek aviation-inspired theme for high-flyers.', type: 'theme' },
  { id: 'challenge_legendary_quest', name: 'Legendary Quest', price: 900, rarity: 'legendary', emojiIcon: '📜', description: 'Unlocks a badge, animation, and sound pack.', type: 'consumable' },
  { id: 'cover_legendary_1', name: 'The Republic', price: 600, rarity: 'legendary', emojiIcon: '📜', description: 'Unlocks "The Republic". Requires 60 sessions to read.', type: 'book-cover' },

  // Secret
  { id: 'secret_reys_noodle', name: 'Rey’s Noodle', price: 69, rarity: 'secret', emojiIcon: '🍜', description: 'Developer\'s favorite noodle. Adds +15 mins to your next break.', type: 'consumable' },
  { id: 'secret_stupid_mascot', name: 'Stupid Mascot', price: 200, rarity: 'secret', emojiIcon: '💢', description: '“Hey! What did you say to me?!” - Shopkeeper', type: 'mascot-item' },
  { id: 'secret_found_me_badge', name: '“You found me!” Badge', price: 100, rarity: 'secret', emojiIcon: '🏅', description: 'Hah! You finally found me~ a secret badge.', type: 'badge' },
];

export const LIBRARY_BOOKS: { [key: string]: { id: string, title: string, author: string, sessionsRequired: number } } = {
  'cover_common_1': {
    id: 'meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    sessionsRequired: 15,
  },
  'cover_common_2': {
    id: 'chopwood',
    title: 'Chop Wood, Carry Water',
    author: 'Joshua Medcalf',
    sessionsRequired: 7,
  },
  'cover_common_3': {
    id: 'tedtalk',
    title: 'TED Talks',
   author: 'Chris Anderson',
    sessionsRequired: 8,
  },
  'cover_common_4': {
    id: 'procasequ',
    title: 'The Procastination Equation',
   author: 'Pier Steel',
    sessionsRequired: 7,
  },
  'cover_rare_1': {
    id: 'art_of_war',
    title: 'The Art of War',
    author: 'Sun Tzu',
    sessionsRequired: 25,
  },
  'cover_rare_2': {
    id: 'microlearn',
    title: 'Microlearning',
    author: 'Karl M. Kapp, Robyn A. Defelice',
    sessionsRequired: 6,
  },
  'cover_rare_3': {
    id: 'deepwork',
    title: 'Deep Work',
    author: 'Cal Newport',
    sessionsRequired: 7,
  },
  'cover_rare_4': {
    id: 'stolenfoc',
    title: 'Stolen Focus',
    author: 'Johann Hari',
    sessionsRequired: 8,
  },
  'cover_rare_5': {
    id: 'essential',
    title: 'Essentialism',
    author: 'Greg McKeown',
    sessionsRequired: 10,
  },
  'cover_rare_6': {
    id: 'mastery',
    title: 'Mastery',
    author: 'Robert Greene',
    sessionsRequired: 9,
  },
  'cover_legendary_1': {
    id: 'republic',
    title: 'The Republic',
    author: 'Plato',
    sessionsRequired: 60,
  }
};

export const SHOP_CONVERSATIONS: ShopConversation[] = [
    {
      "type": 1,
      "trigger": "enter_shop",
      "dialogue": [
        {
          "speaker": "Mascot",
          "text": "Good Day, sleepyhead! Already use Time Blocking to conquer your day?",
          "emotion": "(˶ᵔωᵔ˶)"
        },
        {
          "speaker": "User",
          "text": "",
          "options": [
            "Nope. Is buying something considered a strategy?",
            "Please let me buy something.",
            "It seems crazy what I'm about to say.."
          ]
        },
        {
          "speaker": "Mascot",
          "text": "Hah! Retail therapy counts if it boosts morale~ But don’t blame me when your wallet cries later!",
          "emotion": "‧₊(˚ ω ｡)⊹₊"
        }
      ]
    },
    {
      "type": 2,
      "trigger": "enter_shop",
      "dialogue": [
        {
          "speaker": "Mascot",
          "text": "You look focused today! Big plans?",
          "emotion": "(˶ᵔωᵔ˶)"
        },
        {
          "speaker": "User",
          "text": "",
          "options": [
            "Gotta finish my to-do list before lunch.",
            "Just trying to clear my tasks early.",
            "1 Noodle please, I'm hungry."
          ]
        },
        {
          "speaker": "Mascot",
          "text": "A noble quest. Want me to hype you up with a mini pep talk?",
          "emotion": "(•̀ω•́)"
        },
        {
          "speaker": "User",
          "text": "",
          "options": [
            "Sure, hit me.",
            "Bring it on.",
            "Yeah, but pls my noodle first."
          ]
        },
        {
          "speaker": "Mascot",
          "text": "Then hear this! Every checkbox you tick is a dragon slain! Go get them, hero! ✅",
          "emotion": "(˶✦ω✦˶)"
        },
        {
          "speaker": "User",
          "text": "",
          "options": ["Okay🔥", "…", "[Leave.]"]
        },
         {
          "speaker": "Mascot",
          "text": "...",
          "emotion": "(˶✦ω✦˶)"
        },
      ]
    },
    {
      "type": 3,
      "trigger": "enter_shop",
      "dialogue": [
        {
          "speaker": "Mascot",
          "text": "...",
          "emotion": "(ᵕ-ω-)"
        },
        {
          "speaker": "User",
          "text": "",
          "options": [
            "Ugh, I can’t decide what to start with.",
            "I don’t even know where to begin.",
            "Everything feels equally painful to start."
          ]
        },
        {
          "speaker": "Mascot",
          "text": "Analysis paralysis strikes again! What’s on the battlefield today?",
          "emotion": "(•̀ω•́)"
        },
        {
          "speaker": "User",
          "text": "",
          "options": [
            "Notes, reading, and cleaning my desk...",
            "Studying, cleaning, same old stuff.",
            "Just chores and study. -1000 fun."
          ]
        },
        {
          "speaker": "Mascot",
          "text": "Boring? That’s just unpolished glory~ Start with the tiniest quest — even heroes need warm-ups!",
          "emotion": "(˶✦ω✦˶)"
        },
        {
          "speaker": "User",
          "text": "",
          "options": [
            "You always make it sound dramatic.",
            "You make it sound like an anime episode.",
            "Are you watching motivational reels lately?"
          ]
        },
        {
          "speaker": "Mascot",
          "text": "But it makes progress look cooler! Now go, protagonist!",
          "emotion": "(⌐■ ω ■)✦₊"
        }
      ]
    },
    {
  "type": 4,
  "trigger": "enter_shop",
  "dialogue": [
    {
      "speaker": "Mascot",
      "text": "...",
      "emotion": "‧₊(˚ ω ｡)⊹₊"
    },
    {
      "speaker": "User",
      "text": "",
      "options": [
        "What happened with your face?",
        "Don't look at me like that.",
        "Dumb dumb."
      ]
    },
    {
      "speaker": "Mascot",
      "text": "Tf did you call me?",
      "emotion": "(•̀ω•́)"
    },
    {
      "speaker": "User",
      "text": "",
      "options": [
        "Yoo chill, it’s just a joke.",
        "Just saying you’re dumb. What’re you gonna do?",
        "Saying bad word detected. -999 Social Credit."
      ]
    },
    {
      "speaker": "Mascot",
      "text": "Ts pmo so much",
      "emotion": "💢(•̀ w•́)"
    },
    {
      "speaker": "User",
      "text": "",
      "options": [
        "Bro, are you okay?",
        "I just want to buy something, relax.",
        "Six Seven?"
      ]
    },
    {
      "speaker": "Mascot",
      "text": "You know what? Fine. But I’m raising the price of noodles just for you",
      "emotion": "(˘ω˘ )"
    }
  ]
   },
    {
      "type": 5,
      "trigger": "enter_shop",
      "dialogue": [
        {
          "speaker": "Mascot",
          "text": "Hi~ Did you miss me~?",
          "emotion": "(˶˃ ω ˂˶)~˙⟡"
        },
        {
          "speaker": "User",
          "text": "",
          "options": [
            "Elysia?",
            "Of course I am ♪",
            "Who tf are you, where’s the shopkeeper?"
          ]
        },
        {
          "speaker": "Mascot",
          "text": "[giggle] Feeling nostalgic ♪?",
          "emotion": "(˶✦ω✦˶)♪"
        },
        {
          "speaker": "User",
          "text": "",
          "options": [
            "Please Ely, come home!",
            "Kinda... wait why are you here?",
            "I will call the police."
          ]
        },
        {
          "speaker": "Mascot",
          "text": "♪...",
          "emotion": "(♪✦ω✦)~"
        }
      ],
      "rarity": "rare"
    }
];

export const SHOP_PURCHASE_FEEDBACK: string[] = [
    "Excellent choice! This will serve you well.",
    "Pleasure doing business with you! ( ´ ▽ ` )ﾉ",
    "Don't spend it all in one place! Oh wait, you just did. Here.",
    "A fine addition to your collection.",
    "This should boost your productivity! Or at least look cool.",
    "Cha-ching! Thanks for the coins. (¬‿¬)",
    "Good luck with that! Let me know how it goes.",
];


// --- Time Blocking Colors ---
export const SESSION_COLORS = [
    'bg-slate-900/50', 'bg-red-900/50', 'bg-orange-900/50', 'bg-green-900/50', 
    'bg-blue-900/50', 'bg-purple-900/50', 'bg-pink-900/50'
];

export const SUB_BLOCK_COLORS = [
    'bg-slate-700', 'bg-red-700', 'bg-orange-700', 'bg-green-700', 
    'bg-blue-700', 'bg-purple-700', 'bg-pink-700'
];

export const PRAYER_BLOCK_COLORS = [
    'bg-sky-800',
    'bg-amber-700',
    'bg-teal-800',
    'bg-orange-800',
    'bg-indigo-800',
    'bg-slate-800',
    'bg-gray-700',
];

export const SESSION_TAG_COLORS: { [key: string]: { bg: string, text: string } } = {
    'bg-slate-900/50': { bg: 'bg-slate-700', text: 'text-slate-300' },
    'bg-red-900/50': { bg: 'bg-red-800/60', text: 'text-red-300' },
    'bg-orange-900/50': { bg: 'bg-orange-800/60', text: 'text-orange-300' },
    'bg-green-900/50': { bg: 'bg-green-800/60', text: 'text-green-300' },
    'bg-blue-900/50': { bg: 'bg-blue-800/60', text: 'text-blue-300' },
    'bg-purple-900/50': { bg: 'bg-purple-800/60', text: 'text-purple-300' },
    'bg-pink-900/50': { bg: 'bg-pink-800/60', text: 'text-pink-300' }
};

export const ENCOURAGING_QUOTES = [
    "One step closer to greatness.",
    "Your focus is your superpower.",
    "Consistency is the key to success.",
    "You're building momentum now.",
    "Every minute invested counts.",
    "Progress, not perfection, is key.",
    "Keep up the amazing work.",
    "You are disciplined and focused.",
];
