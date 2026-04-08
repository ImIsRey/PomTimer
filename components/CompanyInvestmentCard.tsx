import React from 'react';
import { Company, CompanyData } from '../types';
import HabitCoinIcon from './icons/HabitCoinIcon';
import Sparkline from './Sparkline';
import StarIcon from './icons/StarIcon';

interface CompanyInvestmentCardProps {
    company: Company;
    companyData: CompanyData;
    sharesOwned: number;
    userCoins: number;
    onInvest: (companyId: string) => void;
    isInvesting: boolean;
}

const StabilityRating: React.FC<{ rating: number }> = ({ rating }) => (
    <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
            <StarIcon
                key={i}
                className={`w-4 h-4 ${i < rating ? 'text-yellow-400' : 'text-gray-600'}`}
            />
        ))}
    </div>
);

const CompanyInvestmentCard: React.FC<CompanyInvestmentCardProps> = ({ company, companyData, sharesOwned, userCoins, onInvest, isInvesting }) => {
    const { currentPrice, priceHistory } = companyData;
    const prevPrice = priceHistory.length > 1 ? priceHistory[priceHistory.length - 2] : currentPrice;
    const priceChange = currentPrice - prevPrice;
    const priceChangePercent = prevPrice > 0 ? (priceChange / prevPrice) * 100 : 0;
    
    const canAfford = userCoins >= currentPrice;
    const CompanyIcon = company.icon;

    const changeColor = priceChange > 0 ? 'text-green-500' : priceChange < 0 ? 'text-red-500' : 'text-gray-400';
    const changeSymbol = priceChange > 0 ? '▲' : priceChange < 0 ? '▼' : '';

    return (
        <div className="bg-[var(--color-investment-card-bg)] p-4 rounded-lg flex flex-col gap-4">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                     <div className="flex-shrink-0 bg-gray-700 p-3 rounded-full">
                        <CompanyIcon className="w-8 h-8 text-amber-300" />
                    </div>
                    <div>
                        <h4 className="font-bold text-white text-lg">{company.name}</h4>
                        <p className="text-xs" style={{ color: 'var(--color-text-card-muted)' }}>{company.description}</p>
                    </div>
                </div>
                 <div className="flex-shrink-0 text-right">
                    <div className="font-bold text-lg text-gray-200">
                        {currentPrice} <HabitCoinIcon className="w-4 h-4 inline-block -mt-1" />
                    </div>
                     <div className={`text-sm font-semibold ${changeColor}`}>
                        {changeSymbol} {priceChange.toFixed(0)} ({priceChangePercent.toFixed(2)}%)
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 items-center">
                <div className="text-xs space-y-2" style={{ color: 'var(--color-text-card-muted)' }}>
                    <div className="flex justify-between items-center">
                        <span className="font-semibold">Stability:</span>
                        <StabilityRating rating={company.stability} />
                    </div>
                    <div>
                        <Sparkline data={priceHistory} className="w-full h-8 mt-1" />
                    </div>
                </div>
                 <div className="flex flex-col items-end gap-2">
                     <p className="text-sm font-semibold text-gray-300">Shares owned: {sharesOwned}</p>
                    <button
                        onClick={() => onInvest(company.id)}
                        disabled={!canAfford || isInvesting}
                        className="w-full h-10 bg-[var(--color-button-main-bg)] text-white font-bold py-2 px-4 rounded-lg transition-colors hover:bg-[var(--color-button-main-bg-hover)] disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isInvesting ? <div className="loader"></div> : <span>BUY</span>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CompanyInvestmentCard;