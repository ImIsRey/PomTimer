import React from 'react';
import TrophyIcon from './icons/TrophyIcon';

const RANKS = [
    { threshold: 1300, title: 'The Pomodoro', next: Infinity, colors: { main: '#ef4444', light: '#fee2e2', dark: '#b91c1c' } },
    { threshold: 950, title: 'Expert Of Discipline', next: 1300, colors: { main: '#40e0d0', light: '#e0ffff', dark: '#008080' } },
    { threshold: 600, title: 'Time Manipulator', next: 950, colors: { main: '#87ceeb', light: '#e0f2fe', dark: '#4682b4' } },
    { threshold: 350, title: 'Time Manager', next: 600, colors: { main: '#ffd700', light: '#fff9e6', dark: '#b39700' } },
    { threshold: 150, title: 'Time Apprentice', next: 350, colors: { main: '#c0c0c0', light: '#f5f5f5', dark: '#808080' } },
    { threshold: 50, title: 'Novice', next: 150, colors: { main: '#cd7f32', light: '#f0e6d6', dark: '#8c5a23' } },
    { threshold: 0, title: 'Curious Person', next: 50, colors: { main: '#9ca3af', light: '#e5e7eb', dark: '#4b5563' } },
];

interface RankBoxProps {
    pomodoroMinutesCompleted: number;
}

const RankBox: React.FC<RankBoxProps> = ({ pomodoroMinutesCompleted }) => {
    const currentRank = React.useMemo(() => {
        return RANKS.find(r => pomodoroMinutesCompleted >= r.threshold) || RANKS[RANKS.length - 1];
    }, [pomodoroMinutesCompleted]);

    const prevThreshold = currentRank.threshold;
    const nextThreshold = currentRank.next;
    
    let percentage = 0;
    if (nextThreshold !== Infinity && nextThreshold > prevThreshold) {
        const range = nextThreshold - prevThreshold;
        const progressInRank = pomodoroMinutesCompleted - prevThreshold;
        percentage = Math.min(100, (progressInRank / range) * 100);
    } else if (nextThreshold === Infinity) {
        percentage = 100;
    }

    return (
        <div 
            className="rank-cards"
            style={{
                '--rank-color-main': currentRank.colors.main,
                '--rank-color-light': currentRank.colors.light,
                '--rank-color-dark': currentRank.colors.dark,
                '--rank-shadow-color': `${currentRank.colors.main}66`,
            } as React.CSSProperties}
        >
            <div className="rank-outlinePage">
                <span className="rank-title">{currentRank.title}</span>
                <TrophyIcon className="rank-trophy" />
            </div>
            <div className="rank-detailPage slide-in-top">
                 {currentRank.next !== Infinity ? (
                    <div className="rank-progress-container">
                        <div className="rank-progress-labels">
                            <span className="font-semibold">Next Rank</span>
                            <span className="font-bold">
                                {pomodoroMinutesCompleted} / {currentRank.next} min
                            </span>
                        </div>
                        <div className="rank-progress-bar">
                            <div 
                                className="rank-progress-bar-fill"
                                style={{ width: `${percentage}%` }}>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="rank-max-rank-container">
                        <p className="rank-max-rank-title">MAX RANK ACHIEVED!</p>
                        <p className="rank-max-rank-subtitle">Total Focus: {pomodoroMinutesCompleted} min</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RankBox;