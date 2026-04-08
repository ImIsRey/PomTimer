import React from 'react';
import TrashIcon from './icons/TrashIcon';

const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

interface CustomizationSectionProps {
    themeName: string;
    localStorageBgKey: string;
    localStorageOpacityKey: string;
}

const CustomizationSection: React.FC<CustomizationSectionProps> = ({ themeName, localStorageBgKey, localStorageOpacityKey }) => {
    const [currentBg, setCurrentBg] = React.useState<string | null>(null);
    const [message, setMessage] = React.useState('');
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const [opacity, setOpacity] = React.useState(70);

    React.useEffect(() => {
        setCurrentBg(localStorage.getItem(localStorageBgKey));
        const savedOpacity = localStorage.getItem(localStorageOpacityKey);
        if (savedOpacity) {
            setOpacity(Number(savedOpacity));
        } else {
            setOpacity(70);
        }
    }, [localStorageBgKey, localStorageOpacityKey]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setMessage('Error: Please select an image file (PNG, JPG, etc.).');
            return;
        }

        try {
            const base64 = await toBase64(file);
            localStorage.setItem(localStorageBgKey, base64);
            setCurrentBg(base64);
            setMessage('Background updated successfully!');
            
            window.dispatchEvent(new StorageEvent('storage', {
                key: localStorageBgKey,
                newValue: base64,
                storageArea: localStorage,
            }));
            
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

        } catch (error) {
            console.error('Error converting file:', error);
            setMessage('Error: Could not process the file.');
        }
    };

    const handleRemoveBg = () => {
        localStorage.removeItem(localStorageBgKey);
        setCurrentBg(null);
        setMessage('Background removed.');
        window.dispatchEvent(new StorageEvent('storage', {
            key: localStorageBgKey,
            newValue: null,
            storageArea: localStorage,
        }));
        
        localStorage.removeItem(localStorageOpacityKey);
        setOpacity(70);
        window.dispatchEvent(new StorageEvent('storage', {
            key: localStorageOpacityKey,
            newValue: null,
            storageArea: localStorage,
        }));
    };

    const handleOpacityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newOpacity = Number(e.target.value);
        setOpacity(newOpacity);
        localStorage.setItem(localStorageOpacityKey, String(newOpacity));
        window.dispatchEvent(new StorageEvent('storage', {
            key: localStorageOpacityKey,
            newValue: String(newOpacity),
            storageArea: localStorage,
        }));
    };

    return (
        <div>
            <h4 className="font-semibold text-gray-200 mb-2">{themeName} Theme Background</h4>
            <p className="text-xs text-gray-400 mb-3">Upload a custom PNG or JPG image to replace the default background for the {themeName} theme.</p>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg"
                onChange={handleFileChange}
                className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[var(--color-button-main-bg)] file:text-white hover:file:bg-[var(--color-button-main-bg-hover)]"
            />
            {message && <p className="text-xs text-green-400 mt-2">{message}</p>}

            {currentBg && (
                <div className="mt-4">
                    <h5 className="font-semibold text-gray-300 text-sm mb-2">Current Background</h5>
                    <div className="relative group">
                        <img src={currentBg} alt={`Current ${themeName} background`} className="rounded-lg max-h-48 w-full object-cover" />
                        <button 
                            onClick={handleRemoveBg}
                            className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Remove background"
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="mt-4">
                        <label htmlFor={`bg-opacity-${themeName}`} className="block text-sm font-medium text-gray-300 mb-2">
                            Background Opacity: <span className="font-bold">{opacity}%</span>
                        </label>
                        <input
                            id={`bg-opacity-${themeName}`}
                            type="range"
                            min="0"
                            max="100"
                            value={opacity}
                            onChange={handleOpacityChange}
                            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                    </div>
                </div>
            )}
        </div>
    );
};


const CustomizeView: React.FC = () => {
    return (
        <div className="flex-grow flex flex-col h-full rounded-2xl shadow-md p-4 overflow-hidden" style={{ background: 'var(--color-tool-view-bg)' }}>
            <div className="space-y-8 overflow-y-auto pr-2 -mr-2">
                <CustomizationSection
                    themeName="Summer"
                    localStorageBgKey="summer-custom-bg"
                    localStorageOpacityKey="summer-custom-bg-opacity"
                />
                 <div className="py-2"><hr className="border-t border-[var(--color-border)]" /></div>
                 <CustomizationSection
                    themeName="Fall"
                    localStorageBgKey="fall-custom-bg"
                    localStorageOpacityKey="fall-custom-bg-opacity"
                />
            </div>
        </div>
    );
};

export default CustomizeView;