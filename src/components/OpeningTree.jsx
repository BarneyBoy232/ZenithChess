import { Fragment } from 'react';
import { NAG_MAP } from '../utils/pgn';

// ── Arrow / connector primitives ─────────────────────────────────────────────

const DownArrow = () => (
  <svg width="10" height="22" viewBox="0 0 10 22" style={{ display: 'block', margin: '0 auto', flexShrink: 0 }}>
    <line x1="5" y1="0" x2="5" y2="14" stroke="#4a7358" strokeWidth="2" strokeLinecap="round"/>
    <polygon points="1,13 9,13 5,22" fill="#4a7358"/>
  </svg>
);

const Arrowhead = () => (
  <div style={{
    width: 0, height: 0, margin: '0 auto',
    borderLeft: '5px solid transparent',
    borderRight: '5px solid transparent',
    borderTop: '7px solid #4a7358',
  }} />
);

// ── Move box ─────────────────────────────────────────────────────────────────

function MoveBox({ node, isSelected, onClick }) {
  const isWhite = node.color === 'w';
  const isBest  = node.zenMeta?.bestLine;
  const nagInfo = NAG_MAP[node.nags?.[0]];
  const moveNum = Math.ceil(node.ply / 2);

  return (
    <button
      onClick={() => onClick(node.id)}
      title={[
        node.comment,
        node.zenMeta?.winrate    !== undefined ? `Win: ${node.zenMeta.winrate}%`    : '',
        node.zenMeta?.drawrate   !== undefined ? `Draw: ${node.zenMeta.drawrate}%`  : '',
        node.zenMeta?.commonality !== undefined ? `Commonality: #${node.zenMeta.commonality}` : '',
        isBest ? '★ Best line' : '',
      ].filter(Boolean).join('\n') || node.san}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        padding: '5px 10px',
        borderRadius: 6,
        border: isSelected
          ? '2px solid #c8a84b'
          : isBest
            ? '1px solid #4a7358'
            : `1px solid ${isWhite ? '#b0a070' : '#2a4a30'}`,
        background: isSelected
          ? (isWhite ? 'rgba(200,168,75,0.3)' : 'rgba(200,168,75,0.2)')
          : isWhite ? '#e8dfc0' : '#263826',
        color: isWhite ? '#1a1a0a' : '#e8f0e0',
        cursor: 'pointer',
        fontSize: 12,
        fontFamily: 'monospace',
        fontWeight: 700,
        whiteSpace: 'nowrap',
        userSelect: 'none',
        minWidth: 56,
        boxShadow: isSelected
          ? `0 0 0 2px rgba(200,168,75,0.25)`
          : '0 1px 4px rgba(0,0,0,0.35)',
        transition: 'all 0.1s',
        flexShrink: 0,
      }}
      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.opacity = '0.75'; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
    >
      {isBest && <span style={{ color: '#c8a84b', fontSize: 10 }}>★</span>}
      <span style={{ opacity: 0.55, fontSize: 10 }}>
        {isWhite ? `${moveNum}.` : `${moveNum}…`}
      </span>
      {node.san}
      {nagInfo && (
        <span style={{
          fontSize: 9, fontWeight: 900,
          background: nagInfo.color, color: '#fff',
          borderRadius: 3, padding: '1px 3px',
        }}>
          {nagInfo.symbol}
        </span>
      )}
      {node.zenMeta?.winrate !== undefined && (
        <span style={{ fontSize: 9, opacity: 0.55 }}>{node.zenMeta.winrate}%</span>
      )}
    </button>
  );
}

// ── Core recursive layout ─────────────────────────────────────────────────────

function FlowSegment({ node, selectedId, onSelect }) {
  if (!node) return null;

  // Collect linear run up to (and including) first branch node
  const linear = [];
  let cur = node;
  while (cur) {
    linear.push(cur);
    if ((cur.variations?.length ?? 0) > 0 || !cur.next) break;
    cur = cur.next;
  }

  const last      = linear[linear.length - 1];
  const hasBranch = (last.variations?.length ?? 0) > 0;
  const branches  = hasBranch ? [last.next, ...last.variations].filter(Boolean) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

      {/* Linear segment with arrows between */}
      {linear.map((n, i) => (
        <Fragment key={n.id}>
          {i > 0 && <DownArrow />}
          <MoveBox node={n} isSelected={selectedId === n.id} onClick={onSelect} />
        </Fragment>
      ))}

      {/* Branch fork */}
      {hasBranch && branches.length > 0 && (
        <div style={{ alignSelf: 'stretch', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Stem from last node */}
          <div style={{ width: 2, height: 10, background: '#4a7358', borderRadius: 1 }} />

          {/* Horizontal bar + columns */}
          <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'flex-start' }}>
            {/* Horizontal bar across all branches */}
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0,
              height: 2,
              background: '#4a7358',
              borderRadius: 1,
            }} />

            {/* Each branch column */}
            {branches.map((b, i) => (
              <div
                key={b.id}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  paddingTop: 2,
                  paddingLeft: 6,
                  paddingRight: 6,
                }}
              >
                {/* Drop line + arrowhead into branch */}
                <div style={{ width: 2, height: 8, background: '#4a7358', borderRadius: 1 }} />
                <Arrowhead />
                <div style={{ height: 4 }} />
                <FlowSegment node={b} selectedId={selectedId} onSelect={onSelect} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mainline continues after no-branch segment */}
      {!hasBranch && last.next && (
        <>
          <DownArrow />
          <FlowSegment node={last.next} selectedId={selectedId} onSelect={onSelect} />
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
    <div style={{ overflowX: 'auto', overflowY: 'auto', padding: '4px 8px 32px' }}>
      <div style={{ display: 'inline-block', minWidth: '100%' }}>
        <FlowSegment node={tree} selectedId={selectedId} onSelect={onSelect} />
      </div>
    </div>
  );
}
