import { Handle, Position } from '@xyflow/react';
import { Database, FileSpreadsheet, Cog, Eye } from 'lucide-react';

interface CustomNodeData {
  label: string;
  node_type: 'SOURCE' | 'ETL_JOB' | 'TABLE' | 'VIEW';
  layer: string;
}

const STYLES = {
  SOURCE: { border: 'border-amber-500/70', badge: 'bg-amber-500/20 text-amber-300', Icon: FileSpreadsheet },
  ETL_JOB: { border: 'border-blue-500/70', badge: 'bg-blue-500/20 text-blue-300', Icon: Cog },
  TABLE: { border: 'border-emerald-500/70', badge: 'bg-emerald-500/20 text-emerald-300', Icon: Database },
  VIEW: { border: 'border-purple-500/70', badge: 'bg-purple-500/20 text-purple-300', Icon: Eye },
};

export function CustomNode({ data }: { data: CustomNodeData }) {
  const style = STYLES[data.node_type] || STYLES.TABLE;
  const Icon = style.Icon;

  return (
    <div className={`min-w-[200px] rounded-xl border-2 ${style.border} bg-slate-900 px-4 py-3 shadow-lg`}>
      <Handle type="target" position={Position.Left} className="!bg-slate-400" />
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${style.badge}`}>
          <Icon className="h-3 w-3" />
          {data.node_type}
        </span>
        <span className="text-[10px] uppercase text-slate-400">{data.layer}</span>
      </div>
      <div className="truncate text-sm font-medium text-slate-100" title={data.label}>
        {data.label.split('/').pop()}
      </div>
      <Handle type="source" position={Position.Right} className="!bg-slate-400" />
    </div>
  );
}