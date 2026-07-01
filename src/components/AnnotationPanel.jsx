import { useState, useEffect } from 'react';

// Chess.com classification set (trimmed to meaningful ones for opening study)
const CLASSIFICATIONS = [
  { nag: 3,  symbol: '!!', label: 'Brilliant',   bg: '#1bada6', icon: '!!' },
  { nag: 1,  symbol: '!',  label: 'Best Move',    bg: '#5a9e3a', icon: '★'  },
  { nag: 6,  symbol: '?!', label: 'Inaccuracy',   bg: '#e8a520', icon: '?!' },
  { nag: 2,  symbol: '?',  label: 'Mistake',      bg: '#e58f2a', icon: '?'  },
  { nag: 4,  symbol: '??', label: 'Blunder',      bg: '#ca3431', icon: '??' },
];

const NAG_SET = new Set(CLASSIFICATIONS.map(c => c.nag));

// Circular chess.com–style icon button
function ClassIcon({ nag, symbol, label, bg, icon, active, onClick }) {
  return (
    <button
      onClick={onClick}
      title={label}
      style={{
        width: 44,
        height: 44,
        borderRadius: '50%',
        border: active ? `3px solid #f0ede5` : '2px solid transparent',
        background: active ? bg : bg + '55',
        color: '#fff',
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: 900,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.12s',
        boxShadow: active ? `0 0 0 2px ${bg}, 0 2px 8px rgba(0,0,0,0.4)` : 'none',
        flexShrink: 0,
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = bg + 'aa'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = bg + '55'; }}
    >
      {icon}
    </button>
  );
}

const inputStyle = {
  background: '#1e3022',
  border: '1px solid #3d5e4a',
  borderRadius: 4,
  color: '#f0ede5',
  padding: '5px 9px',
  fontSize: 12,
  outline: 'none',
  width: '100%',
};

function FieldLabel({ children }) {
  return (
    <div style={{ color: '#6b8272', fontSize: 10, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 5 }}>
      {children}
    </div>
  );
}

export default function AnnotationPanel({ node, onUpdate }) {
  const [comment,     setComment]     = useState('');
  const [winrate,     setWinrate]     = useState('');
  const [drawrate,    setDrawrate]    = useState('');
  const [commonality, setCommonality] = useState('');
  const [bestLine,    setBestLine]    = useState(false);
  const [activeNag,   setActiveNag]   = useState(null);

  useEffect(() => {
    if (!node) return;
    setComment(node.comment || '');
    setWinrate(node.zenMeta?.winrate    !== undefined ? String(node.zenMeta.winrate)    : '');
    setDrawrate(node.zenMeta?.drawrate  !== undefined ? String(node.zenMeta.drawrate)   : '');
    setCommonality(node.zenMeta?.commonality !== undefined ? String(node.zenMeta.commonality) : '');
    setBestLine(node.zenMeta?.bestLine || false);
    const match = (node.nags || []).find(n => NAG_SET.has(n));
    setActiveNag(match ?? null);
  }, [node?.id]);

  if (!node) {
    return (
      <div style={{ color: '#6b8272', fontSize: 12, paddingTop: 8 }}>
        Select a move in the tree to annotate it.
      </div>
    );
  }

  function save() {
    const otherNags = (node.nags || []).filter(n => !NAG_SET.has(n));
    const newNags = activeNag !== null ? [...otherNags, activeNag] : otherNags;
    const zenMeta = { ...(node.zenMeta || {}) };
    if (winrate !== '')     zenMeta.winrate     = parseFloat(winrate);     else delete zenMeta.winrate;
    if (drawrate !== '')    zenMeta.drawrate    = parseFloat(drawrate);    else delete zenMeta.drawrate;
    if (commonality !== '') zenMeta.commonality = parseInt(commonality, 10); else delete zenMeta.commonality;
    if (bestLine)           zenMeta.bestLine    = true;                    else delete zenMeta.bestLine;
    onUpdate(node.id, n => ({ ...n, comment, nags: newNags, zenMeta }));
  }

  const moveNum = Math.ceil(node.ply / 2);
  const isWhite = node.ply % 2 === 1;
  const moveLabel = isWhite ? `${moveNum}. ${node.san}` : `${moveNum}… ${node.san}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Move title */}
      <div style={{
        fontFamily: 'monospace', fontSize: 15, fontWeight: 700, color: '#c8a84b',
        background: '#1e3022', border: '1px solid #3d5e4a', borderRadius: 4, padding: '5px 10px',
      }}>
        {moveLabel}
      </div>

      {/* Classification icons */}
      <div>
        <FieldLabel>Classification</FieldLabel>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {CLASSIFICATIONS.map(c => (
            <div key={c.nag} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
              <ClassIcon
                {...c}
                active={activeNag === c.nag}
                onClick={() => setActiveNag(prev => prev === c.nag ? null : c.nag)}
              />
              <span style={{ fontSize: 9, color: '#6b8272', fontWeight: 600 }}>{c.label}</span>
            </div>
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
          style={{ ...inputStyle, fontFamily: 'sans-serif', resize: 'vertical' }}
        />
      </div>

      {/* Win / Draw / Loss rates */}
      <div>
        <FieldLabel>Win / Draw rates % (optional)</FieldLabel>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1 }}>
            <div style={{ color: '#5a9e3a', fontSize: 10, marginBottom: 3 }}>Win %</div>
            <input type="number" min={0} max={100} step={0.1}
              value={winrate} onChange={e => setWinrate(e.target.value)}
              placeholder="54.2" style={inputStyle} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: '#8a8a6a', fontSize: 10, marginBottom: 3 }}>Draw %</div>
            <input type="number" min={0} max={100} step={0.1}
              value={drawrate} onChange={e => setDrawrate(e.target.value)}
              placeholder="30.1" style={inputStyle} />
          </div>
        </div>
        {/* Loss is implied: 100 - win - draw */}
        {(winrate !== '' || drawrate !== '') && (
          <div style={{ color: '#ca3431', fontSize: 10, marginTop: 4 }}>
            Loss ≈ {Math.max(0, 100 - (parseFloat(winrate) || 0) - (parseFloat(drawrate) || 0)).toFixed(1)}%
          </div>
        )}
      </div>

      {/* Commonality */}
      <div>
        <FieldLabel>Commonality rank (1 = most common)</FieldLabel>
        <input type="number" min={1} value={commonality}
          onChange={e => setCommonality(e.target.value)}
          placeholder="1" style={{ ...inputStyle, width: 80 }} />
      </div>

      {/* Best line */}
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none' }}>
        <input type="checkbox" checked={bestLine} onChange={e => setBestLine(e.target.checked)}
          style={{ accentColor: '#c8a84b', width: 14, height: 14 }} />
        <span style={{ color: '#a8b89e', fontSize: 12 }}>★ Mark as best line</span>
      </label>

      <button
        onClick={save}
        style={{
          padding: '7px 0', background: '#c8a84b', color: '#1a1a0a',
          border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13,
          fontWeight: 700, width: '100%',
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
      >
        Save
      </button>
    </div>
  );
}
