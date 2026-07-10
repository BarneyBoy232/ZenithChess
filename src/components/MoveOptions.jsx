import { NAG_MAP } from '../utils/pgn';

// Given the currently selected node (or null = start position), compute the
// possible next moves: node.next plus that move's sibling variations.
export function getContinuations(tree, selectedNode) {
  if (!tree) return [];
  const firstAfter = selectedNode ? selectedNode.next : tree;
  if (!firstAfter) return [];
  return [firstAfter, ...(firstAfter.variations || [])];
}

export default function MoveOptions({ options, onSelect }) {
  if (options.length === 0) {
    return <div style={{ color: '#6b8272', fontSize: 12 }}>End of line — no further moves.</div>;
  }

  // Whose move is it? (colour of these option moves)
  const moverColor = options[0].color;
  const single = options.length === 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {!single && (
        <div style={{
          fontSize: 10, fontWeight: 700, letterSpacing: '0.05em',
          color: moverColor === 'w' ? '#c8a84b' : '#a8b89e', marginBottom: 2,
        }}>
          {options.length} LINES — {moverColor === 'w' ? 'WHITE TO CHOOSE' : 'BLACK TO CHOOSE'}
        </div>
      )}

      {options.map((opt, i) => {
        const nag = NAG_MAP[opt.nags?.[0]];
        const isBest = opt.zenMeta?.bestLine;
        const moveNum = Math.ceil(opt.ply / 2);
        const isWhite = opt.color === 'w';
        const label = isWhite ? `${moveNum}. ${opt.san}` : `${moveNum}… ${opt.san}`;

        return (
          <button
            key={opt.id}
            onClick={() => onSelect(opt.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 10px',
              background: single ? '#1e3022' : (i === 0 ? 'rgba(74,115,88,0.25)' : '#1e3022'),
              border: `1px solid ${isBest ? '#4a7358' : '#3d5e4a'}`,
              borderRadius: 5,
              cursor: 'pointer',
              color: '#f0ede5',
              fontSize: 13,
              fontFamily: 'monospace',
              fontWeight: 700,
              textAlign: 'left',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#365240'}
            onMouseLeave={e => e.currentTarget.style.background = single ? '#1e3022' : (i === 0 ? 'rgba(74,115,88,0.25)' : '#1e3022')}
          >
            {isBest && <span style={{ color: '#c8a84b' }}>★</span>}
            {!single && i === 0 && (
              <span style={{ fontSize: 9, color: '#4a7358', fontWeight: 800 }}>MAIN</span>
            )}
            <span>{label}</span>
            {nag && (
              <span style={{
                fontSize: 9, fontWeight: 900, background: nag.color, color: '#fff',
                borderRadius: 3, padding: '1px 4px',
              }}>{nag.symbol}</span>
            )}
            {opt.zenMeta?.winrate !== undefined && (
              <span style={{ marginLeft: 'auto', fontSize: 10, color: '#8bbf8b' }}>
                {opt.zenMeta.winrate}%
              </span>
            )}
            {opt.comment && (
              <span style={{ fontSize: 11, marginLeft: opt.zenMeta?.winrate !== undefined ? 6 : 'auto' }} title={opt.comment}>📝</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
