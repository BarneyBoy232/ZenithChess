import { useState, useEffect } from 'react';
import { usePGN } from './hooks/usePGN';
import BoardPanel from './components/BoardPanel';
import OpeningTree from './components/OpeningTree';
import AnnotationPanel from './components/AnnotationPanel';
import ImportModal from './components/ImportModal';
import { findNodeById } from './utils/pgn';

const C = {
  feltDark:   '#1e3022',
  feltMid:    '#2a4030',
  feltLight:  '#365240',
  feltBorder: '#3d5e4a',
  feltShine:  '#4a7358',
  gold:       '#c8a84b',
  goldDim:    '#8a6f2a',
  text:       '#f0ede5',
  textSec:    '#a8b89e',
  textMuted:  '#6b8272',
  danger:     '#c0392b',
};

export default function App() {
  const { headers, tree, selectedId, boardFen, error, loadPGN, selectNode, goNext, goPrev, updateNodeData, exportPGN } = usePGN();
  const [showImport, setShowImport] = useState(false);
  const [orientation, setOrientation] = useState('white');

  // Keyboard navigation
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goNext(); }
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { e.preventDefault(); goPrev(); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  const selectedNode = tree ? findNodeById(tree, selectedId) : null;

  function handleImport(pgn) {
    loadPGN(pgn);
    setShowImport(false);
  }

  function handleExport() {
    const pgn = exportPGN();
    const blob = new Blob([pgn], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(headers.White || 'game').replace(/\s/g, '_')}_study.pgn`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div style={{ minHeight: '100vh', background: C.feltDark, color: C.text, fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <header style={{
        background: C.feltMid,
        borderBottom: `1px solid ${C.feltBorder}`,
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        height: 52,
        flexShrink: 0,
      }}>
        {/* Logo mark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 22 }}>♟</span>
          <span style={{ fontSize: 17, fontWeight: 800, color: C.gold, letterSpacing: '-0.3px' }}>
            ZenithChess
          </span>
        </div>

        {/* Game title */}
        {tree && (
          <div style={{
            background: C.feltLight,
            border: `1px solid ${C.feltBorder}`,
            borderRadius: 4,
            padding: '3px 10px',
            fontSize: 12,
            color: C.textSec,
          }}>
            {headers.White} <span style={{ color: C.textMuted }}>vs</span> {headers.Black}
            {headers.Event && headers.Event !== '?' &&
              <span style={{ color: C.textMuted }}> — {headers.Event}</span>}
          </div>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <Btn onClick={() => setShowImport(true)} primary>Import PGN</Btn>
          {tree && <Btn onClick={handleExport}>Export PGN</Btn>}
          {tree && (
            <Btn onClick={() => setOrientation(o => o === 'white' ? 'black' : 'white')}>
              ⇅ Flip
            </Btn>
          )}
        </div>
      </header>

      {/* Error bar */}
      {error && (
        <div style={{ background: '#3a1010', borderBottom: `1px solid ${C.danger}`, padding: '7px 20px', color: '#e87070', fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* Main 3-panel layout */}
      {tree && (
        <main style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'min-content 1fr 290px',
          overflow: 'hidden',
          height: 'calc(100vh - 52px)',
        }}>

          {/* ── Left: Board ── */}
          <div style={{
            borderRight: `1px solid ${C.feltBorder}`,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            overflowY: 'auto',
            background: C.feltMid,
          }}>
            <BoardPanel fen={boardFen} orientation={orientation} onNext={goNext} onPrev={goPrev} />

            {/* Move info card */}
            {selectedNode && (selectedNode.comment || selectedNode.zenMeta?.winrate !== undefined || selectedNode.zenMeta?.commonality !== undefined) && (
              <div style={{
                background: C.feltLight,
                border: `1px solid ${C.feltBorder}`,
                borderRadius: 6,
                padding: '10px 12px',
                fontSize: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
              }}>
                {selectedNode.comment && (
                  <p style={{ color: C.textSec, margin: 0 }}>📝 {selectedNode.comment}</p>
                )}
                {selectedNode.zenMeta?.winrate !== undefined && (
                  <p style={{ margin: 0 }}>
                    <span style={{ color: C.textMuted }}>Win rate </span>
                    <strong style={{ color: C.gold }}>{selectedNode.zenMeta.winrate}%</strong>
                  </p>
                )}
                {selectedNode.zenMeta?.commonality !== undefined && (
                  <p style={{ margin: 0 }}>
                    <span style={{ color: C.textMuted }}>Commonality </span>
                    <strong style={{ color: C.textSec }}>#{selectedNode.zenMeta.commonality}</strong>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* ── Centre: Opening tree ── */}
          <div style={{
            borderRight: `1px solid ${C.feltBorder}`,
            padding: '14px 16px',
            overflowY: 'auto',
            background: C.feltDark,
          }}>
            <SectionLabel>Opening Tree</SectionLabel>
            <OpeningTree tree={tree} selectedId={selectedId} onSelect={selectNode} />
          </div>

          {/* ── Right: Annotations ── */}
          <div style={{
            padding: '14px',
            overflowY: 'auto',
            background: C.feltMid,
            borderLeft: `1px solid ${C.feltBorder}`,
          }}>
            <SectionLabel>Annotate</SectionLabel>
            <AnnotationPanel node={selectedNode} onUpdate={updateNodeData} />
          </div>

        </main>
      )}

      {/* Landing */}
      {!tree && (
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
        }}>
          <div style={{ fontSize: 72, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))' }}>♟</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: C.gold }}>ZenithChess</div>
          <div style={{ fontSize: 14, color: C.textMuted, maxWidth: 340, textAlign: 'center', lineHeight: 1.6 }}>
            Import a PGN from chess.com's Analysis Board to start studying your openings.
          </div>
          <div style={{ fontSize: 12, color: C.textMuted, background: C.feltMid, border: `1px solid ${C.feltBorder}`, borderRadius: 6, padding: '8px 14px', maxWidth: 340, lineHeight: 1.7 }}>
            Analysis Board → Share → Download PGN
          </div>
          <Btn onClick={() => setShowImport(true)} primary>Import PGN</Btn>
        </div>
      )}

      {showImport && <ImportModal onImport={handleImport} onClose={() => setShowImport(false)} />}
    </div>
  );
}

function Btn({ children, onClick, primary }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '6px 16px',
        background: primary ? C.gold : 'transparent',
        color: primary ? '#1a1a0a' : C.textSec,
        border: primary ? 'none' : `1px solid ${C.feltShine}`,
        borderRadius: 4,
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: primary ? 700 : 500,
        transition: 'opacity 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
      onMouseLeave={e => e.currentTarget.style.opacity = '1'}
    >
      {children}
    </button>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{
      color: '#6b8272',
      fontSize: 10,
      fontWeight: 700,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      marginBottom: 10,
      borderBottom: '1px solid #3d5e4a',
      paddingBottom: 6,
    }}>
      {children}
    </div>
  );
}
