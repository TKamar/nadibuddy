import { useId, type SVGProps } from 'react'

/** Back of every card in the deck: crossed skewer and tongs over a flame lattice. */
export function CardBack(props: SVGProps<SVGSVGElement>) {
  const id = useId()
  return (
    <svg viewBox="0 0 250 350" aria-hidden="true" preserveAspectRatio="xMidYMid slice" {...props}>
      <defs>
        <pattern id={id} width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0h34v34H0z" fill="#E8255B" />
          <path d="M0 0h34M0 0v34" stroke="#FFC145" strokeWidth="3" />
          <path d="M18 7c1 5 8 7 8 14 0 5-4 8-9 8s-8-3-8-8c0-4 2-5 3-8 1 2 2 3 3 3 0-4 1-7 3-9Z" fill="#FFF6E5" transform="rotate(-45 17 17)" />
        </pattern>
      </defs>
      <rect width="250" height="350" rx="17" fill="#FFF6E5" />
      <rect x="13" y="13" width="224" height="324" rx="9" fill={`url(#${id})`} stroke="#16132B" strokeWidth="4" />
      <circle cx="125" cy="175" r="62" fill="#FFC145" stroke="#16132B" strokeWidth="5" />
      <circle cx="125" cy="175" r="52" fill="none" stroke="#16132B" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
      <g transform="translate(83 141) scale(1.75)" fill="#16132B">
        <path fillRule="evenodd" d="M5 37 2 14c4 1 7 4 9 8 1-7 5-12 12-17 7 5 12 10 13 17 2-4 5-7 10-8l-4 23H5Zm19-7 5-5-5-7-5 7 5 5Z" />
      </g>
    </svg>
  )
}
