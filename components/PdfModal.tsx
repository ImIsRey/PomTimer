// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';
import { Pdf } from '../types';

interface PdfModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (pdf: Omit<Pdf, 'id'>) => void;
}

const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

const PdfModal: React.FC<PdfModalProps> = ({ isOpen, onClose, onSave }) => {
    const [name, setName] = React.useState('');
    const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
    const [error, setError] = React.useState('');
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (!isOpen) {
            setName('');
            setSelectedFile(null);
            setError('');
            if(fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    }, [isOpen]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.type === 'application/pdf') {
                setSelectedFile(file);
                setName(file.name.replace(/\.[^/.]+$/, ""));
                setError('');
            } else {
                setError('Please select a valid PDF file.');
                setSelectedFile(null);
                setName('');
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && selectedFile) {
            try {
                const base64 = await toBase64(selectedFile);
                onSave({ name: name.trim(), base64 });
            } catch (err) {
                console.error("Error converting file to Base64:", err);
                setError('Could not process the file. Please try again.');
            }
        } else {
            setError('Please provide a name and select a PDF file.');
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
                    Add PDF
                </h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="pdf-name" className="block text-sm font-medium text-gray-400 mb-1">
                                Name
                            </label>
                            <input
                                id="pdf-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g., Project Proposal"
                                required
                                className="w-full bg-gray-700/50 border border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label htmlFor="pdf-file" className="block text-sm font-medium text-gray-400 mb-1">
                                PDF File
                            </label>
                            <input
                                ref={fileInputRef}
                                id="pdf-file"
                                type="file"
                                accept="application/pdf"
                                onChange={handleFileChange}
                                required
                                className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[var(--color-button-main-bg)] file:text-white hover:file:bg-[var(--color-button-main-bg-hover)]"
                            />
                        </div>
                        {error && <p className="text-sm text-red-500">{error}</p>}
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
                            className="px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 bg-[var(--color-button-main-bg)] hover:bg-[var(--color-button-main-bg-hover)] text-white shadow-lg disabled:bg-indigo-800 disabled:cursor-not-allowed"
                            disabled={!name.trim() || !selectedFile}
                        >
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PdfModal;