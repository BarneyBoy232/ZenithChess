import { useState, useEffect } from 'react';
import { NAG_MAP } from '../utils/pgn';

const CLASSIFICATION_NAGS = [
  { nag: 3, label: 'Brilliant !!', color: '#1bada6' },
  { nag: 1, label: 'Good !',       color: '#5a9e3a' },
  { nag: 5, label: 'Interesting !?', color: '#a88865' },
  { nag: 6, label: 'Dubious ?!',   color: '#df8a08' },
  { nag: 2, label: 'Mistake ?',    color: '#e58f2a' },
  { nag: 4, label: 'Blunder ??',   color: '#ca3431' },
];

const inputStyle = {
  background: '#1e3022',
  border: '1px solid #3d5e4a',
  borderRadius: 4,
  color: '#f0ede5',
  padding: '5px 9px',
  fontSize: 12,
  outline: 'none',
};

function FieldLabel({ children }) {
  return (
    <div style={{ color: '#6b8272', fontSize: 10, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 5 }}>
      {children}
    </div>
  );
}

function ClassificationButton({ nag, label, color, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '4px 9px',
        borderRadius: 4,
        border: active ? `2px solid ${color}` : '1px solid #3d5e4a',
        background: active ? color + '28' : '#1e3022',
        color: active ? color : '#6b8272',
        cursor: 'pointer',
        fontSize: 11,
        fontWeight: active ? 700 : 400,
        transition: 'all 0.12s',
      }}
    >
      {label}
    </button>
  );
}

export default function AnnotationPanel({ node, onUpdate }) {
  const [comment, setComment] = useState('');
  const [winrate, setWinrate] = useState('');
  const [commonality, setCommonality] = useState('');
  const [bestLine, setBestLine] = useState(false);
  const [activeNag, setActiveNag] = useState(null);

  useEffect(() => {
    if (!node) return;
    setComment(node.comment || '');
    setWinrate(node.zenMeta?.winrate !== undefined ? String(node.zenMeta.winrate) : '');
    setCommonality(node.zenMeta?.commonality !== undefined ? String(node.zenMeta.commonality) : '');
    setBestLine(node.zenMeta?.bestLine || false);
    const match = (node.nags || []).find(n => CLASSIFICATION_NAGS.some(c => c.nag === n));
    setActiveNag(match || null);
  }, [node?.id]);

  if (!node) {
    return (
      <div style={{ color: '#6b8272', fontSize: 12, paddingTop: 8 }}>
        Select a move in the tree to annotate it.
      </div>
    );
  }

  function save() {
    const nonClassNags = (node.nags || []).filter(n => !CLASSIFICATION_NAGS.some(c => c.nag === n));
    const newNags = activeNag !== null ? [...nonClassNags, activeNag] : nonClassNags;
    const zenMeta = { ...(node.zenMeta || {}) };
    if (winrate !== '') zenMeta.winrate = parseFloat(winrate);
    else delete zenMeta.winrate;
    if (commonality !== '') zenMeta.commonality = parseInt(commonality, 10);
    else delete zenMeta.commonality;
    if (bestLine) zenMeta.bestLine = true;
    else delete zenMeta.bestLine;
    onUpdate(node.id, n => ({ ...n, comment, nags: newNags, zenMeta }));
  }

  const moveNum = Math.ceil(node.ply / 2);
  const isWhite = node.ply % 2 === 1;
  const moveLabel = isWhite ? `${moveNum}. ${node.san}` : `${moveNum}... ${node.san}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Move title */}
      <div style={{
        fontFamily: 'monospace',
        fontSize: 15,
        fontWeight: 700,
        color: '#c8a84b',
        background: '#1e3022',
        border: '1px solid #3d5e4a',
        borderRadius: 4,
        padding: '5px 10px',
      }}>
        {moveLabel}
      </div>

      {/* Classification */}
      <div>
        <FieldLabel>Classification</FieldLabel>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {CLASSIFICATION_NAGS.map(c => (
            <ClassificationButton
              key={c.nag}
              {...c}
              active={activeNag === c.nag}
              onClick={() => setActiveNag(prev => prev === c.nag ? null : c.nag)}
            />
          ))}
        </div>
      </div>

      {/* Notes */}
      <div>
        <FieldLabel>Notes</FieldLabel>
        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="Add notes for this move..."
          rows={3}
          style={{
            ...inputStyle,
            width: '100%',
            fontFamily: 'sans-serif',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Win rate + Commonality side by side */}
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <FieldLabel>Win rate %</FieldLabel>
          <input
            type="number" min={0} max={100} step={0.1}
            value={winrate}
            onChange={e => setWinrate(e.target.value)}
            placeholder="54.2"
            style={{ ...inputStyle, width: '100%' }}
          />
        </div>
        <div style={{ flex: 1 }}>
          <FieldLabel>Commonality #</FieldLabel>
          <input
            type="number" min={1}
            value={commonality}
            onChange={e => setCommonality(e.target.value)}
            placeholder="1"
            style={{ ...inputStyle, width: '100%' }}
          />
        </div>
      </div>

      {/* Best line */}
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none' }}>
        <input
          type="checkbox"
          checked={bestLine}
          onChange={e => setBestLine(e.target.checked)}
          style={{ accentColor: '#c8a84b', width: 14, height: 14 }}
        />
        <span style={{ color: '#a8b89e', fontSize: 12 }}>★ Mark as best line</span>
      </label>

      <button
        onClick={save}
        style={{
          padding: '7px 0',
          background: '#c8a84b',
          color: '#1a1a0a',
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer',
          fontSize: 13,
          fontWeight: 700,
          width: '100%',
          transition: 'opacity 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
      >
        Save
      </button>
    </div>
  );
}
