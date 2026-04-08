// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';
import { Task, TimeBlockSession } from '../types';
import { SESSION_TAG_COLORS } from '../constants';
import PlusIcon from './icons/PlusIcon';
import TrashIcon from './icons/TrashIcon';
import PencilIcon from './icons/PencilIcon';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import ListIcon from './icons/ListIcon';

interface TodoListPanelProps {
    isCollapsed: boolean;
    toggleCollapse: () => void;
    tasks: Task[];
    setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
    sessions: TimeBlockSession[];
}

const priorityConfig: { [key in Task['priority']]: { color: string } } = {
    high: { color: 'bg-red-500' },
    medium: { color: 'bg-orange-400' },
    low: { color: 'bg-blue-500' },
};

const priorityOrder: { [key in Task['priority']]: number } = {
    high: 3,
    medium: 2,
    low: 1,
};

const playTaskCompleteSound = () => {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;

    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // A high-pitched, short "plink" sound for task completion
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A5 note

    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
};

const TodoListPanel: React.FC<TodoListPanelProps> = ({ isCollapsed, toggleCollapse, tasks, setTasks, sessions }) => {
    const [newTask, setNewTask] = React.useState('');
    const [newPriority, setNewPriority] = React.useState<Task['priority']>('medium');
    const [newSessionId, setNewSessionId] = React.useState<string>('');
    const [editingTask, setEditingTask] = React.useState<Task | null>(null);
    const [sortBy, setSortBy] = React.useState<'default' | 'priority'>('default');
    const editInputRef = React.useRef<HTMLTextAreaElement>(null);

    React.useEffect(() => {
        if (editingTask && editInputRef.current) {
            editInputRef.current.focus();
        }
    }, [editingTask]);

    const sortedTasks = React.useMemo(() => {
        if (sortBy === 'priority') {
            return [...tasks].sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
        }
        return tasks;
    }, [tasks, sortBy]);

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTask.trim()) {
            const taskToAdd: Task = { 
                id: Date.now(), 
                text: newTask.trim(), 
                completed: false, 
                priority: newPriority,
                sessionId: newSessionId || undefined,
            };
            setTasks(prevTasks => [...prevTasks, taskToAdd]);
            setNewTask('');
            setNewPriority('medium');
            setNewSessionId('');
        }
    };
    
    const handleToggleComplete = (id: number) => {
        const taskToToggle = tasks.find(task => task.id === id);
        if (taskToToggle && !taskToToggle.completed) {
            playTaskCompleteSound();
        }
        setTasks(tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
    };

    const handleDeleteTask = (id: number) => {
        setTasks(tasks.filter(task => task.id !== id));
    };

    const handleStartEdit = (task: Task) => {
        setEditingTask({ ...task });
    };

    const handleUpdateTask = () => {
        if (editingTask && editingTask.text.trim()) {
            setTasks(tasks.map(task => task.id === editingTask.id ? editingTask : task));
        }
        setEditingTask(null);
    };

    return (
        <div 
            className={`rounded-xl flex flex-col h-full transition-all duration-500 ease-in-out relative overflow-hidden ${isCollapsed ? 'w-12 md:w-16 p-2 md:p-3' : 'w-[35vw] md:w-[240px] lg:w-[314px] p-2 md:p-4'}`}
            style={{ background: 'var(--color-panel)' }}
        >
            
            {/* Expanded Content */}
            <div className={`flex flex-col h-full w-full transition-opacity duration-300 ease-in-out ${!isCollapsed ? 'opacity-100 delay-150' : 'opacity-0 pointer-events-none'}`}>
                <button onClick={toggleCollapse} className="w-full flex items-center justify-between mb-4 flex-shrink-0 text-left p-1 -m-1 rounded-lg hover:bg-[var(--color-interactive-bg-hover)] transition-colors" aria-label="Collapse To-Do List">
                    <h2 className="text-lg font-semibold text-[var(--color-text-secondary)]">To-Do List</h2>
                    <ChevronLeftIcon className="w-5 h-5" />
                </button>
                <form onSubmit={handleAddTask} className="flex-shrink-0 mb-2">
                    <div className="flex gap-2 mb-2">
                        <input
                            type="text"
                            value={newTask}
                            onChange={(e) => setNewTask(e.target.value)}
                            placeholder="Add a new task..."
                            className="flex-grow min-w-0 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                         <select
                            value={newPriority}
                            onChange={(e) => setNewPriority(e.target.value as Task['priority'])}
                            className="bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-md px-2 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            aria-label="Set priority for new task"
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                        <button type="submit" className="bg-[var(--color-button-main-bg)] p-2 rounded-md hover:bg-[var(--color-button-main-bg-hover)] transition-colors" aria-label="Add Task">
                            <PlusIcon className="w-5 h-5" />
                        </button>
                    </div>
                    <select
                        value={newSessionId}
                        onChange={(e) => setNewSessionId(e.target.value)}
                        className="w-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-md px-2 py-1.5 text-xs text-[var(--color-text-secondary)] focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        aria-label="Assign to session"
                    >
                        <option value="">Assign to Session (Optional)</option>
                        {sessions.map(session => (
                            <option key={session.id} value={session.id}>{session.title}</option>
                        ))}
                    </select>
                </form>
                <div className="flex items-center justify-end mb-2 flex-shrink-0">
                    <label htmlFor="sort-tasks" className="text-xs text-[var(--color-text-tertiary)] mr-2">Sort by:</label>
                    <select
                        id="sort-tasks"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'default' | 'priority')}
                        className="bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-md px-2 py-1 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                        <option value="default">Default</option>
                        <option value="priority">Priority</option>
                    </select>
                </div>
                <ul id="checklist" className="overflow-y-auto flex-grow pr-1 max-h-[36rem] divide-y divide-[var(--color-border)]">
                    {sortedTasks.map(task => {
                        const assignedSession = sessions.find(s => s.id === task.sessionId);
                        const tagStyle = assignedSession 
                            ? SESSION_TAG_COLORS[assignedSession.background] || { bg: 'bg-purple-800/50', text: 'text-purple-300' }
                            : null;
                        
                        return (
                            <li key={task.id} className="group p-3 transition-colors hover:bg-[var(--color-interactive-bg-hover)]">
                                <div className="flex items-start pt-1">
                                     <div className="w-6 mr-2 flex items-center justify-center pt-1" title={`Priority: ${task.priority}`}>
                                        <div className={`w-2.5 h-2.5 rounded-full ${priorityConfig[task.priority].color}`}>
                                        </div>
                                    </div>
                                    {editingTask?.id === task.id ? (
                                         <div className="flex-grow flex items-start gap-2" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) { handleUpdateTask(); }}}>
                                            <textarea
                                                ref={editInputRef}
                                                value={editingTask.text}
                                                onChange={(e) => setEditingTask({ ...editingTask, text: e.target.value })}
                                                rows={2}
                                                className="flex-grow min-w-0 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                                            />
                                            <select
                                                value={editingTask.priority}
                                                onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value as Task['priority'] })}
                                                className="bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-md px-1 py-1 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                            >
                                                <option value="low">Low</option>
                                                <option value="medium">Medium</option>
                                                <option value="high">High</option>
                                            </select>
                                         </div>
                                    ) : (
                                        <>
                                            <input
                                                id={`task-checkbox-${task.id}`}
                                                type="checkbox"
                                                checked={task.completed}
                                                onChange={() => handleToggleComplete(task.id)}
                                            />
                                            <label htmlFor={`task-checkbox-${task.id}`} className="flex-1 min-w-0 text-sm break-words" title={task.text}>
                                                {task.text}
                                            </label>
                                            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity ml-auto">
                                                <button onClick={() => handleStartEdit(task)} className="p-1 text-gray-400 hover:text-white" aria-label="Edit Task">
                                                    <PencilIcon className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDeleteTask(task.id)} className="p-1 text-gray-400 hover:text-red-500" aria-label="Delete Task">
                                                    <TrashIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                                {assignedSession && tagStyle && (
                                    <div className="pl-11 mt-1">
                                        <span className={`text-xs ${tagStyle.bg} ${tagStyle.text} px-2 py-0.5 rounded-full`}>
                                            🛫 {assignedSession.title}
                                        </span>
                                    </div>
                                )}
                            </li>
                        )
                    })}
                </ul>
            </div>
            
            {/* Collapsed Content */}
            <div className={`absolute top-0 left-0 w-full h-full flex flex-col items-center p-3 transition-opacity duration-300 ease-in-out ${isCollapsed ? 'opacity-100 delay-150' : 'opacity-0 pointer-events-none'}`}>
                <button onClick={toggleCollapse} className="p-2 rounded-lg hover:bg-gray-700/50" aria-label="Expand To-Do List">
                    <ListIcon className="w-7 h-7 text-gray-400" />
                </button>
                <span className="text-xs -rotate-90 whitespace-nowrap mt-12">TO-DO</span>
            </div>
        </div>
    );
};

export default TodoListPanel;