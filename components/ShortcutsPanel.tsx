// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';
import { Shortcut } from '../types';
import ShortcutModal from './ShortcutModal';
import PlusIcon from './icons/PlusIcon';
import PencilIcon from './icons/PencilIcon';
import TrashIcon from './icons/TrashIcon';
import PdfIcon from './icons/PdfIcon';
import { initDB, getPdf, addPdf, deletePdf } from '../db';

const initialShortcuts: Shortcut[] = [
    { id: 1, name: 'ChatGPT', type: 'url', content: 'https://chatgpt.com/?model=auto' },
    { id: 2, name: 'NotebookLM', type: 'url', content: 'https://notebooklm.google.com/' },
    { id: 3, name: 'Youtube', type: 'url', content: 'https://www.youtube.com/feed/playlists' },
    { id: 4, name: 'Notion Aeronautic', type: 'url', content: 'https://www.notion.so/24b0d88170cb8045a63addeb74785d24?v=24b0d88170cb80ff8c2a000c412d91ff' },
];

const getFaviconUrl = (url: string) => {
    try {
        const urlObj = new URL(url);
        return `https://www.google.com/s2/favicons?sz=64&domain_url=${urlObj.origin}`;
    } catch (error) {
        return ''; // Return empty string for invalid URLs
    }
};

const ShortcutCard: React.FC<{
    shortcut: Shortcut;
    onEdit: (shortcut: Shortcut) => void;
    onDelete: (id: number) => void;
}> = ({ shortcut, onEdit, onDelete }) => {
    const [blobUrl, setBlobUrl] = React.useState<string>('#');

    React.useEffect(() => {
        if (shortcut.type === 'pdf') {
            let objectUrl: string | undefined;

            const generateUrl = async () => {
                try {
                    // 1. Get the key from the shortcut object.
                    const pdfKey = Number(shortcut.content);
                    // 2. Retrieve the File object from IndexedDB.
                    const pdfFile = await getPdf(pdfKey);
                    // 3. Create a temporary local URL for the file Blob.
                    objectUrl = URL.createObjectURL(pdfFile);
                    setBlobUrl(objectUrl);
                } catch (error) {
                    console.error("Failed to create Blob URL from IndexedDB:", error);
                    setBlobUrl('#'); // Set to a safe value on error
                }
            };

            generateUrl();

            // CRITICAL cleanup step to prevent memory leaks.
            return () => {
                if (objectUrl) {
                    URL.revokeObjectURL(objectUrl);
                }
            };
        }
    }, [shortcut.type, shortcut.content]);
    
    const href = shortcut.type === 'url' ? shortcut.content : blobUrl;
    
    return (
        <div className="relative flex-shrink-0 w-40 h-24 group">
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-full bg-[var(--color-shortcut-card-bg)] rounded-lg p-3 flex flex-col justify-between hover:brightness-110 transition-all"
                title={shortcut.name}
            >
                <div className="w-9 h-9 bg-[var(--color-shortcut-icon-bg)] rounded-md flex items-center justify-center">
                    {shortcut.type === 'url' ? (
                        <img
                            src={getFaviconUrl(shortcut.content)}
                            alt={`${shortcut.name} favicon`}
                            className="w-6 h-6 object-contain"
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                if (parent) {
                                    const initial = document.createElement('span');
                                    initial.className = 'text-lg font-bold text-gray-400';
                                    initial.textContent = shortcut.name.charAt(0).toUpperCase();
                                    parent.appendChild(initial);
                                }
                            }}
                        />
                    ) : (
                        <PdfIcon className="w-6 h-6 text-indigo-400" />
                    )}
                </div>
                <span className="text-sm font-semibold text-[var(--color-text-secondary)] text-left truncate">{shortcut.name}</span>
            </a>
            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <button
                    onClick={() => onEdit(shortcut)}
                    className="p-1.5 rounded-full bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                    aria-label={`Edit ${shortcut.name}`}
                >
                    <PencilIcon className="w-3 h-3" />
                </button>
                <button
                    onClick={() => onDelete(shortcut.id)}
                    className="p-1.5 rounded-full bg-[var(--color-interactive-bg)] hover:bg-[var(--color-interactive-bg-hover)] text-[var(--color-text-secondary)] hover:text-red-500"
                    aria-label={`Delete ${shortcut.name}`}
                >
                    <TrashIcon className="w-3 h-3" />
                </button>
            </div>
        </div>
    );
};

const AddShortcutCard: React.FC<{ onClick: () => void }> = ({ onClick }) => (
    <button onClick={onClick} className="flex-shrink-0 w-40 h-24 bg-transparent border-2 border-dashed border-[var(--color-border)] rounded-lg flex flex-col items-center justify-center hover:border-[var(--color-text-tertiary)] hover:bg-[var(--color-interactive-bg)] transition-colors group">
        <PlusIcon className="w-8 h-8 text-[var(--color-text-tertiary)] group-hover:text-[var(--color-text-secondary)]" />
        <span className="mt-2 text-sm font-semibold text-[var(--color-text-tertiary)] group-hover:text-[var(--color-text-secondary)]">Add Shortcut</span>
    </button>
);


const ShortcutsPanel: React.FC = () => {
    const [shortcuts, setShortcuts] = React.useState<Shortcut[]>(() => {
        try {
            const saved = localStorage.getItem('shortcuts');
            return saved ? JSON.parse(saved) : initialShortcuts;
        } catch (error) {
            console.error("Failed to parse shortcuts from localStorage", error);
            return initialShortcuts;
        }
    });

    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [editingShortcut, setEditingShortcut] = React.useState<Shortcut | null>(null);

    React.useEffect(() => {
        initDB();
    }, []);

    const handleOpenAddModal = () => {
        setEditingShortcut(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (shortcut: Shortcut) => {
        setEditingShortcut(shortcut);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingShortcut(null);
    };

    const handleSaveShortcut = async (data: { id?: number; name: string; type: 'url' | 'pdf'; urlContent?: string; pdfFile?: File | null; }): Promise<boolean> => {
        try {
            let newShortcutData: Omit<Shortcut, 'id'> & { id?: number };

            if (data.type === 'url') {
                if (!data.urlContent) return false;
                newShortcutData = { id: data.id, name: data.name, type: 'url', content: data.urlContent };
            } else {
                let pdfKey: number;

                if (data.pdfFile) {
                    if (data.id) {
                        const oldShortcut = shortcuts.find(s => s.id === data.id);
                        if (oldShortcut && oldShortcut.type === 'pdf') {
                            await deletePdf(Number(oldShortcut.content));
                        }
                    }
                    pdfKey = await addPdf(data.pdfFile);
                } else {
                    if (!data.id) return false;
                    const oldShortcut = shortcuts.find(s => s.id === data.id);
                    if (!oldShortcut || oldShortcut.type !== 'pdf') return false;
                    pdfKey = Number(oldShortcut.content);
                }
                newShortcutData = { id: data.id, name: data.name, type: 'pdf', content: String(pdfKey) };
            }
            
            const newShortcuts = newShortcutData.id
                ? shortcuts.map(s => s.id === newShortcutData.id ? { ...newShortcutData, id: newShortcutData.id } as Shortcut : s)
                : [...shortcuts, { ...newShortcutData, id: Date.now() } as Shortcut];

            localStorage.setItem('shortcuts', JSON.stringify(newShortcuts));
            setShortcuts(newShortcuts);
            return true;
        } catch (error) {
            console.error("Failed to save shortcut:", error);
            return false;
        }
    };

    const handleDeleteShortcut = async (id: number) => {
        const shortcutToDelete = shortcuts.find(s => s.id === id);
        if (!shortcutToDelete) return;
        
        try {
            if (shortcutToDelete.type === 'pdf') {
                await deletePdf(Number(shortcutToDelete.content));
            }
            
            const newShortcuts = shortcuts.filter(s => s.id !== id);
            localStorage.setItem('shortcuts', JSON.stringify(newShortcuts));
            setShortcuts(newShortcuts);
        } catch (error) {
            console.error("Failed to delete shortcut:", error);
        }
    };

    return (
        <div className="w-full mt-4">
            <h3 className="text-md font-semibold text-[var(--color-text-tertiary)] mb-3 px-1">Shortcuts</h3>
            <div className="flex gap-3 pb-2 -mx-1 px-1 overflow-x-auto scroll-smooth">
                {shortcuts.map(shortcut => (
                    <ShortcutCard key={shortcut.id} shortcut={shortcut} onEdit={handleOpenEditModal} onDelete={handleDeleteShortcut} />
                ))}
                <AddShortcutCard onClick={handleOpenAddModal} />
            </div>
            <ShortcutModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveShortcut}
                shortcut={editingShortcut}
            />
        </div>
    );
};

export default ShortcutsPanel;