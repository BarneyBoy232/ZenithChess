import { NAG_MAP } from '../utils/pgn';

const NAG_BADGE = ({ nags }) => {
  if (!nags || nags.length === 0) return null;
  const top = nags[0];
  const info = NAG_MAP[top];
  if (!info) return null;
  return (
    <span style={{
      fontSize: 10,
      fontWeight: 700,
      background: info.color,
      color: '#fff',
      borderRadius: 3,
      padding: '1px 4px',
      marginLeft: 3,
      verticalAlign: 'middle',
    }}>
      {info.symbol}
    </span>
  );
};

const CHOICE_BADGE = ({ color }) => (
  <span style={{
    fontSize: 9,
    fontWeight: 700,
    background: color === 'w' ? '#e8d8a0' : '#444',
    color: color === 'w' ? '#333' : '#eee',
    borderRadius: 3,
    padding: '1px 5px',
    marginLeft: 4,
    letterSpacing: '0.03em',
  }}>
    {color === 'w' ? 'YOUR CHOICE' : 'OPP CHOICE'}
  </span>
);

// A single move node (inline in the mainline)
function MoveChip({ node, isSelected, onClick }) {
  const moveNum = Math.ceil(node.ply / 2);
  const isWhite = node.ply % 2 === 1;
  const label = isWhite ? `${moveNum}. ${node.san}` : `${node.san}`;

  const winrate = node.zenMeta?.winrate;
  const commonality = node.zenMeta?.commonality;
  const isBest = node.zenMeta?.bestLine;

  return (
    <button
      onClick={() => onClick(node.id)}
      title={[
        node.comment,
        winrate !== undefined ? `Win rate: ${winrate}%` : '',
        commonality !== undefined ? `Commonality: #${commonality}` : '',
        isBest ? '★ Best line' : '',
      ].filter(Boolean).join('\n')}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 8px',
        borderRadius: 4,
        border: isSelected
          ? '2px solid #7ec8e3'
          : isBest
            ? '1px solid #7fa650'
            : '1px solid transparent',
        background: isSelected ? '#1a2e3d' : 'transparent',
        color: isSelected ? '#7ec8e3' : '#ddd',
        cursor: 'pointer',
        fontSize: 13,
        fontFamily: 'monospace',
        whiteSpace: 'nowrap',
        gap: 3,
        transition: 'background 0.1s',
      }}
    >
      {isBest && <span style={{ color: '#7fa650', fontSize: 11 }}>★</span>}
      {label}
      <NAG_BADGE nags={node.nags} />
      {winrate !== undefined && (
        <span style={{ fontSize: 10, color: '#8bc', marginLeft: 4 }}>{winrate}%</span>
      )}
    </button>
  );
}

// Renders a variation block (indented branch)
function VariationBlock({ node, selectedId, onSelect, depth }) {
  return (
    <div style={{
      marginLeft: 16,
      paddingLeft: 10,
      borderLeft: '2px solid #333',
      marginTop: 4,
      marginBottom: 4,
    }}>
      <TreeLine node={node} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />
    </div>
  );
}

// Renders a line of moves, then branches if there are variations
function TreeLine({ node, selectedId, onSelect, depth = 0 }) {
  if (!node) return null;

  // Collect the main line segment up to next branching point
  const segment = [];
  let cur = node;
  while (cur) {
    segment.push(cur);
    const hasVariations = cur.variations && cur.variations.length > 0;
    if (hasVariations) break;
    cur = cur.next;
  }

  const branchNode = segment[segment.length - 1];
  const hasVariations = branchNode && branchNode.variations && branchNode.variations.length > 0;

  // Determine whose choice the branch is (the color that just moved sets up choice for other side)
  // Actually, variations are ALTERNATIVES at the same ply, so we look at branchNode.color
  // If branchNode.color === 'w', it's white's turn to move (white's choice among variations)
  const branchColor = branchNode?.color; // color of the player making this move

  return (
    <div>
      {/* Inline move chips for this segment */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, marginBottom: hasVariations ? 4 : 0 }}>
        {segment.map((n, i) => (
          <MoveChip key={n.id} node={n} isSelected={selectedId === n.id} onClick={onSelect} />
        ))}
        {hasVariations && (
          <CHOICE_BADGE color={branchColor} />
        )}
      </div>

      {/* Branch: main line + all variations side by side with labels */}
      {hasVariations && (
        <div style={{ marginTop: 4 }}>
          {/* Main line continuation */}
          {branchNode.next && (
            <div style={{ marginBottom: 4 }}>
              <span style={{ fontSize: 10, color: '#7fa650', marginRight: 4, fontWeight: 700 }}>
                {branchNode.zenMeta?.bestLine ? '★ MAIN' : 'MAIN'}
              </span>
              <TreeLine node={branchNode.next} selectedId={selectedId} onSelect={onSelect} depth={depth} />
            </div>
          )}
          {/* Each variation */}
          {branchNode.variations.map((v, i) => (
            <VariationBlock key={v.id} node={v} selectedId={selectedId} onSelect={onSelect} depth={depth} />
          ))}
        </div>
      )}

      {/* Continue main line if no variations at this segment end */}
      {!hasVariations && cur && (
        <TreeLine node={cur} selectedId={selectedId} onSelect={onSelect} depth={depth} />
      )}
    </div>
  );
}

export default function OpeningTree({ tree, selectedId, onSelect }) {
  if (!tree) {
    return (
      <div style={{ color: '#666', fontSize: 13, padding: 16 }}>
        No PGN loaded yet. Import a file or paste PGN to begin.
      </div>
    );
  }

  return (
    <div style={{
      fontFamily: 'monospace',
      fontSize: 13,
      padding: '8px 4px',
      overflowY: 'auto',
      maxHeight: 'calc(100vh - 200px)',
    }}>
      <TreeLine node={tree} selectedId={selectedId} onSelect={onSelect} />
    </div>
  );
}
