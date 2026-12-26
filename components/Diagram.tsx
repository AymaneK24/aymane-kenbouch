import { NODE_H, type DiagramSpec, type Edge } from '@/lib/diagrams';

function route(e: Edge, d: DiagramSpec): [number, number][] {
  if (e.path) return e.path;
  const box = (id?: string) => {
    const n = d.nodes.find((x) => x.id === id)!;
    return { x: d.cols[n.at[0]], y: d.rows[n.at[1]] };
  };
  const a = box(e.from), b = box(e.to), s = e.shift || 0;
  if (a.y === b.y) {
    const y = a.y + NODE_H / 2 + s;
    return a.x < b.x ? [[a.x + d.w, y], [b.x, y]] : [[a.x, y], [b.x + d.w, y]];
  }
  const x = a.x + d.w / 2 + s;
  return a.y < b.y ? [[x, a.y + NODE_H], [x, b.y]] : [[x, a.y], [x, b.y + NODE_H]];
}

export default function Diagram({ spec, label }: { spec: DiagramSpec; label: string }) {
  return (
    <div className="diagram" tabIndex={0} role="group" aria-label="Architecture diagram">
      <svg viewBox={`0 0 1080 ${spec.height}`} role="img" aria-label={label}>
        <defs>
          <marker id="tip" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 10 5 0 10z" /></marker>
        </defs>
        {spec.frames?.map((f) => (
          <g key={f.label}><rect className="frame" rx={14} x={f.x} y={f.y} width={f.w} height={f.h} /><text className="sub" x={f.x + 18} y={f.y + 22}>{f.label}</text></g>
        ))}
        {spec.edges.map((e, i) => {
          const p = route(e, spec);
          const at = e.labelAt || [(p[0][0] + p[1][0]) / 2, p[0][1] - 9];
          return (
            <g key={i}>
              <polyline points={p.map((x) => x.join(',')).join(' ')} markerEnd="url(#tip)" strokeDasharray={e.dashed ? '5 5' : undefined} />
              {e.label?.map((t, k) => <text key={t} className="lab" x={at[0]} y={at[1] + k * 18} textAnchor={e.anchor || 'middle'}>{t}</text>)}
            </g>
          );
        })}
        {spec.nodes.map((n) => {
          const x = spec.cols[n.at[0]], y = spec.rows[n.at[1]], lines = n.sub?.length || 0;
          const top = y + NODE_H / 2 + 6 - lines * 9;
          return (
            <g key={n.id}>
              <rect className={n.main ? "main" : undefined} rx={10} x={x} y={y} width={spec.w} height={NODE_H} />
              <text className="title" x={x + 16} y={top}>{n.title}</text>
              {n.sub?.map((t, k) => <text key={t} className="sub" x={x + 16} y={top + 20 + k * 17}>{t}</text>)}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
