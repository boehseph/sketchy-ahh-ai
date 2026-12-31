import { flushSync } from 'react-dom'
import { SLIDE_MS } from '../constants/game'

/**
 * Changes the screen, sliding the yellow pages down over the old screen or up to reveal the new one.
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

  const above = { transform: 'translateY(-100%)' }
  const options: KeyframeAnimationOptions = { duration: SLIDE_MS, easing: 'cubic-bezier(0.4, 0, 0.1, 1)', fill: 'forwards' }
  const animation = covering
    ? newPage.animate([above, { transform: 'none' }], { ...options, fill: 'none' })
    : oldPage.animate(above, options)
  animation.onfinish = () => oldPage.remove()
}
