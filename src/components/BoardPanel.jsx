import { useState } from 'react';
import { Chessboard } from 'react-chessboard';
import PieceSetSwitcher, { buildCustomPieces } from './PieceSetSwitcher';
import BoardThemeSwitcher, { BOARD_THEMES } from './BoardThemeSwitcher';

export default function BoardPanel({ fen, orientation = 'white', onNext, onPrev }) {
  const [pieceSet,    setPieceSet]    = useState('cburnett');
  const [boardThemeId, setBoardThemeId] = useState('felt');
  const [boardSize,   setBoardSize]   = useState(404);

  const customPieces = buildCustomPieces(pieceSet);
  const theme = BOARD_THEMES.find(t => t.id === boardThemeId) || BOARD_THEMES[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

      {/* Board */}
      <div style={{
        width: boardSize,
        maxWidth: '100%',
        borderRadius: 4,
        overflow: 'hidden',
        boxShadow: '0 6px 24px rgba(0,0,0,0.5), 0 1px 4px rgba(0,0,0,0.4)',
      }}>
        {/* key forces full re-mount when piece set or board theme changes */}
        <Chessboard
          key={`${pieceSet}-${boardThemeId}`}
          position={fen}
          boardOrientation={orientation}
          customPieces={customPieces}
          arePiecesDraggable={false}
          customDarkSquareStyle={theme.dark}
          customLightSquareStyle={theme.light}
          customBoardStyle={theme.board}
          boardWidth={boardSize}
        />
      </div>

      {/* ← → navigation */}
      <div style={{ display: 'flex', gap: 6 }}>
        <NavBtn onClick={onPrev} label="◀ Prev" />
        <NavBtn onClick={onNext} label="Next ▶" />
      </div>

      {/* Board size slider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: '#6b8272', fontSize: 11, fontWeight: 600, flexShrink: 0 }}>SIZE</span>
        <input
          type="range" min={240} max={560} step={8}
          value={boardSize}
          onChange={e => setBoardSize(Number(e.target.value))}
          style={{ flex: 1, accentColor: '#c8a84b' }}
        />
      </div>

      {/* Piece set */}
      <PieceSetSwitcher current={pieceSet} onChange={setPieceSet} />

      {/* Board theme */}
      <BoardThemeSwitcher current={boardThemeId} onChange={setBoardThemeId} />
    </div>
  );
}

function NavBtn({ onClick, label }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '6px 0',
        background: '#2a4030',
        border: '1px solid #3d5e4a',
        borderRadius: 4,
        color: '#a8b89e',
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: 600,
        transition: 'background 0.1s',
      }}
      onMouseEnter={e => e.currentTarget.style.background = '#365240'}
      onMouseLeave={e => e.currentTarget.style.background = '#2a4030'}
    >
      {label}
    </button>
  );
}
