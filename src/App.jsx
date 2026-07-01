import { useState } from 'react';
import { usePGN } from './hooks/usePGN';
import BoardPanel from './components/BoardPanel';
import OpeningTree from './components/OpeningTree';
import AnnotationPanel from './components/AnnotationPanel';
import ImportModal from './components/ImportModal';
import { findNodeById } from './utils/pgn';

export default function App() {
  const { headers, tree, selectedId, boardFen, error, loadPGN, selectNode, updateNodeData, exportPGN } = usePGN();
  const [showImport, setShowImport] = useState(false);
  const [orientation, setOrientation] = useState('white');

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
    <div style={{
      minHeight: '100vh',
      background: '#141414',
      color: '#ddd',
      fontFamily: 'system-ui, sans-serif',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <header style={{
        background: '#1a1a1a',
        borderBottom: '1px solid #333',
        padding: '10px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 20, fontWeight: 800, color: '#7ec8e3', letterSpacing: '-0.5px' }}>
          ZenithChess
        </span>
        {tree && (
          <span style={{ color: '#777', fontSize: 13 }}>
            {headers.White} vs {headers.Black}
            {headers.Event && headers.Event !== '?' ? ` — ${headers.Event}` : ''}
          </span>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <Btn onClick={() => setShowImport(true)}>Import PGN</Btn>
          {tree && <Btn onClick={handleExport} variant="ghost">Export PGN</Btn>}
          {tree && (
            <Btn
              onClick={() => setOrientation(o => o === 'white' ? 'black' : 'white')}
              variant="ghost"
            >
              Flip Board
            </Btn>
          )}
        </div>
      </header>

      {/* Error bar */}
      {error && (
        <div style={{ background: '#2a1010', borderBottom: '1px solid #ca3431', padding: '8px 20px', color: '#ca3431', fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* Main layout */}
      {tree && (
        <main style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '436px 1fr 280px',
          overflow: 'hidden',
          height: 'calc(100vh - 57px)',
        }}>
          {/* Left: Board */}
          <div style={{
            borderRight: '1px solid #2a2a2a',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            overflowY: 'auto',
          }}>
            <BoardPanel fen={boardFen} orientation={orientation} />
            {selectedNode && (
              <div style={{
                background: '#1a1a1a',
                border: '1px solid #333',
                borderRadius: 6,
                padding: 10,
                fontSize: 12,
              }}>
                {selectedNode.comment && (
                  <p style={{ color: '#aaa', margin: '0 0 4px' }}>📝 {selectedNode.comment}</p>
                )}
                {selectedNode.zenMeta?.winrate !== undefined && (
                  <p style={{ color: '#8bc', margin: '0 0 4px' }}>
                    Win rate: <strong>{selectedNode.zenMeta.winrate}%</strong>
                  </p>
                )}
                {selectedNode.zenMeta?.commonality !== undefined && (
                  <p style={{ color: '#ca8', margin: 0 }}>
                    Commonality rank: <strong>#{selectedNode.zenMeta.commonality}</strong>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Centre: Opening tree */}
          <div style={{
            borderRight: '1px solid #2a2a2a',
            padding: '12px 16px',
            overflowY: 'auto',
          }}>
            <div style={{ color: '#888', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
              Opening Tree
            </div>
            <OpeningTree tree={tree} selectedId={selectedId} onSelect={selectNode} />
          </div>

          {/* Right: Annotations */}
          <div style={{ padding: '12px 14px', overflowY: 'auto' }}>
            <div style={{ color: '#888', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
              Annotate
            </div>
            <AnnotationPanel node={selectedNode} onUpdate={updateNodeData} />
          </div>
        </main>
      )}

      {/* Landing state */}
      {!tree && (
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
        }}>
          <div style={{ fontSize: 64 }}>♟</div>
          <div style={{ fontSize: 22, color: '#555' }}>Import a PGN to begin</div>
          <div style={{ fontSize: 13, color: '#444', maxWidth: 360, textAlign: 'center' }}>
            Export from chess.com Analysis Board → Share → Download PGN, then import here.
          </div>
          <button
            onClick={() => setShowImport(true)}
            style={{
              padding: '10px 28px',
              background: '#7ec8e3',
              color: '#000',
              border: 'none',
              borderRadius: 6,
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Import PGN
          </button>
        </div>
      )}

      {showImport && <ImportModal onImport={handleImport} onClose={() => setShowImport(false)} />}
    </div>
  );
}

function Btn({ children, onClick, variant }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '5px 14px',
        background: variant === 'ghost' ? 'transparent' : '#7ec8e3',
        color: variant === 'ghost' ? '#7ec8e3' : '#000',
        border: variant === 'ghost' ? '1px solid #7ec8e3' : 'none',
        borderRadius: 4,
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: 600,
      }}
    >
      {children}
    </button>
  );
}
