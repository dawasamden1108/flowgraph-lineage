import { X, Trash2, ExternalLink } from 'lucide-react';
import type { GraphNode } from '../types';

interface InspectorDrawerProps {
  node: GraphNode | null;
  onClose: () => void;
  onDelete: (id: number) => void;
}

export function InspectorDrawer({ node, onClose, onDelete }: InspectorDrawerProps) {
  if (!node) return null;

  return (
    <aside className="fixed right-0 top-0 z-40 flex h-full w-80 flex-col border-l border-slate-800 bg-slate-900 p-5 shadow-2xl">
      <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Node Inspector</h2>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto text-sm">
        <div>
          <div className="text-xs uppercase text-slate-500">Name</div>
          <div className="mt-0.5 break-all font-medium text-slate-100">{node.name}</div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs uppercase text-slate-500">Type</div>
            <div className="mt-0.5 text-slate-200">{node.node_type}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-slate-500">Layer</div>
            <div className="mt-0.5 capitalize text-slate-200">{node.layer}</div>
          </div>
        </div>

        {node.description && (
          <div>
            <div className="text-xs uppercase text-slate-500">Description</div>
            <div className="mt-0.5 text-slate-300">{node.description}</div>
          </div>
        )}

        {node.repo_url && (
          <a
            href={node.repo_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:underline"
          >
            View Repository <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      <button
        onClick={() => onDelete(node.id)}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300 hover:bg-red-500/20"
      >
        <Trash2 className="h-4 w-4" />
        Delete Node
      </button>
    </aside>
  );
}