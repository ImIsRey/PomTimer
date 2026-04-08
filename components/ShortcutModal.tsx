// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';
import { Shortcut } from '../types';

interface ShortcutModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: { id?: number; name: string; type: 'url' | 'pdf'; urlContent?: string; pdfFile?: File | null; }) => Promise<boolean>;
    shortcut: Shortcut | null;
}

const ShortcutModal: React.FC<ShortcutModalProps> = ({ isOpen, onClose, onSave, shortcut }) => {
    const [mode, setMode] = React.useState<'url' | 'pdf'>('url');
    const [name, setName] = React.useState('');
    const [url, setUrl] = React.useState('');
    const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
    const [error, setError] = React.useState('');
    const [isSaving, setIsSaving] = React.useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (!isOpen) {
            setTimeout(() => {
                setMode('url');
                setName('');
                setUrl('');
                setSelectedFile(null);
                setError('');
                setIsSaving(false);
                if(fileInputRef.current) fileInputRef.current.value = "";
            }, 300);
            return;
        };

        if (shortcut) {
            setMode(shortcut.type);
            setName(shortcut.name);
            if (shortcut.type === 'url') {
                setUrl(shortcut.content);
            }
        } else {
            setMode('url');
            setName('');
            setUrl('');
        }
    }, [shortcut, isOpen]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.type === 'application/pdf') {
                setSelectedFile(file);
                if (!name) setName(file.name.replace(/\.[^/.]+$/, ""));
                setError('');
            } else {
                setError('Please select a valid PDF file.');
                setSelectedFile(null);
            }
        }
    };
    
    const isSaveDisabled = !name.trim() || 
                           (mode === 'url' && !url.trim()) || 
                           (mode === 'pdf' && !selectedFile && !shortcut);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSaveDisabled || isSaving) return;

        setIsSaving(true);
        setError('');

        try {
            const data = mode === 'url'
                ? { id: shortcut?.id, name, type: 'url' as const, urlContent: url }
                : { id: shortcut?.id, name, type: 'pdf' as const, pdfFile: selectedFile };

            const success = await onSave(data);

            if (success) {
                onClose();
            } else {
                setError('Failed to save. The PDF might be too large or a database error occurred.');
            }
        } catch (err) {
            console.error(err);
            setError('An unexpected error occurred during save.');
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-md m-4 shadow-2xl"
                onClick={e => e.stopPropagation()}
            >
                <h2 className="text-xl font-semibold text-gray-100 mb-4">
                    {shortcut ? 'Edit Shortcut' : 'Add Shortcut'}
                </h2>
                
                <div className="flex border-b border-gray-600 mb-4">
                    <button 
                        onClick={() => setMode('url')}
                        disabled={!!(shortcut && shortcut.type !== 'url') || isSaving}
                        className={`px-4 py-2 text-sm font-medium transition-colors ${mode === 'url' ? 'border-b-2 border-indigo-500 text-white' : 'text-gray-400 hover:text-white'} disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        URL
                    </button>
                    <button 
                        onClick={() => setMode('pdf')}
                        disabled={!!(shortcut && shortcut.type !== 'pdf') || isSaving}
                        className={`px-4 py-2 text-sm font-medium transition-colors ${mode === 'pdf' ? 'border-b-2 border-indigo-500 text-white' : 'text-gray-400 hover:text-white'} disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        PDF
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="shortcut-name" className="block text-sm font-medium text-gray-400 mb-1">
                                Name
                            </label>
                            <input
                                id="shortcut-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder={mode === 'pdf' ? 'e.g., Project Proposal' : 'e.g., Google Drive'}
                                required
                                className="w-full bg-gray-700/50 border border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            />
                        </div>

                        {mode === 'url' ? (
                            <div>
                                <label htmlFor="shortcut-url" className="block text-sm font-medium text-gray-400 mb-1">
                                    URL
                                </label>
                                <input
                                    id="shortcut-url"
                                    type="url"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder="https://example.com"
                                    required
                                    className="w-full bg-gray-700/50 border border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                />
                            </div>
                        ) : (
                            <div>
                                <label htmlFor="shortcut-pdf" className="block text-sm font-medium text-gray-400 mb-1">
                                    PDF File
                                </label>
                                 <input
                                    ref={fileInputRef}
                                    id="shortcut-pdf"
                                    type="file"
                                    accept="application/pdf"
                                    onChange={handleFileChange}
                                    className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[var(--color-button-main-bg)] file:text-white hover:file:bg-[var(--color-button-main-bg-hover)]"
                                />
                                {selectedFile && <p className="text-xs text-gray-400 mt-2">Selected: {selectedFile.name}</p>}
                                {shortcut?.type === 'pdf' && !selectedFile && <p className="text-xs text-gray-400 mt-2">A file is already saved. Select a new one to replace it.</p>}
                            </div>
                        )}
                         {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 bg-gray-600 hover:bg-gray-500 text-gray-200"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaveDisabled || isSaving}
                            className="px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 bg-[var(--color-button-main-bg)] hover:bg-[var(--color-button-main-bg-hover)] text-white shadow-lg disabled:bg-indigo-800 disabled:cursor-not-allowed"
                        >
                            {isSaving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ShortcutModal;