import { Fragment } from 'react';
import { NAG_MAP } from '../utils/pgn';

// ── Move box ─────────────────────────────────────────────────────────────────

function MoveBox({ node, isSelected, onClick }) {
  const isWhite  = node.color === 'w';
  const isBest   = node.zenMeta?.bestLine;
  const topNag   = node.nags?.[0];
  const nagInfo  = topNag ? NAG_MAP[topNag] : null;
  const winrate  = node.zenMeta?.winrate;
  const moveNum  = Math.ceil(node.ply / 2);

  return (
    <div
      onClick={() => onClick(node.id)}
      title={[
        node.comment,
        winrate !== undefined ? `Win rate: ${winrate}%` : '',
        node.zenMeta?.commonality !== undefined ? `Commonality: #${node.zenMeta.commonality}` : '',
        isBest ? '★ Best line' : '',
      ].filter(Boolean).join('\n') || node.san}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '5px 10px',
        borderRadius: 6,
        border: isSelected
          ? '2px solid #c8a84b'
          : isBest
            ? '1px solid #4a7358'
            : `1px solid ${isWhite ? '#b0a070' : '#2a4a30'}`,
        background: isSelected
          ? (isWhite ? 'rgba(200,168,75,0.25)' : 'rgba(200,168,75,0.18)')
          : isWhite
            ? '#e8dfc0'   // warm parchment for white moves
            : '#263826',  // dark felt for black moves
        color: isWhite ? '#1a1a0a' : '#e8f0e0',
        cursor: 'pointer',
        fontSize: 12,
        fontFamily: 'monospace',
        fontWeight: 700,
        whiteSpace: 'nowrap',
        userSelect: 'none',
        boxShadow: isSelected
          ? '0 0 0 2px rgba(200,168,75,0.3)'
          : '0 1px 3px rgba(0,0,0,0.3)',
        transition: 'opacity 0.12s',
        minWidth: 52,
        justifyContent: 'center',
      }}
      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.opacity = '0.8'; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
    >
      {isBest && <span style={{ fontSize: 10, color: '#c8a84b' }}>★</span>}
      <span style={{ color: isWhite ? '#6b5830' : '#6b8272', fontSize: 10, marginRight: 1 }}>
        {isWhite ? `${moveNum}.` : `${moveNum}…`}
      </span>
      {node.san}
      {nagInfo && (
        <span style={{
          fontSize: 9, fontWeight: 800,
          background: nagInfo.color, color: '#fff',
          borderRadius: 3, padding: '1px 3px', marginLeft: 2,
        }}>
          {nagInfo.symbol}
        </span>
      )}
      {winrate !== undefined && (
        <span style={{ fontSize: 9, color: isWhite ? '#8a6830' : '#6b8272', marginLeft: 2 }}>
          {winrate}%
        </span>
      )}
    </div>
  );
}

// ── Vertical connector between boxes ─────────────────────────────────────────

const VLine = ({ height = 14 }) => (
  <div style={{ width: 2, height, background: '#3d5e4a', borderRadius: 1, flexShrink: 0 }} />
);

// ── Horizontal branch bar ─────────────────────────────────────────────────────
// Draws the comb-shaped connector: one vertical line coming in, horizontal bar,
// then N vertical lines going out.

function BranchBar({ count }) {
  if (count <= 1) return <VLine />;
  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      width: '100%',
      position: 'relative',
      height: 16,
      justifyContent: 'space-around',
    }}>
      {/* Horizontal bar across the top */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        right: 0,
        // drawn by the column wrappers instead
      }} />
    </div>
  );
}

// ── Core recursive renderer ───────────────────────────────────────────────────

function FlowSegment({ node, selectedId, onSelect }) {
  if (!node) return null;

  // Collect linear run of moves (no branching) up to and including the first branch node
  const linear = [];
  let cur = node;
  while (cur) {
    linear.push(cur);
    const hasBranch = cur.variations && cur.variations.length > 0;
    if (hasBranch || !cur.next) break;
    cur = cur.next;
  }

  const last = linear[linear.length - 1];
  const hasBranch = last.variations && last.variations.length > 0;

  // All branches: main continuation of last node + its variation siblings
  const branches = hasBranch
    ? [last.next, ...last.variations].filter(Boolean)
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

      {/* Linear run of boxes */}
      {linear.map((n, i) => (
        <Fragment key={n.id}>
          {i > 0 && <VLine />}
          <MoveBox node={n} isSelected={selectedId === n.id} onClick={onSelect} />
        </Fragment>
      ))}

      {/* Branch fork */}
      {hasBranch && branches.length > 0 && (
        <>
          {/* Stem line coming down from last node */}
          <VLine height={10} />

          {/* Branch row */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>
            {branches.map((b, i) => {
              const isFirst = i === 0;
              const isLast  = i === branches.length - 1;
              return (
                <div
                  key={b.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    // Top border forms the horizontal comb bar
                    borderTop: '2px solid #3d5e4a',
                    borderLeft:  !isFirst ? 'none' : 'none',
                    marginTop: 0,
                    paddingTop: 8,
                    paddingLeft:  16,
                    paddingRight: 16,
                  }}
                >
                  <VLine height={6} />
                  <FlowSegment node={b} selectedId={selectedId} onSelect={onSelect} />
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* No branches — but last has a continuation (shouldn't happen due to while loop, but safety) */}
      {!hasBranch && last.next && (
        <>
          <VLine />
          <FlowSegment node={last.next} selectedId={selectedId} onSelect={onSelect} />
        </>
      )}
    </div>
  );
}

// ── Public export ─────────────────────────────────────────────────────────────

export default function OpeningTree({ tree, selectedId, onSelect }) {
  if (!tree) {
    return (
      <div style={{ color: '#6b8272', fontSize: 13, paddingTop: 8 }}>
        No PGN loaded yet.
      </div>
    );
  }

  return (
    <div style={{
      overflowX: 'auto',
      overflowY: 'auto',
      padding: '8px 4px 24px',
      // Allow the tree to be as wide as it needs
      minWidth: 'max-content',
    }}>
      <FlowSegment node={tree} selectedId={selectedId} onSelect={onSelect} />
    </div>
  );
}
