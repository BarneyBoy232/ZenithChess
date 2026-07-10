import { useState } from 'react';

// Collapsible card widget. `defaultOpen` applies on mount — pass a `key`
// tied to the selected move id if you want it to re-evaluate per selection.
export default function Dropdown({ title, icon, defaultOpen = false, badge, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div style={{
      background: '#2a4030',
      border: '1px solid #3d5e4a',
      borderRadius: 6,
      overflow: 'hidden',
    }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '9px 12px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: '#f0ede5',
        }}
      >
        <span style={{
          transform: open ? 'rotate(90deg)' : 'none',
          transition: 'transform 0.15s',
          color: '#6b8272',
          fontSize: 11,
        }}>▶</span>
        {icon && <span style={{ fontSize: 14 }}>{icon}</span>}
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          {title}
        </span>
        {badge != null && (
          <span style={{
            marginLeft: 'auto',
            background: '#c8a84b',
            color: '#1a1a0a',
            fontSize: 10,
            fontWeight: 800,
            borderRadius: 10,
            padding: '1px 7px',
          }}>
            {badge}
          </span>
        )}
      </button>
      {open && (
        <div style={{ padding: '2px 12px 12px' }}>
          {children}
        </div>
      )}
    </div>
  );
}
