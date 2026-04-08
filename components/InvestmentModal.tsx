// FIX: Changed React import to fix JSX intrinsic element type errors.
import React from 'react';
import { NewsItem } from '../types';
import { RARITY_CONFIG } from '../constants';

interface InvestmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    newsItem: NewsItem | null;
    companyName: string;
}

const InvestmentModal: React.FC<InvestmentModalProps> = ({ isOpen, onClose, newsItem, companyName }) => {
    if (!isOpen || !newsItem) return null;

    const rarityConfig = RARITY_CONFIG[newsItem.rarity];

    return (
        <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-md m-4 shadow-2xl text-center"
                onClick={e => e.stopPropagation()}
            >
                <h2 className="text-xl font-bold text-emerald-400 mb-2">Investment Success!</h2>
                <p className="text-gray-300 mb-4">
                    You've successfully invested in <span className="font-semibold text-white">{companyName}</span>.
                </p>
                <div className={`bg-gray-700/50 p-4 rounded-lg border-2 ${rarityConfig.frameColor} transition-colors`}>
                    <h3 className={`text-sm font-bold ${rarityConfig.titleColor} mb-2`}>{rarityConfig.title}</h3>
                    <p className="text-sm text-gray-200 italic">"{newsItem.text}"</p>
                </div>
                <button
                    onClick={onClose}
                    className="mt-6 w-full px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 bg-[var(--color-button-main-bg)] hover:bg-[var(--color-button-main-bg-hover)] text-white"
                >
                    Awesome!
                </button>
            </div>
        </div>
    );
};

export default InvestmentModal;