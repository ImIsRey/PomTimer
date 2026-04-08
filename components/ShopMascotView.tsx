
import React from 'react';
import { GameState, GameAction, ShopItem, ShopConversation, Quest } from '../types';
import { SHOP_ITEMS, SHOP_CONVERSATIONS, OFFLINE_QUESTS, SHOP_PURCHASE_FEEDBACK, QUEST_COUNT, LIBRARY_BOOKS } from '../constants';
import HabitCoinIcon from './icons/HabitCoinIcon';
import { ShopItemWithStock } from './ToolsPanel';
import { generateMultipleQuests } from '../services/geminiService';

const ItemCard: React.FC<{
    item: ShopItemWithStock,
    onBuy: (item: ShopItemWithStock) => void,
    isPurchased: boolean,
    canAfford: boolean,
    isLockedByActiveEffect: boolean,
    isSoldOut: boolean,
}> = ({ item, onBuy, isPurchased, canAfford, isLockedByActiveEffect, isSoldOut }) => {
    const rarityClass = item.rarity === 'rare' ? 'item-card-rare-border' : 
                        item.rarity === 'epic' ? 'item-card-epic-border' :
                        item.rarity === 'legendary' ? 'item-card-legendary-border' :
                        item.rarity === 'secret' ? 'item-card-secret-border' : '';
                        
    const buttonDisabled = (item.type !== 'consumable' && isPurchased) || !canAfford || isSoldOut || isLockedByActiveEffect;

    const getButtonText = () => {
        if (isLockedByActiveEffect) return 'Effect Active';
        if (isSoldOut) {
            if (item.id === 'random_rare_book' || item.id === 'random_common_book') return 'All Unlocked';
            return 'Sold Out';
        }
        if (item.type !== 'consumable' && isPurchased) return 'Owned';
        return 'Buy';
    };

    return (
        <div 
            className={`rounded-xl shadow-md transition-transform duration-200 hover:-translate-y-1 ${rarityClass}`}
        >
            <div className="bg-[var(--color-shop-card-bg)] rounded-[10px] p-3 flex flex-col h-full">
                <div className="flex-grow">
                    <p className="text-4xl text-center mb-2">{item.emojiIcon}</p>
                    <p className="font-bold text-center text-gray-200 text-sm">{item.name}</p>
                    <p className="text-xs text-[var(--color-shop-item-description)] text-center mt-1 h-8">{item.description}</p>
                </div>
                <div className="flex items-center justify-between text-amber-400 font-bold my-3 px-2">
                    <div className="flex items-center gap-1.5">
                        <HabitCoinIcon className="w-4 h-4" />
                        <span>{item.price}</span>
                    </div>
                    {item.stock !== undefined && item.type === 'consumable' && (
                        <span className="text-xs text-sky-300 font-semibold">Stock: {item.stock}</span>
                    )}
                </div>
                <button 
                    onClick={() => onBuy(item)}
                    disabled={buttonDisabled}
                    title={isLockedByActiveEffect ? "You already have a similar effect active. Use it before buying another." : ""}
                    className="w-full bg-[var(--color-shop-buy-button-bg)] text-white font-semibold py-2 rounded-lg text-sm transition-colors hover:bg-[var(--color-shop-buy-button-bg-hover)] disabled:bg-[var(--color-shop-buy-button-bg-disabled)] disabled:cursor-not-allowed disabled:text-gray-400"
                >
                    {getButtonText()}
                </button>
            </div>
        </div>
    );
};


const ShopMascotView: React.FC<{ 
    state: GameState; 
    dispatch: React.Dispatch<GameAction>; 
    theme: string;
    shopItems: ShopItemWithStock[];
    setShopItems: React.Dispatch<React.SetStateAction<ShopItemWithStock[]>>;
    onRefresh: () => void;
    isShopLoading: boolean;
}> = ({ state, dispatch, theme, shopItems, setShopItems, onRefresh, isShopLoading }) => {
    const [conversation, setConversation] = React.useState<ShopConversation | null>(null);
    const [dialogueStep, setDialogueStep] = React.useState(0);
    const [purchaseFeedback, setPurchaseFeedback] = React.useState<string | null>(null);
    const feedbackTimerRef = React.useRef<number | null>(null);

    const allRareBookCovers = React.useMemo(() => Object.keys(LIBRARY_BOOKS).filter(coverId => coverId.startsWith('cover_rare')), []);
    const allRareBooksOwned = React.useMemo(() => allRareBookCovers.every(coverId => state.purchasedBookCovers.includes(coverId)), [allRareBookCovers, state.purchasedBookCovers]);

    const allCommonBookCovers = React.useMemo(() => Object.keys(LIBRARY_BOOKS).filter(coverId => coverId.startsWith('cover_common')), []);
    const allCommonBooksOwned = React.useMemo(() => allCommonBookCovers.every(coverId => state.purchasedBookCovers.includes(coverId)), [allCommonBookCovers, state.purchasedBookCovers]);

    const LOADING_DESCRIPTIONS = [
        "Sorting the item rarity, please wait.",
        "The shopkeeper are out to buy something...",
        "Error has been found, this may take a while."
    ];
    
    const [loadingMessage] = React.useState(
        () => LOADING_DESCRIPTIONS[Math.floor(Math.random() * LOADING_DESCRIPTIONS.length)]
    );

    React.useEffect(() => {
        const commonConversations = SHOP_CONVERSATIONS.filter(c => !c.rarity);
        const rareConversations = SHOP_CONVERSATIONS.filter(c => c.rarity === 'rare');
        
        const useRare = rareConversations.length > 0 && Math.random() < 0.1;
        
        const selectedPool = useRare ? rareConversations : commonConversations;
        if (selectedPool.length > 0) {
            const randomIndex = Math.floor(Math.random() * selectedPool.length);
            setConversation(selectedPool[randomIndex]);
        }
        setDialogueStep(0);
    }, [shopItems]);

    const advanceDialogue = () => {
        if (conversation && dialogueStep < conversation.dialogue.length - 1) {
            setDialogueStep(prev => prev + 1);
        }
    };
    
    const handleBuy = (item: ShopItemWithStock) => {
        const isRandomRareBookItem = item.id === 'random_rare_book';
        const isRandomCommonBookItem = item.id === 'random_common_book';
        const isSoldOut = (item.type === 'consumable' && item.stock !== undefined && item.stock <= 0) || (isRandomRareBookItem && allRareBooksOwned) || (isRandomCommonBookItem && allCommonBooksOwned);

        if (isSoldOut || state.coins < item.price || (item.type !== 'consumable' && state.purchasedItemIds.includes(item.id))) {
            return;
        }

        if (item.id === 'challenge_jeopardy' && state.dailyChallenges.length === 0) {
            if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
            setPurchaseFeedback("Please generate your challenges first before buying a Jeopardy Quest!");
            feedbackTimerRef.current = window.setTimeout(() => setPurchaseFeedback(null), 4000);
            return;
        }

        // --- All checks passed, proceed with purchase ---

        // 1. Dispatch the purchase action for all items.
        dispatch({ type: 'PURCHASE_ITEM', payload: { itemId: item.id, price: item.price } });

        // 2. Handle side-effects of specific items.
        if (item.id === 'util_quick_refresh' || item.id === 'util_refresh_shop') {
            onRefresh();
        } else if (item.id === 'util_challenge_reset' || item.id === 'util_grand_challenge_reset') {
            generateMultipleQuests(QUEST_COUNT).then(quests => {
                dispatch({ type: 'SET_DAILY_CHALLENGES', payload: { quests } });
            });
        } else if (item.id === 'challenge_jeopardy') {
            const activeQuestTexts = state.dailyChallenges.map(c => c.quest.text);
            const availableQuests = OFFLINE_QUESTS.filter(q => !activeQuestTexts.includes(q.text));
            const questPool = availableQuests.length > 0 ? availableQuests : OFFLINE_QUESTS;
            const newQuest = questPool[Math.floor(Math.random() * questPool.length)];
            dispatch({ type: 'ADD_JEOPARDY_QUEST', payload: { quest: newQuest }});
        }
        
        // 3. Update UI feedback.
        if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
        const randomMessage = SHOP_PURCHASE_FEEDBACK[Math.floor(Math.random() * SHOP_PURCHASE_FEEDBACK.length)];
        setPurchaseFeedback(randomMessage);
        feedbackTimerRef.current = window.setTimeout(() => setPurchaseFeedback(null), 5000);

        // 4. Update local item stock if it's a consumable.
        if (item.type === 'consumable' && item.stock !== undefined) {
            const updatedItems = shopItems.map(si =>
                si.id === item.id
                    ? { ...si, stock: Math.max(0, (si.stock ?? 1) - 1) }
                    : si
            );
            setShopItems(updatedItems);

            // Persist the stock change to localStorage cache
            const CACHE_KEY = 'shop_items_cache';
            try {
                const cachedData = localStorage.getItem(CACHE_KEY);
                if (cachedData) {
                    const parsedData = JSON.parse(cachedData);
                    parsedData.items = updatedItems;
                    localStorage.setItem(CACHE_KEY, JSON.stringify(parsedData));
                }
            } catch (e) {
                console.error("Failed to update shop cache after purchase", e);
            }
        }
    };
    
    const currentEmotion = React.useMemo(() => {
        const defaultEmotion = '(`• ω •`)';
        if (!conversation) return defaultEmotion;
        for (let i = dialogueStep; i >= 0; i--) {
            if (conversation.dialogue[i].emotion) {
                return conversation.dialogue[i].emotion;
            }
        }
        return defaultEmotion; 
    }, [conversation, dialogueStep]);

    const currentDialogue = conversation?.dialogue[dialogueStep];
    const isUserTurn = currentDialogue?.speaker === 'User' && !purchaseFeedback;

    const mascotMessageToShow = React.useMemo(() => {
        if (!conversation) return null;
        if (currentDialogue?.speaker === 'Mascot') {
            return currentDialogue;
        }
        if (currentDialogue?.speaker === 'User') {
            for (let i = dialogueStep - 1; i >= 0; i--) {
                if (conversation.dialogue[i].speaker === 'Mascot') {
                    return conversation.dialogue[i];
                }
            }
        }
        return null;
    }, [conversation, currentDialogue, dialogueStep]);

    const handleMascotClick = () => {
        if (!isUserTurn) {
            advanceDialogue();
        }
    };

    const emotionColorClass = conversation?.rarity === 'rare' ? 'text-pink-400' : 'text-gray-100';
    const dialogueFontClass = theme === 'summer' ? 'summer-dialogue-font' : '';

    if (isShopLoading) {
        return (
            <div className="flex-grow flex flex-col items-center justify-center h-full text-center">
                <svg xmlns="http://www.w3.org/2000/svg" height="200" width="200">
                    <g style={{ order: -1 }}>
                        <polygon transform="rotate(45 100 100)" strokeWidth="1" stroke="#d3a410" fill="none" points="70,70 148,50 130,130 50,150" id="bounce"></polygon>
                        <polygon transform="rotate(45 100 100)" strokeWidth="1" stroke="#d3a410" fill="none" points="70,70 148,50 130,130 50,150" id="bounce2"></polygon>
                        <polygon transform="rotate(45 100 100)" strokeWidth="2" stroke="" fill="#414750" points="70,70 150,50 130,130 50,150"></polygon>
                        <polygon strokeWidth="2" stroke="" fill="url(#gradiente)" points="100,70 150,100 100,130 50,100"></polygon>
                        <defs>
                            <linearGradient y2="100%" x2="10%" y1="0%" x1="0%" id="gradiente">
                                <stop style={{ stopColor: '#1e2026', stopOpacity: 1 }} offset="20%"></stop>
                                <stop style={{ stopColor: '#414750', stopOpacity: 1 }} offset="60%"></stop>
                            </linearGradient>
                        </defs>
                        <polygon transform="translate(20, 31)" strokeWidth="2" stroke="" fill="#b7870f" points="80,50 80,75 80,99 40,75"></polygon>
                        <polygon transform="translate(20, 31)" strokeWidth="2" stroke="" fill="url(#gradiente2)" points="40,-40 80,-40 80,99 40,75"></polygon>
                        <defs>
                            <linearGradient y2="100%" x2="0%" y1="-17%" x1="10%" id="gradiente2">
                                <stop style={{ stopColor: '#d3a51000', stopOpacity: 1 }} offset="20%"></stop>
                                <stop style={{ stopColor: '#d3a51054', stopOpacity: 1 }} offset="100%" id="animatedStop"></stop>
                            </linearGradient>
                        </defs>
                        <polygon transform="rotate(180 100 100) translate(20, 20)" strokeWidth="2" stroke="" fill="#d3a410" points="80,50 80,75 80,99 40,75"></polygon>
                        <polygon transform="rotate(0 100 100) translate(60, 20)" strokeWidth="2" stroke="" fill="url(#gradiente3)" points="40,-40 80,-40 80,85 40,110.2"></polygon>
                        <defs>
                            <linearGradient y2="100%" x2="10%" y1="0%" x1="0%" id="gradiente3">
                                <stop style={{ stopColor: '#d3a51000', stopOpacity: 1 }} offset="20%"></stop>
                                <stop style={{ stopColor: '#d3a51054', stopOpacity: 1 }} offset="100%" id="animatedStop"></stop>
                            </linearGradient>
                        </defs>
                        <polygon transform="rotate(45 100 100) translate(80, 95)" strokeWidth="2" stroke="" fill="#ffe4a1" points="5,0 5,5 0,5 0,0" id="particles"></polygon>
                        <polygon transform="rotate(45 100 100) translate(80, 55)" strokeWidth="2" stroke="" fill="#ccb069" points="6,0 6,6 0,6 0,0" id="particles"></polygon>
                        <polygon transform="rotate(45 100 100) translate(70, 80)" strokeWidth="2" stroke="" fill="#fff" points="2,0 2,2 0,2 0,0" id="particles"></polygon>
                        <polygon strokeWidth="2" stroke="" fill="#292d34" points="29.5,99.8 100,142 100,172 29.5,130"></polygon>
                        <polygon transform="translate(50, 92)" strokeWidth="2" stroke="" fill="#1f2127" points="50,50 120.5,8 120.5,35 50,80"></polygon>
                    </g>
                </svg>
                <h3 className="text-xl font-bold -mt-4 text-white">Generating Item..</h3>
                <p className="text-sm text-gray-400 mt-2">{loadingMessage}</p>
            </div>
        );
    }

    return (
        <div 
            className="flex-grow flex flex-col h-full rounded-2xl shadow-md p-4 overflow-hidden" 
            style={{ background: 'var(--color-tool-view-bg)' }}
        >
            {/* Mascot Area */}
            <div className="flex-shrink-0 text-center py-4">
                <p className={`font-mono text-5xl font-light ${emotionColorClass}`}>{currentEmotion}</p>
            </div>

            {/* Dialogue Area */}
            <div className="flex-shrink-0 my-4 space-y-3">
                {purchaseFeedback ? (
                    <div className="bg-[var(--color-shop-mascot-card-bg)] rounded-xl shadow-md w-full animate-fade-in-down">
                        <div className="w-full p-4 text-center">
                            <p className={`text-base text-[var(--color-shop-mascot-text)] italic ${dialogueFontClass}`}>"{purchaseFeedback}"</p>
                        </div>
                    </div>
                ) : mascotMessageToShow && (
                    <div className="bg-[var(--color-shop-mascot-card-bg)] rounded-xl shadow-md w-full">
                        <button 
                            onClick={handleMascotClick} 
                            disabled={isUserTurn}
                            className="w-full p-4 text-center disabled:cursor-default"
                        >
                            <p className={`text-base text-[var(--color-shop-mascot-text)] italic ${dialogueFontClass}`}>"{mascotMessageToShow.text}"</p>
                        </button>
                    </div>
                )}
                
                {isUserTurn && (
                     currentDialogue.text === "…" ? (
                        <div className="text-center py-4">
                            <p className="text-4xl text-gray-500">...</p>
                        </div>
                     ) : (
                        <div className="space-y-2 w-full">
                            {currentDialogue.options?.map((option, index) => (
                                <button 
                                    key={index} 
                                    onClick={advanceDialogue}
                                    className={`w-full text-left bg-[var(--color-shop-user-option-bg)] text-[var(--color-shop-user-option-text)] font-semibold p-3 rounded-lg text-sm transition-colors hover:bg-[var(--color-shop-user-option-bg-hover)] ${dialogueFontClass}`}
                                >
                                   - {option}
                                </button>
                            ))}
                        </div>
                     )
                )}
            </div>
            {/* Item Grid */}
            <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                <div className="grid grid-cols-2 gap-3">
                    {shopItems.map(item => {
                        const hasActiveBonusCoinEffect = state.focusWaterCharges > 0 || state.espressoShotCharges > 0 || state.alchemyCharges > 0;
                        const isBonusCoinItem = ['util_focus_water', 'booster_espresso_shot', 'booster_alchemy'].includes(item.id);

                        const hasActiveDoubleCoinEffect = state.luckyCoinCharges > 0 || state.goldenLuckyCoinCharges > 0 || state.bankFortuneCharges > 0;
                        const isDoubleCoinItem = ['util_lucky_coin', 'util_golden_lucky_coin', 'util_bank_fortune'].includes(item.id);
                        
                        const hasActiveBreakExtensionEffect = state.breakTimeExtensionCharges > 0;
                        const isBreakExtensionItem = ['task_mini_snack', 'util_youtube_video', 'secret_reys_noodle'].includes(item.id);
                        
                        const isLockedByActiveEffect = (isBonusCoinItem && hasActiveBonusCoinEffect) || (isDoubleCoinItem && hasActiveDoubleCoinEffect) || (isBreakExtensionItem && hasActiveBreakExtensionEffect);

                        const isRandomRareBookItem = item.id === 'random_rare_book';
                        const isRandomCommonBookItem = item.id === 'random_common_book';
                        const isSoldOut = (item.type === 'consumable' && item.stock !== undefined && item.stock <= 0) || (isRandomRareBookItem && allRareBooksOwned) || (isRandomCommonBookItem && allCommonBooksOwned);

                        return (
                            <ItemCard 
                                key={item.id}
                                item={item}
                                onBuy={handleBuy}
                                isPurchased={state.purchasedItemIds.includes(item.id)}
                                canAfford={state.coins >= item.price}
                                isLockedByActiveEffect={isLockedByActiveEffect}
                                isSoldOut={isSoldOut}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ShopMascotView;
