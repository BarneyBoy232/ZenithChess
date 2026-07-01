export const BOARD_THEMES = [
  {
    id: 'felt',
    label: 'Felt',
    dark:  { backgroundColor: '#6b8c3e' },
    light: { backgroundColor: '#d4ca9a' },
    board: {},
  },
  {
    id: 'wood',
    label: 'Wood',
    // Maple/walnut wood grain via layered gradients
    dark: {
      backgroundImage: [
        'repeating-linear-gradient(92deg, rgba(0,0,0,0.06) 0px, transparent 1px, transparent 3px, rgba(0,0,0,0.04) 4px)',
        'repeating-linear-gradient(178deg, rgba(0,0,0,0.05) 0px, transparent 2px, transparent 6px, rgba(0,0,0,0.03) 7px)',
        'linear-gradient(135deg, #7b4a1e 0%, #5c3210 40%, #6e4020 70%, #8a5228 100%)',
      ].join(', '),
    },
    light: {
      backgroundImage: [
        'repeating-linear-gradient(91deg, rgba(0,0,0,0.04) 0px, transparent 1px, transparent 4px, rgba(0,0,0,0.03) 5px)',
        'repeating-linear-gradient(179deg, rgba(0,0,0,0.03) 0px, transparent 2px, transparent 8px, rgba(0,0,0,0.02) 9px)',
        'linear-gradient(135deg, #c8882a 0%, #b07828 40%, #c89040 70%, #d4a050 100%)',
      ].join(', '),
    },
    board: {
      borderRadius: 2,
      boxShadow: 'inset 0 0 0 4px rgba(60,25,5,0.5)',
    },
  },
  {
    id: 'marble',
    label: 'Marble',
    dark:  { backgroundColor: '#1c1c1c' },
    light: { backgroundColor: '#f2f2f2' },
    board: {},
  },
];

export default function BoardThemeSwitcher({ current, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
      <span style={{ color: '#6b8272', fontSize: 11, fontWeight: 600 }}>BOARD</span>
      {BOARD_THEMES.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          style={{
            padding: '3px 10px',
            borderRadius: 4,
            border: current === t.id ? '2px solid #c8a84b' : '1px solid #3d5e4a',
            background: current === t.id ? 'rgba(200,168,75,0.15)' : '#2a4030',
            color: current === t.id ? '#c8a84b' : '#a8b89e',
            cursor: 'pointer',
            fontSize: 11,
            fontWeight: current === t.id ? 700 : 400,
            transition: 'all 0.1s',
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
