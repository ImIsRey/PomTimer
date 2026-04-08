
import React from 'react';
import PlayIcon from './icons/PlayIcon';
import PauseIcon from './icons/PauseIcon';
import DotIcon from './icons/DotIcon';
import ShortcutsPanel from './ShortcutsPanel';
import { GameAction } from '../types';
import StarfishIcon from './icons/StarfishIcon';
import FallLeavesIcon from './icons/FallLeavesIcon';
import InfoCircleIcon from './icons/InfoCircleIcon';

const PRESETS = [
    { label: '5 min', minutes: 5, coins: 5, breakMinutes: 1 },
    { label: '15 min', minutes: 15, coins: 18, breakMinutes: 3 },
    { label: '25 min', minutes: 25, coins: 30, breakMinutes: 5 },
    { label: '50 min', minutes: 50, coins: 65, breakMinutes: 10 },
];

interface PomodoroPanelProps {
    dispatch: React.Dispatch<GameAction>;
    theme: string;
    equippedSoundPack: string | null;
    focusWaterCharges: number;
    espressoShotCharges: number;
    alchemyCharges: number;
    luckyCoinCharges: number;
    goldenLuckyCoinCharges: number;
    bankFortuneCharges: number;
    breakTimeExtensionCharges: number;
    activeBookId: string | null;
    isRunning: boolean;
    setIsRunning: React.Dispatch<React.SetStateAction<boolean>>;
}

// --- Sound Library ---

let sharedAudioContext: AudioContext | null = null;

const getAudioContext = () => {
    if (!sharedAudioContext) {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
            sharedAudioContext = new AudioContext();
        }
    }
    return sharedAudioContext;
};

const playCompletionSoundDefault = () => {
    const audioContext = getAudioContext();
    if (!audioContext) return;
    
    // Attempt to resume if suspended (though usually handled in click handler)
    if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
    }

    const masterGain = audioContext.createGain();
    masterGain.connect(audioContext.destination);
    masterGain.gain.setValueAtTime(0.3, audioContext.currentTime);
    const now = audioContext.currentTime;
    const osc1 = audioContext.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now);
    osc1.connect(masterGain);
    const osc2 = audioContext.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(659.25, now);
    osc2.connect(masterGain);
    const osc3 = audioContext.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(783.99, now);
    osc3.connect(masterGain);
    osc1.start(now);
    osc2.start(now + 0.1);
    osc3.start(now + 0.2);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3);
    osc1.stop(now + 3);
    osc2.stop(now + 3);
    osc3.stop(now + 3);
};

const playBreakOverSoundDefault = () => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
    }

    const masterGain = audioContext.createGain();
    masterGain.connect(audioContext.destination);
    masterGain.gain.setValueAtTime(0.25, audioContext.currentTime);
    const now = audioContext.currentTime;
    const osc1 = audioContext.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now);
    osc1.connect(masterGain);
    const osc2 = audioContext.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(783.99, now);
    osc2.connect(masterGain);
    osc1.start(now);
    osc2.start(now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3);
    osc1.stop(now + 3);
    osc2.stop(now + 3);
};

const playClassicChimeCompletionSound = () => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
    }

    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.3, audioContext.currentTime);
    masterGain.connect(audioContext.destination);
    const now = audioContext.currentTime;
    const osc1 = audioContext.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(392.00, now); // G4
    osc1.connect(masterGain);
    const osc2 = audioContext.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(523.25, now); // C5
    osc2.connect(masterGain);
    osc1.start(now);
    osc1.stop(now + 0.5);
    osc2.start(now + 0.5);
    osc2.stop(now + 1.5);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
};

const playClassicChimeBreakOverSound = () => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
    }

    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.3, audioContext.currentTime);
    masterGain.connect(audioContext.destination);
    const now = audioContext.currentTime;
    const osc1 = audioContext.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now); // C5
    osc1.connect(masterGain);
    const osc2 = audioContext.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(392.00, now); // G4
    osc2.connect(masterGain);
    osc1.start(now);
    osc1.stop(now + 0.5);
    osc2.start(now + 0.5);
    osc2.stop(now + 1.5);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
};

const playDigitalBeepCompletionSound = () => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
    }

    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.2, audioContext.currentTime);
    masterGain.connect(audioContext.destination);
    const osc = audioContext.createOscillator();
    osc.type = 'square';
    osc.connect(masterGain);
    const now = audioContext.currentTime;
    const noteTime = 0.08;
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.setValueAtTime(659.25, now + noteTime); // E5
    osc.frequency.setValueAtTime(783.99, now + 2 * noteTime); // G5
    osc.frequency.setValueAtTime(1046.50, now + 3 * noteTime); // C6
    osc.start(now);
    osc.stop(now + 4 * noteTime);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 4 * noteTime);
};

const playDigitalBeepBreakOverSound = () => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
    }

    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.2, audioContext.currentTime);
    masterGain.connect(audioContext.destination);
    const osc = audioContext.createOscillator();
    osc.type = 'sawtooth';
    osc.connect(masterGain);
    const now = audioContext.currentTime;
    osc.frequency.setValueAtTime(392.00, now); // G4
    osc.frequency.setValueAtTime(261.63, now + 0.1); // C4
    osc.start(now);
    osc.stop(now + 0.2);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
};

const playForestCalmCompletionSound = () => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
    }

    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.3, audioContext.currentTime);
    masterGain.connect(audioContext.destination);
    const osc = audioContext.createOscillator();
    osc.type = 'sine';
    osc.connect(masterGain);
    const now = audioContext.currentTime;
    osc.frequency.setValueAtTime(2000, now);
    osc.frequency.exponentialRampToValueAtTime(3000, now + 0.1);
    osc.frequency.exponentialRampToValueAtTime(1800, now + 0.2);
    masterGain.gain.setValueAtTime(0.3, now);
    masterGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.start(now);
    osc.stop(now + 0.2);
};

const playForestCalmBreakOverSound = () => {
    const audioContext = getAudioContext();
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
    }

    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.3, audioContext.currentTime);
    masterGain.connect(audioContext.destination);
    const osc = audioContext.createOscillator();
    osc.type = 'sine';
    osc.connect(masterGain);
    const now = audioContext.currentTime;
    osc.frequency.setValueAtTime(1500, now);
    osc.frequency.exponentialRampToValueAtTime(2200, now + 0.08);
    osc.frequency.setValueAtTime(1500, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(2200, now + 0.23);
    masterGain.gain.setValueAtTime(0.3, now);
    masterGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
};

const soundMap = {
  default: {
    completion: playCompletionSoundDefault,
    break: playBreakOverSoundDefault,
  },
  sound_pack_classic: {
    completion: playClassicChimeCompletionSound,
    break: playClassicChimeBreakOverSound,
  },
  sound_pack_retro: {
    completion: playDigitalBeepCompletionSound,
    break: playDigitalBeepBreakOverSound,
  },
  sound_pack_forest: {
    completion: playForestCalmCompletionSound,
    break: playForestCalmBreakOverSound,
  },
};


const WaveComponent = ({ color, idSuffix }: { color: string, idSuffix: string }) => (
    <svg width="100%" height="100%" viewBox="0 0 45 45" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <g clipPath={`url(#clip0_2_1369_${idSuffix})`}>
            {/* FIX: Replaced 'maskType' prop with a style object to fix a TypeScript error, as 'maskType' is not a recognized SVG attribute in React's typings. */}
            <mask id={`mask0_2_1369_${idSuffix}`} style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="-17" y="-18" width="80" height="81">
                <path d="M63 -17.5H-17V62.5H63V-17.5Z" fill="#F2DDBB"/>
            </mask>
            <g mask={`url(#mask0_2_1369_${idSuffix})`}>
                <path d="M31.556 28C32.675 28.001 33.757 28.411 34.572 29.176C34.962 29.541 35.473 29.76 36.016 29.804L36.222 29.812V31.812C35.103 31.812 34.021 31.401 33.205 30.636C32.767 30.225 32.175 30 31.556 30C30.936 30 30.344 30.225 29.906 30.636C29.09 31.401 28.008 31.812 26.889 31.812C25.85 31.812 24.842 31.458 24.051 30.795L23.872 30.636C23.433 30.225 22.842 30 22.222 30C21.602 30 21.011 30.225 20.573 30.636C19.757 31.401 18.674 31.812 17.555 31.812C16.436 31.812 15.354 31.401 14.538 30.636C14.1 30.225 13.509 30 12.889 30C12.269 30 11.678 30.225 11.239 30.636C10.481 31.346 9.49399 31.752 8.46099 31.806L8.22198 31.812V29.812C8.77298 29.812 9.30099 29.634 9.71999 29.306L9.87198 29.176C10.688 28.411 11.77 28.001 12.889 28C14.008 28.001 15.09 28.411 15.906 29.176C16.344 29.587 16.935 29.812 17.555 29.812C18.175 29.812 18.766 29.588 19.205 29.176C20.021 28.412 21.103 28.001 22.222 28C23.341 28.001 24.423 28.411 25.239 29.176C25.678 29.587 26.269 29.812 26.889 29.812C27.509 29.812 28.1 29.587 28.538 29.176C29.354 28.411 30.436 28.001 31.556 28Z" fill={color}/>
                <path d="M59.209 28C60.328 28.001 61.41 28.411 62.225 29.176C62.615 29.541 63.126 29.76 63.669 29.804L63.875 29.812V31.812C62.756 31.812 61.674 31.401 60.858 30.636C60.42 30.225 59.828 30 59.209 30C58.589 30 57.997 30.225 57.559 30.636C56.743 31.401 55.661 31.812 54.542 31.812C53.503 31.812 52.495 31.458 51.704 30.795L51.525 30.636C51.086 30.225 50.495 30 49.875 30C49.255 30 48.664 30.225 48.226 30.636C47.41 31.401 46.327 31.812 45.208 31.812C44.089 31.812 43.007 31.401 42.191 30.636C41.753 30.225 41.162 30 40.542 30C39.922 30 39.331 30.225 38.892 30.636C38.134 31.346 37.147 31.752 36.114 31.806L35.875 31.812V29.812C36.426 29.812 36.954 29.634 37.373 29.306L37.525 29.176C38.341 28.411 39.423 28.001 40.542 28C41.661 28.001 42.743 28.411 43.559 29.176C43.997 29.587 44.588 29.812 45.208 29.812C45.828 29.812 46.419 29.588 46.858 29.176C47.674 28.412 48.756 28.001 49.875 28C50.994 28.001 52.076 28.411 52.892 29.176C53.331 29.587 53.922 29.812 54.542 29.812C55.162 29.812 55.753 29.587 56.191 29.176C57.007 28.411 58.089 28.001 59.209 28Z" fill={color}/>
                <path d="M3.709 28C4.828 28.001 5.91 28.411 6.725 29.176C7.115 29.541 7.626 29.76 8.169 29.804L8.375 29.812V31.812C7.256 31.812 6.174 31.401 5.358 30.636C4.92 30.225 4.328 30 3.709 30C3.089 30 2.497 30.225 2.059 30.636C1.243 31.401 0.160999 31.812 -0.958 31.812C-1.997 31.812 -3.005 31.458 -3.796 30.795L-3.975 30.636C-4.414 30.225 -5.005 30 -5.625 30C-6.245 30 -6.836 30.225 -7.274 30.636C-8.09 31.401 -9.173 31.812 -10.292 31.812C-11.411 31.812 -12.493 31.401 -13.309 30.636C-13.747 30.225 -14.338 30 -14.958 30C-15.578 30 -16.169 30.225 -16.608 30.636C-17.366 31.346 -18.353 31.752 -19.386 31.806L-19.625 31.812V29.812C-19.074 29.812 -18.546 29.634 -18.127 29.306L-17.975 29.176C-17.159 28.411 -16.077 28.001 -14.958 28C-13.839 28.001 -12.757 28.411 -11.941 29.176C-11.503 29.587 -10.912 29.812 -10.292 29.812C-9.672 29.812 -9.081 29.588 -8.642 29.176C-7.826 28.412 -6.744 28.001 -5.625 28C-4.506 28.001 -3.424 28.411 -2.608 29.176C-2.169 29.587 -1.578 29.812 -0.958 29.812C-0.337999 29.812 0.253 29.587 0.691 29.176C1.507 28.411 2.589 28.001 3.709 28Z" fill={color}/>
            </g>
            {/* FIX: Replaced 'maskType' prop with a style object to fix a TypeScript error, as 'maskType' is not a recognized SVG attribute in React's typings. */}
            <mask id={`mask1_2_1369_${idSuffix}`} style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="-17" y="-18" width="80" height="81">
                <path d="M63 -17.5H-17V62.5H63V-17.5Z" fill="#F2DDBB"/>
            </mask>
            <g mask={`url(#mask1_2_1369_${idSuffix})`}>
                <path d="M31.556 33C32.675 33.001 33.757 33.411 34.572 34.176C34.962 34.541 35.473 34.76 36.016 34.804L36.222 34.812V36.812C35.103 36.812 34.021 36.401 33.205 35.636C32.767 35.225 32.175 35 31.556 35C30.936 35 30.344 35.225 29.906 35.636C29.09 36.401 28.008 36.812 26.889 36.812C25.85 36.812 24.842 36.458 24.051 35.795L23.872 35.636C23.433 35.225 22.842 35 22.222 35C21.602 35 21.011 35.225 20.573 35.636C19.757 36.401 18.674 36.812 17.555 36.812C16.436 36.812 15.354 36.401 14.538 35.636C14.1 35.225 13.509 35 12.889 35C12.269 35 11.678 35.225 11.239 35.636C10.481 36.346 9.49399 36.752 8.46099 36.806L8.22198 36.812V34.812C8.77298 34.812 9.30099 34.634 9.71999 34.306L9.87198 34.176C10.688 33.411 11.77 33.001 12.889 33C14.008 33.001 15.09 33.411 15.906 34.176C16.344 34.587 16.935 34.812 17.555 34.812C18.175 34.812 18.766 34.588 19.205 34.176C20.021 33.412 21.103 33.001 22.222 33C23.341 33.001 24.423 33.411 25.239 34.176C25.678 34.587 26.269 34.812 26.889 34.812C27.509 34.812 28.1 34.587 28.538 34.176C29.354 33.411 30.436 33.001 31.556 33Z" fill={color}/>
                <path d="M59.209 33C60.328 33.001 61.41 33.411 62.225 34.176C62.615 34.541 63.126 34.76 63.669 34.804L63.875 34.812V36.812C62.756 36.812 61.674 36.401 60.858 35.636C60.42 35.225 59.828 35 59.209 35C58.589 35 57.997 35.225 57.559 35.636C56.743 36.401 55.661 36.812 54.542 36.812C53.503 36.812 52.495 36.458 51.704 35.795L51.525 35.636C51.086 35.225 50.495 35 49.875 35C49.255 35 48.664 35.225 48.226 35.636C47.41 36.401 46.327 36.812 45.208 36.812C44.089 36.812 43.007 36.401 42.191 35.636C41.753 35.225 41.162 35 40.542 35C39.922 35 39.331 35.225 38.892 35.636C38.134 36.346 37.147 36.752 36.114 36.806L35.875 36.812V34.812C36.426 34.812 36.954 34.634 37.373 34.306L37.525 34.176C38.341 33.411 39.423 33.001 40.542 33C41.661 33.001 42.743 33.411 43.559 34.176C43.997 34.587 44.588 34.812 45.208 34.812C45.828 34.812 46.419 34.588 46.858 34.176C47.674 33.412 48.756 33.001 49.875 33C50.994 33.001 52.076 33.411 52.892 34.176C53.331 34.587 53.922 34.812 54.542 34.812C55.162 34.812 55.753 34.587 56.191 34.176C57.007 33.411 58.089 33.001 59.209 33Z" fill={color}/>
                <path d="M3.709 33C4.828 33.001 5.91 33.411 6.725 34.176C7.115 34.541 7.626 34.76 8.169 34.804L8.375 34.812V36.812C7.256 36.812 6.174 36.401 5.358 35.636C4.92 35.225 4.328 35 3.709 35C3.089 35 2.497 35.225 2.059 35.636C1.243 36.401 0.160999 36.812 -0.958 36.812C-1.997 36.812 -3.005 36.458 -3.796 35.795L-3.975 35.636C-4.414 35.225 -5.005 35 -5.625 35C-6.245 35 -6.836 35.225 -7.274 35.636C-8.09 36.401 -9.173 36.812 -10.292 36.812C-11.411 36.812 -12.493 36.401 -13.309 35.636C-13.747 35.225 -14.338 35 -14.958 35C-15.578 35 -16.169 35.225 -16.608 35.636C-17.366 36.346 -18.353 36.752 -19.386 36.806L-19.625 36.812V29.812C-19.074 34.812 -18.546 34.634 -18.127 34.306L-17.975 34.176C-17.159 33.411 -16.077 33.001 -14.958 33C-13.839 33.001 -12.757 33.411 -11.941 34.176C-11.503 34.587 -10.912 34.812 -10.292 34.812C-9.672 34.812 -9.081 34.588 -8.642 34.176C-7.826 33.412 -6.744 33.001 -5.625 33C-4.506 33.001 -3.424 33.411 -2.608 34.176C-2.169 34.587 -1.578 34.812 -0.958 34.812C-0.337999 34.812 0.253 34.587 0.691 34.176C1.507 33.411 2.589 33.001 3.709 33Z" fill={color}/>
            </g>
        </g>
        <defs>
            <clipPath id={`clip0_2_1369_${idSuffix}`}>
                <rect width="45" height="45" fill="white"/>
            </clipPath>
        </defs>
    </svg>
);


const PomodoroPanel: React.FC<PomodoroPanelProps> = ({ 
    dispatch, theme, equippedSoundPack, 
    focusWaterCharges, espressoShotCharges, alchemyCharges,
    luckyCoinCharges, goldenLuckyCoinCharges, bankFortuneCharges,
    breakTimeExtensionCharges, activeBookId,
    isRunning, setIsRunning 
}) => {
    const [activePresetIndex, setActivePresetIndex] = React.useState(2);
    const [mode, setMode] = React.useState<'focus' | 'break'>('focus');
    const [endTime, setEndTime] = React.useState<number | null>(null);
    const [customSummerBg, setCustomSummerBg] = React.useState<string | null>(null);
    const [summerBgOpacity, setSummerBgOpacity] = React.useState(0.7);
    const [customFallBg, setCustomFallBg] = React.useState<string | null>(null);
    const [fallBgOpacity, setFallBgOpacity] = React.useState(0.7);
    const [isFocusWaterConsumed, setIsFocusWaterConsumed] = React.useState(false);
    const [isEspressoShotConsumed, setIsEspressoShotConsumed] = React.useState(false);
    const [isAlchemyConsumed, setIsAlchemyConsumed] = React.useState(false);


    const playCompletionSound = React.useCallback(() => {
        const soundSet = soundMap[equippedSoundPack as keyof typeof soundMap] || soundMap.default;
        soundSet.completion();
    }, [equippedSoundPack]);

    const playBreakOverSound = React.useCallback(() => {
        const soundSet = soundMap[equippedSoundPack as keyof typeof soundMap] || soundMap.default;
        soundSet.break();
    }, [equippedSoundPack]);

    React.useEffect(() => {
        const checkBgAndOpacity = () => {
            if (theme === 'summer') {
                const savedBg = localStorage.getItem('summer-custom-bg');
                setCustomSummerBg(savedBg);
                const savedOpacity = localStorage.getItem('summer-custom-bg-opacity');
                setSummerBgOpacity(savedOpacity ? Number(savedOpacity) / 100 : 0.7);
                setCustomFallBg(null);
            } else if (theme === 'fall') {
                const savedBg = localStorage.getItem('fall-custom-bg');
                setCustomFallBg(savedBg);
                const savedOpacity = localStorage.getItem('fall-custom-bg-opacity');
                setFallBgOpacity(savedOpacity ? Number(savedOpacity) / 100 : 0.7);
                setCustomSummerBg(null);
            } else {
                setCustomSummerBg(null);
                setCustomFallBg(null);
            }
        };

        checkBgAndOpacity();

        const handleStorageChange = (e: StorageEvent) => {
            if (e.key?.includes('-custom-bg') || e.key?.includes('-custom-bg-opacity') || e.key === null) {
                checkBgAndOpacity();
            }
        };
        window.addEventListener('storage', handleStorageChange);
        
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [theme]);


    const activePreset = React.useMemo(() => PRESETS[activePresetIndex], [activePresetIndex]);

    const totalTime = React.useMemo(() => {
        let baseTime;
        if (mode === 'focus') {
            baseTime = activePreset.minutes * 60;
        } else {
            baseTime = activePreset.breakMinutes * 60;
            if (breakTimeExtensionCharges > 0) {
                 baseTime += breakTimeExtensionCharges * 60;
            }
        }
        return baseTime;
    }, [activePreset, mode, breakTimeExtensionCharges]);

    const [timeLeft, setTimeLeft] = React.useState(totalTime);

    React.useEffect(() => {
        if (!isRunning) {
            setTimeLeft(totalTime);
            setIsFocusWaterConsumed(false);
            setIsEspressoShotConsumed(false);
            setIsAlchemyConsumed(false);
        }
    }, [totalTime, isRunning]);


    React.useEffect(() => {
        if (!isRunning || !endTime) {
            return;
        }

        const timerId = setInterval(() => {
            const newTimeLeft = Math.round((endTime - Date.now()) / 1000);

            if (newTimeLeft <= 0) {
                clearInterval(timerId);

                if (mode === 'focus') {
                    let earnedCoins = activePreset.coins;
                    let notificationBody = `Time for a break!`;

                    let bonusPercentage = 0;
                    if (isAlchemyConsumed) bonusPercentage = 0.40;
                    else if (isEspressoShotConsumed) bonusPercentage = 0.20;
                    else if (isFocusWaterConsumed) bonusPercentage = 0.10;
                    
                    if (bonusPercentage > 0) {
                        const bonus = Math.round(earnedCoins * bonusPercentage);
                        earnedCoins += bonus;
                    }
                    
                    if ((bankFortuneCharges || 0) > 0) {
                        dispatch({ type: 'CONSUME_BANK_FORTUNE' });
                        if (Math.random() < 0.60) {
                            earnedCoins *= 2;
                            notificationBody = `DOUBLE COINS! Time for a break!`;
                        }
                    } else if ((goldenLuckyCoinCharges || 0) > 0) {
                        dispatch({ type: 'CONSUME_GOLDEN_LUCKY_COIN' });
                        if (Math.random() < 0.25) {
                            earnedCoins *= 2;
                            notificationBody = `DOUBLE COINS! Time for a break!`;
                        }
                    } else if ((luckyCoinCharges || 0) > 0) {
                        dispatch({ type: 'CONSUME_LUCKY_COIN' });
                        if (Math.random() < 0.10) {
                            earnedCoins *= 2;
                            notificationBody = `DOUBLE COINS! Time for a break!`;
                        }
                    }
                    
                    notificationBody += ` You've earned ${earnedCoins} Habit Coins!`;
                    
                    dispatch({ type: 'ADD_COINS', payload: { amount: earnedCoins } });
                    dispatch({ type: 'ADD_POMODORO_MINUTES', payload: { minutes: activePreset.minutes } });
                    dispatch({
                        type: 'ADD_FLIGHT_LOG_ENTRY',
                        payload: {
                            timestamp: Date.now(),
                            duration: activePreset.minutes,
                            coinsEarned: earnedCoins,
                            isAutomatic: true,
                            note: `Completed a ${activePreset.minutes}-minute Pomodoro session.`
                        }
                    });

                    if (activeBookId) {
                        dispatch({ type: 'UNLOCK_CHAPTER' });
                        notificationBody += ` A new chapter was unlocked in your library!`;
                    }
                    
                    playCompletionSound();
                    new Notification('Pomodoro Timer', { body: notificationBody });
                    
                    // Switch to break and auto-start
                    setMode('break');
                    let breakSeconds = activePreset.breakMinutes * 60;
                    if (breakTimeExtensionCharges > 0) {
                        breakSeconds += breakTimeExtensionCharges * 60;
                        dispatch({ type: 'CONSUME_BREAK_TIME_EXTENSION' });
                    }
                    setTimeLeft(breakSeconds);
                    setEndTime(Date.now() + breakSeconds * 1000);
                } else { // mode === 'break'
                    playBreakOverSound();
                    new Notification('Pomodoro Timer', { body: "Break's over! Time to get back to focus." });

                    // Reset for next focus session and stop
                    setMode('focus');
                    setIsRunning(false);
                    setEndTime(null);
                }
            } else {
                setTimeLeft(newTimeLeft);
            }
        }, 1000);

        return () => clearInterval(timerId);
    }, [isRunning, endTime, dispatch, activePreset, mode, playCompletionSound, playBreakOverSound, luckyCoinCharges, goldenLuckyCoinCharges, bankFortuneCharges, isFocusWaterConsumed, isEspressoShotConsumed, isAlchemyConsumed, breakTimeExtensionCharges, activeBookId]);

    const handlePresetChange = React.useCallback((index: number) => {
        setIsRunning(false);
        setEndTime(null);
        setMode('focus');
        setActivePresetIndex(index);
    }, [setIsRunning]);

    const handleReset = React.useCallback(() => {
        setIsRunning(false);
        setEndTime(null);
        setMode('focus');
        // useEffect on totalTime will set timeLeft
    }, [setIsRunning]);
    
    const toggleTimer = React.useCallback(() => {
        if (timeLeft > 0) {
            // User gesture detected: Ensure AudioContext is ready/resumed
            const ctx = getAudioContext();
            if (ctx && ctx.state === 'suspended') {
                ctx.resume().catch(() => {});
            }

            if (!isRunning && mode === 'focus') {
                if (alchemyCharges > 0 && !isAlchemyConsumed) {
                    dispatch({ type: 'CONSUME_ALCHEMY' });
                    setIsAlchemyConsumed(true);
                } else if (espressoShotCharges > 0 && !isEspressoShotConsumed) {
                    dispatch({ type: 'CONSUME_ESPRESSO_SHOT' });
                    setIsEspressoShotConsumed(true);
                } else if (focusWaterCharges > 0 && !isFocusWaterConsumed) {
                    dispatch({ type: 'CONSUME_FOCUS_WATER' });
                    setIsFocusWaterConsumed(true);
                }
            }
            
            setIsRunning(prevIsRunning => {
                const nowRunning = !prevIsRunning;
                if (nowRunning) {
                    setEndTime(Date.now() + timeLeft * 1000);
                } else {
                    setEndTime(null);
                }
                return nowRunning;
            });
        }
    }, [timeLeft, isRunning, mode, focusWaterCharges, espressoShotCharges, alchemyCharges, dispatch, isFocusWaterConsumed, isEspressoShotConsumed, isAlchemyConsumed, setIsRunning]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };
    
    React.useEffect(() => {
        if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
            Notification.requestPermission();
        }
    }, []);
    
    const progress = totalTime > 0 ? (timeLeft / totalTime) : 0;

    const getStrokeColor = () => {
        if (mode === 'break') return 'text-cyan-500';
        const percentage = (timeLeft / totalTime) * 100;
        if (percentage > 70) return 'text-green-500';
        if (percentage > 40) return 'text-orange-500';
        return 'text-red-500';
    };

    const getSummerTimerColor = () => {
        if (mode === 'break') return '#38bdf8'; // sky-400
        const percentage = (timeLeft / totalTime) * 100;
        if (percentage > 70) return '#FB9E3A'; // Orange
        if (percentage > 40) return '#E6521F'; // Slightly dark orange
        return '#EA2F14'; // Red Orange
    };

    const getSummerWaveColor = () => {
        if (mode === 'break') return '#0e7490'; // cyan-700
        const percentage = (timeLeft / totalTime) * 100;
        if (percentage > 70) return '#0C74B9';
        if (percentage > 40) return '#1A3D64';
        return '#0C2B4E';
    };

    const renderDefaultTimer = () => {
        const radius = 140;
        const circumference = 2 * Math.PI * radius;
        const strokeDashoffset = circumference * (1 - progress);
        
        return (
             <div className="relative w-full max-w-80 aspect-square flex items-center justify-center mb-8">
                <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 320 320">
                    <circle
                        cx="160"
                        cy="160"
                        r={radius}
                        strokeWidth="12"
                        className="text-[var(--color-interactive-bg)]"
                        fill="transparent"
                        stroke="currentColor"
                    />
                    <circle
                        cx="160"
                        cy="160"
                        r={radius}
                        strokeWidth="12"
                        className={`transition-all duration-500 ${getStrokeColor()}`}
                        fill="transparent"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                    />
                </svg>
                <div className="text-6xl md:text-7xl font-bold text-[var(--color-text-primary)] tracking-tighter tabular-nums z-10">
                    {formatTime(timeLeft)}
                </div>
            </div>
        )
    };

    const renderSummerTimer = () => {
        const radius = 140;
        const strokeWidth = 16;

        const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
            const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
            return {
                x: centerX + (radius * Math.cos(angleInRadians)),
                y: centerY + (radius * Math.sin(angleInRadians)),
            };
        };

        const describeArcPath = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
            const start = polarToCartesian(x, y, radius, startAngle);
            const end = polarToCartesian(x, y, radius, endAngle);
            const largeArcFlag = Math.abs(endAngle - startAngle) <= 180 ? '0' : '1';

            // Sweep flag 1 for counter-clockwise
            const d = [
                'M', start.x, start.y,
                'A', radius, radius, 0, largeArcFlag, 1, end.x, end.y,
            ].join(' ');
            return d;
        };
        
        const startAngle = -117;
        const endAngle = 117;
        const arcPath = describeArcPath(160, 160, radius, startAngle, endAngle);
        
        const arcLength = (Math.abs(endAngle - startAngle) / 360) * (2 * Math.PI * radius);
        const strokeDashoffset = arcLength * (1 - progress);

        const rayAngles = [-117, -78, -39, 0, 39, 78, 117];
        const timerColor = getSummerTimerColor();
        const waveColor = getSummerWaveColor();

        return (
            <>
                <div className="relative w-full max-w-80 aspect-square flex items-center justify-center">
                    {/* Sun Rays */}
                    <div className="absolute inset-0 pointer-events-none">
                        {rayAngles.map((angle) => (
                            <div
                                key={angle}
                                className="absolute inset-0"
                                style={{ transform: `rotate(${angle}deg)` }}
                            >
                                <div
                                    className="absolute left-1/2 -translate-x-1/2 opacity-90 w-4 h-8 rounded-full"
                                    style={{ backgroundColor: timerColor }}
                                />
                            </div>
                        ))}
                    </div>

                    <svg className="absolute w-[90%] h-[90%] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" viewBox="0 0 320 320">
                        {/* Background Arc */}
                        <path
                            d={arcPath}
                            strokeWidth={strokeWidth}
                            className="text-[var(--color-interactive-bg)]"
                            fill="transparent"
                            stroke="currentColor"
                            strokeLinecap="round"
                        />
                        {/* Progress Arc */}
                        <path
                            d={arcPath}
                            strokeWidth={strokeWidth}
                            className="transition-all duration-500"
                            style={{ color: timerColor }}
                            fill="transparent"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeDasharray={arcLength}
                            strokeDashoffset={strokeDashoffset}
                        />
                    </svg>
                    <div className="text-6xl md:text-7xl font-bold text-[var(--color-text-primary)] tracking-tighter tabular-nums z-10">
                        {formatTime(timeLeft)}
                    </div>
                </div>
                <div className="relative w-full max-w-[200px] h-[180px] mt-[-150px] overflow-hidden">
                    <div className="absolute top-0 left-0 w-[200%] h-full animate-wave-flow">
                        <div className="w-1/2 h-full float-left">
                            <WaveComponent color={waveColor} idSuffix="1" />
                        </div>
                        <div className="w-1/2 h-full float-left">
                            <WaveComponent color={waveColor} idSuffix="2" />
                        </div>
                    </div>
                </div>
            </>
        );
    };

    const renderFallTimer = () => {
        const textColor = mode === 'break' ? '#67e8f9' : '#FF9B45'; // cyan-300 for break
        return (
            <div className="relative w-full max-w-[22rem] aspect-square flex items-center justify-center mb-8">
                <FallLeavesIcon className="w-full h-full" />
                <div 
                    className="absolute text-5xl font-bold tracking-tighter tabular-nums z-10 transition-colors duration-500"
                    style={{ color: textColor }}
                >
                    {formatTime(timeLeft)}
                </div>
            </div>
        );
    };

    const activeEffects = [];
    if (mode === 'focus') {
        const hasAlchemy = alchemyCharges > 0 && !isAlchemyConsumed;
        const hasEspresso = espressoShotCharges > 0 && !isEspressoShotConsumed;
        const hasFocusWater = focusWaterCharges > 0 && !isFocusWaterConsumed;
        
        if (isAlchemyConsumed || hasAlchemy) {
            activeEffects.push({ key: 'alchemy', icon: '⚗️', text: `Alchemy (${alchemyCharges})`, description: 'Next session earns +40% coins.' });
        } else if (isEspressoShotConsumed || hasEspresso) {
            activeEffects.push({ key: 'espresso', icon: '☕', text: `Espresso Shot (${espressoShotCharges})`, description: 'Next session earns +20% coins.' });
        } else if (isFocusWaterConsumed || hasFocusWater) {
             activeEffects.push({ key: 'water', icon: '💧', text: `Focus Water (${focusWaterCharges})`, description: 'Next session earns +10% coins.' });
        }
        
        if (bankFortuneCharges > 0) {
            activeEffects.push({ key: 'bank', icon: '🏦', text: `Bank Fortune's (${bankFortuneCharges})`, description: '60% chance for 2x coins.' });
        } else if (goldenLuckyCoinCharges > 0) {
            activeEffects.push({ key: 'gold', icon: '💰', text: `Golden Bag (${goldenLuckyCoinCharges})`, description: '25% chance for 2x coins.' });
        } else if (luckyCoinCharges > 0) {
            activeEffects.push({ key: 'luck', icon: '🪙', text: `Lucky Coin (${luckyCoinCharges})`, description: '10% chance for 2x coins.' });
        }
    }
    
    if (mode === 'break' && breakTimeExtensionCharges > 0) {
        activeEffects.push({ key: 'break', icon: ' snacking...', text: `Break Extended`, description: `+${breakTimeExtensionCharges} minutes to this break.` });
    }


    return (
        <div className="relative rounded-xl p-4 md:p-6 flex flex-col items-center justify-between h-full overflow-hidden" style={{ background: 'var(--color-central-panel-bg)' }}>
            {theme === 'summer' && customSummerBg && (
               <img src={customSummerBg} className="absolute inset-0 w-full h-full object-cover z-0" style={{ opacity: summerBgOpacity }} alt="Custom summer background" />
            )}
            {theme === 'fall' && customFallBg && (
               <img src={customFallBg} className="absolute inset-0 w-full h-full object-cover z-0" style={{ opacity: fallBgOpacity }} alt="Custom fall background" />
            )}
            {theme === 'summer' && (
               <>
                 <StarfishIcon className="absolute top-4 right-4 w-[4.5rem] h-[4.5rem] text-[#E9451B] opacity-80 pointer-events-none rotate-12" />
                 <StarfishIcon className="absolute bottom-4 left-4 w-[3rem] h-[3rem] text-[#ff8c42] opacity-70 pointer-events-none -rotate-45" />
               </>
            )}
            
            {activeEffects.length > 0 && (
                <div className="absolute top-4 left-4 z-20 max-w-[240px] bg-[var(--color-interactive-bg)] rounded-lg p-3 animate-fade-in-down">
                    <h4 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-2 flex items-center gap-2">
                       <InfoCircleIcon className="w-4 h-4" />
                       Active Effects
                    </h4>
                    <ul className={`space-y-2 ${activeEffects.length > 1 ? 'overflow-y-auto max-h-24 pr-2' : ''}`}>
                        {activeEffects.map(effect => (
                            <li key={effect.key} className="flex items-start gap-2 text-xs">
                                <span className="text-base mt-[-2px]">{effect.icon}</span>
                                <div>
                                    <p className="font-bold text-[var(--color-text-primary)]">{effect.text}</p>
                                    <p className="text-[var(--color-text-tertiary)]">{effect.description}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="z-10 flex-grow flex flex-col items-center justify-center w-full">
                <div className="relative text-center mb-4">
                    <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-secondary)]">{mode === 'focus' ? 'Focus Session' : 'Break Time'}</h2>
                    <p className="text-sm text-[var(--color-text-tertiary)]">{activePreset.label} | +{mode === 'focus' ? activePreset.coins : '0'} coins</p>
                </div>

                {theme === 'summer' ? renderSummerTimer() : theme === 'fall' ? renderFallTimer() : renderDefaultTimer()}

                {/* Presets */}
                <div className="flex items-center gap-3 md:gap-4 mb-6">
                    {PRESETS.map((preset, index) => (
                        <button
                            key={preset.label}
                            onClick={() => handlePresetChange(index)}
                            className={`px-5 py-2 rounded-full text-base font-semibold transition-colors duration-300
                                ${index === activePresetIndex ? 'bg-[var(--color-button-main-bg)] text-white shadow-lg' : 'bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)]'}`
                            }
                            aria-pressed={index === activePresetIndex}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-4">
                     <button onClick={handleReset} className="p-3 rounded-full bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)] transition-colors group" aria-label="Reset timer">
                        <DotIcon className="w-6 h-6 text-[var(--color-text-tertiary)] group-hover:text-[var(--color-text-primary)]" />
                    </button>
                    <button onClick={toggleTimer} className="w-20 h-20 rounded-full bg-[var(--color-play-button-bg)] flex items-center justify-center text-[var(--color-text-primary)] hover:bg-[var(--color-play-button-bg-hover)] transition-colors shadow-lg" aria-label={isRunning ? 'Pause timer' : 'Start timer'}>
                        {isRunning ? <PauseIcon className="w-10 h-10" /> : <PlayIcon className="w-10 h-10 pl-1" />}
                    </button>
                    <button className="p-3 rounded-full bg-[var(--color-interactive-bg)] invisible" aria-hidden="true">
                        <DotIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
            
            <ShortcutsPanel />
        </div>
    );
};

export default PomodoroPanel;
