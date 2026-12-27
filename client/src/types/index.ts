export interface GraphNode {
  id: number;
  name: string;
  node_type: 'SOURCE' | 'ETL_JOB' | 'TABLE' | 'VIEW';
  layer: 'raw' | 'staging' | 'warehouse' | 'bi';
  description?: string;
  repo_url?: string;
  pos_x: number;
  pos_y: number;
}

export interface GraphEdge {
  id: number;
  source_node_id: number;
  target_node_id: number;
  relationship_type: string;
}

export interface GraphResponse {
  nodes: GraphNode[];
  edges: GraphEdge[];
}