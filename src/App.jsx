import { useState, useEffect } from 'react';
import { usePGN } from './hooks/usePGN';
import { useMediaQuery } from './hooks/useMediaQuery';
import BoardPanel from './components/BoardPanel';
import OpeningTree from './components/OpeningTree';
import AnnotationPanel from './components/AnnotationPanel';
import ImportModal from './components/ImportModal';
import Dropdown from './components/Dropdown';
import MoveOptions, { getContinuations } from './components/MoveOptions';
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
  const { headers, tree, selectedId, boardFen, error, loadPGN, clearStudy, selectNode, goNext, goPrev, updateNodeData, exportPGN } = usePGN();
  const [showImport, setShowImport] = useState(false);
  const [orientation, setOrientation] = useState('white');
  const isNarrow = useMediaQuery('(max-width: 900px)');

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
  const continuations = tree ? getContinuations(tree, selectedNode) : [];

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

  function handleClear() {
    if (window.confirm('Clear the current study? Export first if you want to keep your annotations.')) {
      clearStudy();
    }
  }

  // Shared panel pieces (arranged differently for desktop vs mobile)
  const boardPanel = <BoardPanel fen={boardFen} orientation={orientation} onNext={goNext} onPrev={goPrev} />;

  const widgetsPanel = (
    <>
      <Dropdown
        key={`${selectedId || 'start'}-opts`}
        title="Move Options"
        icon="⑃"
        defaultOpen
        badge={continuations.length > 1 ? continuations.length : null}
      >
        <div style={{ marginTop: 6 }}>
          <MoveOptions options={continuations} onSelect={selectNode} />
        </div>
      </Dropdown>
      <AnnotationPanel node={selectedNode} onUpdate={updateNodeData} />
    </>
  );

  const treePanel = <OpeningTree tree={tree} selectedId={selectedId} onSelect={selectNode} />;

  return (
    <div style={{ minHeight: '100vh', background: C.feltDark, color: C.text, fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <header style={{
        background: C.feltMid,
        borderBottom: `1px solid ${C.feltBorder}`,
        padding: isNarrow ? '8px 14px' : '0 20px',
        display: 'flex',
        alignItems: 'center',
        gap: isNarrow ? 10 : 18,
        minHeight: 52,
        flexShrink: 0,
        flexWrap: 'wrap',
      }}>
        {/* Logo mark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 22 }}>♟</span>
          <span style={{ fontSize: 17, fontWeight: 800, color: C.gold, letterSpacing: '-0.3px' }}>
            ZenithChess
          </span>
        </div>

        {/* Game title (hidden on very narrow) */}
        {tree && !isNarrow && (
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

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn onClick={() => setShowImport(true)} primary>Import PGN</Btn>
          {tree && <Btn onClick={handleExport}>Export PGN</Btn>}
          {tree && (
            <Btn onClick={() => setOrientation(o => o === 'white' ? 'black' : 'white')}>
              ⇅ Flip
            </Btn>
          )}
          {tree && <Btn onClick={handleClear}>Clear</Btn>}
        </div>
      </header>

      {/* Error bar */}
      {error && (
        <div style={{ background: '#3a1010', borderBottom: `1px solid ${C.danger}`, padding: '7px 20px', color: '#e87070', fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* ── DESKTOP layout: board + widgets on top, tree below ── */}
      {tree && !isNarrow && (
        <main style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          height: 'calc(100vh - 52px)',
        }}>
          <div style={{ display: 'flex', flex: '1 1 auto', minHeight: 0, borderBottom: `1px solid ${C.feltBorder}` }}>
            {/* Board — the main focus */}
            <div style={{
              flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-start',
              padding: 20, overflowY: 'auto', background: C.feltMid,
            }}>
              {boardPanel}
            </div>
            {/* Control widgets */}
            <div style={{
              width: 360, flexShrink: 0, borderLeft: `1px solid ${C.feltBorder}`,
              padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, background: C.feltDark,
            }}>
              {widgetsPanel}
            </div>
          </div>
          {/* Tree */}
          <div style={{ flex: '0 0 40%', minHeight: 160, overflow: 'hidden', display: 'flex', flexDirection: 'column', background: C.feltDark }}>
            <div style={{ padding: '8px 16px 0' }}>
              <SectionLabel>Opening Tree — click a move to jump to it</SectionLabel>
            </div>
            <div style={{ flex: 1, overflow: 'auto' }}>{treePanel}</div>
          </div>
        </main>
      )}

      {/* ── MOBILE layout: everything stacked, page scrolls ── */}
      {tree && isNarrow && (
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Board */}
          <div style={{ padding: 14, display: 'flex', justifyContent: 'center', background: C.feltMid, borderBottom: `1px solid ${C.feltBorder}` }}>
            {boardPanel}
          </div>
          {/* Widgets */}
          <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10, background: C.feltDark, borderBottom: `1px solid ${C.feltBorder}` }}>
            {widgetsPanel}
          </div>
          {/* Tree */}
          <div style={{ background: C.feltDark }}>
            <div style={{ padding: '10px 14px 0' }}>
              <SectionLabel>Opening Tree — click a move to jump to it</SectionLabel>
            </div>
            <div style={{ maxHeight: '70vh', overflow: 'auto' }}>{treePanel}</div>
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
