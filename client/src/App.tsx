import { useEffect, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { GitBranch, RefreshCw, Plus, Search, Trash2, X } from 'lucide-react';
import { fetchGraph, clearGraph } from './services/api';
import { CustomNode } from './components/CustomNode';
import { ImportModal } from './components/ImportModal';
import { InspectorDrawer } from './components/InspectorDrawer';
import type { GraphNode, GraphEdge } from './types';

const nodeTypes = { custom: CustomNode };
const LAYERS = ['all', 'raw', 'staging', 'warehouse', 'bi'] as const;

export default function App() {
  const [rawNodes, setRawNodes] = useState<GraphNode[]>([]);
  const [rawEdges, setRawEdges] = useState<GraphEdge[]>([]);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [loading, setLoading] = useState(true);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeLayer, setActiveLayer] = useState<string>('all');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchGraph();
      setRawNodes(data.nodes);
      setRawEdges(data.edges);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Dynamically filter nodes & edges when search or layer changes
  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matchedNodes = rawNodes.filter((n) => {
      const matchesLayer =
        activeLayer === 'all' || n.layer.toLowerCase() === activeLayer;
      const matchesSearch =
        !query ||
        n.name.toLowerCase().includes(query) ||
        n.node_type.toLowerCase().includes(query) ||
        n.layer.toLowerCase().includes(query);
      return matchesLayer && matchesSearch;
    });

    const visibleIds = new Set(matchedNodes.map((n) => n.id));
    const matchedEdges = rawEdges.filter(
      (e) => visibleIds.has(e.source_node_id) && visibleIds.has(e.target_node_id)
    );

    return { matchedNodes, matchedEdges };
  }, [rawNodes, rawEdges, searchQuery, activeLayer]);

  useEffect(() => {
    setNodes(
      filtered.matchedNodes.map((n) => ({
        id: String(n.id),
        type: 'custom',
        position: { x: n.pos_x, y: n.pos_y },
        data: { label: n.name, node_type: n.node_type, layer: n.layer },
      }))
    );
    setEdges(
      filtered.matchedEdges.map((e) => ({
        id: String(e.id),
        source: String(e.source_node_id),
        target: String(e.target_node_id),
        label: e.relationship_type,
        animated: true,
        style: { stroke: '#64748b', strokeWidth: 2 },
        labelStyle: { fill: '#cbd5e1', fontSize: 10 },
        labelBgStyle: { fill: '#0f172a' },
      }))
    );
  }, [filtered, setNodes, setEdges]);

  const handleDeleteNode = async (id: number) => {
    await fetch(`http://localhost:5000/api/nodes/${id}`, { method: 'DELETE' });
    setSelectedNode(null);
    loadData();
  };

  const handleClearGraph = async () => {
    if (rawNodes.length === 0) return;
    const confirmed = window.confirm(
      'Clear all nodes and edges from FlowGraph? This will remove them from SQL Server.'
    );
    if (!confirmed) return;

    try {
      await clearGraph();
      setSelectedNode(null);
      setSearchQuery('');
      setActiveLayer('all');
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      {/* Main Header */}
      <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-6 py-3">
        <div className="flex items-center gap-2.5">
          <GitBranch className="h-5 w-5 text-emerald-400" />
          <h1 className="text-lg font-semibold tracking-tight">FlowGraph</h1>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-400">
            SQL & Pipeline Lineage
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" />
            Import GitHub
          </button>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm hover:bg-slate-700"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleClearGraph}
            disabled={rawNodes.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-sm text-red-300 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
            Clear Graph
          </button>
        </div>
      </header>

      {/* Search & Layer Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/60 px-6 py-2.5">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search nodes by name or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-9 pr-8 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1">
            {LAYERS.map((layer) => (
              <button
                key={layer}
                onClick={() => setActiveLayer(layer)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  activeLayer === layer
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {layer}
              </button>
            ))}
          </div>
          <span className="ml-2 text-xs text-slate-500">
            {filtered.matchedNodes.length} / {rawNodes.length} nodes
          </span>
        </div>
      </div>

      {/* Canvas */}
      <main className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={(_, node) => {
            const match = rawNodes.find((n) => String(n.id) === node.id) || null;
            setSelectedNode(match);
          }}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background color="#1e293b" gap={20} />
          <Controls />
          <MiniMap nodeColor="#334155" maskColor="rgba(15, 23, 42, 0.7)" />
        </ReactFlow>
      </main>

      <ImportModal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        onSuccess={loadData}
      />

      <InspectorDrawer
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
        onDelete={handleDeleteNode}
      />
    </div>
  );
}