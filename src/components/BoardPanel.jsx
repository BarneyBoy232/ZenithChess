import { useState } from 'react';
import { Chessboard } from 'react-chessboard';
import PieceSetSwitcher, { buildCustomPieces } from './PieceSetSwitcher';

export default function BoardPanel({ fen, orientation = 'white' }) {
  const [pieceSet, setPieceSet] = useState('cburnett');
  const customPieces = buildCustomPieces(pieceSet);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ width: 400, maxWidth: '100%' }}>
        <Chessboard
          position={fen}
          boardOrientation={orientation}
          customPieces={customPieces}
          arePiecesDraggable={false}
          customDarkSquareStyle={{ backgroundColor: '#779952' }}
          customLightSquareStyle={{ backgroundColor: '#edeed1' }}
          boardWidth={400}
        />
      </div>
      <PieceSetSwitcher current={pieceSet} onChange={setPieceSet} />
    </div>
  );
}
