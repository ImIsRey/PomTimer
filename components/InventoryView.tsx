import React from 'react';
import { GameState, GameAction, ShopItem } from '../types';
import { SHOP_ITEMS } from '../constants';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface InventoryViewProps {
    state: GameState;
    dispatch: React.Dispatch<GameAction>;
}

const ItemCard: React.FC<{
    item: ShopItem;
    isEquipped: boolean;
    onEquip: (item: ShopItem) => void;
}> = ({ item, isEquipped, onEquip }) => {
    const rarityClass = item.rarity === 'rare' ? 'item-card-rare-border' : 
                        item.rarity === 'epic' ? 'item-card-epic-border' :
                        item.rarity === 'legendary' ? 'item-card-legendary-border' :
                        item.rarity === 'secret' ? 'item-card-secret-border' : '';

    return (
        <div className={`rounded-xl shadow-md transition-transform duration-200 hover:-translate-y-1 ${rarityClass}`}>
            <div className="bg-gray-800 rounded-[10px] p-3 flex flex-col h-full text-center">
                <p className="text-4xl mx-auto mb-2">{item.emojiIcon}</p>
                <p className="font-bold text-gray-200 text-sm flex-grow">{item.name}</p>
                <p className="text-xs text-gray-400 mt-1 h-8">{item.description}</p>
                 <button
                    onClick={() => onEquip(item)}
                    className={`w-full font-semibold py-2 rounded-lg text-sm transition-colors mt-3 flex items-center justify-center gap-2 bg-[var(--color-button-main-bg)] text-white hover:bg-[var(--color-button-main-bg-hover)]`}
                >
                    {isEquipped ? (
                        <>
                            <CheckCircleIcon className="w-5 h-5" />
                            <span>Equipped</span>
                        </>
                    ) : (
                        'Equip'
                    )}
                </button>
            </div>
        </div>
    );
};

const InventoryCategory: React.FC<{
    title: string;
    items: ShopItem[];
    state: GameState;
    onEquip: (item: ShopItem) => void;
}> = ({ title, items, state, onEquip }) => {
    const isEquipped = (item: ShopItem): boolean => {
        switch (item.type) {
            case 'theme': return state.equippedTheme === item.id;
            case 'timer-skin': return state.equippedTimerSkin === item.id;
            case 'sound-pack': return state.equippedSoundPack === item.id;
            case 'mascot-item': return state.equippedMascotItem === item.id;
            case 'badge': return state.equippedBadge === item.id;
            default: return false;
        }
    };
    
    if (items.length === 0) {
        return (
            <div>
                <h4 className="font-semibold mb-2 px-1" style={{ color: 'var(--color-tool-label)' }}>{title}</h4>
                <div className="text-center text-gray-500 py-6 bg-gray-800/30 rounded-lg">
                    <p className="text-sm">No items in this category yet.</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <h4 className="font-semibold mb-2 px-1" style={{ color: 'var(--color-tool-label)' }}>{title}</h4>
            <div className="grid grid-cols-2 gap-3">
                {items.map(item => (
                    <ItemCard
                        key={item.id}
                        item={item}
                        isEquipped={isEquipped(item)}
                        onEquip={onEquip}
                    />
                ))}
            </div>
        </div>
    );
};


const InventoryView: React.FC<InventoryViewProps> = ({ state, dispatch }) => {
    const { purchasedItemIds } = state;

    const purchasedItems = React.useMemo(() => {
        return SHOP_ITEMS.filter(item => purchasedItemIds.includes(item.id) && item.type !== 'consumable');
    }, [purchasedItemIds]);

    const themes = purchasedItems.filter(item => item.type === 'theme');
    const timerSkins = purchasedItems.filter(item => item.type === 'timer-skin');
    const soundPacks = purchasedItems.filter(item => item.type === 'sound-pack');
    const mascotItems = purchasedItems.filter(item => item.type === 'mascot-item');
    const badges = purchasedItems.filter(item => item.type === 'badge');
    
    const animations = [...themes, ...timerSkins];

    const handleEquip = (item: ShopItem) => {
        // FIX: Add check for 'book-cover' to prevent passing it to the dispatch, which only accepts EquippableItemType.
        if (item.type === 'consumable' || item.type === 'book-cover') return;
        dispatch({
            type: 'EQUIP_UNEQUIP_ITEM',
            payload: { itemId: item.id, itemType: item.type }
        });
    };

    return (
        <div 
            className="flex-grow flex flex-col h-full rounded-2xl shadow-md p-4 overflow-y-auto space-y-6" 
            style={{ background: 'var(--color-tool-view-bg)' }}
        >
            <InventoryCategory
                title="Animations"
                items={animations}
                state={state}
                onEquip={handleEquip}
            />
            <InventoryCategory
                title="Sound Packs"
                items={soundPacks}
                state={state}
                onEquip={handleEquip}
            />
            <InventoryCategory
                title="Badges"
                items={badges}
                state={state}
                onEquip={handleEquip}
            />
            <InventoryCategory
                title="Mascot Cosmetics"
                items={mascotItems}
                state={state}
                onEquip={handleEquip}
            />
        </div>
    );
};

export default InventoryView;
