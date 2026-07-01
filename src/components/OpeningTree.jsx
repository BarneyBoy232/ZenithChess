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
    background: color === 'w' ? 'rgba(200,168,75,0.25)' : 'rgba(255,255,255,0.08)',
    color: color === 'w' ? '#c8a84b' : '#a8b89e',
    border: color === 'w' ? '1px solid rgba(200,168,75,0.5)' : '1px solid #3d5e4a',
    borderRadius: 3,
    padding: '1px 6px',
    marginLeft: 6,
    letterSpacing: '0.05em',
  }}>
    {color === 'w' ? 'YOUR CHOICE' : 'OPP CHOICE'}
  </span>
);

function MoveChip({ node, isSelected, onClick }) {
  const moveNum = Math.ceil(node.ply / 2);
  const isWhite = node.ply % 2 === 1;
  const label = isWhite ? `${moveNum}. ${node.san}` : `${node.san}`;

  const winrate = node.zenMeta?.winrate;
  const isBest = node.zenMeta?.bestLine;

  return (
    <button
      onClick={() => onClick(node.id)}
      title={[
        node.comment,
        winrate !== undefined ? `Win rate: ${winrate}%` : '',
        node.zenMeta?.commonality !== undefined ? `Commonality: #${node.zenMeta.commonality}` : '',
        isBest ? '★ Best line' : '',
      ].filter(Boolean).join('\n')}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 9px',
        borderRadius: 4,
        border: isSelected
          ? '2px solid #c8a84b'
          : isBest
            ? '1px solid #4a7358'
            : '1px solid transparent',
        background: isSelected
          ? 'rgba(200,168,75,0.18)'
          : 'transparent',
        color: isSelected ? '#c8a84b' : '#d4cfc0',
        cursor: 'pointer',
        fontSize: 13,
        fontFamily: 'monospace',
        whiteSpace: 'nowrap',
        gap: 3,
        transition: 'background 0.1s, color 0.1s',
      }}
      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
    >
      {isBest && <span style={{ color: '#c8a84b', fontSize: 11 }}>★</span>}
      {label}
      <NAG_BADGE nags={node.nags} />
      {winrate !== undefined && (
        <span style={{ fontSize: 10, color: '#6b8272', marginLeft: 5 }}>{winrate}%</span>
      )}
    </button>
  );
}

function VariationBlock({ node, selectedId, onSelect, depth }) {
  return (
    <div style={{
      marginLeft: 14,
      paddingLeft: 10,
      borderLeft: '2px solid #3d5e4a',
      marginTop: 3,
      marginBottom: 3,
    }}>
      <TreeLine node={node} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />
    </div>
  );
}

function TreeLine({ node, selectedId, onSelect, depth = 0 }) {
  if (!node) return null;

  const segment = [];
  let cur = node;
  while (cur) {
    segment.push(cur);
    if (cur.variations && cur.variations.length > 0) break;
    cur = cur.next;
  }

  const branchNode = segment[segment.length - 1];
  const hasVariations = branchNode && branchNode.variations && branchNode.variations.length > 0;
  const branchColor = branchNode?.color;

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, marginBottom: hasVariations ? 5 : 0 }}>
        {segment.map(n => (
          <MoveChip key={n.id} node={n} isSelected={selectedId === n.id} onClick={onSelect} />
        ))}
        {hasVariations && <CHOICE_BADGE color={branchColor} />}
      </div>

      {hasVariations && (
        <div style={{ marginTop: 4 }}>
          {branchNode.next && (
            <div style={{ marginBottom: 3, display: 'flex', alignItems: 'flex-start', gap: 6 }}>
              <span style={{
                fontSize: 9, color: '#4a7358', fontWeight: 700, letterSpacing: '0.05em',
                marginTop: 5, flexShrink: 0,
              }}>
                {branchNode.zenMeta?.bestLine ? '★ MAIN' : 'MAIN'}
              </span>
              <TreeLine node={branchNode.next} selectedId={selectedId} onSelect={onSelect} depth={depth} />
            </div>
          )}
          {branchNode.variations.map(v => (
            <VariationBlock key={v.id} node={v} selectedId={selectedId} onSelect={onSelect} depth={depth} />
          ))}
        </div>
      )}

      {!hasVariations && cur && (
        <TreeLine node={cur} selectedId={selectedId} onSelect={onSelect} depth={depth} />
      )}
    </div>
  );
}

export default function OpeningTree({ tree, selectedId, onSelect }) {
  if (!tree) {
    return (
      <div style={{ color: '#6b8272', fontSize: 13, padding: '12px 4px' }}>
        No PGN loaded yet.
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'monospace', fontSize: 13, padding: '4px 0' }}>
      <TreeLine node={tree} selectedId={selectedId} onSelect={onSelect} />
    </div>
  );
}
