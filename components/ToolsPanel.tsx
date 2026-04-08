
// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import saveAs from 'file-saver';
import { JournalEntry, GameState, GameAction, Task, TimeBlockSession, ShopItem } from '../types';
import { ENCOURAGING_QUOTES, SHOP_ITEMS } from '../constants';
import JournalIcon from './icons/JournalIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import ToolsIcon from './icons/ToolsIcon';
import SavedJournalIcon from './icons/SavedJournalIcon';
import PlusIcon from './icons/PlusIcon';
import TrashIcon from './icons/TrashIcon';
import ExternalLinkIcon from './icons/ExternalLinkIcon';
import ShopIcon from './icons/ShopIcon';
import TimeBlockIcon from './icons/TimeBlockIcon';
import TimeBlockingView from './TimeBlockingView';
import WeeklyChallengeIcon from './icons/WeeklyChallengeIcon';
import ChallengeView from './ChallengeView';
import HabitCoinIcon from './icons/HabitCoinIcon';
import InfoIcon from './icons/InfoIcon';
import LogbookIcon from './icons/LogbookIcon';
import ShopMascotView from './ShopMascotView';
import InventoryIcon from './icons/InventoryIcon';
import InventoryView from './InventoryView';
import CustomizeIcon from './icons/CustomizeIcon';
import CustomizeView from './CustomizeView';
import LockIcon from './icons/LockIcon';
import LibraryIcon from './icons/LibraryIcon';
import InfiniteLibraryView from './InfiniteLibraryView';
import MindMapIcon from './icons/MindMapIcon';
import Whiteboard from './Whiteboard';


const toolConfig = {
    "Today's Story": {
        icon: JournalIcon,
        colors: {
            bg: 'bg-sky-700/50',
            hoverBg: 'hover:bg-sky-700',
            text: 'text-sky-300',
        },
    },
    "Whiteboard": {
        icon: MindMapIcon,
        colors: {
            bg: 'bg-slate-700/50',
            hoverBg: 'hover:bg-slate-700',
            text: 'text-slate-300',
        },
    },
    "Saved Journals": {
        icon: SavedJournalIcon,
        colors: {
            bg: 'bg-blue-700/50',
            hoverBg: 'hover:bg-blue-700',
            text: 'text-blue-300',
        },
    },
     "Time Blocking": {
        icon: TimeBlockIcon,
        colors: {
            bg: 'bg-purple-700/50',
            hoverBg: 'hover:bg-purple-700',
            text: 'text-purple-300',
        },
    },
    "Flight Log": {
        icon: LogbookIcon,
        colors: {
            bg: 'bg-cyan-700/50',
            hoverBg: 'hover:bg-cyan-700',
            text: 'text-cyan-300',
        },
    },
    "Challenges": {
        icon: WeeklyChallengeIcon,
        colors: {
            bg: 'bg-rose-700/50',
            hoverBg: 'hover:bg-rose-700',
            text: 'text-rose-300',
        },
    },
    "Infinite Library": {
        icon: LibraryIcon,
        colors: {
            bg: 'bg-orange-700/50',
            hoverBg: 'hover:bg-orange-700',
            text: 'text-orange-300',
        },
    },
    "Shop": {
        icon: ShopIcon,
        colors: {
            bg: 'bg-emerald-700/50',
            hoverBg: 'hover:bg-emerald-700',
            text: 'text-emerald-300',
        },
    },
    "Customize": {
        icon: CustomizeIcon,
        colors: {
            bg: 'bg-indigo-700/50',
            hoverBg: 'hover:bg-indigo-700',
            text: 'text-indigo-300',
        },
    },
    "Inventory": {
        icon: InventoryIcon,
        colors: {
            bg: 'bg-teal-700/50',
            hoverBg: 'hover:bg-teal-700',
            text: 'text-teal-300',
        },
    },
};

const toolOrder: (keyof typeof toolConfig)[] = ["Today's Story", "Whiteboard", "Saved Journals", "Time Blocking", "Flight Log", "Challenges", "Infinite Library", "Shop", "Inventory", "Customize"];

interface ToolButtonProps {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    colorClasses: {
        bg: string;
        hoverBg: string;
        text: string;
    };
    isLocked?: boolean;
}

const initialJournalEntries: JournalEntry[] = [
    { id: 1, title: 'The Aeronautical Engineering', link: 'https://example.com' },
    { id: 2, title: 'Digital Avionics Basics', link: 'https://www.google.com' },
];

const ToolButton: React.FC<ToolButtonProps> = ({ icon, label, onClick, colorClasses, isLocked }) => {
    const lockedClasses = isLocked ? 'opacity-60 cursor-not-allowed' : '';
    return (
        <button onClick={isLocked ? undefined : onClick} className={`w-full flex items-center gap-3 p-3 rounded-lg ${colorClasses.bg} ${!isLocked ? colorClasses.hoverBg : ''} transition-colors text-left ${lockedClasses}`}>
            <div className={colorClasses.text}>{icon}</div>
            <span className="font-bold text-[var(--color-tool-label)] text-sm">{label}</span>
        </button>
    );
};

const FlightLogView: React.FC<{ state: GameState; dispatch: React.Dispatch<GameAction> }> = ({ state, dispatch }) => {
    const quote = React.useMemo(() => {
        if (!ENCOURAGING_QUOTES || ENCOURAGING_QUOTES.length === 0) {
            return "Keep up the great work!";
        }
        return ENCOURAGING_QUOTES[Math.floor(Math.random() * ENCOURAGING_QUOTES.length)];
    }, []);

    return (
        <div 
            className="flex-grow flex flex-col h-full rounded-2xl shadow-md p-4 overflow-hidden"
            style={{ background: 'var(--color-tool-view-bg)' }}
        >
            <div className="flex-shrink-0 text-center mb-4 border-b border-gray-700/50 pb-3">
                <p className="text-md italic text-gray-300">"{quote}"</p>
            </div>
            
            <div className="flex-grow overflow-y-auto pr-2 -mr-2 space-y-3">
                {state.flightLog && state.flightLog.length > 0 ? (
                    state.flightLog.map((entry, index) => (
                        <div key={entry.id} className={`bg-gray-800/60 p-3 rounded-lg ${index === 0 ? 'animate-fade-in-down' : ''}`}>
                            <div className="flex justify-between items-center text-xs text-gray-400 mb-1.5">
                                <span className="font-semibold">{new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                <span>{new Date(entry.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className="text-sm text-gray-200 leading-snug">{entry.note}</p>
                             <div className="flex items-center justify-end gap-3 mt-2 text-xs text-gray-400">
                                <span>Duration: {entry.duration} min</span>
                                <div className="text-amber-400 font-semibold flex items-center gap-1">
                                    <span>+{entry.coinsEarned}</span>
                                    <HabitCoinIcon className="w-3.5 h-3.5" />
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center text-gray-500 pt-16">
                        <LogbookIcon className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                        <h4 className="font-semibold text-lg text-gray-400">Logbook is Empty</h4>
                        <p className="text-sm mt-1">Complete a Pomodoro session to log your flight!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

interface ToolsPanelProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  sessions: TimeBlockSession[];
  setSessions: React.Dispatch<React.SetStateAction<TimeBlockSession[]>>;
  theme: string;
  isRunning: boolean;
  openBookReader: (coverId: string) => void;
}

export interface ShopItemWithStock extends ShopItem {
    stock?: number;
}

const ToolsPanel: React.FC<ToolsPanelProps> = ({ state, dispatch, tasks, setTasks, sessions, setSessions, theme, isRunning, openBookReader }) => {
    const [isCollapsed, setIsCollapsed] = React.useState(false);
    const toggleCollapse = () => setIsCollapsed(p => !p);
    const [activeTool, setActiveTool] = React.useState<string | null>(null);
    const [journalText, setJournalText] = React.useState('');
    const [journalEntries, setJournalEntries] = React.useState<JournalEntry[]>(() => {
        try {
            const saved = localStorage.getItem('journal_entries');
            return saved ? JSON.parse(saved) : initialJournalEntries;
        } catch (error) {
            console.error("Could not parse journal entries from localStorage", error);
            return initialJournalEntries;
        }
    });
    const [showCustomizeWarning, setShowCustomizeWarning] = React.useState(false);
    
    // Whiteboard state
    const [isWhiteboardOpen, setIsWhiteboardOpen] = React.useState(false);
    
    const [shopItems, setShopItems] = React.useState<ShopItemWithStock[]>([]);
    const [pomodoroMinutesAtRefresh, setPomodoroMinutesAtRefresh] = React.useState(0);
    const [refreshTrigger, setRefreshTrigger] = React.useState(0);
    const [isShopLoading, setIsShopLoading] = React.useState(false);
    const prevRefreshTrigger = React.useRef(refreshTrigger);

    const productivityTools = toolOrder.slice(0, 5); // Increased for Whiteboard
    const gameTools = toolOrder.slice(5);

    const isCustomizeLocked = false; // Unlocked for everyone as long as timer isn't running
    
    React.useEffect(() => {
        if (activeTool !== 'Shop') {
            return;
        }
        
        const REFRESH_POMODORO_MINUTES = 50;
        const CACHE_KEY = 'shop_items_cache';
        
        const getStockForItem = (item: ShopItem): number | undefined => {
            const isStocked = item.type === 'consumable';
            if (!isStocked) {
                return undefined;
            }
        
            let stock = 1;
            const rand = Math.random();
        
            const probabilities = {
                common: { two: 0.40, three: 0.05 },
                rare: { two: 0.10, three: 0.01 },
                epic: { two: 0.03, three: 0.001 },
                legendary: { two: 0.03, three: 0.001 },
                secret: { two: 0.03, three: 0.001 },
            };
        
            const probs = probabilities[item.rarity];
            if (probs) {
                if (rand < probs.three) {
                    stock = 3;
                } else if (rand < probs.two) {
                    stock = 2;
                }
            }
            return stock;
        };

        const isManualRefresh = prevRefreshTrigger.current !== refreshTrigger;
        if (isManualRefresh) {
            prevRefreshTrigger.current = refreshTrigger;
        }

        const cachedData = localStorage.getItem(CACHE_KEY);
        let isTimeToRefresh = false;

        if (cachedData) {
            try {
                const { pomodoroMinutesAtRefresh: cachedMinutes } = JSON.parse(cachedData);
                isTimeToRefresh = (state.pomodoroMinutesCompleted - cachedMinutes) >= REFRESH_POMODORO_MINUTES;
            } catch (e) {
                console.error("Cache parse error, forcing refresh", e);
            }
        }

        const shouldRefresh = isManualRefresh || !cachedData || isTimeToRefresh;

        if (!shouldRefresh && cachedData) {
            try {
                const { items } = JSON.parse(cachedData);
                setShopItems(items);
            } catch (e) {
                console.error("Cache parse error during load", e);
            }
            return;
        }

        // If we reach here, a refresh is happening. Show loader and generate items.
        setIsShopLoading(true);
        setTimeout(() => setIsShopLoading(false), 3000);

        const allItems = [...SHOP_ITEMS];
        const newItems: ShopItem[] = [];
        const selectedIds = new Set<string>();

        const getItemByRarity = () => {
            const rand = Math.random() * 100;
            let targetRarity: ShopItem['rarity'];
            if (rand < 2.5) targetRarity = 'secret';
            else if (rand < 10) targetRarity = 'legendary';
            else if (rand < 30) targetRarity = 'epic';
            else if (rand < 60) targetRarity = 'rare';
            else targetRarity = 'common';
            return targetRarity;
        };

        while (newItems.length < 8 && allItems.filter(i => !selectedIds.has(i.id)).length > 0) {
            const targetRarity = getItemByRarity();
            let pool = allItems.filter(item => item.rarity === targetRarity && !selectedIds.has(item.id));
            if (pool.length === 0) pool = allItems.filter(item => !selectedIds.has(item.id));
            if(pool.length > 0) {
                const selected = pool[Math.floor(Math.random() * pool.length)];
                selectedIds.add(selected.id);
                newItems.push(selected);
            }
        }

        const newItemsWithStock: ShopItemWithStock[] = newItems.map(item => ({
            ...item,
            stock: getStockForItem(item),
        }));
        
        setShopItems(newItemsWithStock);
        const currentPomodoroMinutes = state.pomodoroMinutesCompleted || 0;
        setPomodoroMinutesAtRefresh(currentPomodoroMinutes);
        
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ items: newItemsWithStock, pomodoroMinutesAtRefresh: currentPomodoroMinutes }));
        } catch (e) {
            console.error("Failed to write to shop cache", e);
        }
        
    }, [activeTool, state.pomodoroMinutesCompleted, refreshTrigger]);

    const REFRESH_POMODORO_MINUTES = 50;
    const pomodoroProgress = Math.max(0, (state.pomodoroMinutesCompleted || 0) - pomodoroMinutesAtRefresh);
    const progressPercent = Math.min(100, (pomodoroProgress / REFRESH_POMODORO_MINUTES) * 100);
    const minutesRemaining = Math.max(0, REFRESH_POMODORO_MINUTES - pomodoroProgress);

    React.useEffect(() => {
        localStorage.setItem('journal_entries', JSON.stringify(journalEntries));
    }, [journalEntries]);

    const handleRefresh = () => {
        setRefreshTrigger(t => t + 1);
    };

    const handleToolClick = (toolName: string) => {
        if (toolName === 'Whiteboard') {
            setIsWhiteboardOpen(true);
            return;
        }

        if (toolName === 'Customize' && isCustomizeLocked) {
            setShowCustomizeWarning(true);
            setTimeout(() => setShowCustomizeWarning(false), 3000);
            return;
        }

        if (isCollapsed) {
            toggleCollapse();
        }

        setTimeout(() => {
            setActiveTool(toolName);
        }, isCollapsed ? 250 : 0);
    };

    const handleCloseFocusedView = () => {
        setActiveTool(null);
    };
    
    const handleSaveJournal = () => {
        if (!journalText.trim()) return;

        const today = new Date();
        const formattedDate = today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        const filename = `Journal-${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}.docx`;

        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        children: [new TextRun({ text: `Journal Entry: ${formattedDate}`, bold: true, size: 28 })],
                        heading: HeadingLevel.HEADING_1,
                    }),
                    new Paragraph({ text: '' }),
                    ...journalText.split('\n').map(line => new Paragraph({ children: [new TextRun(line)] })),
                ],
            }],
        });

        Packer.toBlob(doc).then((blob: Blob) => {
            saveAs(blob, filename);
        });
    };

    const handleJournalPrompt = (prompt: string) => {
        const formattedPrompt = `## ${prompt}\n\n`;
        setJournalText(prev => {
            const trimmedPrev = prev.trim();
            if (trimmedPrev) {
                return `${trimmedPrev}\n\n${formattedPrompt}`;
            }
            return formattedPrompt;
        });
    };

    const handleAddJournalEntry = () => {
        const newEntry: JournalEntry = {
            id: Date.now(),
            title: 'New Title',
            link: 'https://',
        };
        setJournalEntries([...journalEntries, newEntry]);
    };

    const handleUpdateJournalEntry = (id: number, field: 'title' | 'link', value: string) => {
        setJournalEntries(journalEntries.map(entry =>
            entry.id === id ? { ...entry, [field]: value } : entry
        ));
    };
    
    const handleDeleteJournalEntry = (id: number) => {
        setJournalEntries(journalEntries.filter(entry => entry.id !== id));
    };
    
    const effectiveIsCollapsed = isCollapsed && !activeTool;
    const widthClass = effectiveIsCollapsed ? 'w-12 md:w-16' : 
        (activeTool ? 'w-[50vw] md:w-[26rem] lg:w-[30rem]' : 'w-16 md:w-28 lg:w-56');

    return (
        <div 
            className={`rounded-xl flex flex-col h-full transition-all duration-500 ease-in-out relative overflow-hidden ${widthClass}`}
            style={{ background: 'var(--color-panel)' }}
        >
            <Whiteboard isOpen={isWhiteboardOpen} onClose={() => setIsWhiteboardOpen(false)} />

            <div className={`w-full h-full flex flex-col transition-opacity duration-300 relative ${effectiveIsCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                
                <div className={`p-4 flex flex-col h-full w-full absolute inset-0 transition-all duration-300 ease-in-out ${activeTool ? 'opacity-0 -translate-x-4 pointer-events-none' : 'opacity-100 translate-x-0'}`}>
                    <button onClick={toggleCollapse} className="w-full flex items-center justify-between mb-4 flex-shrink-0 text-left p-1 -m-1 rounded-lg hover:bg-[var(--color-interactive-bg-hover)] transition-colors" aria-label="Collapse Tools">
                        <h2 className="text-lg font-semibold text-[var(--color-text-secondary)]">Tools</h2>
                        <ChevronRightIcon className="w-5 h-5" />
                    </button>
                    <div className="space-y-3 flex-shrink-0">
                         {productivityTools.map(toolName => {
                            const config = toolConfig[toolName as keyof typeof toolConfig];
                            const IconComponent = config.icon;
                            return (
                                <ToolButton 
                                    key={toolName}
                                    icon={<IconComponent className="w-5 h-5" />} 
                                    label={toolName} 
                                    onClick={() => handleToolClick(toolName)} 
                                    colorClasses={config.colors}
                                />
                            );
                        })}
                        <div className="py-2"><hr className="border-t border-[var(--color-border)]" /></div>
                        {gameTools.map(toolName => {
                            const config = toolConfig[toolName as keyof typeof toolConfig];
                            const IconComponent = config.icon;
                            const isCustomizeTool = toolName === "Customize";
                            const isCustomizeFeatureLocked = isCustomizeTool && isCustomizeLocked;
                            const isSessionActiveLocked = isRunning && (toolName === 'Shop' || toolName === 'Customize' || toolName === 'Infinite Library');
                            const isEffectivelyLocked = isCustomizeFeatureLocked || isSessionActiveLocked;

                            return (
                                <div key={toolName} className="relative group">
                                    <ToolButton 
                                        icon={isCustomizeFeatureLocked ? <LockIcon className="w-5 h-5" /> : <IconComponent className="w-5 h-5" />} 
                                        label={toolName} 
                                        onClick={() => handleToolClick(toolName)} 
                                        colorClasses={config.colors}
                                        isLocked={isEffectivelyLocked}
                                    />
                                    {isSessionActiveLocked && (
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                            Unavailable during a session
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gray-900"></div>
                                        </div>
                                    )}
                                    {isCustomizeFeatureLocked && !isSessionActiveLocked && showCustomizeWarning && (
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-red-800 text-white text-xs rounded-lg shadow-lg z-20 animate-fade-in-down">
                                            Only for Epic-Legendary Themes!
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-red-800"></div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {activeTool && (
                     <div className={`p-4 flex flex-col h-full w-full absolute inset-0 transition-all duration-300 ease-in-out ${activeTool ? 'opacity-100 translate-x-0 delay-150' : 'opacity-0 translate-x-4 pointer-events-none'}`}>
                        <div className="flex items-center justify-between mb-4 flex-shrink-0">
                            <div className="flex items-center flex-grow min-w-0 mr-4">
                                <button onClick={handleCloseFocusedView} className="p-1.5 rounded-full hover:bg-gray-700/50 transition-colors" aria-label="Go back to tools list">
                                    <ChevronLeftIcon className="w-5 h-5 text-[var(--color-text-secondary)]" />
                                </button>
                                <h3 className="font-semibold text-[var(--color-text-secondary)] text-lg ml-2">{activeTool}</h3>
                                {activeTool === 'Shop' && (
                                    <div className="ml-4" style={{ width: '30%' }}>
                                        <div className="w-full bg-gray-700 rounded-full h-2.5" title={`${minutesRemaining} Pomodoro min remaining`}>
                                            <div 
                                                className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500" 
                                                style={{ width: `${progressPercent}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                            {activeTool === "Time Blocking" && (
                                <div className="relative group flex-shrink-0">
                                    <InfoIcon className="w-6 h-6 text-gray-400 cursor-pointer" />
                                    <div className="absolute top-1/2 -translate-y-1/2 right-full mr-3 mt-5 w-64 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                                        <strong>Disclaimer:</strong> The sync is used to make everything connected, not make it overwhelm. Keep using Time Blocking to plan your best day and To-Do List to make it into reality!
                                        <div className="absolute top-1/2 -translate-y-1/2 left-full w-0 h-0 border-y-4 border-y-transparent border-l-4 border-l-gray-900"></div>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {activeTool === "Today's Story" ? (
                            <div className="flex-grow flex flex-col overflow-hidden">
                                <textarea
                                    value={journalText}
                                    onChange={(e) => setJournalText(e.target.value)}
                                    placeholder="Write your story for today..."
                                    className="w-full flex-grow-[4] border border-gray-600 rounded-lg p-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                                    style={{ background: 'var(--color-tool-view-bg)' }}
                                />
                                <div className="my-3 flex-shrink-0">
                                    <p className="text-xs text-[var(--color-text-tertiary)] mb-2 font-semibold">Journal Prompts</p>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => handleJournalPrompt("What did you learn today?")}
                                            className="text-xs px-3 py-1.5 rounded-full bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)] text-[var(--color-text-secondary)] transition-colors"
                                        >
                                            What did you learn today?
                                        </button>
                                        <button
                                            onClick={() => handleJournalPrompt("What are you grateful for today?")}
                                            className="text-xs px-3 py-1.5 rounded-full bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)] text-[var(--color-text-secondary)] transition-colors"
                                        >
                                            What are you grateful for today?
                                        </button>
                                        <button
                                            onClick={() => handleJournalPrompt("How can I improve tomorrow?")}
                                            className="text-xs px-3 py-1.5 rounded-full bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)] text-[var(--color-text-secondary)] transition-colors"
                                        >
                                            How can I improve tomorrow?
                                        </button>
                                        <button
                                            onClick={() => handleJournalPrompt("What was the highlight of my day?")}
                                            className="text-xs px-3 py-1.5 rounded-full bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)] text-[var(--color-text-secondary)] transition-colors"
                                        >
                                            What was the highlight of my day?
                                        </button>
                                        <button
                                            onClick={() => handleJournalPrompt("What challenge did I overcome?")}
                                            className="text-xs px-3 py-1.5 rounded-full bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)] text-[var(--color-text-secondary)] transition-colors"
                                        >
                                            What challenge did I overcome?
                                        </button>
                                        <button
                                            onClick={() => handleJournalPrompt("What am I looking forward to?")}
                                            className="text-xs px-3 py-1.5 rounded-full bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)] text-[var(--color-text-secondary)] transition-colors"
                                        >
                                            What am I looking forward to?
                                        </button>
                                    </div>
                                </div>
                                <div className="flex-grow-[1]"></div>
                                <button
                                    onClick={handleSaveJournal}
                                    disabled={!journalText.trim()}
                                    className="w-full bg-[var(--color-button-main-bg)] text-white py-2 rounded-md hover:bg-[var(--color-button-main-bg-hover)] transition-colors shadow-lg flex-shrink-0 disabled:bg-indigo-800 disabled:cursor-not-allowed"
                                >
                                    Save as .docx
                                </button>
                            </div>
                        ) : activeTool === "Saved Journals" ? (
                            <div className="flex-grow flex flex-col overflow-hidden rounded-lg" style={{ background: 'var(--color-tool-view-bg)' }}>
                                <div className="flex-grow p-4 overflow-y-auto">
                                    {journalEntries.map(entry => (
                                        <div key={entry.id}>
                                            <div className="group flex gap-3">
                                                <div className="flex-shrink-0 pt-1">
                                                    <button
                                                        onClick={() => handleDeleteJournalEntry(entry.id)}
                                                        className="p-1.5 rounded-full bg-gray-800/50 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        aria-label="Delete entry"
                                                    >
                                                        <TrashIcon className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <div className="flex-grow min-w-0">
                                                    <input
                                                        type="text"
                                                        value={entry.title}
                                                        onChange={(e) => handleUpdateJournalEntry(entry.id, 'title', e.target.value)}
                                                        placeholder="Title"
                                                        className="bg-transparent text-white font-bold text-base w-full focus:outline-none focus:bg-gray-700/50 rounded p-1 transition-colors"
                                                    />
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <input
                                                            type="text"
                                                            value={entry.link}
                                                            onChange={(e) => handleUpdateJournalEntry(entry.id, 'link', e.target.value)}
                                                            placeholder="https://example.com"
                                                            className="bg-transparent text-blue-400 text-sm w-full focus:outline-none focus:bg-gray-700/50 rounded p-1 transition-colors flex-grow"
                                                        />
                                                         <a href={entry.link} target="_blank" rel="noopener noreferrer" className="flex-shrink-0" title="Open link in new tab">
                                                            <ExternalLinkIcon className="w-4 h-4 text-gray-400 hover:text-white transition-colors" />
                                                        </a>
                                                    </div>
                                                </div>
                                            </div>
                                            <hr className="border-t border-gray-700 my-4" />
                                        </div>
                                    ))}
                                    <button
                                        onClick={handleAddJournalEntry}
                                        className="w-full h-24 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center hover:border-gray-500 hover:bg-gray-700/30 transition-colors group"
                                    >
                                        <PlusIcon className="w-6 h-6 text-gray-500 group-hover:text-gray-400 transition-colors" />
                                        <span className="mt-2 text-sm font-semibold text-gray-500 group-hover:text-gray-400 transition-colors">Add more study material</span>
                                    </button>
                                </div>
                            </div>
                        ) : activeTool === "Time Blocking" ? (
                            <TimeBlockingView 
                                tasks={tasks}
                                setTasks={setTasks}
                                sessions={sessions}
                                setSessions={setSessions}
                            />
                        ) : activeTool === "Flight Log" ? (
                            <FlightLogView state={state} dispatch={dispatch} />
                        ) : activeTool === "Challenges" ? (
                            <ChallengeView state={state} dispatch={dispatch} />
                        ) : activeTool === "Infinite Library" ? (
                            <InfiniteLibraryView state={state} dispatch={dispatch} openBookReader={openBookReader} />
                        ) : activeTool === "Shop" ? (
                            <ShopMascotView 
                                state={state} 
                                dispatch={dispatch} 
                                theme={theme}
                                shopItems={shopItems}
                                setShopItems={setShopItems}
                                onRefresh={handleRefresh}
                                isShopLoading={isShopLoading}
                             />
                        ) : activeTool === "Inventory" ? (
                            <InventoryView state={state} dispatch={dispatch} />
                        ) : activeTool === "Customize" ? (
                            <CustomizeView />
                        ) : (
                            <div className="flex-grow rounded-lg p-4 overflow-y-auto" style={{ background: 'var(--color-tool-view-bg)' }}>
                                <p className="text-sm text-gray-400">Content for {activeTool.toLowerCase()} will appear here.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className={`absolute top-0 left-0 w-full h-full flex flex-col items-center p-3 transition-opacity duration-300 ease-in-out ${effectiveIsCollapsed ? 'opacity-100 delay-150' : 'opacity-0 pointer-events-none'}`}>
                <div className="flex flex-col items-center gap-4">
                    <button onClick={toggleCollapse} className="p-2 rounded-lg hover:bg-gray-700/50" aria-label="Expand Tools">
                        <ToolsIcon className="w-7 h-7 text-gray-400"/>
                    </button>
                    {productivityTools.map(toolName => {
                        const config = toolConfig[toolName as keyof typeof toolConfig];
                        const IconComponent = config.icon;
                        return (
                            <button 
                                key={toolName}
                                onClick={() => handleToolClick(toolName)} 
                                className={`p-2 rounded-lg ${config.colors.bg} ${config.colors.hoverBg} transition-colors`} 
                                aria-label={toolName}>
                                <IconComponent className={`w-6 h-6 ${config.colors.text}`} />
                            </button>
                        );
                    })}
                    <div className="w-full px-2"><hr className="border-t border-gray-600" /></div>
                    {gameTools.map(toolName => {
                        const config = toolConfig[toolName as keyof typeof toolConfig];
                        const IconComponent = config.icon;
                        const isCustomizeTool = toolName === "Customize";
                        const isCustomizeFeatureLocked = isCustomizeTool && isCustomizeLocked;
                        const isSessionActiveLocked = isRunning && (toolName === 'Shop' || toolName === 'Customize' || toolName === 'Infinite Library');
                        const isEffectivelyLocked = isCustomizeFeatureLocked || isSessionActiveLocked;

                        return (
                            <div key={toolName} className="relative group">
                                <button 
                                    onClick={() => handleToolClick(toolName)} 
                                    className={`p-2 rounded-lg ${config.colors.bg} ${!isEffectivelyLocked ? config.colors.hoverBg : ''} transition-colors ${isEffectivelyLocked ? 'opacity-60 cursor-not-allowed' : ''}`} 
                                    aria-label={toolName}
                                    disabled={isEffectivelyLocked}
                                >
                                    {isCustomizeFeatureLocked ? <LockIcon className={`w-6 h-6 ${config.colors.text}`} /> : <IconComponent className={`w-6 h-6 ${config.colors.text}`} />}
                                </button>
                                {isSessionActiveLocked && (
                                    <div className="absolute top-1/2 -translate-y-1/2 left-full ml-3 w-max px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                        Unavailable during a session
                                        <div className="absolute top-1/2 -translate-y-1/2 right-full w-0 h-0 border-y-4 border-y-transparent border-r-4 border-r-gray-900"></div>
                                    </div>
                                )}
                                {isCustomizeFeatureLocked && !isSessionActiveLocked && showCustomizeWarning && (
                                    <div className="absolute top-1/2 -translate-y-1/2 left-full ml-3 w-max px-3 py-1.5 bg-red-800 text-white text-xs rounded-lg shadow-lg z-20 animate-fade-in-down">
                                        Only for Epic-Legendary Themes!
                                        <div className="absolute top-1/2 -translate-y-1/2 right-full w-0 h-0 border-y-4 border-y-transparent border-r-4 border-r-red-800"></div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ToolsPanel;
