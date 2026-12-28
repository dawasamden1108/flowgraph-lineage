import { useEffect, useState } from 'react';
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
import { GitBranch, RefreshCw, Plus } from 'lucide-react';
import { fetchGraph } from './services/api';
import { CustomNode } from './components/CustomNode';
import { ImportModal } from './components/ImportModal';
import { InspectorDrawer } from './components/InspectorDrawer';
import type { GraphNode } from './types';

const nodeTypes = { custom: CustomNode };

export default function App() {
  const [rawNodes, setRawNodes] = useState<GraphNode[]>([]);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [loading, setLoading] = useState(true);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchGraph();
      setRawNodes(data.nodes);
      setNodes(
        data.nodes.map((n) => ({
          id: String(n.id),
          type: 'custom',
          position: { x: n.pos_x, y: n.pos_y },
          data: { label: n.name, node_type: n.node_type, layer: n.layer },
        }))
      );
      setEdges(
        data.edges.map((e) => ({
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
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNode = async (id: number) => {
    await fetch(`http://localhost:5000/api/nodes/${id}`, { method: 'DELETE' });
    setSelectedNode(null);
    loadData();
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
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
        </div>
      </header>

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