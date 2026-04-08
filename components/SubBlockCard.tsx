
import React from 'react';
import { SubBlock, Task } from '../types';
import BellAlertIcon from './icons/BellAlertIcon';
import PlaneIcon from './icons/PlaneIcon';
import CompassIcon from './icons/CompassIcon';
import TrashIcon from './icons/TrashIcon';

// Helper Functions
const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

const calculateDuration = (start: string, end: string): number => {
    return timeToMinutes(end) - timeToMinutes(start);
};

const priorityStyles: {
    [key in Task['priority']]: {
        container: string;
        iconColor: string;
    }
} = {
    low: { // blue
        container: 'bg-blue-900/70 border-blue-700 hover:bg-blue-800/70 text-blue-100',
        iconColor: 'text-blue-400',
    },
    medium: { // yellow
        container: 'bg-yellow-900/70 border-yellow-700 hover:bg-yellow-800/70 text-yellow-100',
        iconColor: 'text-yellow-400',
    },
    high: { // red
        container: 'bg-red-900/70 border-red-700 hover:bg-red-800/70 text-red-100',
        iconColor: 'text-red-400',
    }
};


interface SubBlockCardProps {
    block: SubBlock;
    tasks: Task[];
    onEdit: (block: SubBlock) => void;
    onDelete: () => void;
    onLoadTasks: () => void;
    onToggleTask: (taskId: number) => void;
    minHeight: number;
    isOverlapping: boolean;
}

const SubBlockCard: React.FC<SubBlockCardProps> = ({ block, tasks, onEdit, onDelete, onLoadTasks, onToggleTask, minHeight, isOverlapping }) => {
    const duration = calculateDuration(block.startTime, block.endTime);
    if (duration <= 0) return null;

    const injectedTasks = React.useMemo(() => {
        return (block.injectedTaskIds || [])
            .map(id => tasks.find(task => task.id === id))
            .filter((task): task is Task => !!task);
    }, [block.injectedTaskIds, tasks]);

    const showInjectedTasks = injectedTasks.length > 0;
    
    // Determine header layout compactness. 
    // We only switch layout styles, but never hide tasks based on duration.
    const isCompactHeader = duration < 30;

    return (
        <div
            className={`w-full group rounded-lg ${block.color} p-2 flex flex-col relative border border-transparent group-hover:border-indigo-400/80 transition-all duration-300 shadow-md hover:shadow-lg`}
            style={{ minHeight: `${minHeight}px` }}
        >
            {/* Actions */}
            <div className="absolute top-1.5 right-2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                <button onClick={onLoadTasks} className="text-xs font-semibold text-gray-300 hover:text-white transition-colors hover:underline">
                    {showInjectedTasks ? 'Manage' : 'Load Tasks'}
                </button>
                <button onClick={() => onEdit(block)} className="text-xs font-semibold text-gray-300 hover:text-white transition-colors hover:underline">
                    Edit
                </button>
                <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                    title="Delete Block"
                >
                    <TrashIcon className="w-3 h-3" />
                </button>
            </div>

            {/* Header */}
            <div className={`flex justify-between items-start ${isCompactHeader ? 'flex-row' : 'flex-col'}`}>
                <div className="flex-grow min-w-0">
                    <p className={`font-bold text-white truncate pr-1 ${isCompactHeader ? 'text-sm' : 'text-base'}`} title={block.label}>
                        {block.label}
                    </p>
                     <p className={`font-mono text-gray-200/80 ${isCompactHeader ? 'text-xs' : 'text-sm'}`}>
                        {`${block.startTime} - ${block.endTime}`}
                    </p>
                </div>
                <div className={`flex items-center gap-2 ${isCompactHeader ? 'flex-shrink-0' : 'self-end'}`}>
                    {isOverlapping && (
                        <div className="flex-shrink-0 bg-red-500/80 rounded-full p-1" title="Overlapping time block">
                            <BellAlertIcon className="w-3 h-3 text-white" />
                        </div>
                    )}
                    {showInjectedTasks && (
                         <div className="relative group/tooltip flex-shrink-0 bg-sky-500/80 rounded-full p-1" title="Tasks loaded">
                            <PlaneIcon className="w-3 h-3 text-white" />
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-10">
                                {injectedTasks.length} {injectedTasks.length > 1 ? 'tasks' : 'task'} loaded
                                <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gray-900"></div>
                            </div>
                        </div>
                    )}
                    <p className={`font-medium text-gray-300/80 ${isCompactHeader ? 'text-xs' : 'text-sm'}`}>
                        {duration} min
                    </p>
                </div>
            </div>

            {/* Injected Tasks - Always visible if present, allowing block to expand */}
            {showInjectedTasks && (
                <div className="flex-grow flex flex-col justify-end mt-2 space-y-2">
                    {injectedTasks.map(task => {
                        const styles = priorityStyles[task.priority];
                        return (
                            <div
                                key={task.id}
                                role="alert"
                                className={`border-l-4 p-2 rounded-lg flex items-center transition duration-300 ease-in-out transform hover:scale-105 relative hover:z-10 hover:shadow-xl ${styles.container}`}
                            >
                                <p className="text-xs font-semibold flex-grow min-w-0 break-words">{task.text}</p>
                                <input
                                    type="checkbox"
                                    checked={task.completed}
                                    onChange={() => onToggleTask(task.id)}
                                    className="form-checkbox flex-shrink-0 h-4 w-4 ml-2 text-indigo-400 bg-gray-700 border-gray-500 rounded focus:ring-indigo-500"
                                />
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SubBlockCard;
