// Piece set definitions — SVGs served from public/pieces/{set}/{piece}.svg
// Sets: cburnett (lichess default), alpha, merida
export const PIECE_SETS = [
  { id: 'cburnett', label: 'Cburnett (Lichess)', credit: 'Lichess / Colin M.L. Burnett (GPL)' },
  { id: 'alpha',    label: 'Alpha',               credit: 'Eric Bentzen (freeware)' },
  { id: 'merida',   label: 'Merida',              credit: 'Armando Hernandez Marroquin (freeware)' },
];

const PIECE_CODES = ['wP','wN','wB','wR','wQ','wK','bP','bN','bB','bR','bQ','bK'];

// Build the pieces render object for react-chessboard v5.
// v5 signature: each entry is a render fn; the piece fills its square (100%).
export function buildCustomPieces(setId) {
  const pieces = {};
  for (const code of PIECE_CODES) {
    pieces[code] = () => (
      <img
        src={`/pieces/${setId}/${code}.svg`}
        alt={code}
        style={{ width: '100%', height: '100%' }}
        draggable={false}
      />
    );
  }
  return pieces;
}

export default function PieceSetSwitcher({ current, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
      <span style={{ color: '#6b8272', fontSize: 11, fontWeight: 600 }}>PIECES</span>
      {PIECE_SETS.map(s => (
        <button
          key={s.id}
          onClick={() => onChange(s.id)}
          title={s.credit}
          style={{
            padding: '3px 10px',
            borderRadius: 4,
            border: current === s.id ? '2px solid #c8a84b' : '1px solid #3d5e4a',
            background: current === s.id ? 'rgba(200,168,75,0.15)' : '#2a4030',
            color: current === s.id ? '#c8a84b' : '#a8b89e',
            cursor: 'pointer',
            fontSize: 11,
            fontWeight: current === s.id ? 700 : 400,
            transition: 'all 0.1s',
          }}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
