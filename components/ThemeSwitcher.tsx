import React from 'react';
import { Theme } from '../types';

interface ThemeSwitcherProps {
    themes: Theme[];
    activeTheme: string;
    setTheme: (themeId: string) => void;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ themes, activeTheme, setTheme }) => {
    return (
        <div className="bg-gray-700/50 rounded-full p-1 flex items-center gap-1.5 max-w-[140px] overflow-x-auto" role="toolbar" aria-label="Theme switcher">
            {themes.map(theme => (
                <button
                    key={theme.id}
                    onClick={() => setTheme(theme.id)}
                    className={`w-6 h-6 flex-shrink-0 rounded-full border-2 transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white ${
                        activeTheme === theme.id ? 'scale-110 ring-2 ring-white' : 'scale-100'
                    }`}
                    style={{ backgroundColor: theme.colors.circle, borderColor: '#FFF8F8' }}
                    aria-pressed={activeTheme === theme.id}
                    aria-label={`Switch to ${theme.name} theme`}
                />
            ))}
        </div>
    );
};

export default ThemeSwitcher;
