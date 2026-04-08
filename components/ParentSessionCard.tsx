
import React from 'react';
import { TimeBlockSession, SubBlock, Task } from '../types';
import SubBlockCard from './SubBlockCard';
import PlusIcon from './icons/PlusIcon';
import PencilIcon from './icons/PencilIcon';
import TrashIcon from './icons/TrashIcon';

// Helper Functions
const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

const calculateDuration = (start: string, end: string): number => {
    return timeToMinutes(end) - timeToMinutes(start);
};

// Layout Constants
const PIXELS_PER_MINUTE = 1.5;

// Main Component
interface ParentSessionCardProps {
    session: TimeBlockSession;
    tasks: Task[];
    onDeleteSession: (sessionId: string) => void;
    onEditSession: (session: TimeBlockSession) => void;
    onAddSubBlock: (sessionId: string) => void;
    onEditSubBlock: (block: SubBlock, sessionId: string) => void;
    onDeleteSubBlock: (subBlockId: string, sessionId: string) => void;
    onOpenInjectionModal: (subBlock: SubBlock, sessionId: string) => void;
    onToggleTask: (taskId: number) => void;
}

const ParentSessionCard: React.FC<ParentSessionCardProps> = ({ session, tasks, onDeleteSession, onEditSession, onAddSubBlock, onEditSubBlock, onDeleteSubBlock, onOpenInjectionModal, onToggleTask }) => {
    
    const assignedTaskCount = React.useMemo(() => {
        return tasks.filter(t => t.sessionId === session.id && !t.completed).length;
    }, [tasks, session.id]);

    const showEditDeleteControls = !session.isDefault;

    const enrichedBlocks = React.useMemo(() => {
        const sortedSubBlocks = [...session.subBlocks].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

        return sortedSubBlocks.map((block, index) => {
            const nextBlock = sortedSubBlocks[index + 1];
            
            // Check for time overlap based on scheduled times
            const blockEndTime = timeToMinutes(block.endTime);
            const nextBlockStartTime = nextBlock ? timeToMinutes(nextBlock.startTime) : Infinity;
            const isOverlapping = nextBlock && blockEndTime > nextBlockStartTime;
            
            const prevBlock = index > 0 ? sortedSubBlocks[index - 1] : null;
            const gapMinutes = prevBlock 
                ? timeToMinutes(block.startTime) - timeToMinutes(prevBlock.endTime)
                : timeToMinutes(block.startTime) - timeToMinutes(session.startTime);
            
            const marginTop = Math.max(0, gapMinutes * PIXELS_PER_MINUTE);

            // We set finalHeight to 0 so CSS (min-height: 0) allows the card to shrink/grow based purely on content
            return { ...block, isOverlapping, marginTop, finalHeight: 0 };
        });
    }, [session.subBlocks, session.startTime]);


    return (
        <div 
            className={`rounded-xl shadow-lg flex flex-col transition-all duration-300 ${session.background}`}
        >
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex-shrink-0">
                <div className="flex items-start justify-between">
                    <div>
                        {session.date && session.location && (
                            <p className="text-xs text-gray-300/90 mb-1">{session.date} ・ {session.location}</p>
                        )}
                        <div className="flex items-center gap-3">
                            <h3 className="text-lg font-bold text-white">{session.title}</h3>
                            {assignedTaskCount > 0 && (
                                <span className="px-2 py-1 text-xs font-semibold text-purple-200 bg-purple-800/60 rounded-full" title={`${assignedTaskCount} tasks assigned to this session`}>
                                    📦 {assignedTaskCount}
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-gray-300/80 font-mono tracking-wider">{session.startTime} — {session.endTime} ({calculateDuration(session.startTime, session.endTime)} min)</p>
                    </div>
                    {showEditDeleteControls && (
                        <div className="flex items-center gap-2">
                            <button onClick={() => onEditSession(session)} className="p-2 rounded-full text-gray-300 hover:bg-white/20 hover:text-white transition-colors" aria-label="Edit session">
                                <PencilIcon className="w-4 h-4" />
                            </button>
                            <button onClick={() => onDeleteSession(session.id)} className="p-2 rounded-full text-gray-300 hover:bg-red-500/50 hover:text-white transition-colors" aria-label="Delete session">
                                <TrashIcon className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Body */}
            <div className="flex-grow p-4 flex gap-4">
                <div className="w-3/4">
                    {enrichedBlocks.map(block => (
                         <div key={block.id} style={{ marginTop: `${block.marginTop}px` }}>
                            <SubBlockCard
                                block={block}
                                tasks={tasks}
                                onEdit={(b) => onEditSubBlock(b, session.id)}
                                onDelete={() => onDeleteSubBlock(block.id, session.id)}
                                onLoadTasks={() => onOpenInjectionModal(block, session.id)}
                                onToggleTask={onToggleTask}
                                minHeight={block.finalHeight}
                                isOverlapping={block.isOverlapping}
                            />
                         </div>
                    ))}
                </div>
                <div className="w-1/4 flex flex-col gap-2">
                    <button 
                        onClick={() => onAddSubBlock(session.id)}
                        className="w-full text-sm flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-gray-200 font-semibold py-2 px-3 rounded-lg transition-colors">
                        <PlusIcon className="w-4 h-4" />
                        Add Block
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ParentSessionCard;