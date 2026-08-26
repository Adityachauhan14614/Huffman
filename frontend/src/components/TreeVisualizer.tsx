import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  GitFork,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Search,
  Info,
  Sliders,
  Sparkles,
  Binary,
  Layers,
} from 'lucide-react';
import { TreeNode, InspectResult, SampleFile } from '../types/huffman';
import { api } from '../services/api';

interface TreeVisualizerProps {
  treeData: InspectResult | null;
  onSelectSample: (name: string) => void;
  sampleFiles: SampleFile[];
}

interface LayoutNode {
  id: number;
  x: number;
  y: number;
  data: TreeNode;
  left?: LayoutNode;
  right?: LayoutNode;
  depth: number;
  code: string;
}

export const TreeVisualizer: React.FC<TreeVisualizerProps> = ({
  treeData,
  onSelectSample,
  sampleFiles,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [startPan, setStartPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [highlightedNodeId, setHighlightedNodeId] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Compute 2D coordinates for binary tree nodes using a tidy hierarchy algorithm
  const layout = useMemo(() => {
    if (!treeData || !treeData.tree) return null;

    let maxDepth = 0;
    let leafIndex = 0;

    function buildLayout(node: TreeNode, depth = 0, code = ''): LayoutNode {
      if (depth > maxDepth) maxDepth = depth;

      const isLeaf = !node.children || node.children.length === 0;
      let leftLayout: LayoutNode | undefined;
      let rightLayout: LayoutNode | undefined;

      if (!isLeaf && node.children) {
        if (node.children[0]) {
          leftLayout = buildLayout(node.children[0], depth + 1, code + '0');
        }
        if (node.children[1]) {
          rightLayout = buildLayout(node.children[1], depth + 1, code + '1');
        }
      }

      let x = 0;
      const y = depth * 110 + 60;

      if (isLeaf) {
        x = leafIndex * 85 + 50;
        leafIndex++;
      } else if (leftLayout && rightLayout) {
        x = (leftLayout.x + rightLayout.x) / 2;
      } else if (leftLayout) {
        x = leftLayout.x;
      } else if (rightLayout) {
        x = rightLayout.x;
      }

      return {
        id: node.id,
        x,
        y,
        data: node,
        left: leftLayout,
        right: rightLayout,
        depth,
        code,
      };
    }

    const rootLayout = buildLayout(treeData.tree, 0, '');
    const width = Math.max(1200, leafIndex * 90 + 100);
    const height = Math.max(700, (maxDepth + 1) * 120 + 100);

    return { root: rootLayout, width, height, maxDepth, leafCount: leafIndex };
  }, [treeData]);

  // Center tree root node responsively
  useEffect(() => {
    if (layout && containerRef.current) {
      const containerWidth = containerRef.current.clientWidth;
      const initialZoom = Math.min(0.9, Math.max(0.45, (containerWidth - 60) / layout.width));
      const initialPanX = containerWidth / 2 - layout.root.x * initialZoom;
      setPan({ x: initialPanX, y: 40 });
      setZoom(initialZoom);
    }
  }, [layout]);

  // Handle Search / Highlight
  useEffect(() => {
    if (!searchQuery.trim() || !layout) {
      setHighlightedNodeId(null);
      return;
    }

    const query = searchQuery.trim().toLowerCase();
    let foundNode: TreeNode | null = null;

    function findMatching(node: TreeNode) {
      if (foundNode) return;
      if (node.leaf) {
        const label = (node.label || '').toLowerCase();
        const code = (node.code || '').toLowerCase();
        const byteStr = node.byte !== undefined ? node.byte.toString() : '';
        if (label === query || code === query || byteStr === query || label.includes(query)) {
          foundNode = node;
          return;
        }
      }
      if (node.children) {
        node.children.forEach(findMatching);
      }
    }

    findMatching(treeData!.tree);
    if (foundNode) {
      setHighlightedNodeId((foundNode as TreeNode).id);
      setSelectedNode(foundNode);
    } else {
      setHighlightedNodeId(null);
    }
  }, [searchQuery, treeData, layout]);

  // Zoom / Pan handlers
  const handleZoomIn = () => setZoom((z) => Math.min(2.5, z + 0.15));
  const handleZoomOut = () => setZoom((z) => Math.max(0.2, z - 0.15));
  const handleReset = () => {
    if (layout && containerRef.current) {
      const containerWidth = containerRef.current.clientWidth;
      setPan({ x: Math.max(20, (containerWidth - layout.width * 0.8) / 2), y: 30 });
      setZoom(0.8);
    } else {
      setPan({ x: 50, y: 30 });
      setZoom(1);
    }
    setSelectedNode(null);
    setSearchQuery('');
  };
  const handleFit = () => {
    if (layout && containerRef.current) {
      const cw = containerRef.current.clientWidth;
      const ch = containerRef.current.clientHeight;
      const fitZoom = Math.min(cw / layout.width, ch / layout.height, 1) * 0.9;
      setZoom(Math.max(0.3, fitZoom));
      setPan({ x: (cw - layout.width * fitZoom) / 2, y: 20 });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsPanning(true);
    setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning) return;
    setPan({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
  };

  const handleMouseUp = () => setIsPanning(false);

  // Render tree edges recursively
  function renderEdges(node: LayoutNode): React.ReactNode[] {
    const elements: React.ReactNode[] = [];

    if (node.left) {
      const midX = (node.x + node.left.x) / 2;
      const midY = (node.y + node.left.y) / 2;
      elements.push(
        <g key={`edge-${node.id}-L`}>
          <line
            x1={node.x}
            y1={node.y}
            x2={node.left.x}
            y2={node.left.y}
            stroke="#475569"
            strokeWidth={2}
            className="opacity-70"
          />
          {/* Edge bit label 0 */}
          <circle cx={midX - 8} cy={midY - 4} r={9} fill="#1e293b" stroke="#3b82f6" strokeWidth={1.5} />
          <text
            x={midX - 8}
            y={midY}
            fill="#60a5fa"
            fontSize={10}
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="middle"
            className="font-mono select-none"
          >
            0
          </text>
        </g>
      );
      elements.push(...renderEdges(node.left));
    }

    if (node.right) {
      const midX = (node.x + node.right.x) / 2;
      const midY = (node.y + node.right.y) / 2;
      elements.push(
        <g key={`edge-${node.id}-R`}>
          <line
            x1={node.x}
            y1={node.y}
            x2={node.right.x}
            y2={node.right.y}
            stroke="#475569"
            strokeWidth={2}
            className="opacity-70"
          />
          {/* Edge bit label 1 */}
          <circle cx={midX + 8} cy={midY - 4} r={9} fill="#1e293b" stroke="#8b5cf6" strokeWidth={1.5} />
          <text
            x={midX + 8}
            y={midY}
            fill="#a78bfa"
            fontSize={10}
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="middle"
            className="font-mono select-none"
          >
            1
          </text>
        </g>
      );
      elements.push(...renderEdges(node.right));
    }

    return elements;
  }

  // Render tree nodes recursively
  function renderNodes(node: LayoutNode): React.ReactNode[] {
    const elements: React.ReactNode[] = [];
    const isLeaf = node.data.leaf;
    const isSelected = selectedNode?.id === node.id;
    const isHighlighted = highlightedNodeId === node.id;

    elements.push(
      <g
        key={`node-${node.id}`}
        transform={`translate(${node.x}, ${node.y})`}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedNode(node.data);
        }}
        className="cursor-pointer group"
      >
        {isLeaf ? (
          // Leaf node representation
          <g>
            <rect
              x={-34}
              y={-24}
              width={68}
              height={48}
              rx={12}
              fill={isHighlighted ? '#1e3a8a' : isSelected ? '#1e293b' : '#0f172a'}
              stroke={
                isHighlighted
                  ? '#60a5fa'
                  : isSelected
                  ? '#3b82f6'
                  : '#334155'
              }
              strokeWidth={isHighlighted || isSelected ? 2.5 : 1.5}
              filter="drop-shadow(0 4px 6px rgba(0,0,0,0.4))"
              className="transition-all"
            />
            {/* Symbol label */}
            <text
              y={-6}
              fill="#f8fafc"
              fontSize={12}
              fontWeight="bold"
              textAnchor="middle"
              className="font-mono select-none"
            >
              {node.data.label}
            </text>
            {/* Frequency badge */}
            <text
              y={8}
              fill="#94a3b8"
              fontSize={9}
              textAnchor="middle"
              className="font-mono select-none"
            >
              {node.data.frequency}x
            </text>
            {/* Code pill */}
            {node.data.code && (
              <g transform="translate(0, 24)">
                <rect
                  x={-Math.max(16, (node.data.code.length * 6) / 2 + 6)}
                  y={-7}
                  width={Math.max(32, node.data.code.length * 6 + 12)}
                  height={14}
                  rx={7}
                  fill="#3b82f6"
                />
                <text
                  fill="#ffffff"
                  fontSize={8}
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="font-mono select-none"
                >
                  {node.data.code}
                </text>
              </g>
            )}
          </g>
        ) : (
          // Internal merge node representation
          <g>
            <circle
              r={20}
              fill={isSelected ? '#312e81' : '#1e293b'}
              stroke={isSelected ? '#818cf8' : '#475569'}
              strokeWidth={isSelected ? 2.5 : 1.5}
              filter="drop-shadow(0 4px 6px rgba(0,0,0,0.3))"
              className="transition-all"
            />
            <text
              fill="#e2e8f0"
              fontSize={10}
              fontWeight="bold"
              textAnchor="middle"
              dominantBaseline="middle"
              className="font-mono select-none"
            >
              {node.data.frequency}
            </text>
          </g>
        )}
      </g>
    );

    if (node.left) elements.push(...renderNodes(node.left));
    if (node.right) elements.push(...renderNodes(node.right));

    return elements;
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header & Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-mono mb-2">
            <GitFork className="w-3.5 h-3.5" />
            <span>Deterministic Prefix Binary Tree</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Huffman Tree Visualization</h1>
          <p className="text-slate-400 text-sm mt-1">
            Explore the binary tree constructed by the greedy min-heap algorithm. Left branches denote bit <code className="text-blue-400 font-mono">0</code>; right branches denote bit <code className="text-purple-400 font-mono">1</code>.
          </p>
        </div>

        {/* Sample Switcher if no active inspection */}
        <div className="flex items-center space-x-2">
          {sampleFiles.map((s) => (
            <button
              key={s.name}
              onClick={() => onSelectSample(s.name)}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
        {/* Search bar */}
        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search symbol, code (e.g. 010), or byte..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 font-mono"
          />
        </div>

        {/* Canvas manipulation buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleFit}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="Fit to Screen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="Reset Zoom & Pan"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono text-slate-400 px-2">
            {Math.round(zoom * 100)}%
          </span>
        </div>
      </div>

      {/* Tree SVG Interactive Canvas */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`relative w-full h-[620px] rounded-2xl bg-studio-950 border border-slate-800 overflow-hidden cursor-grab select-none shadow-inner ${
          isPanning ? 'cursor-grabbing' : ''
        }`}
      >
        {/* Grid Background */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-10">
          <defs>
            <pattern id="tree-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#94a3b8" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#tree-grid)" />
        </svg>

        {layout ? (
          <svg
            ref={svgRef}
            className="w-full h-full"
            style={{ touchAction: 'none' }}
          >
            <g
              transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
              className="transition-transform duration-75"
            >
              {/* Render Edges first so nodes sit on top */}
              {renderEdges(layout.root)}
              {/* Render Nodes */}
              {renderNodes(layout.root)}
            </g>
          </svg>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2">
            <GitFork className="w-10 h-10 opacity-40 animate-pulse" />
            <p className="text-sm">Compress or inspect a file to generate its Huffman Tree</p>
          </div>
        )}

        {/* Selected Node Details Overlay Inspector */}
        {selectedNode && (
          <div className="absolute bottom-4 left-4 p-4 rounded-xl glass-card border border-brand-500/40 text-xs font-mono space-y-1.5 shadow-2xl max-w-sm">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-1.5">
              <span className="font-bold text-brand-300 uppercase tracking-wider">
                {selectedNode.leaf ? 'Leaf Node' : 'Internal Node'}
              </span>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Node ID:</span>
              <strong className="text-white">#{selectedNode.id}</strong>
            </div>
            {selectedNode.leaf && (
              <>
                <div className="flex justify-between">
                  <span className="text-slate-400">Symbol Value:</span>
                  <strong className="text-amber-300 font-bold">{selectedNode.label}</strong>
                </div>
                {selectedNode.byte !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Byte Code:</span>
                    <strong className="text-slate-200">
                      {selectedNode.byte} (0x{selectedNode.byte.toString(16).toUpperCase().padStart(2, '0')})
                    </strong>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400">Huffman Prefix Code:</span>
                  <strong className="text-emerald-400 font-bold text-sm bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                    {selectedNode.code || '0'}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Code Length:</span>
                  <strong className="text-white">{selectedNode.code?.length || 1} bits</strong>
                </div>
              </>
            )}
            <div className="flex justify-between">
              <span className="text-slate-400">Frequency Weight:</span>
              <strong className="text-blue-300">{selectedNode.frequency} occurrences</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
