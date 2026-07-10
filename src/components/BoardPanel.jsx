import { useState } from 'react';
import { Chessboard } from 'react-chessboard';
import PieceSetSwitcher, { buildCustomPieces } from './PieceSetSwitcher';
import BoardThemeSwitcher, { BOARD_THEMES } from './BoardThemeSwitcher';

export default function BoardPanel({ fen, orientation = 'white', onNext, onPrev }) {
  const [pieceSet,     setPieceSet]     = useState('cburnett');
  const [boardThemeId, setBoardThemeId] = useState('felt');
  const [boardSize,    setBoardSize]    = useState(460);
  const [showAppearance, setShowAppearance] = useState(false);

  const theme = BOARD_THEMES.find(t => t.id === boardThemeId) ?? BOARD_THEMES[0];
  const customPieces = buildCustomPieces(pieceSet);

  // react-chessboard v5: everything goes in a single `options` object.
  // The board fills its container, so the wrapper div width controls the size.
  const options = {
    id: 'main-board',
    position: fen,
    boardOrientation: orientation,
    pieces: customPieces,
    darkSquareStyle: theme.dark,
    lightSquareStyle: theme.light,
    boardStyle: theme.board ?? {},
    allowDragging: false,
    showNotation: true,
    animationDurationInMs: 150,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>

      {/* Board */}
      <div style={{
        width: boardSize,
        maxWidth: '100%',
        borderRadius: 4,
        overflow: 'hidden',
        boxShadow: '0 8px 30px rgba(0,0,0,0.55)',
      }}>
        {/* key forces a clean remount when the piece set or theme changes */}
        <Chessboard key={`${pieceSet}__${boardThemeId}`} options={options} />
      </div>

      {/* Prev / Next */}
      <div style={{ display: 'flex', gap: 8, width: boardSize, maxWidth: '100%' }}>
        <NavBtn onClick={onPrev}>◀ Prev</NavBtn>
        <NavBtn onClick={onNext}>Next ▶</NavBtn>
      </div>

      {/* Size slider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: boardSize, maxWidth: '100%' }}>
        <span style={{ color: '#6b8272', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>SIZE</span>
        <input
          type="range" min={300} max={680} step={10}
          value={boardSize}
          onChange={e => setBoardSize(Number(e.target.value))}
          style={{ flex: 1, accentColor: '#c8a84b' }}
        />
      </div>

      {/* Appearance dropdown (piece set + board theme) */}
      <div style={{ width: boardSize, maxWidth: '100%' }}>
        <button
          onClick={() => setShowAppearance(o => !o)}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 10px', background: '#2a4030', border: '1px solid #3d5e4a',
            borderRadius: 6, color: '#a8b89e', cursor: 'pointer', fontSize: 11,
            fontWeight: 700, letterSpacing: '0.05em',
          }}
        >
          <span style={{ transform: showAppearance ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s', color: '#6b8272' }}>▶</span>
          APPEARANCE
        </button>
        {showAppearance && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '10px 4px 4px' }}>
            <PieceSetSwitcher current={pieceSet} onChange={setPieceSet} />
            <BoardThemeSwitcher current={boardThemeId} onChange={setBoardThemeId} />
          </div>
        )}
      </div>
    </div>
  );
}

function NavBtn({ onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, padding: '8px 0',
        background: '#2a4030', border: '1px solid #3d5e4a',
        borderRadius: 4, color: '#e8f0e0',
        cursor: 'pointer', fontSize: 14, fontWeight: 600,
      }}
      onMouseEnter={e => e.currentTarget.style.background = '#365240'}
      onMouseLeave={e => e.currentTarget.style.background = '#2a4030'}
    >
      {children}
    </button>
  );
}
