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
      background: 'rgba(0,0,0,0.75)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 100,
      backdropFilter: 'blur(2px)',
    }}>
      <div style={{
        background: '#2a4030',
        border: '1px solid #4a7358',
        borderRadius: 8,
        padding: 24,
        width: 520,
        maxWidth: '95vw',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
      }}>
        <div style={{ color: '#f0ede5', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>♟</span> Import PGN
        </div>

        <div>
          <Label>Upload .pgn file</Label>
          <input
            ref={fileRef}
            type="file"
            accept=".pgn,.txt"
            onChange={handleFile}
            style={{ color: '#a8b89e', fontSize: 12 }}
          />
        </div>

        <div>
          <Label>Or paste PGN directly</Label>
          <textarea
            value={pgnText}
            onChange={e => setPgnText(e.target.value)}
            rows={10}
            placeholder="Paste PGN here..."
            style={{
              width: '100%',
              background: '#1e3022',
              border: '1px solid #3d5e4a',
              borderRadius: 4,
              color: '#f0ede5',
              padding: '8px 10px',
              fontSize: 12,
              fontFamily: 'monospace',
              boxSizing: 'border-box',
              resize: 'vertical',
              outline: 'none',
            }}
          />
        </div>

        {error && (
          <div style={{ color: '#e87070', fontSize: 12, background: '#3a1010', padding: '6px 10px', borderRadius: 4 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={ghostBtn}>Cancel</button>
          <button onClick={handleImport} style={primaryBtn}>Import</button>
        </div>
      </div>
    </div>
  );
}

function Label({ children }) {
  return (
    <div style={{ color: '#6b8272', fontSize: 10, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 6 }}>
      {children}
    </div>
  );
}

const ghostBtn = {
  padding: '7px 18px',
  background: 'transparent',
  color: '#a8b89e',
  border: '1px solid #3d5e4a',
  borderRadius: 4,
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 500,
};

const primaryBtn = {
  padding: '7px 18px',
  background: '#c8a84b',
  color: '#1a1a0a',
  border: 'none',
  borderRadius: 4,
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 700,
};
