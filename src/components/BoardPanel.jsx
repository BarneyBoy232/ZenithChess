import { useState } from 'react';
import { Chessboard } from 'react-chessboard';
import PieceSetSwitcher, { buildCustomPieces } from './PieceSetSwitcher';
import BoardThemeSwitcher, { BOARD_THEMES } from './BoardThemeSwitcher';

export default function BoardPanel({ fen, orientation = 'white' }) {
  const [pieceSet, setPieceSet] = useState('cburnett');
  const [boardThemeId, setBoardThemeId] = useState('felt');

  const customPieces = buildCustomPieces(pieceSet);
  const theme = BOARD_THEMES.find(t => t.id === boardThemeId) || BOARD_THEMES[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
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
          customDarkSquareStyle={theme.dark}
          customLightSquareStyle={theme.light}
          customBoardStyle={theme.board}
          boardWidth={404}
        />
      </div>
      <PieceSetSwitcher current={pieceSet} onChange={setPieceSet} />
      <BoardThemeSwitcher current={boardThemeId} onChange={setBoardThemeId} />
    </div>
  );
}
