'use client';

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} style={{ background: '#e5b53e', border: 0, borderRadius: 10, padding: '10px 18px', fontWeight: 800, fontSize: 15, cursor: 'pointer' }}>
      Print this sheet
    </button>
  );
}
