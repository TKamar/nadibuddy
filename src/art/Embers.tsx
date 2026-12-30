/** Sparks drifting up from the bottom of the screen. Positions are fixed so renders stay stable. */
const sparks = Array.from({ length: 14 }, (_, i) => ({
  insetInlineStart: `${(i * 37 + 7) % 100}%`,
  animationDuration: `${7 + ((i * 13) % 8)}s`,
  animationDelay: `${-((i * 29) % 15)}s`,
  '--sway': `${((i * 53) % 90) - 45}px`,
  background: i % 3 ? '#FFC145' : '#FF5A1F',
  scale: String(0.6 + ((i * 7) % 5) / 5),
}) as React.CSSProperties)

export const Embers = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-1 overflow-hidden">
    {sparks.map((style, i) => <i key={i} className="ember" style={style} />)}
  </div>
)
