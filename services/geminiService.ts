import { OFFLINE_QUESTS } from '../constants';
import { Quest } from '../types';

/**
 * Generates a specified number of unique, random quests from the predefined list
 * based on rarity weighting.
 * This simulates a network request for a better user experience.
 * @param count The number of unique quests to generate.
 * @returns A promise that resolves to an array of Quest objects.
 */
export const generateMultipleQuests = async (count: number): Promise<Quest[]> => {
    // 1. Simulate a network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 2500));

    const commonQuests = OFFLINE_QUESTS.filter(q => q.rarity === 'common');
    const rareQuests = OFFLINE_QUESTS.filter(q => q.rarity === 'rare');
    const epicQuests = OFFLINE_QUESTS.filter(q => q.rarity === 'epic');

    const selectedQuests: Quest[] = [];
    const usedIndices = new Set<string>(); // "rarity-index" to track used quests

    const pickQuest = (pool: Quest[], rarity: Quest['rarity']): Quest | null => {
        if (pool.length === 0) return null;
        let attempts = 0;
        while (attempts < pool.length * 2) { // Prevent infinite loops
            const index = Math.floor(Math.random() * pool.length);
            const key = `${rarity}-${index}`;
            if (!usedIndices.has(key)) {
                usedIndices.add(key);
                return pool[index];
            }
            attempts++;
        }
        return null; // Return null if no unique quest can be found
    };

    let epicCount = 0;
    const maxEpic = 2;
    let rareCount = 0;
    const maxRare = 3;

    while (selectedQuests.length < count) {
        const rand = Math.random();
        let quest: Quest | null = null;
        
        // Determine primary choice based on probability and constraints
        let primaryChoice: Quest['rarity'] = 'common';
        if (rand < 0.05 && epicCount < maxEpic) { // 5% chance for Epic
            primaryChoice = 'epic';
        } else if (rand < 0.30 && rareCount < maxRare) { // 25% chance for Rare (0.30 - 0.05)
            primaryChoice = 'rare';
        }

        // Attempt to get a quest from the primary choice pool
        if (primaryChoice === 'epic') {
            quest = pickQuest(epicQuests, 'epic');
        } else if (primaryChoice === 'rare') {
            quest = pickQuest(rareQuests, 'rare');
        } else {
            quest = pickQuest(commonQuests, 'common');
        }

        // If the primary choice failed (e.g., pool exhausted of unique quests), try fallbacks
        if (!quest) {
            quest = pickQuest(commonQuests, 'common');
        }
        if (!quest && rareCount < maxRare) {
            quest = pickQuest(rareQuests, 'rare');
        }
        if (!quest && epicCount < maxEpic) {
            quest = pickQuest(epicQuests, 'epic');
        }

        if (quest) {
            if (quest.rarity === 'epic') epicCount++;
            if (quest.rarity === 'rare') rareCount++;
            selectedQuests.push(quest);
        } else {
            // Break if no more unique quests can be found at all
            break;
        }
    }

    return selectedQuests;
};