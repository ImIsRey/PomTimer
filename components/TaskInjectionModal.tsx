import React from 'react';
import { Task, SubBlock } from '../types';

interface TaskInjectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (selectedTaskIds: number[]) => void;
    tasks: Task[];
    subBlock: SubBlock;
}

const TaskInjectionModal: React.FC<TaskInjectionModalProps> = ({ isOpen, onClose, onSave, tasks, subBlock }) => {
    const [selectedIds, setSelectedIds] = React.useState<Set<number>>(new Set());

    React.useEffect(() => {
        if (isOpen) {
            setSelectedIds(new Set(subBlock.injectedTaskIds || []));
        }
    }, [isOpen, subBlock]);
    
    const handleToggle = (taskId: number) => {
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(taskId)) {
                newSet.delete(taskId);
            } else {
                newSet.add(taskId);
            }
            return newSet;
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(Array.from(selectedIds));
    };

    const availableTasks = React.useMemo(() => {
        return tasks.filter(t => !t.completed || selectedIds.has(t.id));
    }, [tasks, selectedIds]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-lg m-4 shadow-2xl flex flex-col max-h-[80vh]"
                onClick={e => e.stopPropagation()}
            >
                <h2 className="text-xl font-semibold text-gray-100 mb-1">Load Tasks into Block</h2>
                <p className="text-sm text-gray-400 mb-4">Select tasks to focus on during <span className="font-bold text-gray-300">"{subBlock.label}"</span>.</p>
                
                <form onSubmit={handleSubmit} className="flex-grow flex flex-col overflow-hidden">
                    <div className="flex-grow overflow-y-auto -mx-2 px-2 space-y-2">
                       {availableTasks.length > 0 ? (
                            availableTasks.map(task => (
                                <label key={task.id} htmlFor={`task-${task.id}`} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${selectedIds.has(task.id) ? 'bg-indigo-900/50' : 'bg-gray-700/50 hover:bg-gray-700'}`}>
                                    <input
                                        id={`task-${task.id}`}
                                        type="checkbox"
                                        checked={selectedIds.has(task.id)}
                                        onChange={() => handleToggle(task.id)}
                                        className="form-checkbox h-5 w-5 text-[var(--color-checkbox-checked-bg)] bg-[var(--color-checkbox-bg)] border-[var(--color-checkbox-border)] rounded focus:ring-indigo-500"
                                    />
                                    <span className={`flex-grow text-sm ${task.completed ? 'line-through text-gray-500' : 'text-gray-200'}`}>{task.text}</span>
                                </label>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                <p>No available tasks to load.</p>
                                <p className="text-xs mt-1">Create new tasks in the To-Do list.</p>
                            </div>
                       )}
                    </div>
                    <div className="mt-6 flex justify-end gap-3 flex-shrink-0">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 bg-gray-600 hover:bg-gray-500 text-gray-200"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg"
                        >
                            Load {selectedIds.size} {selectedIds.size === 1 ? 'Task' : 'Tasks'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskInjectionModal;