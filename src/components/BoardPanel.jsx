import { useState } from 'react';
import { Chessboard } from 'react-chessboard';
import PieceSetSwitcher, { buildCustomPieces } from './PieceSetSwitcher';
import BoardThemeSwitcher, { BOARD_THEMES } from './BoardThemeSwitcher';

export default function BoardPanel({ fen, orientation = 'white', onNext, onPrev }) {
  const [pieceSet,     setPieceSet]     = useState('cburnett');
  const [boardThemeId, setBoardThemeId] = useState('felt');
  const [boardSize,    setBoardSize]    = useState(360);

  const theme = BOARD_THEMES.find(t => t.id === boardThemeId) ?? BOARD_THEMES[0];
  const customPieces = buildCustomPieces(pieceSet);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: boardSize }}>

      {/* Board — key forces full remount on piece/theme change */}
      <div style={{
        borderRadius: 4,
        overflow: 'hidden',
        boxShadow: '0 6px 24px rgba(0,0,0,0.5)',
        flexShrink: 0,
      }}>
        <Chessboard
          key={`${pieceSet}__${boardThemeId}`}
          position={fen}
          boardOrientation={orientation}
          customPieces={customPieces}
          arePiecesDraggable={false}
          customDarkSquareStyle={theme.dark}
          customLightSquareStyle={theme.light}
          customBoardStyle={theme.board ?? {}}
          boardWidth={boardSize}
        />
      </div>

      {/* Prev / Next */}
      <div style={{ display: 'flex', gap: 6 }}>
        <NavBtn onClick={onPrev}>◀ Prev</NavBtn>
        <NavBtn onClick={onNext}>Next ▶</NavBtn>
      </div>

      {/* Size slider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: '#6b8272', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>SIZE</span>
        <input
          type="range" min={240} max={600} step={8}
          value={boardSize}
          onChange={e => setBoardSize(Number(e.target.value))}
          style={{ flex: 1, accentColor: '#c8a84b' }}
        />
        <span style={{ color: '#6b8272', fontSize: 10, width: 30, textAlign: 'right', flexShrink: 0 }}>
          {boardSize}
        </span>
      </div>

      {/* Piece set */}
      <PieceSetSwitcher current={pieceSet} onChange={setPieceSet} />

      {/* Board theme */}
      <BoardThemeSwitcher current={boardThemeId} onChange={setBoardThemeId} />
    </div>
  );
}

function NavBtn({ onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, padding: '6px 0',
        background: '#2a4030', border: '1px solid #3d5e4a',
        borderRadius: 4, color: '#a8b89e',
        cursor: 'pointer', fontSize: 13, fontWeight: 600,
      }}
      onMouseEnter={e => e.currentTarget.style.background = '#365240'}
      onMouseLeave={e => e.currentTarget.style.background = '#2a4030'}
    >
      {children}
    </button>
  );
}
