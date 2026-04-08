// FIX: Import React to support React types used in interfaces.
import React from 'react';

export interface Task {
  id: number;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  sessionId?: string; // For session assignment
}

export interface Shortcut {
  id: number;
  name: string;
  type: 'url' | 'pdf';
  content: string; // URL for 'url' type, IndexedDB key (as string) for 'pdf' type
}

// FIX: Export the 'Pdf' interface to resolve the import error in 'components/PdfModal.tsx'.
export interface Pdf {
  id: number;
  name: string;
  base64: string;
}

export interface JournalEntry {
  id: number;
  title: string;
  link: string;
}

export interface Quest {
  text: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Challenge {
  id: number;
  quest: Quest;
  completed: boolean;
  isJeopardy?: boolean;
}

export type EquippableItemType = 'theme' | 'sound-pack' | 'timer-skin' | 'mascot-item' | 'badge';

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'secret';
  emojiIcon: string;
  description: string;
  type: EquippableItemType | 'consumable' | 'book-cover';
}

export interface FlightLogEntry {
  id: number;
  timestamp: number;
  duration: number; // in minutes
  coinsEarned: number;
  isAutomatic: boolean;
  note: string;
}

export interface DialogueStep {
  speaker: 'Mascot' | 'User';
  text: string;
  emotion?: string;
  options?: string[];
}

export interface ShopConversation {
  type: number;
  trigger: 'enter_shop';
  dialogue: DialogueStep[];
  rarity?: 'rare';
}

// FIX: Added missing types for the investment feature to resolve import errors.
export interface NewsItem {
  text: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

// FIX: Added missing types for the investment feature to resolve import errors.
export interface Company {
  id: string;
  name: string;
  description: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  stability: number; // A rating from 1 to 5
}

// FIX: Added missing types for the investment feature to resolve import errors.
export interface CompanyData {
    currentPrice: number;
    priceHistory: number[];
}

export interface ActiveBook {
    bookId: string; // e.g. 'meditations'
    coverId: string; // e.g. 'cover_common_1'
    sessionsRequired: number;
    sessionsCompleted: number;
    unlockedChapters: number[];
}

export interface BookProgress {
    sessionsCompleted: number;
    unlockedChapters: number[];
}

export interface GameState {
    coins: number;
    dailyChallenges: Challenge[];
    pomodoroMinutesCompleted: number;
    lastChallengeResetPomodoroMinutes: number;
    dailyCheckpointsClaimed: number[];
    purchasedItemIds: string[];
    flightLog: FlightLogEntry[];
    equippedTheme: string | null;
    equippedSoundPack: string | null;
    equippedTimerSkin: string | null;
    equippedMascotItem: string | null;
    equippedBadge: string | null;
    focusWaterCharges: number;
    espressoShotCharges: number;
    alchemyCharges: number;
    luckyCoinCharges: number;
    goldenLuckyCoinCharges: number;
    bankFortuneCharges: number;
    breakTimeExtensionCharges: number;
    purchasedBookCovers: string[];
    activeBookId: string | null;
    bookProgress: {
        [coverId: string]: BookProgress;
    };
}

export type GameAction =
    | { type: 'ADD_COINS'; payload: { amount: number } }
    | { type: 'ADD_POMODORO_MINUTES'; payload: { minutes: number } }
    | { type: 'SET_DAILY_CHALLENGES'; payload: { quests: Quest[] } }
    // FIX: Corrected typo from 'COMPLETE_CHallenge' to 'COMPLETE_CHALLENGE'.
    | { type: 'COMPLETE_CHALLENGE'; payload: { id: number } }
    | { type: 'ADD_FLIGHT_LOG_ENTRY'; payload: Omit<FlightLogEntry, 'id'> }
    | { type: 'PURCHASE_ITEM'; payload: { itemId: string; price: number } }
    | { type: 'EQUIP_UNEQUIP_ITEM'; payload: { itemId: string; itemType: EquippableItemType } }
    | { type: 'ADD_JEOPARDY_QUEST'; payload: { quest: Quest } }
    | { type: 'CONSUME_FOCUS_WATER' }
    | { type: 'CONSUME_ESPRESSO_SHOT' }
    | { type: 'CONSUME_ALCHEMY' }
    | { type: 'CONSUME_LUCKY_COIN' }
    | { type: 'CONSUME_GOLDEN_LUCKY_COIN' }
    | { type: 'CONSUME_BANK_FORTUNE' }
    | { type: 'CONSUME_BREAK_TIME_EXTENSION' }
    | { type: 'SET_FOCUS_BOOK'; payload: { coverId: string | null } }
    | { type: 'UNLOCK_CHAPTER' };

// Types for Time Blocking Feature
export interface SubBlock {
  id: string;
  label: string;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  color: string; // Tailwind bg color class
  note?: string;
  injectedTaskIds?: number[]; // For task injection
}

export interface TimeBlockSession {
  id: string;
  title: string;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  background: string; // Tailwind bg color class
  subBlocks: SubBlock[];
  date?: string;
  location?: string;
  isDefault?: boolean;
}

export interface PrayerTimings {
    timings: {
        Fajr: string;
        Sunrise: string;
        Dhuhr: string;
        Asr: string;
        Maghrib: string;
        Isha: string;
    };
    date: {
        readable: string;
    };
}

export interface Theme {
    id: string;
    name: string;
    colors: {
        circle: string;
    };
}