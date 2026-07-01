import { useState, useRef } from 'react';

export default function ImportModal({ onImport, onClose }) {
  const [pgnText, setPgnText] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef();

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPgnText(ev.target.result);
    reader.readAsText(file);
  }

  function handleImport() {
    if (!pgnText.trim()) { setError('Nothing to import.'); return; }
    onImport(pgnText);
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 100,
    }}>
      <div style={{
        background: '#1e1e1e',
        border: '1px solid #444',
        borderRadius: 8,
        padding: 24,
        width: 520,
        maxWidth: '95vw',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}>
        <div style={{ color: '#fff', fontSize: 16, fontWeight: 700 }}>Import PGN</div>

        <div>
          <div style={{ color: '#888', fontSize: 12, marginBottom: 6 }}>Upload .pgn file</div>
          <input ref={fileRef} type="file" accept=".pgn,.txt" onChange={handleFile}
            style={{ color: '#ccc', fontSize: 12 }} />
        </div>

        <div>
          <div style={{ color: '#888', fontSize: 12, marginBottom: 6 }}>Or paste PGN directly</div>
          <textarea
            value={pgnText}
            onChange={e => setPgnText(e.target.value)}
            rows={10}
            placeholder="Paste PGN here..."
            style={{
              width: '100%',
              background: '#111',
              border: '1px solid #444',
              borderRadius: 4,
              color: '#ccc',
              padding: 8,
              fontSize: 12,
              fontFamily: 'monospace',
              boxSizing: 'border-box',
              resize: 'vertical',
            }}
          />
        </div>

        {error && <div style={{ color: '#ca3431', fontSize: 12 }}>{error}</div>}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={btnStyle('#444', '#ccc')}>Cancel</button>
          <button onClick={handleImport} style={btnStyle('#7ec8e3', '#000')}>Import</button>
        </div>
      </div>
    </div>
  );
}

function btnStyle(bg, color) {
  return {
    padding: '6px 18px',
    background: bg,
    color,
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 700,
  };
}
