import { Suit, type SuitName } from '@/art/suits'
import { hrefFor, type Page } from './router'

export const PAGES: { page: Page; label: string; suit: SuitName }[] = [
  { page: 'home', label: 'בית', suit: 'crown' },
  { page: 'shopping', label: 'קניות', suit: 'skewer' },
  { page: 'expenses', label: 'החזרים', suit: 'beer' },
  { page: 'gear', label: 'ציוד', suit: 'flame' },
  { page: 'rides', label: 'הסעות', suit: 'ring' },
]

/** The navigation is a hand of five cards held at the bottom edge; the active one is pulled up. */
export function Nav({ current }: { current: Page }) {
  return (
    <nav aria-label="ניווט ראשי" className="nav">
      <ul>
        {PAGES.map(({ page, label, suit }, i) => (
          <li key={page} style={{ '--i': i - 2, '--drop': Math.abs(i - 2) ** 2 } as React.CSSProperties}>
            <a href={hrefFor(page)} aria-current={current === page ? 'page' : undefined}>
              <Suit name={suit} />
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
