import { flushSync } from 'react-dom'
import { SLIDE_MS } from '../constants/game'

/**
 * Changes the screen, sliding red and results pages in from the right, or off to the left to reveal the new one.
 * The new screen works straight away, so fast players can click or draw during the slide.
 */
export function slide(changeScreen: () => void) {
  const currentPage = () => document.querySelector<HTMLElement>('#root > *')
  const oldPage = currentPage()
  const scrolled = window.scrollY
  flushSync(changeScreen)
  const newPage = currentPage()
  if (!oldPage || !newPage || oldPage === newPage) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

  // React is done with the old page, so show it again until the slide ends.
  const covering = newPage.matches('.word-card, .results')
  oldPage.inert = true
  oldPage.style.cssText = `position: fixed; inset: ${-scrolled}px 0 auto; z-index: ${covering ? -1 : 1}`
  document.body.append(oldPage)

  const options: KeyframeAnimationOptions = { duration: SLIDE_MS, easing: 'cubic-bezier(0.4, 0, 0.1, 1)', fill: 'forwards' }
  const animation = covering
    ? newPage.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { ...options, fill: 'none' })
    : oldPage.animate({ transform: 'translateX(-100%)' }, options)
  animation.onfinish = () => oldPage.remove()
}
