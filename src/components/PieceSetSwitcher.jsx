// Piece set definitions — SVGs served from public/pieces/{set}/{piece}.svg
// Sets: cburnett (lichess default), alpha, merida
export const PIECE_SETS = [
  { id: 'cburnett', label: 'Cburnett (Lichess)', credit: 'Lichess / Colin M.L. Burnett (GPL)' },
  { id: 'alpha',    label: 'Alpha',               credit: 'Eric Bentzen (freeware)' },
  { id: 'merida',   label: 'Merida',              credit: 'Armando Hernandez Marroquin (freeware)' },
];

const PIECE_CODES = ['wP','wN','wB','wR','wQ','wK','bP','bN','bB','bR','bQ','bK'];

// Build customPieces object for react-chessboard
export function buildCustomPieces(setId) {
  const pieces = {};
  for (const code of PIECE_CODES) {
    pieces[code] = ({ squareWidth }) => (
      <img
        src={`/pieces/${setId}/${code}.svg`}
        alt={code}
        style={{ width: squareWidth, height: squareWidth }}
        draggable={false}
      />
    );
  }
  return pieces;
}

export default function PieceSetSwitcher({ current, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <span style={{ color: '#aaa', fontSize: 12 }}>Pieces:</span>
      {PIECE_SETS.map(s => (
        <button
          key={s.id}
          onClick={() => onChange(s.id)}
          title={s.credit}
          style={{
            padding: '3px 10px',
            borderRadius: 4,
            border: current === s.id ? '2px solid #7ec8e3' : '1px solid #555',
            background: current === s.id ? '#1a2a38' : '#1e1e1e',
            color: current === s.id ? '#7ec8e3' : '#ccc',
            cursor: 'pointer',
            fontSize: 12,
          }}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
