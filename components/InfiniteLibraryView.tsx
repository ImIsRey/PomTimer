import React from 'react';
import { GameState, GameAction } from '../types';
import { LIBRARY_BOOKS } from '../constants';
import ShopIcon from './icons/ShopIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface InfiniteLibraryViewProps {
    state: GameState;
    dispatch: React.Dispatch<GameAction>;
    openBookReader: (coverId: string) => void;
}

const InfiniteLibraryView: React.FC<InfiniteLibraryViewProps> = ({ state, dispatch, openBookReader }) => {
    const { purchasedBookCovers, activeBookId, bookProgress } = state;

    return (
        <div className="flex-grow flex flex-col h-full overflow-hidden p-4" style={{ background: 'var(--color-tool-view-bg)' }}>
            <h4 className="font-semibold text-gray-200 text-lg mb-4 flex-shrink-0">My Bookshelf</h4>
            
            {purchasedBookCovers.length === 0 ? (
                <div className="flex-grow flex flex-col items-center justify-center text-center text-gray-500 p-4">
                    <ShopIcon className="w-16 h-16 text-gray-600 mb-4" />
                    <p className="font-semibold text-gray-400">Your bookshelf is empty.</p>
                    <p className="text-xs mt-1">Purchase "Book Covers" from the Shop to begin your collection!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 overflow-y-auto pr-2 -mr-2">
                    {purchasedBookCovers.map(coverId => {
                        const book = LIBRARY_BOOKS[coverId];
                        if (!book) return null;

                        const progressData = bookProgress[coverId] || { sessionsCompleted: 0, unlockedChapters: [] };
                        const sessionsDone = progressData.sessionsCompleted;
                        const progress = book.sessionsRequired > 0 ? (sessionsDone / book.sessionsRequired) * 100 : 0;
                        const isFocused = activeBookId === coverId;

                        return (
                            <div key={coverId} className="bg-gray-800/60 p-3 rounded-lg flex flex-col gap-2">
                                <div>
                                    <h5 className="font-bold text-gray-100">{book.title}</h5>
                                    <p className="text-xs text-gray-400">by {book.author}</p>
                                </div>
                                
                                <div>
                                    <div className="w-full bg-gray-600/50 rounded-full h-1.5 mb-1">
                                        <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
                                    </div>
                                    <p className="text-xs text-gray-400">{sessionsDone} / {book.sessionsRequired} sessions</p>
                                </div>
                                
                                <div className="flex justify-between items-center mt-auto pt-2 gap-3">
                                    <button
                                        title={isFocused ? "Stop focusing on this book" : "Set as focus book"}
                                        className="group cursor-pointer outline-none hover:rotate-90 duration-300 flex-shrink-0"
                                        onClick={() => dispatch({ type: 'SET_FOCUS_BOOK', payload: { coverId: isFocused ? null : coverId } })}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="36px"
                                            height="36px"
                                            viewBox="0 0 24 24"
                                            className={`transition-colors duration-300 ${
                                                isFocused 
                                                    ? 'stroke-green-400 fill-green-900/50 group-hover:fill-green-800/70' 
                                                    : 'stroke-zinc-400 fill-none group-hover:fill-zinc-800'
                                            } group-active:stroke-zinc-200 group-active:fill-zinc-600 group-active:duration-0`}
                                        >
                                            <path
                                              d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z"
                                              strokeWidth="1.5"
                                            ></path>
                                            <path d="M8 12H16" strokeWidth="1.5"></path>
                                            <path d="M12 16V8" strokeWidth="1.5"></path>
                                        </svg>
                                    </button>
                                    <button 
                                        onClick={() => openBookReader(coverId)} 
                                        className="w-full text-xs bg-orange-600 text-white px-3 py-1.5 rounded hover:bg-orange-500 font-semibold"
                                    >
                                        Read
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default InfiniteLibraryView;