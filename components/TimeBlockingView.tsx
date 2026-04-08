import React from 'react';
import { TimeBlockSession, SubBlock, Task, PrayerTimings } from '../types';
import { SESSION_COLORS, SUB_BLOCK_COLORS, PRAYER_BLOCK_COLORS } from '../constants';
import ParentSessionCard from './ParentSessionCard';
import PlusIcon from './icons/PlusIcon';
import TaskInjectionModal from './TaskInjectionModal';

// --- Modals defined in the same file to reduce file count ---

interface SessionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (session: TimeBlockSession) => void;
    sessionToEdit: TimeBlockSession | null;
}

const SessionModal: React.FC<SessionModalProps> = ({ isOpen, onClose, onSave, sessionToEdit }) => {
    const [title, setTitle] = React.useState('');
    const [startTime, setStartTime] = React.useState('09:00');
    const [endTime, setEndTime] = React.useState('17:00');
    const [background, setBackground] = React.useState(SESSION_COLORS[0]);

    React.useEffect(() => {
        if (sessionToEdit) {
            setTitle(sessionToEdit.title);
            setStartTime(sessionToEdit.startTime);
            setEndTime(sessionToEdit.endTime);
            setBackground(sessionToEdit.background);
        } else {
            setTitle('');
            setStartTime('09:00');
            setEndTime('17:00');
            setBackground(SESSION_COLORS[0]);
        }
    }, [sessionToEdit, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newSession: TimeBlockSession = {
            id: sessionToEdit ? sessionToEdit.id : `sess_${Date.now()}`,
            title,
            startTime,
            endTime,
            background,
            subBlocks: sessionToEdit ? sessionToEdit.subBlocks : []
        };
        onSave(newSession);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-semibold text-white mb-4">{sessionToEdit ? 'Edit Session' : 'New Session'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Session Title (e.g., Morning Study)" required className="w-full bg-gray-700/50 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    <div className="flex gap-4">
                        <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required className="w-full bg-gray-700/50 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                        <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required className="w-full bg-gray-700/50 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Background</label>
                        <div className="grid grid-cols-7 gap-2">
                            {SESSION_COLORS.map(color => (
                                <button key={color} type="button" onClick={() => setBackground(color)} className={`h-10 w-full rounded ${color} ${background === color ? 'ring-2 ring-offset-2 ring-offset-gray-800 ring-indigo-500' : ''}`}></button>
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 rounded-md text-sm font-medium hover:bg-gray-500">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-[var(--color-button-main-bg)] rounded-md text-sm font-medium hover:bg-[var(--color-button-main-bg-hover)]">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

interface SubBlockModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (block: SubBlock) => void;
    blockToEdit: SubBlock | null;
    session: TimeBlockSession | null;
}

const SubBlockModal: React.FC<SubBlockModalProps> = ({ isOpen, onClose, onSave, blockToEdit, session }) => {
    const [label, setLabel] = React.useState('');
    const [startTime, setStartTime] = React.useState('09:00');
    const [endTime, setEndTime] = React.useState('09:30');
    const [color, setColor] = React.useState(SUB_BLOCK_COLORS[0]);
    const [note, setNote] = React.useState('');

    React.useEffect(() => {
        if (blockToEdit) {
            setLabel(blockToEdit.label);
            setStartTime(blockToEdit.startTime);
            setEndTime(blockToEdit.endTime);
            setColor(blockToEdit.color);
            setNote(blockToEdit.note || '');
        } else if (session) {
            setLabel('');
            setStartTime(session.startTime);
            setEndTime(session.startTime); // Start with 0 duration
            setColor(SUB_BLOCK_COLORS[0]);
            setNote('');
        }
    }, [blockToEdit, session, isOpen]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newBlock: SubBlock = {
            id: blockToEdit ? blockToEdit.id : `block_${Date.now()}`,
            label, startTime, endTime, color, note,
            injectedTaskIds: blockToEdit?.injectedTaskIds
        };
        onSave(newBlock);
        onClose();
    };

    if (!isOpen || !session) return null;

    return (
         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-semibold text-white mb-4">{blockToEdit ? 'Edit Block' : 'New Block'}</h2>
                <p className="text-sm text-gray-400 mb-4 -mt-2">Within session: {session.startTime} - {session.endTime}</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" value={label} onChange={e => setLabel(e.target.value)} placeholder="Block Label (e.g., Read Chapter 1)" required className="w-full bg-gray-700/50 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    <div className="flex gap-4">
                        <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} min={session.startTime} max={session.endTime} required className="w-full bg-gray-700/50 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                        <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} min={startTime} max={session.endTime} required className="w-full bg-gray-700/50 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Color</label>
                        <div className="grid grid-cols-7 gap-2">
                            {SUB_BLOCK_COLORS.map(c => (
                                <button key={c} type="button" onClick={() => setColor(c)} className={`h-10 w-full rounded ${c} ${color === c ? 'ring-2 ring-offset-2 ring-offset-gray-800 ring-indigo-500' : ''}`}></button>
                            ))}
                        </div>
                    </div>
                    <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Optional notes..." rows={3} className="w-full bg-gray-700/50 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
                    <div className="flex justify-end gap-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 rounded-md text-sm font-medium hover:bg-gray-500">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-[var(--color-button-main-bg)] rounded-md text-sm font-medium hover:bg-[var(--color-button-main-bg-hover)]">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- Helper Functions ---
const subtractMinute = (time: string): string => {
    let [hours, minutes] = time.split(':').map(Number);
    if (minutes === 0) {
        minutes = 59;
        hours = hours === 0 ? 23 : hours - 1;
    } else {
        minutes -= 1;
    }
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

const generatePrayerTimeSessions = (data: PrayerTimings, dateStr: string): TimeBlockSession[] => {
    const { timings, date } = data;
    const sessions: TimeBlockSession[] = [];
    const location = 'Denpasar, Indonesia';

    const prayerTimesWithPeriods = [
        { name: 'Fajr', time: timings.Fajr, title: 'Fajr Period' },
        { name: 'Sunrise', time: timings.Sunrise, title: 'Morning (Duha)' },
        { name: 'Dhuhr', time: timings.Dhuhr, title: 'Dhuhr Period' },
        { name: 'Asr', time: timings.Asr, title: 'Asr Period' },
        { name: 'Maghrib', time: timings.Maghrib, title: 'Maghrib Period' },
        { name: 'Isha', time: timings.Isha, title: 'Isha Period' },
    ].sort((a, b) => a.time.localeCompare(b.time));

    for (let i = 0; i < prayerTimesWithPeriods.length; i++) {
        const current = prayerTimesWithPeriods[i];
        const next = prayerTimesWithPeriods[i + 1];

        const startTime = current.time;
        const endTime = next ? subtractMinute(next.time) : '22:00'; // Isha ends at 22:00

        sessions.push({
            id: `prayer_session_${current.name.toLowerCase()}_${dateStr}`,
            title: current.title,
            startTime,
            endTime,
            background: PRAYER_BLOCK_COLORS[i % PRAYER_BLOCK_COLORS.length],
            subBlocks: [],
            date: date.readable,
            location,
            isDefault: true,
        });
    }

    return sessions;
};


// --- Main View Component ---
interface TimeBlockingViewProps {
    tasks: Task[];
    setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
    sessions: TimeBlockSession[];
    setSessions: React.Dispatch<React.SetStateAction<TimeBlockSession[]>>;
}

const TimeBlockingView: React.FC<TimeBlockingViewProps> = ({ tasks, setTasks, sessions, setSessions }) => {
    const [isSessionModalOpen, setIsSessionModalOpen] = React.useState(false);
    const [sessionToEdit, setSessionToEdit] = React.useState<TimeBlockSession | null>(null);
    
    const [isSubBlockModalOpen, setIsSubBlockModalOpen] = React.useState(false);
    const [subBlockToEdit, setSubBlockToEdit] = React.useState<SubBlock | null>(null);
    const [activeSessionId, setActiveSessionId] = React.useState<string | null>(null);
    
    // State for Task Injection Modal
    const [isInjectionModalOpen, setIsInjectionModalOpen] = React.useState(false);
    const [injectionTarget, setInjectionTarget] = React.useState<{sessionId: string, subBlock: SubBlock} | null>(null);
    
    // State for Prayer Times Feature
    const [isLoadingPrayerTimes, setIsLoadingPrayerTimes] = React.useState(true);
    const [prayerTimesError, setPrayerTimesError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const fetchAndIntegratePrayerTimes = async () => {
            const todayStr = new Date().toISOString().split('T')[0];
            const cacheKey = 'prayerTimesCache';
            const prayerSessionCheckId = `prayer_session_fajr_${todayStr}`;

            // Check if prayer sessions for today are already in state to avoid duplicates
            if (sessions.some(s => s.id === prayerSessionCheckId)) {
                setIsLoadingPrayerTimes(false);
                return;
            }

            try {
                let prayerData;
                const cached = localStorage.getItem(cacheKey);
                if (cached) {
                    const { date, data } = JSON.parse(cached);
                    if (date === todayStr) {
                        prayerData = data;
                    }
                }

                if (!prayerData) {
                    const response = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Denpasar&country=Indonesia');
                    if (!response.ok) throw new Error(`API Error: ${response.statusText}`);
                    
                    const result = await response.json();
                    if (result.code !== 200) throw new Error(`API returned status: ${result.status}`);

                    prayerData = result.data;
                    localStorage.setItem(cacheKey, JSON.stringify({ date: todayStr, data: prayerData }));
                }

                const newPrayerSessions = generatePrayerTimeSessions(prayerData, todayStr);
                
                // CRITICAL FIX: Filter out ALL old default sessions before adding new ones.
                setSessions(prevSessions => {
                    const userCreatedSessions = prevSessions.filter(s => !s.isDefault);
                    return [...userCreatedSessions, ...newPrayerSessions];
                });

            } catch (error) {
                console.error("Failed to fetch/integrate prayer times:", error);
                setPrayerTimesError('Could not fetch prayer times. Displaying user-created sessions only.');
            } finally {
                setIsLoadingPrayerTimes(false);
            }
        };

        fetchAndIntegratePrayerTimes();
    }, []); // Run only once on mount

    // Session CRUD
    const handleOpenNewSessionModal = () => {
        setSessionToEdit(null);
        setIsSessionModalOpen(true);
    };

    const handleEditSession = (session: TimeBlockSession) => {
        setSessionToEdit(session);
        setIsSessionModalOpen(true);
    };

    const handleSaveSession = (session: TimeBlockSession) => {
        setSessions(prev => {
            const exists = prev.some(s => s.id === session.id);
            if (exists) {
                return prev.map(s => s.id === session.id ? session : s);
            }
            return [...prev, session];
        });
    };

    const handleDeleteSession = (sessionId: string) => {
        setSessions(prev => prev.filter(s => s.id !== sessionId));
    };

    // Sub-Block CRUD
    const handleAddSubBlock = (sessionId: string) => {
        setActiveSessionId(sessionId);
        setSubBlockToEdit(null);
        setIsSubBlockModalOpen(true);
    };
    
    const handleEditSubBlock = (block: SubBlock, sessionId: string) => {
        setActiveSessionId(sessionId);
        setSubBlockToEdit(block);
        setIsSubBlockModalOpen(true);
    };

    const handleSaveSubBlock = (block: SubBlock) => {
        if (!activeSessionId) return;
        setSessions(prev => prev.map(s => {
            if (s.id === activeSessionId) {
                const exists = s.subBlocks.some(b => b.id === block.id);
                const newSubBlocks = exists
                    ? s.subBlocks.map(b => b.id === block.id ? block : b)
                    : [...s.subBlocks, block];
                return { ...s, subBlocks: newSubBlocks };
            }
            return s;
        }));
    };

    const handleDeleteSubBlock = (subBlockId: string, sessionId: string) => {
        setSessions(prev => prev.map(s => {
            if (s.id === sessionId) {
                return {
                    ...s,
                    subBlocks: s.subBlocks.filter(b => b.id !== subBlockId)
                };
            }
            return s;
        }));
    };

    // Task Injection
    const handleOpenInjectionModal = (subBlock: SubBlock, sessionId: string) => {
        setInjectionTarget({ sessionId, subBlock });
        setIsInjectionModalOpen(true);
    };

    const handleSaveInjectedTasks = (taskIds: number[]) => {
        if (!injectionTarget) return;
        const { sessionId, subBlock } = injectionTarget;

        setSessions(currentSessions =>
            currentSessions.map(session => {
                if (session.id === sessionId) {
                    return {
                        ...session,
                        subBlocks: session.subBlocks.map(sb => {
                            if (sb.id === subBlock.id) {
                                return { ...sb, injectedTaskIds: taskIds };
                            }
                            return sb;
                        })
                    };
                }
                return session;
            })
        );
        setIsInjectionModalOpen(false);
        setInjectionTarget(null);
    };

    const handleToggleTask = (taskId: number) => {
        setTasks(currentTasks => currentTasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
    };

    return (
        <div className="flex-grow flex flex-col overflow-hidden h-full">
            <div className="flex-grow overflow-y-auto pr-2 -mr-2 space-y-5">
                 {isLoadingPrayerTimes && sessions.length === 0 && (
                    <div className="text-center text-gray-400 py-10">
                        <p>Integrating today's prayer schedule...</p>
                    </div>
                )}
                {prayerTimesError && sessions.length === 0 && (
                     <div className="text-center text-red-400 py-10">
                        <p>{prayerTimesError}</p>
                    </div>
                )}

                {sessions.map(session => (
                    <ParentSessionCard 
                        key={session.id}
                        session={session}
                        tasks={tasks}
                        onEditSession={handleEditSession}
                        onDeleteSession={handleDeleteSession}
                        onAddSubBlock={handleAddSubBlock}
                        onEditSubBlock={handleEditSubBlock}
                        onDeleteSubBlock={handleDeleteSubBlock}
                        onOpenInjectionModal={handleOpenInjectionModal}
                        onToggleTask={handleToggleTask}
                    />
                ))}
                
                {!isLoadingPrayerTimes && (
                    <button
                        onClick={handleOpenNewSessionModal}
                        className="w-full min-h-24 border-2 border-dashed border-gray-600 rounded-xl flex flex-col items-center justify-center hover:border-gray-500 hover:bg-gray-700/30 transition-all duration-300 group"
                    >
                        <PlusIcon className="w-8 h-8 text-gray-500 group-hover:text-gray-400 transition-colors" />
                        <span className="mt-2 text-md font-semibold text-gray-500 group-hover:text-gray-400 transition-colors">Add New Time Session</span>
                    </button>
                )}
            </div>

            <SessionModal
                isOpen={isSessionModalOpen}
                onClose={() => setIsSessionModalOpen(false)}
                onSave={handleSaveSession}
                sessionToEdit={sessionToEdit}
            />
            
            <SubBlockModal
                isOpen={isSubBlockModalOpen}
                onClose={() => setIsSubBlockModalOpen(false)}
                onSave={handleSaveSubBlock}
                blockToEdit={subBlockToEdit}
                session={sessions.find(s => s.id === activeSessionId) || null}
            />
            
            {injectionTarget && (
                 <TaskInjectionModal
                    isOpen={isInjectionModalOpen}
                    onClose={() => setIsInjectionModalOpen(false)}
                    onSave={handleSaveInjectedTasks}
                    tasks={tasks}
                    subBlock={injectionTarget.subBlock}
                />
            )}
        </div>
    );
};

export default TimeBlockingView;