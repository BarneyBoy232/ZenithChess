import { Fragment } from 'react';
import { NAG_MAP } from '../utils/pgn';

const LINE = '#4a7358';

// Straight down arrow between two stacked boxes
const DownArrow = () => (
  <svg width="12" height="20" viewBox="0 0 12 20" style={{ display: 'block', flexShrink: 0 }}>
    <line x1="6" y1="0" x2="6" y2="13" stroke={LINE} strokeWidth="2" strokeLinecap="round" />
    <polygon points="2,12 10,12 6,20" fill={LINE} />
  </svg>
);

// ── Move box ─────────────────────────────────────────────────────────────────

function MoveBox({ node, isSelected, onClick }) {
  const isWhite = node.color === 'w';
  const isBest  = node.zenMeta?.bestLine;
  const nagInfo = NAG_MAP[node.nags?.[0]];
  const moveNum = Math.ceil(node.ply / 2);
  const hasNote = !!node.comment;

  return (
    <button
      onClick={() => onClick(node.id)}
      title={[
        node.comment,
        node.zenMeta?.winrate !== undefined ? `Win: ${node.zenMeta.winrate}%` : '',
        node.zenMeta?.drawrate !== undefined ? `Draw: ${node.zenMeta.drawrate}%` : '',
        isBest ? '★ Best line' : '',
      ].filter(Boolean).join('\n') || node.san}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        padding: '5px 10px',
        borderRadius: 6,
        border: isSelected ? '2px solid #c8a84b'
              : isBest     ? '1px solid #4a7358'
              : `1px solid ${isWhite ? '#b0a070' : '#2a4a30'}`,
        background: isSelected ? (isWhite ? 'rgba(200,168,75,0.3)' : 'rgba(200,168,75,0.2)')
                  : isWhite ? '#e8dfc0' : '#263826',
        color: isWhite ? '#1a1a0a' : '#e8f0e0',
        cursor: 'pointer',
        fontSize: 12,
        fontFamily: 'monospace',
        fontWeight: 700,
        whiteSpace: 'nowrap',
        userSelect: 'none',
        minWidth: 56,
        boxShadow: isSelected ? '0 0 0 3px rgba(200,168,75,0.25)' : '0 1px 4px rgba(0,0,0,0.35)',
        transition: 'opacity 0.1s',
        flexShrink: 0,
      }}
      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.opacity = '0.75'; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
    >
      {isBest && <span style={{ color: '#c8a84b', fontSize: 10 }}>★</span>}
      <span style={{ opacity: 0.5, fontSize: 10 }}>{isWhite ? `${moveNum}.` : `${moveNum}…`}</span>
      {node.san}
      {nagInfo && (
        <span style={{ fontSize: 9, fontWeight: 900, background: nagInfo.color, color: '#fff', borderRadius: 3, padding: '1px 3px' }}>
          {nagInfo.symbol}
        </span>
      )}
      {hasNote && <span style={{ fontSize: 9, opacity: 0.7 }}>📝</span>}
    </button>
  );
}

// ── Branch connector for one child column ─────────────────────────────────────
// Draws the org-chart elbow: a horizontal segment (spanning only between the
// outer children) plus a vertical drop with an arrowhead into the child.

function ChildConnector({ position }) {
  // position: 'only' | 'first' | 'middle' | 'last'
  const showLeft  = position === 'middle' || position === 'last';
  const showRight = position === 'middle' || position === 'first';

  return (
    <div style={{ position: 'relative', height: 20, width: '100%' }}>
      {/* Horizontal bar halves */}
      {showLeft && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '50%', height: 2, background: LINE }} />
      )}
      {showRight && (
        <div style={{ position: 'absolute', top: 0, left: '50%', right: 0, height: 2, background: LINE }} />
      )}
      {/* Vertical drop */}
      <div style={{ position: 'absolute', top: 0, left: '50%', width: 2, height: 13, background: LINE, transform: 'translateX(-1px)' }} />
      {/* Arrowhead */}
      <div style={{
        position: 'absolute', top: 12, left: '50%', transform: 'translateX(-5px)',
        width: 0, height: 0,
        borderLeft: '5px solid transparent', borderRight: '5px solid transparent',
        borderTop: `7px solid ${LINE}`,
      }} />
    </div>
  );
}

// ── Recursive layout ──────────────────────────────────────────────────────────

function FlowSegment({ node, selectedId, onSelect }) {
  if (!node) return null;

  // Linear run up to and including first branch node
  const linear = [];
  let cur = node;
  while (cur) {
    linear.push(cur);
    if ((cur.variations?.length ?? 0) > 0 || !cur.next) break;
    cur = cur.next;
  }

  const last     = linear[linear.length - 1];
  const branches = (last.variations?.length ?? 0) > 0
    ? [last.next, ...last.variations].filter(Boolean)
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

      {/* Linear boxes with straight arrows */}
      {linear.map((n, i) => (
        <Fragment key={n.id}>
          {i > 0 && <DownArrow />}
          <MoveBox node={n} isSelected={selectedId === n.id} onClick={onSelect} />
        </Fragment>
      ))}

      {/* Branch fork */}
      {branches.length > 0 && (
        <>
          {/* Short stem from the branch node */}
          <div style={{ width: 2, height: 10, background: LINE }} />

          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            {branches.map((b, i) => {
              const position = branches.length === 1 ? 'only'
                             : i === 0 ? 'first'
                             : i === branches.length - 1 ? 'last'
                             : 'middle';
              return (
                <div key={b.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 12px' }}>
                  <ChildConnector position={position} />
                  <FlowSegment node={b} selectedId={selectedId} onSelect={onSelect} />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ── Public component ──────────────────────────────────────────────────────────

export default function OpeningTree({ tree, selectedId, onSelect }) {
  if (!tree) {
    return <div style={{ color: '#6b8272', fontSize: 13, paddingTop: 8 }}>No PGN loaded yet.</div>;
  }
  return (
    <div style={{ overflowX: 'auto', overflowY: 'auto', padding: '8px 12px 24px' }}>
      <div style={{ display: 'inline-block', minWidth: '100%' }}>
        <FlowSegment node={tree} selectedId={selectedId} onSelect={onSelect} />
      </div>
    </div>
  );
}
