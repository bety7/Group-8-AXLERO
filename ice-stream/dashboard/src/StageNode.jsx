import { Handle, Position } from '@xyflow/react';

const COLORS = { healthy: '#22c55e', warning: '#f59e0b', quarantined: '#ef4444' };

export default function StageNode({ data }) {
  const c = COLORS[data.status] ?? COLORS.healthy;
  return (
    <div style={{
      padding: '14px 20px', borderRadius: 14, background: '#0d1630', border: `2px solid ${c}`,
      boxShadow: `0 0 24px ${c}55`, minWidth: 170, textAlign: 'center', color: '#e6edf7',
    }}>
      <Handle type="target" position={Position.Left} />
      <div style={{ fontWeight: 800, fontSize: 18 }}>{data.label}</div>
      <div style={{ fontSize: 12, color: '#8aa0c2', margin: '2px 0 6px' }}>{data.sub}</div>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: c, textTransform: 'uppercase' }}>{data.status}</div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}