import { useState, useEffect } from 'react';
import { NAG_MAP } from '../utils/pgn';

// Which NAGs to show as user-facing classification buttons
const CLASSIFICATION_NAGS = [
  { nag: 3,  label: 'Brilliant !!', color: '#1bada6' },
  { nag: 1,  label: 'Good !',       color: '#7fa650' },
  { nag: 5,  label: 'Interesting !?', color: '#a88865' },
  { nag: 6,  label: 'Dubious ?!',   color: '#df8a08' },
  { nag: 2,  label: 'Mistake ?',    color: '#e58f2a' },
  { nag: 4,  label: 'Blunder ??',   color: '#ca3431' },
];

function ClassificationButton({ nag, label, color, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '4px 10px',
        borderRadius: 4,
        border: active ? `2px solid ${color}` : '1px solid #444',
        background: active ? color + '33' : 'transparent',
        color: active ? color : '#aaa',
        cursor: 'pointer',
        fontSize: 12,
        fontWeight: active ? 700 : 400,
        transition: 'all 0.1s',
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
    // Find classification NAG (pick first that's in our list)
    const match = (node.nags || []).find(n => CLASSIFICATION_NAGS.some(c => c.nag === n));
    setActiveNag(match || null);
  }, [node?.id]);

  if (!node) {
    return (
      <div style={{ color: '#555', fontSize: 12, padding: 12 }}>
        Select a move to annotate it.
      </div>
    );
  }

  function save() {
    const nonClassNags = (node.nags || []).filter(n => !CLASSIFICATION_NAGS.some(c => c.nag === n));
    const newNags = activeNag !== null ? [...nonClassNags, activeNag] : nonClassNags;
    const zenMeta = {
      ...(node.zenMeta || {}),
    };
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '4px 0' }}>
      <div style={{ color: '#7ec8e3', fontFamily: 'monospace', fontSize: 14, fontWeight: 700 }}>
        {moveLabel}
      </div>

      {/* Classification */}
      <div>
        <div style={{ color: '#888', fontSize: 11, marginBottom: 5 }}>Classification</div>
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
        <div style={{ color: '#888', fontSize: 11, marginBottom: 5 }}>Notes</div>
        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="Add notes for this move..."
          rows={3}
          style={{
            width: '100%',
            background: '#1a1a1a',
            border: '1px solid #444',
            borderRadius: 4,
            color: '#ddd',
            padding: 8,
            fontSize: 12,
            fontFamily: 'sans-serif',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Win rate */}
      <div>
        <div style={{ color: '#888', fontSize: 11, marginBottom: 5 }}>Win rate % (optional)</div>
        <input
          type="number"
          min={0} max={100} step={0.1}
          value={winrate}
          onChange={e => setWinrate(e.target.value)}
          placeholder="e.g. 54.2"
          style={{
            width: 120,
            background: '#1a1a1a',
            border: '1px solid #444',
            borderRadius: 4,
            color: '#ddd',
            padding: '4px 8px',
            fontSize: 12,
          }}
        />
      </div>

      {/* Commonality */}
      <div>
        <div style={{ color: '#888', fontSize: 11, marginBottom: 5 }}>Commonality rank (1 = most common)</div>
        <input
          type="number"
          min={1}
          value={commonality}
          onChange={e => setCommonality(e.target.value)}
          placeholder="e.g. 1"
          style={{
            width: 80,
            background: '#1a1a1a',
            border: '1px solid #444',
            borderRadius: 4,
            color: '#ddd',
            padding: '4px 8px',
            fontSize: 12,
          }}
        />
      </div>

      {/* Best line */}
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={bestLine}
          onChange={e => setBestLine(e.target.checked)}
          style={{ accentColor: '#7fa650' }}
        />
        <span style={{ color: '#ccc', fontSize: 12 }}>Mark as best line ★</span>
      </label>

      <button
        onClick={save}
        style={{
          padding: '6px 16px',
          background: '#7ec8e3',
          color: '#000',
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer',
          fontSize: 13,
          fontWeight: 700,
          alignSelf: 'flex-start',
        }}
      >
        Save
      </button>
    </div>
  );
}
