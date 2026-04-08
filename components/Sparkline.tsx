import React from 'react';

interface SparklineProps {
    data: number[];
    className?: string;
}

const Sparkline: React.FC<SparklineProps> = ({ data, className = '' }) => {
    if (data.length < 2) return null;

    const width = 100;
    const height = 30;
    const strokeWidth = 2.5;

    const min = Math.min(...data);
    const max = Math.max(...data);
    // Add a small epsilon to the range to avoid division by zero if all values are the same
    const range = (max - min === 0) ? 1 : max - min;

    const points = data
        .map((d, i) => {
            const x = (i / (data.length - 1)) * width;
            const y = (height - strokeWidth) - ((d - min) / range * (height - strokeWidth * 2));
            return `${x.toFixed(2)},${y.toFixed(2)}`;
        })
        .join(' ');
    
    const isUp = data.length > 1 && data[data.length - 1] > data[data.length - 2];
    const isDown = data.length > 1 && data[data.length - 1] < data[data.length - 2];
    
    const strokeColor = isUp ? '#22C55E' : isDown ? '#EF4444' : '#9CA3AF';

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className={className} preserveAspectRatio="none" aria-hidden="true">
            <polyline
                fill="none"
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                points={points}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
};

export default Sparkline;