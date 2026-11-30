const dress = 'M160 48 C146 67 131 67 119 78 C112 101 140 116 151 158 C147 195 117 218 100 248 C73 294 77 330 44 370 C93 397 163 405 223 401 C277 398 313 377 347 369 C312 332 303 286 280 249 C260 217 234 190 235 158 C244 125 271 114 269 79 C249 76 236 64 227 48 C212 96 180 99 160 48 Z'
const zero = 'M12 -32 C24 -32 28 -18 27 -3 C26 15 20 32 9 32 C-2 32 -6 20 -5 5 C-4 -13 1 -31 12 -32 Z'
const two = 'M-4 -19 C2 -35 25 -39 28 -23 C31 -8 6 12 -4 29 C8 25 15 32 29 26'
const seven = 'M-5 -25 C5 -35 22 -24 31 -31 C22 -17 9 6 6 31'
const glyphs = [
  [36, two], [76, seven], [123, zero], [160, seven],
  [208, two], [246, zero], [283, two], [323, seven],
] as const

export const pearlX = [111, 195] as const

export function Art() {
  return <svg className="art" viewBox="0 0 390 460" aria-hidden="true">
    <defs>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#9d614a"/><stop offset=".27" stopColor="#f4ca92"/>
        <stop offset=".49" stopColor="#fff0c7"/><stop offset=".61" stopColor="#b47749"/>
        <stop offset="1" stopColor="#e9bc82"/>
      </linearGradient>
      <linearGradient id="dressShade" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#f394ab" stopOpacity=".23"/><stop offset=".58" stopColor="#7b213f" stopOpacity=".12"/>
        <stop offset="1" stopColor="#140710" stopOpacity=".34"/>
      </linearGradient>
      <radialGradient id="pearl-one" cx=".32" cy=".24" r=".78">
        <stop stopColor="#fff8ec"/><stop offset=".26" stopColor="#ffe3c7"/>
        <stop offset=".67" stopColor="#c68b84"/><stop offset=".86" stopColor="#80465d"/><stop offset="1" stopColor="#dcaf9a"/>
      </radialGradient>
      <radialGradient id="pearl-two" cx=".39" cy=".25" r=".78">
        <stop stopColor="#fffdf4"/><stop offset=".29" stopColor="#fae6da"/>
        <stop offset=".63" stopColor="#bf8da0"/><stop offset=".85" stopColor="#774f66"/><stop offset="1" stopColor="#e0b9a3"/>
      </radialGradient>
      <clipPath id="dress-clip"><path d={dress}/></clipPath>
      {glyphs.map(([, shape], i) => <mask key={i} id={`ink-${i}`} x="-16" y="-45" width="60" height="92" maskUnits="userSpaceOnUse">
        <path className="pen" data-index={i} d={shape} fill="none" stroke="white" strokeWidth="10" strokeLinecap="round"/>
      </mask>)}
      <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.6"/></filter>
    </defs>
    <g className="needle-thread" fill="none" stroke="url(#gold)" strokeLinecap="round">
      <path className="loose" d="M62 399 C39 350 136 337 196 292 C265 240 92 187 153 108 C169 88 157 64 160 48" strokeWidth="1.5"/>
    </g>
    <g className="dress-sway">
      <g className="dress-fabric" clipPath="url(#dress-clip)">
        <image href={`${import.meta.env.BASE_URL}silk.webp`} x="29" y="13" width="330" height="410" preserveAspectRatio="xMidYMid slice"/>
        <path d={dress} fill="url(#dressShade)"/>
        <path d="M149 173 Q191 190 236 171 M149 180 Q192 193 237 177 M155 198 Q175 243 152 315 Q135 372 115 390 M232 192 Q215 237 235 286 T274 390 M187 200 Q195 269 168 397" fill="none" stroke="#efabb0" strokeOpacity=".27" strokeWidth="1.2"/>
      </g>
      <path className="dress-outline" d={dress} fill="none" stroke="url(#gold)" strokeWidth="1.6"/>
    </g>
    <g className="hem-extras" fill="none" stroke="url(#gold)" strokeWidth="2">
      <path d="M151 381q6 -8 11 1m40 4q8 -9 14 -1"/>
    </g>
    <g className="match" transform="translate(176 383)">
      <g className="match-zoom" transform="scale(.22)"><path d={zero} className="metal"/><path d={zero} className="engrave"/></g>
    </g>
    <g className="date">
      {[[0, 1], [2, 3], [4, 5, 6, 7]].map((group, n) => <g className="digit-group" key={n}>
        {group.map((i) => <g key={i} className={`digit-${i}${i === 2 ? "" : " written"}`} transform={`translate(${glyphs[i][0]} 230)`}>
          <g className={i === 2 ? 'zero-in-date' : ''} mask={`url(#ink-${i})`}>
            <path className="metal" d={glyphs[i][1]}/>
            <path className="engrave" d={glyphs[i][1]}/>
          </g>
        </g>)}
      </g>)}
      {pearlX.map((x, i) => <g key={x} transform={`translate(${x} 258)`}>
        <g className={`pearl pearl-${i}`}>
          <ellipse cy="3.5" rx="5.6" ry="2.7" fill="#0c040b" opacity=".7"/>
          <ellipse rx={i ? 4.8 : 4.1} ry={i ? 4.5 : 4.2} fill={`url(#pearl-${i ? 'two' : 'one'})`}/>
          <ellipse cx="-1.3" cy="-1.8" rx="1.3" ry=".72" fill="#fff9e8" opacity=".79"/>
        </g>
      </g>)}
    </g>
    <g className="spark" fill="#ffebc6"><circle r="5" filter="url(#glow)"/><circle r="1.6"/></g>
  </svg>
}
