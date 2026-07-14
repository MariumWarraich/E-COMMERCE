// Signature element: an auto-rotating CSS 3D cube introducing the four
// flagship categories. Pauses on hover/focus and respects reduced-motion.
export default function Hero3D() {
  const faces = [
    { label: 'Audio', cls: 'cube-face--front', bg: '#1F6F54' },
    { label: 'Wearables', cls: 'cube-face--right', bg: '#154D3A' },
    { label: 'Home & Living', cls: 'cube-face--back', bg: '#FF6B4A' },
    { label: 'Desk & Office', cls: 'cube-face--left', bg: '#14171A' },
  ]
  return (
    <div className="cube-scene w-[220px] h-[220px] mx-auto" tabIndex={0} aria-label="Rotating category showcase">
      <div className="cube">
        {faces.map((f) => (
          <div key={f.label} className={`cube-face ${f.cls}`} style={{ background: f.bg }}>
            {f.label}
          </div>
        ))}
      </div>
    </div>
  )
}
