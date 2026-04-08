import React, { useState, useEffect } from 'react';
import { GameState, GameAction, Challenge } from '../types';
import { generateMultipleQuests } from '../services/geminiService';
import { DAILY_CHALLENGE_REWARDS, QUEST_RARITY_CONFIG, QUEST_REWARDS, SHOP_ITEMS, QUEST_COUNT } from '../constants';
import HabitCoinIcon from './icons/HabitCoinIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface ChallengeViewProps {
    state: GameState;
    dispatch: React.Dispatch<GameAction>;
}

const CHALLENGE_RESET_MINUTES = 75;
const TITLE = 'Challenges';

interface ProgressBarProps {
    total: number;
    completed: number;
    checkpoints: { count: number; reward: number }[];
    claimedCheckpoints: number[];
}

const ProgressBar: React.FC<ProgressBarProps> = ({ total, completed, checkpoints, claimedCheckpoints }) => {
    const progressPercent = total > 0 ? (completed / total) * 100 : 0;

    return (
        <div className="w-full px-2 mb-4">
            <div className="relative h-2.5 bg-gray-700 rounded-full">
                <div 
                    className="absolute top-0 left-0 h-2.5 rounded-full transition-all duration-500 ease-out"
                    style={{ backgroundColor: 'var(--color-button-main-bg)', width: `${progressPercent}%` }}
                />
                {checkpoints.map(cp => {
                    const isClaimed = claimedCheckpoints.includes(cp.count);
                    const isAchieved = completed >= cp.count;
                    const position = total > 0 ? (cp.count / total) * 100 : 0;

                    return (
                        <div 
                            key={cp.count} 
                            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 group"
                            style={{ left: `${position}%` }}
                        >
                            <div
                                className="w-4 h-4 rounded-full border-2 transition-colors duration-300"
                                style={{
                                    backgroundColor: (isClaimed || isAchieved) ? 'var(--color-button-main-bg)' : 'var(--color-interactive-bg)',
                                    borderColor: (isClaimed || isAchieved) ? 'var(--color-button-main-bg-hover)' : 'var(--color-border)'
                                }}
                            />
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                Complete {cp.count} {cp.count > 1 ? 'quests' : 'quest'} to earn
                                <div className="flex items-center justify-center gap-1 mt-1">
                                    <HabitCoinIcon className="w-3.5 h-3.5" />
                                    <span className="font-bold">{cp.reward}</span>
                                </div>
                                 <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gray-900"></div>
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="flex justify-between text-xs mt-2 px-1" style={{ color: 'var(--color-text-secondary)' }}>
                <span>0</span>
                <span>{completed}/{total}</span>
            </div>
        </div>
    );
};


const ChallengeItem: React.FC<{
    challenge: Challenge;
    onComplete: (id: number) => void;
}> = ({ challenge, onComplete }) => {
    const rarityConfig = QUEST_RARITY_CONFIG[challenge.quest.rarity];
    const isJeopardy = !!challenge.isJeopardy;
    
    const reward = isJeopardy
        ? (SHOP_ITEMS.find(i => i.id === 'challenge_jeopardy')?.price || 0) * 2
        : (QUEST_REWARDS[challenge.quest.rarity] || 0);

    const backgroundClasses = isJeopardy
        ? 'border-green-500 bg-green-900/40'
        : rarityConfig.colors;


    return (
        <div className={`w-full p-3 rounded-lg flex items-center gap-4 transition-all duration-300 border-l-4 ${backgroundClasses} ${challenge.completed ? 'opacity-60' : ''}`}>
            <div className="flex-grow">
                <p className={`text-gray-200 text-sm ${challenge.completed ? 'line-through' : ''}`}>{challenge.quest.text}</p>
                 <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs font-bold text-gray-400">{isJeopardy ? 'Jeopardy' : rarityConfig.name}</span>
                    <div className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                        <HabitCoinIcon className="w-3.5 h-3.5" />
                        <span>+{reward}</span>
                    </div>
                </div>
            </div>
            <div className="flex-shrink-0">
                {challenge.completed ? (
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                        <CheckCircleIcon className="w-5 h-5" />
                        <span>Done!</span>
                    </div>
                ) : (
                    <button
                        onClick={() => onComplete(challenge.id)}
                        className="bg-[var(--color-button-main-bg)] text-white font-bold py-2 px-3 rounded-md text-sm transition-colors hover:bg-[var(--color-button-main-bg-hover)] flex items-center justify-center gap-1.5"
                    >
                        <CheckCircleIcon className="w-4 h-4" />
                        <span>Complete</span>
                    </button>
                )}
            </div>
        </div>
    );
};

const ChallengeView: React.FC<ChallengeViewProps> = ({ state, dispatch }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [isFanned, setIsFanned] = useState(false);
    const [showButton, setShowButton] = useState(false);

    const challenges = state.dailyChallenges;
    const pomodoroMinutesSinceLastReset = (state.pomodoroMinutesCompleted || 0) - (state.lastChallengeResetPomodoroMinutes || 0);
    const isTimeForNewSet = pomodoroMinutesSinceLastReset >= CHALLENGE_RESET_MINUTES;
    const shouldShowGenerationScreen = challenges.length === 0 || isTimeForNewSet;
    
    const claimedCheckpoints = state.dailyCheckpointsClaimed;
    const completedCount = challenges.filter((c: Challenge) => c.completed).length;
    const totalChallenges = challenges.length > 0 ? challenges.length : QUEST_COUNT;


    const handleGenerate = async () => {
        if (isGenerating) return;
        setIsGenerating(true);
        try {
            const quests = await generateMultipleQuests(QUEST_COUNT);
            dispatch({ type: 'SET_DAILY_CHALLENGES', payload: { quests } });
        } catch (error) {
            console.error('Failed to generate challenges:', error);
        } finally {
            setIsGenerating(false);
        }
    };
    
    useEffect(() => {
        if (shouldShowGenerationScreen) {
            setIsFanned(false);
            setShowButton(false);
            const fanTimer = setTimeout(() => setIsFanned(true), 650);
            const buttonTimer = setTimeout(() => setShowButton(true), 2000);

            return () => {
                clearTimeout(fanTimer);
                clearTimeout(buttonTimer);
            };
        }
    }, [shouldShowGenerationScreen]);


    const handleComplete = (id: number) => {
        dispatch({ type: 'COMPLETE_CHALLENGE', payload: { id } });
    };

    if (shouldShowGenerationScreen) {
        return (
            <div className="flex-grow flex flex-col items-center justify-center p-4 text-center overflow-hidden">
                <div id="cards" className={`card-container ${isFanned ? 'fanned' : ''}`}>
                    <div className="glow red"></div>
                    <div className="glow green"></div>
                    <div className="glow orange"></div>
                    <div className="card red"></div>
                    <div className="card green"></div>
                    <div className="card orange"></div>
                    <div className="sparkle"></div>
                    <div className="sparkle"></div>
                    <div className="sparkle"></div>
                    <div className="sparkle"></div>
                    <div className="sparkle"></div>
                    <div className="sparkle"></div>
                    <div className="sparkle red2"></div>
                    <div className="sparkle red3"></div>
                    <div className="sparkle red9"></div>
                    <div className="sparkle red10"></div>
                </div>
                {showButton && (
                    <div className="mt-16 text-center animate-fade-in-down">
                        <h1 className="text-2xl font-bold text-gray-100">Ready to take The Challenge?</h1>
                        <p className="mt-2 text-gray-400">A new trial of productivity awaits!</p>
                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="mt-6 bg-[var(--color-button-main-bg)] text-white font-bold py-3 px-8 rounded-lg text-lg transition-all hover:bg-[var(--color-button-main-bg-hover)] shadow-lg disabled:bg-green-800 disabled:cursor-wait"
                        >
                            {isGenerating ? 'Please Wait..' : "Let's Go!"}
                        </button>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div 
            className="flex-grow flex flex-col h-full overflow-hidden rounded-lg p-4" 
            style={{ background: 'var(--color-tool-view-bg)' }}
        >
            <div className="flex flex-col h-full">
                <div className="flex-shrink-0 mb-3 px-2 flex justify-between items-center">
                    <div>
                        <h4 className="font-semibold text-gray-200">{TITLE}</h4>
                        <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
                            Progress to next reset: {Math.min(pomodoroMinutesSinceLastReset, CHALLENGE_RESET_MINUTES)} / {CHALLENGE_RESET_MINUTES} min
                        </p>
                    </div>
                </div>
                 <ProgressBar 
                    total={totalChallenges}
                    completed={completedCount}
                    checkpoints={DAILY_CHALLENGE_REWARDS}
                    claimedCheckpoints={claimedCheckpoints}
                />
                <div className="flex-grow overflow-y-auto pr-2 space-y-2">
                    {challenges.map(challenge => (
                        <ChallengeItem key={challenge.id} challenge={challenge} onComplete={handleComplete} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ChallengeView;
