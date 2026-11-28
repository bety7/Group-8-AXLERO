import { useEffect, useMemo, useState } from 'react';
import { ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import StageNode from './StageNode';
import IncidentLog from './IncidentLog';
import { useBreakerSocket } from './useBreakerSocket';

const API = 'http://localhost:8000';
const COLORS = { CLOSED: '#22c55e', HALF_OPEN: '#f59e0b', OPEN: '#ef4444' };
const PROCESS = { CLOSED: 'healthy', HALF_OPEN: 'warning', OPEN: 'quarantined' };
const SERVE = { CLOSED: 'healthy', HALF_OPEN: 'warning', OPEN: 'warning' };
const nodeTypes = { stage: StageNode };
const edges = [
  { id: 'e1', source: 'ingest', target: 'process', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
  { id: 'e2', source: 'process', target: 'serve', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
];
const tip = { contentStyle: { background: '#0a1020', border: '1px solid #1f2b47', borderRadius: 8 }, cursor: { fill: '#ffffff10' } };
const fmt = (n) => (n == null ? '–' : n.toLocaleString());

function useStats() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    let off = false;
    const load = () => fetch(`${API}/stats`).then((r) => r.json()).then((d) => { if (!off) setStats(d); }).catch(() => {});
    load();
    const t = setInterval(load, 10000);
    return () => { off = true; clearInterval(t); };
  }, []);
  return stats;
}

const Kpi = ({ label, value, hint, color }) => (
  <div className="card kpi">
    <span className="kpi-label">{label}</span>
    <span className="kpi-value" style={{ color }}>{value}</span>
    <span className="kpi-hint">{hint}</span>
  </div>
);

export default function App() {
  const { breaker, connected, events } = useBreakerSocket('ws://localhost:8000/ws');
  const stats = useStats();
  const t = stats?.tables ?? {};
  const raw = t.raw?.rows, clean = t.clean?.rows, dlq = t.dlq?.rows;
  const rate = clean != null && dlq != null && clean + dlq > 0 ? (dlq / (clean + dlq)) * 100 : null;
  const color = COLORS[breaker.state] ?? COLORS.CLOSED;

  const nodes = useMemo(() => [
    { id: 'ingest', type: 'stage', position: { x: 20, y: 70 }, data: { label: 'Ingest', sub: 'Kafka', status: 'healthy' } },
    { id: 'process', type: 'stage', position: { x: 290, y: 70 }, data: { label: 'Process', sub: 'Flink + Guard', status: PROCESS[breaker.state] ?? 'healthy' } },
    { id: 'serve', type: 'stage', position: { x: 560, y: 70 }, data: { label: 'Serve', sub: `${fmt(raw)} rows in Iceberg`, status: SERVE[breaker.state] ?? 'healthy' } },
  ], [breaker.state, raw]);

  const tableData = [
    { name: 'Raw', rows: raw ?? 0, fill: '#3b82f6' },
    { name: 'Clean', rows: clean ?? 0, fill: '#22c55e' },
    { name: 'Quarantined', rows: dlq ?? 0, fill: '#ef4444' },
  ];
  const reasons = stats?.dlq_reasons ?? [];

  return (
    <div className="page">
      <header className="top">
        <div>
          <h1>❄ Ice Stream</h1>
          <p>Real-time lakehouse observability · self-healing data pipeline</p>
        </div>
        <div className="pill" style={{ color }}>
          <span className="dot" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
          Breaker {breaker.state}
          {!connected && <span className="offline"> · reconnecting…</span>}
        </div>
      </header>

      <section className="kpis">
        <Kpi label="Raw rows" value={fmt(raw)} hint="everything received" color="#60a5fa" />
        <Kpi label="Clean rows" value={fmt(clean)} hint="passed all rules" color="#22c55e" />
        <Kpi label="Quarantined" value={fmt(dlq)} hint="in the dead letter queue" color="#ef4444" />
        <Kpi label="Quarantine rate" value={rate == null ? '–' : `${rate.toFixed(1)}%`} hint="of processed records" color="#f59e0b" />
        <Kpi label="Iceberg snapshots" value={fmt(t.raw?.snapshots)} hint="versions of the raw table" color="#a78bfa" />
      </section>

      <section className="row r1">
        <div className="card">
          <h3>Live pipeline</h3>
          <div className="flow">
            <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} colorMode="dark" fitView
              nodesDraggable={false} nodesConnectable={false} panOnDrag={false} zoomOnScroll={false}
              zoomOnPinch={false} zoomOnDoubleClick={false} />
          </div>
        </div>
        <div className="card">
          <h3>Circuit breaker</h3>
          <div className="big" style={{ color }}>{breaker.state}</div>
          <div className="mute">error rate {(breaker.error_rate * 100).toFixed(1)}% · trips above 2%</div>
          <h3 style={{ marginTop: 18 }}>Recent changes</h3>
          {events.length === 0 ? <div className="mute">No state changes yet.</div> : (
            <ul className="events">
              {events.map((e, i) => (
                <li key={i}>
                  <span className="dot" style={{ background: COLORS[e.to] }} />
                  <b>{e.from} → {e.to}</b>
                  <span className="mute">{new Date(e.at).toLocaleTimeString()} · {(e.error_rate * 100).toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="row r2">
        <div className="card">
          <h3>Rows per table</h3>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={tableData}>
              <XAxis dataKey="name" stroke="#8aa0c2" tickLine={false} axisLine={false} />
              <YAxis stroke="#8aa0c2" tickLine={false} axisLine={false} />
              <Tooltip {...tip} />
              <Bar dataKey="rows" radius={[8, 8, 0, 0]}>
                {tableData.map((d) => <Cell key={d.name} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3>Why records were quarantined</h3>
          {reasons.length === 0 ? <div className="mute" style={{ padding: '80px 0', textAlign: 'center' }}>No quarantined records yet.</div> : (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={reasons} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" stroke="#8aa0c2" tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="reason" width={170} stroke="#8aa0c2" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip {...tip} />
                <Bar dataKey="count" fill="#ef4444" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="card">
        <IncidentLog refreshKey={breaker.state} />
      </section>
      <p className="mute foot">Breaker updates arrive live over WebSocket. Table statistics refresh every 10 seconds.</p>
    </div>
  );
}