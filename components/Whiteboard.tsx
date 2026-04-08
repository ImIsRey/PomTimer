
import React, { useState, useRef, useEffect, useCallback } from 'react';
import PlusIcon from './icons/PlusIcon';
import TrashIcon from './icons/TrashIcon';
import ResetIcon from './icons/ResetIcon';
import PencilIcon from './icons/PencilIcon';

interface Node {
    id: string;
    x: number;
    y: number;
    text: string;
    color?: string; // Tailwind border color class
}

interface Edge {
    id: string;
    from: string;
    to: string;
}

interface WhiteboardData {
    nodes: Node[];
    edges: Edge[];
    pan: { x: number; y: number };
}

interface WhiteboardProps {
    isOpen: boolean;
    onClose: () => void;
}

const NODE_COLORS = [
    { id: 'red', class: 'border-red-500', bg: 'bg-red-500' },
    { id: 'green', class: 'border-green-500', bg: 'bg-green-500' },
    { id: 'cyan', class: 'border-cyan-500', bg: 'bg-cyan-500' },
    { id: 'yellow', class: 'border-yellow-400', bg: 'bg-yellow-400' },
    { id: 'orange', class: 'border-orange-500', bg: 'bg-orange-500' },
    { id: 'purple', class: 'border-purple-500', bg: 'bg-purple-500' },
];

const DEFAULT_BORDER = 'border-gray-700';

const Whiteboard: React.FC<WhiteboardProps> = ({ isOpen, onClose }) => {
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [mode, setMode] = useState<'drag' | 'connect'>('drag');
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
    const [isPanning, setIsPanning] = useState(false);
    const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
    const [editText, setEditText] = useState('');
    const [activeColor, setActiveColor] = useState<string>(DEFAULT_BORDER);
    
    // Custom Confirmation State
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    
    const lastMousePos = useRef({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    // Load Data
    useEffect(() => {
        if (isOpen) {
            try {
                const saved = localStorage.getItem('whiteboard_data');
                if (saved) {
                    const data: WhiteboardData = JSON.parse(saved);
                    setNodes(data.nodes || []);
                    setEdges(data.edges || []);
                    setPan(data.pan || { x: 0, y: 0 });
                }
            } catch (e) {
                console.error("Failed to load whiteboard data", e);
            }
        }
    }, [isOpen]);

    // Save Data
    useEffect(() => {
        if (isOpen) {
            const data: WhiteboardData = { nodes, edges, pan };
            localStorage.setItem('whiteboard_data', JSON.stringify(data));
        }
    }, [nodes, edges, pan, isOpen]);

    const handleAddNode = () => {
        // Spawn in the center of the current view
        const centerX = -pan.x + (window.innerWidth / 2) - 80; 
        const centerY = -pan.y + (window.innerHeight / 2) - 40;

        const newNode: Node = {
            id: `node_${Date.now()}`,
            x: centerX,
            y: centerY,
            text: 'New Hypothesis',
            color: activeColor !== DEFAULT_BORDER ? activeColor : undefined
        };
        setNodes([...nodes, newNode]);
    };

    const handleColorClick = (colorClass: string) => {
        setActiveColor(colorClass);
        // If a node is selected, update its color immediately
        if (selectedNodeId) {
            setNodes(prev => prev.map(n => 
                n.id === selectedNodeId ? { ...n, color: colorClass } : n
            ));
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        // If editing text, don't trigger canvas actions
        if (editingNodeId) return;

        const target = e.target as HTMLElement;
        const nodeElement = target.closest('.wb-node');
        
        if (nodeElement) {
            const nodeId = nodeElement.getAttribute('data-id');
            if (nodeId) {
                if (mode === 'connect') {
                    if (selectedNodeId === null) {
                        setSelectedNodeId(nodeId);
                    } else if (selectedNodeId !== nodeId) {
                        // Create connection
                        const newEdge: Edge = {
                            id: `edge_${Date.now()}`,
                            from: selectedNodeId,
                            to: nodeId,
                        };
                        // Avoid duplicates
                        if (!edges.some(edge => 
                            (edge.from === selectedNodeId && edge.to === nodeId) || 
                            (edge.from === nodeId && edge.to === selectedNodeId)
                        )) {
                            setEdges([...edges, newEdge]);
                        }
                        setSelectedNodeId(null);
                        setMode('drag'); // Switch back to drag after connecting implies flow
                    } else {
                        setSelectedNodeId(null); // Deselect if clicking same
                    }
                } else {
                    setDraggingNodeId(nodeId);
                    setSelectedNodeId(nodeId); 
                }
            }
        } else {
            // Clicked on background
            setIsPanning(true);
            setSelectedNodeId(null);
            setEditingNodeId(null);
        }
        
        lastMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;
        lastMousePos.current = { x: e.clientX, y: e.clientY };

        if (isPanning) {
            setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
        } else if (draggingNodeId && mode === 'drag') {
            setNodes(prev => prev.map(n => 
                n.id === draggingNodeId ? { ...n, x: n.x + dx, y: n.y + dy } : n
            ));
        }
    };

    const handleMouseUp = () => {
        setIsPanning(false);
        setDraggingNodeId(null);
    };

    const handleDoubleClick = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const nodeElement = target.closest('.wb-node');
        if (nodeElement) {
            const nodeId = nodeElement.getAttribute('data-id');
            if (nodeId) {
                const node = nodes.find(n => n.id === nodeId);
                if (node) {
                    setEditingNodeId(nodeId);
                    setEditText(node.text);
                }
            }
        }
    };

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setEditText(e.target.value);
    };

    const saveText = () => {
        if (editingNodeId) {
            setNodes(prev => prev.map(n => 
                n.id === editingNodeId ? { ...n, text: editText } : n
            ));
            setEditingNodeId(null);
        }
    };

    const handleDelete = () => {
        if (selectedNodeId) {
            setNodes(prev => prev.filter(n => n.id !== selectedNodeId));
            setEdges(prev => prev.filter(e => e.from !== selectedNodeId && e.to !== selectedNodeId));
            setSelectedNodeId(null);
        }
    };

    // Trigger confirmation modal
    const handleClearClick = () => {
        setShowClearConfirm(true);
    };

    // Actual clear logic
    const confirmClear = () => {
        setNodes([]);
        setEdges([]);
        setPan({ x: 0, y: 0 });
        setShowClearConfirm(false);
    };

    // Helper to calculate line coordinates
    const getLineCoords = (edge: Edge) => {
        const fromNode = nodes.find(n => n.id === edge.from);
        const toNode = nodes.find(n => n.id === edge.to);
        if (!fromNode || !toNode) return null;

        const offsetX = 80; 
        const offsetY = 30;

        return {
            x1: fromNode.x + offsetX,
            y1: fromNode.y + offsetY,
            x2: toNode.x + offsetX,
            y2: toNode.y + offsetY
        };
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden bg-[var(--color-background)] select-none font-sans text-gray-200">
            {/* Grid Background */}
            <div 
                className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                    backgroundImage: `
                        linear-gradient(to right, #808080 1px, transparent 1px),
                        linear-gradient(to bottom, #808080 1px, transparent 1px)
                    `,
                    backgroundSize: '40px 40px',
                    transform: `translate(${pan.x % 40}px, ${pan.y % 40}px)`
                }}
            />

            {/* Canvas Content */}
            <div 
                ref={containerRef}
                className="absolute inset-0 w-full h-full"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onDoubleClick={handleDoubleClick}
                style={{ cursor: isPanning ? 'grabbing' : mode === 'connect' ? 'crosshair' : 'default' }}
            >
                <div 
                    style={{ 
                        transform: `translate(${pan.x}px, ${pan.y}px)`,
                        width: '100%', 
                        height: '100%',
                        position: 'absolute'
                    }}
                >
                    {/* Edges Layer (SVG) */}
                    <svg className="absolute top-0 left-0 overflow-visible w-full h-full pointer-events-none">
                        {edges.map(edge => {
                            const coords = getLineCoords(edge);
                            if (!coords) return null;
                            return (
                                <line 
                                    key={edge.id}
                                    x1={coords.x1} 
                                    y1={coords.y1} 
                                    x2={coords.x2} 
                                    y2={coords.y2} 
                                    stroke="gray" 
                                    strokeWidth="2"
                                    strokeOpacity="0.6"
                                />
                            );
                        })}
                        {mode === 'connect' && selectedNodeId && (
                            // Visual cue for connection start
                            (() => {
                                const n = nodes.find(node => node.id === selectedNodeId);
                                if (!n) return null;
                                return (
                                    <circle cx={n.x + 80} cy={n.y + 30} r="5" fill="#4f46e5" />
                                )
                            })()
                        )}
                    </svg>

                    {/* Nodes Layer */}
                    {nodes.map(node => (
                        <div
                            key={node.id}
                            data-id={node.id}
                            className={`wb-node absolute p-4 rounded-xl shadow-lg flex items-center justify-center text-center text-sm transition-all duration-200
                                min-w-[10rem] max-w-[18rem] h-auto min-h-[60px]
                                ${selectedNodeId === node.id ? 'ring-2 ring-indigo-500 shadow-indigo-500/20' : ''}
                                ${mode === 'connect' && selectedNodeId === node.id ? 'bg-indigo-900/40' : 'bg-gray-800'}
                                ${node.color || DEFAULT_BORDER} border-2
                            `}
                            style={{ 
                                left: node.x, 
                                top: node.y,
                                cursor: mode === 'drag' ? 'grab' : 'pointer'
                            }}
                        >
                            {/* Hidden sizing element: Always renders the text to dictate container size */}
                            <span className={`break-words w-full whitespace-pre-wrap ${editingNodeId === node.id ? 'opacity-0' : 'pointer-events-none select-none'}`}>
                                {editingNodeId === node.id ? (editText || ' ') : (node.text || ' ')}
                            </span>

                            {/* Textarea for editing: Overlays the span exactly */}
                            {editingNodeId === node.id && (
                                <textarea
                                    value={editText}
                                    onChange={handleTextChange}
                                    onBlur={saveText}
                                    onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveText(); }}}
                                    autoFocus
                                    className="absolute inset-0 w-full h-full bg-transparent text-white outline-none resize-none overflow-hidden text-center p-4 text-sm"
                                />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* HUD / Controls */}
            <div className="absolute bottom-8 w-full flex justify-center items-end gap-4 pointer-events-none">
                
                {/* Color Palette (Left side of buttons) */}
                <div className="pointer-events-auto grid grid-cols-3 gap-2 p-2">
                    {NODE_COLORS.map(color => (
                        <button
                            key={color.id}
                            onClick={() => handleColorClick(color.class)}
                            className={`w-6 h-6 rounded-full ${color.bg} border-2 transition-transform hover:scale-110 ${activeColor === color.class ? 'ring-2 ring-white scale-110 border-transparent' : 'border-black/20'}`}
                            title={`Set color: ${color.id}`}
                        />
                    ))}
                </div>

                {/* Main Controls */}
                <div className="pointer-events-auto flex gap-4 bg-gray-900/80 backdrop-blur-md p-3 rounded-2xl shadow-2xl border border-gray-700/50">
                    <button 
                        onClick={handleAddNode}
                        className="flex flex-col items-center gap-1 px-3 py-1 hover:bg-gray-700/50 rounded-lg transition-colors group"
                        title="Add Node"
                    >
                        <div className="bg-[var(--color-button-main-bg)] p-2 rounded-full text-white shadow-lg group-hover:scale-110 transition-transform">
                            <PlusIcon className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400">Add Node</span>
                    </button>

                    <div className="w-px bg-gray-700 mx-1"></div>

                    <button 
                        onClick={() => { setMode(mode === 'drag' ? 'connect' : 'drag'); setSelectedNodeId(null); }}
                        className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors ${mode === 'connect' ? 'bg-indigo-900/50 text-indigo-300' : 'hover:bg-gray-700/50 text-gray-400'}`}
                        title="Toggle Connect Mode"
                    >
                        <div className={`p-2 rounded-full ${mode === 'connect' ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="18" cy="5" r="3"></circle>
                                <circle cx="6" cy="12" r="3"></circle>
                                <circle cx="18" cy="19" r="3"></circle>
                                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                            </svg>
                        </div>
                        <span className="text-[10px] font-bold">{mode === 'connect' ? 'Connect' : 'Drag'}</span>
                    </button>

                    {selectedNodeId && mode === 'drag' && (
                        <button 
                            onClick={handleDelete}
                            className="flex flex-col items-center gap-1 px-3 py-1 hover:bg-red-900/30 rounded-lg transition-colors group animate-fade-in-down"
                            title="Delete Selected"
                        >
                            <div className="bg-gray-700 p-2 rounded-full text-gray-300 group-hover:bg-red-600 group-hover:text-white transition-colors">
                                <TrashIcon className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-bold text-gray-400 group-hover:text-red-300">Delete</span>
                        </button>
                    )}

                    <div className="w-px bg-gray-700 mx-1"></div>

                    <div className="relative group/clear">
                        <button 
                            onClick={handleClearClick}
                            className="flex flex-col items-center gap-1 px-3 py-1 hover:bg-gray-700/50 rounded-lg transition-colors"
                        >
                            <div className="bg-gray-700 p-2 rounded-full text-gray-400 group-hover/clear:bg-red-900/50 group-hover/clear:text-red-400 transition-colors">
                                <ResetIcon className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-bold text-gray-400 group-hover/clear:text-red-400">Clear</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Exit Button */}
            <button 
                onClick={onClose}
                className="absolute top-6 right-6 z-50 bg-black/40 hover:bg-red-600/80 text-white p-2 rounded-full transition-colors backdrop-blur-sm border border-white/10"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>

            {/* Hint */}
            <div className="absolute top-6 left-6 z-40 pointer-events-none opacity-50">
                <h1 className="text-2xl font-bold text-white tracking-tight">Whiteboard</h1>
                <p className="text-xs text-gray-400">Hypothesis Mode • Double click node to edit</p>
            </div>

            {/* Custom Confirmation Modal */}
            {showClearConfirm && (
                <div 
                    className="absolute inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in-down"
                    onClick={() => setShowClearConfirm(false)}
                >
                    <div 
                        className="bg-[#28282B] border border-gray-600 p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-4 max-w-sm w-full text-center relative"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="bg-red-500/20 p-4 rounded-full text-red-500 mb-2">
                            <TrashIcon className="w-8 h-8" />
                        </div>
                        
                        <div>
                            <h3 className="text-xl font-bold text-white mb-2">Clear Whiteboard?</h3>
                            <p className="text-gray-300 leading-relaxed">
                                Do you really want to clear the whiteboard?
                                <br/>
                                <span className="text-xs text-gray-500">This action cannot be undone.</span>
                            </p>
                        </div>

                        <div className="flex gap-3 w-full mt-4">
                            <button 
                                onClick={() => setShowClearConfirm(false)}
                                className="flex-1 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-colors font-semibold"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmClear}
                                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl transition-colors font-semibold shadow-lg shadow-red-900/20"
                            >
                                Yes, Clear
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Whiteboard;
