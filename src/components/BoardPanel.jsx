import { useState } from 'react';
import { Chessboard } from 'react-chessboard';
import PieceSetSwitcher, { buildCustomPieces } from './PieceSetSwitcher';

export default function BoardPanel({ fen, orientation = 'white' }) {
  const [pieceSet, setPieceSet] = useState('cburnett');
  const customPieces = buildCustomPieces(pieceSet);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Board with subtle shadow to lift it off the felt */}
      <div style={{
        width: 404,
        maxWidth: '100%',
        borderRadius: 4,
        overflow: 'hidden',
        boxShadow: '0 6px 24px rgba(0,0,0,0.5), 0 1px 4px rgba(0,0,0,0.4)',
      }}>
        <Chessboard
          position={fen}
          boardOrientation={orientation}
          customPieces={customPieces}
          arePiecesDraggable={false}
          customDarkSquareStyle={{ backgroundColor: '#6b8c3e' }}
          customLightSquareStyle={{ backgroundColor: '#d4ca9a' }}
          boardWidth={404}
        />
      </div>
      <PieceSetSwitcher current={pieceSet} onChange={setPieceSet} />
    </div>
  );
}
