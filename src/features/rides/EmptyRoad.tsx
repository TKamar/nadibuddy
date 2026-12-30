import { INK, Part } from '@/art/Part'

/** Nobody drives yet: a moonlit road with one unlicensed hedgehog. */
export function EmptyRoad() {
  return (
    <section className="rides-empty">
      <svg viewBox="0 0 400 300" aria-hidden="true">
        <circle cx="306" cy="58" r="30" fill="#FFF6E5" /><circle cx="294" cy="50" r="26" fill={INK} />
        {[[40, 40], [96, 78], [168, 30], [232, 70], [366, 110], [30, 112]].map(([x, y], i) => <path key={i} d={`M${x} ${y! - 6}v12m-6-6h12`} stroke="#FFC145" strokeWidth="2.5" strokeLinecap="round" />)}
        <path d="M0 160c60-34 110-30 160-10 60-34 150-30 240 4v26H0Z" fill="#241D42" />
        <path d="M0 176h400v124H0z" fill="#2E2850" /><path d="M0 176h400" stroke={INK} strokeWidth="6" /><path d="M0 188h400M0 288h400" stroke="#FFF6E5" strokeWidth="3" opacity=".35" />
        <path d="M-10 238h420" stroke="#FFC145" strokeWidth="7" strokeDasharray="42 30" />
        {/* sign: hedgehogs ahead */}
        <Part fill="#C9D3E6" d="M64 116h10v78H64z" /><Part fill="#FFC145" w={6} d="M69 38 116 116H22Z" />
        <path d="M50 106c0-20 30-22 36-4l5 4H50Zm2-13-4-4m11-1-2-6m11 4 1-6m8 8 4-4" fill={INK} stroke={INK} strokeWidth="4" strokeLinecap="round" />
        {/* the hedgehog, crossing with a suitcase */}
        <g className="rides-hog">
          <Part fill="#8A5A2B" d="m150 250-10-12 12 1-6-15 13 5-2-16 13 8 3-16 11 11 8-14 8 14 12-9 1 15 13-4-3 14 13 1-9 11 6 15c-22 12-72 12-83 0Z" />
          <Part fill="#F6BF95" d="M214 216c18-6 30 4 34 18 6 0 10 6 5 10-12 10-36 12-46 4-6-12-4-26 7-32Z" />
          <circle cx="232" cy="230" r="4" fill={INK} /><circle cx="254" cy="238" r="5" fill={INK} /><path d="M226 244c6 4 12 3 16-1" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M168 256v8m22-7v8m24-9v8m18-10v8" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <Part fill="#E8255B" w={4} d="M98 232h40v28H98zM110 232v-7h16v7" /><path d="M138 238l14-4" stroke={INK} strokeWidth="4" />
        </g>
      </svg>
      <h2>הכביש ריק</h2>
      <p>עבר פה קיפוד אחד, וגם הוא בלי רישיון. מי שמוציא רכב ראשון בוחר את המוזיקה.</p>
    </section>
  )
}
