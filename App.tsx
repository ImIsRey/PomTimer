// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';
import TodoListPanel from './components/TodoListPanel';
import PomodoroPanel from './components/PomodoroPanel';
import ToolsPanel from './components/ToolsPanel';
import LogoIcon from './components/icons/LogoIcon';
import SummerLogoIcon from './components/icons/SummerLogoIcon';
import WheatIcon from './components/icons/WheatIcon';
import HabitCoinIcon from './components/icons/HabitCoinIcon';
import ThemeSwitcher from './components/ThemeSwitcher';
import RankBox from './components/RankBox';
import { GameState, GameAction, Challenge, Quest, Task, TimeBlockSession, FlightLogEntry, Theme, ActiveBook } from './types';
import { DAILY_CHALLENGE_REWARDS, QUEST_REWARDS, SHOP_ITEMS, LIBRARY_BOOKS } from './constants';

const initialTasks: Task[] = [
    { id: 1, text: "Hey Rey, Let's get started!", completed: false, priority: 'high' },
    { id: 2, text: "You already did your best before, now let's make it even better!", completed: true, priority: 'medium' },
    { id: 3, text: "May God bless us in this long Journey.", completed: false, priority: 'low' },
];

const initialState: GameState = {
    coins: 100,
    dailyChallenges: [],
    pomodoroMinutesCompleted: 0,
    lastChallengeResetPomodoroMinutes: 0,
    dailyCheckpointsClaimed: [],
    purchasedItemIds: [],
    flightLog: [],
    equippedTheme: null,
    equippedSoundPack: null,
    equippedTimerSkin: null,
    equippedMascotItem: null,
    equippedBadge: null,
    focusWaterCharges: 0,
    espressoShotCharges: 0,
    alchemyCharges: 0,
    luckyCoinCharges: 0,
    goldenLuckyCoinCharges: 0,
    bankFortuneCharges: 0,
    breakTimeExtensionCharges: 0,
    purchasedBookCovers: [],
    activeBookId: null,
    bookProgress: {},
};

const themes: Theme[] = [
    { id: 'dark', name: 'Dark', colors: { circle: '#333335' } },
    { id: 'light-blue', name: 'Light Blue', colors: { circle: '#A3CCDA' } },
    { id: 'green', name: 'Green', colors: { circle: '#1E392A' } },
    { id: 'my-workplace', name: 'My Workplace', colors: { circle: '#132440' } },
    { id: 'summer', name: 'Summer', colors: { circle: '#5ba5fd' } },
    { id: 'fall', name: 'Fall', colors: { circle: '#ffbd5b' } },
];

// --- Sound Library ---
const playPixelCoinSound = () => {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const audioContext = new AudioContext();
    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.1, audioContext.currentTime);
    masterGain.connect(audioContext.destination);
    
    const osc = audioContext.createOscillator();
    osc.type = 'square';
    osc.connect(masterGain);

    const now = audioContext.currentTime;
    osc.frequency.setValueAtTime(1046.50, now); // C6
    osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.05); // G6
    
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    
    osc.start(now);
    osc.stop(now + 0.1);
};


function gameReducer(state: GameState, action: GameAction): GameState {
    switch (action.type) {
        case 'ADD_COINS':
            return {
                ...state,
                coins: state.coins + action.payload.amount,
            };
        case 'ADD_POMODORO_MINUTES': {
            const newTotalMinutes = (state.pomodoroMinutesCompleted || 0) + action.payload.minutes;
            return {
                ...state,
                pomodoroMinutesCompleted: newTotalMinutes,
            };
        }
        case 'SET_DAILY_CHALLENGES':
            return {
                ...state,
                dailyChallenges: action.payload.quests.map(quest => ({
                    id: Date.now() + Math.random(), // Make ID more unique
                    quest,
                    completed: false,
                })),
                lastChallengeResetPomodoroMinutes: state.pomodoroMinutesCompleted || 0,
                dailyCheckpointsClaimed: [],
            };
        case 'COMPLETE_CHALLENGE': {
            const { id } = action.payload;
            const challengeToComplete = state.dailyChallenges.find(c => c.id === id);

            if (!challengeToComplete || challengeToComplete.completed) {
                return state;
            }
            
            if (state.equippedSoundPack === 'sound_pack_retro') {
                playPixelCoinSound();
            }

            let coinsToAdd = 0;

            if (challengeToComplete.isJeopardy) {
                const jeopardyItemPrice = SHOP_ITEMS.find(item => item.id === 'challenge_jeopardy')?.price || 60;
                coinsToAdd = jeopardyItemPrice * 2;
            } else {
                coinsToAdd = QUEST_REWARDS[challengeToComplete.quest.rarity] || 0;
            }

            const newDailyChallenges = state.dailyChallenges.map(c =>
                c.id === id ? { ...c, completed: true } : c
            );

            const completedCount = newDailyChallenges.filter(c => c.completed).length;
            const newClaimed = [...state.dailyCheckpointsClaimed];
            
            // Check for the bonus reward from the progress bar
            for (const checkpoint of DAILY_CHALLENGE_REWARDS) {
                if (completedCount >= checkpoint.count && !state.dailyCheckpointsClaimed.includes(checkpoint.count)) {
                    coinsToAdd += checkpoint.reward;
                    newClaimed.push(checkpoint.count);
                }
            }

            return {
                ...state,
                coins: state.coins + coinsToAdd,
                dailyChallenges: newDailyChallenges,
                dailyCheckpointsClaimed: newClaimed,
            };
        }
        case 'ADD_FLIGHT_LOG_ENTRY': {
            const newEntry = { ...action.payload, id: Date.now() };
            const updatedLog = [newEntry, ...state.flightLog].slice(0, 100);
            return {
                ...state,
                flightLog: updatedLog,
            };
        }
        case 'PURCHASE_ITEM': {
            const { itemId, price } = action.payload;
            const item = SHOP_ITEMS.find(i => i.id === itemId);

            if (!item || state.coins < price) {
                return state;
            }

            if (itemId === 'random_rare_book') {
                const allRareBookCovers = Object.keys(LIBRARY_BOOKS).filter(coverId => coverId.startsWith('cover_rare'));
                const unownedRareBookCovers = allRareBookCovers.filter(coverId => !state.purchasedBookCovers.includes(coverId));

                if (unownedRareBookCovers.length === 0) {
                    return state; // Button should be disabled in UI
                }

                const randomCoverId = unownedRareBookCovers[Math.floor(Math.random() * unownedRareBookCovers.length)];

                const newProgress = { ...state.bookProgress };
                if (!newProgress[randomCoverId]) {
                    newProgress[randomCoverId] = { sessionsCompleted: 0, unlockedChapters: [] };
                }

                return {
                    ...state,
                    coins: state.coins - price,
                    purchasedBookCovers: [...state.purchasedBookCovers, randomCoverId],
                    bookProgress: newProgress,
                };
            }
            
            if (itemId === 'random_common_book') {
                const allCommonBookCovers = Object.keys(LIBRARY_BOOKS).filter(coverId => coverId.startsWith('cover_common'));
                const unownedCommonBookCovers = allCommonBookCovers.filter(coverId => !state.purchasedBookCovers.includes(coverId));

                if (unownedCommonBookCovers.length === 0) {
                    return state; // Button should be disabled in UI
                }

                const randomCoverId = unownedCommonBookCovers[Math.floor(Math.random() * unownedCommonBookCovers.length)];

                const newProgress = { ...state.bookProgress };
                if (!newProgress[randomCoverId]) {
                    newProgress[randomCoverId] = { sessionsCompleted: 0, unlockedChapters: [] };
                }

                return {
                    ...state,
                    coins: state.coins - price,
                    purchasedBookCovers: [...state.purchasedBookCovers, randomCoverId],
                    bookProgress: newProgress,
                };
            }

            if (item.type === 'book-cover') {
                const newProgress = { ...state.bookProgress };
                if (!newProgress[itemId]) {
                    newProgress[itemId] = { sessionsCompleted: 0, unlockedChapters: [] };
                }
                return {
                    ...state,
                    coins: state.coins - price,
                    purchasedBookCovers: [...state.purchasedBookCovers, itemId],
                    bookProgress: newProgress,
                };
            }

            const isConsumable = item.type === 'consumable';
            if (!isConsumable && state.purchasedItemIds.includes(itemId)) {
                return state;
            }

            let newFocusWaterCharges = state.focusWaterCharges || 0;
            let newEspressoShotCharges = state.espressoShotCharges || 0;
            let newAlchemyCharges = state.alchemyCharges || 0;

            let newLuckyCoinCharges = state.luckyCoinCharges || 0;
            let newGoldenLuckyCoinCharges = state.goldenLuckyCoinCharges || 0;
            let newBankFortuneCharges = state.bankFortuneCharges || 0;

            let newBreakTimeExtensionCharges = state.breakTimeExtensionCharges || 0;
            
            if (item.id === 'util_focus_water') newFocusWaterCharges += 1;
            else if (item.id === 'booster_espresso_shot') newEspressoShotCharges += 1;
            else if (item.id === 'booster_alchemy') newAlchemyCharges += 1;
            
            else if (item.id === 'util_lucky_coin') newLuckyCoinCharges += 1;
            else if (item.id === 'util_golden_lucky_coin') newGoldenLuckyCoinCharges += 1;
            else if (item.id === 'util_bank_fortune') newBankFortuneCharges += 1;
            
            else if (item.id === 'task_mini_snack') newBreakTimeExtensionCharges += 2;
            else if (item.id === 'util_youtube_video') newBreakTimeExtensionCharges += 5;
            else if (item.id === 'secret_reys_noodle') newBreakTimeExtensionCharges += 15;


            return {
                ...state,
                coins: state.coins - price,
                purchasedItemIds: isConsumable 
                    ? state.purchasedItemIds 
                    : [...state.purchasedItemIds, itemId],
                focusWaterCharges: newFocusWaterCharges,
                espressoShotCharges: newEspressoShotCharges,
                alchemyCharges: newAlchemyCharges,
                luckyCoinCharges: newLuckyCoinCharges,
                goldenLuckyCoinCharges: newGoldenLuckyCoinCharges,
                bankFortuneCharges: newBankFortuneCharges,
                breakTimeExtensionCharges: newBreakTimeExtensionCharges,
            };
        }
        case 'EQUIP_UNEQUIP_ITEM': {
            const { itemId, itemType } = action.payload;
            switch (itemType) {
                case 'theme': {
                    const currentlyEquipped = state.equippedTheme === itemId;
                    return { ...state, equippedTheme: currentlyEquipped ? null : itemId };
                }
                case 'sound-pack': {
                    const currentlyEquipped = state.equippedSoundPack === itemId;
                    return { ...state, equippedSoundPack: currentlyEquipped ? null : itemId };
                }
                case 'timer-skin': {
                    const currentlyEquipped = state.equippedTimerSkin === itemId;
                    return { ...state, equippedTimerSkin: currentlyEquipped ? null : itemId };
                }
                case 'mascot-item': {
                    const currentlyEquipped = state.equippedMascotItem === itemId;
                    return { ...state, equippedMascotItem: currentlyEquipped ? null : itemId };
                }
                case 'badge': {
                    const currentlyEquipped = state.equippedBadge === itemId;
                    return { ...state, equippedBadge: currentlyEquipped ? null : itemId };
                }
                default:
                    return state;
            }
        }
        case 'ADD_JEOPARDY_QUEST': {
            const { quest } = action.payload;
            const newChallenge: Challenge = {
                id: Date.now() + Math.random(),
                quest,
                completed: false,
                isJeopardy: true,
            };
            return {
                ...state,
                dailyChallenges: [...state.dailyChallenges, newChallenge],
            };
        }
        case 'CONSUME_FOCUS_WATER': {
            return {
                ...state,
                focusWaterCharges: Math.max(0, (state.focusWaterCharges || 0) - 1),
            };
        }
        case 'CONSUME_ESPRESSO_SHOT': {
            return {
                ...state,
                espressoShotCharges: Math.max(0, (state.espressoShotCharges || 0) - 1),
            };
        }
        case 'CONSUME_ALCHEMY': {
            return {
                ...state,
                alchemyCharges: Math.max(0, (state.alchemyCharges || 0) - 1),
            };
        }
        case 'CONSUME_LUCKY_COIN': {
            return {
                ...state,
                luckyCoinCharges: Math.max(0, (state.luckyCoinCharges || 0) - 1),
            };
        }
        case 'CONSUME_GOLDEN_LUCKY_COIN': {
            return {
                ...state,
                goldenLuckyCoinCharges: Math.max(0, (state.goldenLuckyCoinCharges || 0) - 1),
            };
        }
        case 'CONSUME_BANK_FORTUNE': {
            return {
                ...state,
                bankFortuneCharges: Math.max(0, (state.bankFortuneCharges || 0) - 1),
            };
        }
        case 'CONSUME_BREAK_TIME_EXTENSION': {
            return {
                ...state,
                breakTimeExtensionCharges: 0,
            };
        }
        case 'SET_FOCUS_BOOK': {
            const { coverId } = action.payload;
            if (state.activeBookId !== coverId) {
                return {
                    ...state,
                    activeBookId: coverId,
                };
            }
            return state;
        }
        case 'UNLOCK_CHAPTER': {
            const activeBookId = state.activeBookId;
            if (!activeBookId) return state;

            // Extra safeguard for bookProgress
            if (!state.bookProgress) return state;

            const bookData = LIBRARY_BOOKS[activeBookId];
            const currentProgress = state.bookProgress[activeBookId];
            if (!bookData || !currentProgress) return state;

            // The check for chapter length needs to happen after fetching content,
            // but for now, we'll just check against sessionsRequired.
            if (currentProgress.sessionsCompleted >= bookData.sessionsRequired) {
                return state; 
            }

            const newSessionsCompleted = currentProgress.sessionsCompleted + 1;
            const newChapterIndex = currentProgress.unlockedChapters.length;

            return {
                ...state,
                bookProgress: {
                    ...state.bookProgress,
                    [activeBookId]: {
                        sessionsCompleted: newSessionsCompleted,
                        unlockedChapters: [...currentProgress.unlockedChapters, newChapterIndex],
                    }
                }
            };
        }
        default:
            return state;
    }
}


function App() {
  const [isTodoCollapsed, setIsTodoCollapsed] = React.useState(false);
  
  // Lifted state for tasks and sessions
  const [tasks, setTasks] = React.useState<Task[]>(() => {
    try {
        const savedTasks = localStorage.getItem('todo_tasks');
        return savedTasks ? JSON.parse(savedTasks) : initialTasks;
    } catch (error) {
        console.error("Could not parse tasks from localStorage", error);
        return initialTasks;
    }
  });

  const [sessions, setSessions] = React.useState<TimeBlockSession[]>(() => {
    try {
        const saved = localStorage.getItem('time_blocking_sessions');
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        console.error("Failed to load time blocking sessions", e);
        return [];
    }
  });

  const [state, dispatch] = React.useReducer(gameReducer, initialState, (initial) => {
      try {
          const savedStateJSON = localStorage.getItem('game_state');
          if (savedStateJSON) {
              const savedState = JSON.parse(savedStateJSON);
              
              // Validate loaded state and apply defaults for missing or corrupted fields
              if (!savedState || typeof savedState !== 'object') {
                  return initial;
              }
              
              // Migrate old state if coffeeBoosts exists
              if (savedState.coffeeBoosts) {
                savedState.espressoShotCharges = (savedState.espressoShotCharges || 0) + savedState.coffeeBoosts;
                delete savedState.coffeeBoosts;
              }

              // Migration for book state
              let bookProgress = savedState.bookProgress || {};
              let activeBookId = savedState.activeBookId !== undefined ? savedState.activeBookId : null;

              if (savedState.activeBook) {
                  const oldActiveBook = savedState.activeBook as ActiveBook;
                  if (oldActiveBook.coverId) {
                    activeBookId = oldActiveBook.coverId;
                    if (!bookProgress[activeBookId]) {
                        bookProgress[activeBookId] = {
                            sessionsCompleted: oldActiveBook.sessionsCompleted,
                            unlockedChapters: oldActiveBook.unlockedChapters,
                        };
                    }
                  }
                  delete savedState.activeBook;
              }

              return {
                  ...initial,
                  ...savedState,
                  coins: typeof savedState.coins === 'number' ? savedState.coins : initial.coins,
                  pomodoroMinutesCompleted: savedState.pomodoroMinutesCompleted || 0,
                  lastChallengeResetPomodoroMinutes: savedState.lastChallengeResetPomodoroMinutes || 0,
                  // Sanitize arrays
                  dailyChallenges: Array.isArray(savedState.dailyChallenges) 
                      ? savedState.dailyChallenges.filter((c: Challenge) => c && c.id && c.quest) 
                      : [],
                  dailyCheckpointsClaimed: Array.isArray(savedState.dailyCheckpointsClaimed) 
                      ? savedState.dailyCheckpointsClaimed 
                      : [],
                  purchasedItemIds: Array.isArray(savedState.purchasedItemIds) ? savedState.purchasedItemIds : [],
                  flightLog: Array.isArray(savedState.flightLog) 
                      ? savedState.flightLog.filter((e: FlightLogEntry) => e && e.id) 
                      : [],
                  purchasedBookCovers: Array.isArray(savedState.purchasedBookCovers) ? savedState.purchasedBookCovers : [],
                  
                  equippedTheme: savedState.equippedTheme || null,
                  equippedSoundPack: savedState.equippedSoundPack || null,
                  equippedTimerSkin: savedState.equippedTimerSkin || null,
                  equippedMascotItem: savedState.equippedMascotItem || null,
                  equippedBadge: savedState.equippedBadge || null,
                  activeBookId,
                  bookProgress,
              };
          }
          return initial;
      } catch (error) {
          console.error("Could not parse game state from localStorage", error);
          return initial;
      }
  });
  
  const [theme, setTheme] = React.useState(() => {
    return localStorage.getItem('app-theme') || 'dark';
  });

  const [isRunning, setIsRunning] = React.useState(false);
  const [isBookReaderOpen, setIsBookReaderOpen] = React.useState(false);
  const [bookToRead, setBookToRead] = React.useState<string | null>(null);
  const [bookContent, setBookContent] = React.useState<{ chapters: string[] } | null>(null);
  const [isBookLoading, setIsBookLoading] = React.useState(false);


  const openBookReader = (coverId: string) => {
    setBookToRead(coverId);
    setIsBookReaderOpen(true);
  };
  const closeBookReader = () => {
    setIsBookReaderOpen(false);
    setBookToRead(null);
    setBookContent(null);
  };

  React.useEffect(() => {
    if (bookToRead) {
        const bookData = LIBRARY_BOOKS[bookToRead];
        if (bookData) {
            setIsBookLoading(true);
            setBookContent(null);
            fetch(`/books/${bookData.id}.json`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`Network response was not ok: ${response.statusText}`);
                    }
                    return response.json();
                })
                .then(data => {
                    setBookContent(data);
                    setIsBookLoading(false);
                })
                .catch(error => {
                    console.error('Failed to fetch book content:', error);
                    setBookContent({ chapters: ["Error: Could not load book content."] });
                    setIsBookLoading(false);
                });
        }
    }
  }, [bookToRead]);

  // Persist state to localStorage
  React.useEffect(() => {
      localStorage.setItem('game_state', JSON.stringify(state));
  }, [state]);

  React.useEffect(() => {
      localStorage.setItem('todo_tasks', JSON.stringify(tasks));
  }, [tasks]);

  React.useEffect(() => {
      localStorage.setItem('time_blocking_sessions', JSON.stringify(sessions));
  }, [sessions]);

    
    React.useEffect(() => {
      document.body.className = ''; // Clear previous theme classes
      if (theme !== 'dark') { // 'dark' is the default via :root
        document.body.classList.add(`theme-${theme}`);
      }
      localStorage.setItem('app-theme', theme);
    }, [theme]);
    
    const bookReaderData = bookToRead ? LIBRARY_BOOKS[bookToRead] : null;

    const bookPages = React.useMemo(() => {
        if (!bookReaderData) return [];

        const titlePageContent = (
            <div className="main-title-page">
                <h2 className="text-3xl sm:text-4xl font-bold mb-4">{bookReaderData.title}</h2>
                <p className="text-lg sm:text-xl italic">by {bookReaderData.author}</p>
            </div>
        );

        if (isBookLoading || !bookContent) {
            const loadingPageContent = (
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                    <p className="text-xl italic">Loading book...</p>
                </div>
            );
            return [[null, titlePageContent], [loadingPageContent, null]];
        }

        const paginateChapter = (content: string, charsPerPage: number = 1255): string[] => {
            const paragraphs = content.split(/\n\s*\n/).filter(p => p.trim() !== '');
            if (paragraphs.length === 0) return [];
        
            const pages: string[] = [];
            let currentPage = '';
        
            for (const paragraph of paragraphs) {
                // If a single paragraph is too long, split it.
                if (paragraph.length > charsPerPage) {
                    if (currentPage.trim().length > 0) {
                        pages.push(currentPage.trim());
                        currentPage = '';
                    }
        
                    let remainingPara = paragraph;
                    while (remainingPara.length > charsPerPage) {
                        let breakPoint = remainingPara.lastIndexOf(' ', charsPerPage);
                        if (breakPoint <= 0) breakPoint = charsPerPage;
                        pages.push(remainingPara.substring(0, breakPoint));
                        remainingPara = remainingPara.substring(breakPoint).trim();
                    }
                    currentPage = remainingPara;
        
                } else if ((currentPage + '\n\n' + paragraph).length > charsPerPage) {
                    // If adding the next paragraph would overflow, finalize the current page.
                    if (currentPage.trim().length > 0) {
                        pages.push(currentPage.trim());
                    }
                    currentPage = paragraph;
                } else {
                    // Otherwise, add the paragraph to the current page.
                    if (currentPage.length > 0) {
                        currentPage += '\n\n' + paragraph;
                    } else {
                        currentPage = paragraph;
                    }
                }
            }
        
            // Add the last remaining page content if any.
            if (currentPage.trim().length > 0) {
                pages.push(currentPage.trim());
            }
        
            return pages;
        };

        const allContentPages: (string | React.ReactNode)[] = [];

        // Add main title page
        allContentPages.push(titlePageContent);

        bookContent.chapters.forEach((chapterText, index) => {
            const chapterTitleContent = (
                <div className="chapter-title-page">
                    <h3>Chapter {index + 1}</h3>
                </div>
            );

            allContentPages.push(chapterTitleContent);
            
            const paginatedChapter = paginateChapter(chapterText);
            allContentPages.push(...paginatedChapter);
        });

        const chunkedPages = [];
        for (let i = 0; i < allContentPages.length; i += 2) {
            const leftPage = allContentPages[i];
            const rightPage = i + 1 < allContentPages.length ? allContentPages[i + 1] : null;
            chunkedPages.push([leftPage, rightPage]);
        }

        return chunkedPages;
    }, [bookToRead, bookReaderData, bookContent, isBookLoading]);


  return (
    <div 
      className="text-[var(--color-text-primary)] h-screen font-sans flex flex-col antialiased"
      style={{ background: 'var(--color-background)' }}
    >
      <header className="relative z-10 py-1.5 px-2 md:px-4 border-b border-[var(--color-border)] shadow-md bg-[var(--color-header)] backdrop-blur-sm flex-shrink-0 flex items-center justify-between">
        <div className="flex items-center">
          {theme === 'summer' ? (
            <>
              <SummerLogoIcon className="w-6 h-6 md:w-8 md:h-8 animate-spin-slow" />
              <h1 className="summer-title ml-2 md:ml-3 text-sm md:text-base" data-stroke="PomodoriHabit - SummerTheme!">
                PomodoriHabit - SummerTheme!
              </h1>
            </>
          ) : theme === 'fall' ? (
            <>
              <WheatIcon className="w-6 h-6 md:w-8 md:h-8" />
              <h1 className="fall-title ml-2 md:ml-3 text-sm md:text-base" data-stroke="PomodoriHabit - Fall Theme!">
                PomodoriHabit - Fall Theme!
              </h1>
            </>
          ) : (
            <>
              <LogoIcon className="w-6 h-6 md:w-8 md:h-8" />
              <h1 className="text-lg md:text-2xl font-bold tracking-wider text-[var(--color-text-secondary)] ml-2 md:ml-3">
                PomodoriHabit
              </h1>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <RankBox pomodoroMinutesCompleted={state.pomodoroMinutesCompleted} />
          <ThemeSwitcher themes={themes} activeTheme={theme} setTheme={setTheme} />
          <div className="flex items-center gap-1 md:gap-2 bg-[var(--color-interactive-bg)] px-2 py-1 md:px-3 md:py-1.5 rounded-full">
            <HabitCoinIcon className="w-4 h-4 md:w-6 md:h-6" />
            <span className="font-bold text-sm md:text-lg text-amber-400">{state.coins}</span>
          </div>
        </div>
      </header>
      <main className="flex-grow py-1 px-2 md:py-1.5 md:px-6 overflow-hidden">
        <div className="h-full max-w-screen-2xl mx-auto grid grid-cols-[auto_1fr_auto] gap-2 md:gap-[18px] min-h-0">
          <TodoListPanel 
            isCollapsed={isTodoCollapsed} 
            toggleCollapse={() => setIsTodoCollapsed(p => !p)}
            tasks={tasks}
            setTasks={setTasks}
            sessions={sessions}
          />
          <PomodoroPanel 
            dispatch={dispatch} 
            theme={theme} 
            equippedSoundPack={state.equippedSoundPack} 
            focusWaterCharges={state.focusWaterCharges}
            espressoShotCharges={state.espressoShotCharges}
            alchemyCharges={state.alchemyCharges}
            luckyCoinCharges={state.luckyCoinCharges} 
            goldenLuckyCoinCharges={state.goldenLuckyCoinCharges}
            bankFortuneCharges={state.bankFortuneCharges}
            breakTimeExtensionCharges={state.breakTimeExtensionCharges}
            activeBookId={state.activeBookId}
            isRunning={isRunning}
            setIsRunning={setIsRunning}
          />
          <ToolsPanel 
            state={state} 
            dispatch={dispatch} 
            tasks={tasks}
            setTasks={setTasks}
            sessions={sessions}
            setSessions={setSessions}
            theme={theme}
            isRunning={isRunning}
            openBookReader={openBookReader}
          />
        </div>
      </main>
      
      {isBookReaderOpen && bookReaderData && (
          <div className="book-reader-backdrop" onClick={closeBookReader}>
              <button
                  onClick={closeBookReader}
                  className="absolute top-6 right-6 z-[60] text-white bg-black/50 p-2 rounded-full hover:bg-black/75 transition-colors"
                  aria-label="Close book reader"
              >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
              </button>
              <div className="book-reader-modal" onClick={e => e.stopPropagation()}>
                  <div className="container">
                      <div className="sprite-wrapper">
                          <div className="book">
                              <div className="carousel" style={{ '--slides': bookPages.length } as React.CSSProperties}>
                                  <div className="sprite"></div>
                                  {bookPages.map((pagePair, index) => (
                                      <div key={index} className="carousel-item">
                                          <div className="page-container">
                                              <div className={`page left-page ${typeof pagePair[0] !== 'string' ? 'special-page-layout' : ''}`}>
                                                  <div>
                                                      {pagePair[0] && typeof pagePair[0] === 'string'
                                                          ? pagePair[0].split(/\n\s*\n/).map((paragraph, i) => (
                                                              <p key={i} className="book-paragraph" dangerouslySetInnerHTML={{ __html: paragraph }} />
                                                            ))
                                                          : pagePair[0]
                                                      }
                                                  </div>
                                              </div>
                                              <div className={`page right-page ${typeof pagePair[1] !== 'string' ? 'special-page-layout' : ''}`}>
                                                    <div>
                                                      {pagePair[1] && typeof pagePair[1] === 'string'
                                                          ? pagePair[1].split(/\n\s*\n/).map((paragraph, i) => (
                                                              <p key={i} className="book-paragraph" dangerouslySetInnerHTML={{ __html: paragraph }} />
                                                            ))
                                                          : pagePair[1]
                                                      }
                                                  </div>
                                              </div>
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}

export default App;