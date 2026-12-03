/**
 * Finds the scrollable element under the gesture within the directive root.
 */
function findScrollableElement(el: HTMLElement, origin: EventTarget | null): HTMLElement | null {
  const isScrollable = (node: HTMLElement) => {
    if (node.scrollHeight <= node.clientHeight) return false;
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    return overflowY === 'auto' || overflowY === 'scroll';
  };

  let node = origin instanceof Element ? origin : el;
  while (el.contains(node)) {
    if (node instanceof HTMLElement && isScrollable(node)) return node;
    if (node === el || !node.parentElement) break;
    node = node.parentElement;
  }

  return null;
}

/**
 * Registers scroll chaining on an element.
 * When scrolling reaches the boundary (top or bottom), further scrolls propagate to fullpage.js.
 */
export function registerScrollChaining(el: HTMLElement) {
  if (typeof window === 'undefined') return () => {};

  let touchStartY = 0;
  let touchStartX = 0;
  let hasTriggeredTransition = false;
  let wasAtTop = false;
  let wasAtBottom = false;

  const handleWheel = (e: WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    const target = findScrollableElement(el, e.target);
    if (!target) return;
    const { scrollTop, scrollHeight, clientHeight } = target;

    const atBoundary = e.deltaY < 0 ? scrollTop <= 0 : scrollTop + clientHeight >= scrollHeight - 1;
    if (!atBoundary) e.stopPropagation();
  };

  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
      hasTriggeredTransition = false;

      const target = findScrollableElement(el, e.target);
      wasAtTop = !!target && target.scrollTop <= 0;
      wasAtBottom = !!target && target.scrollTop + target.clientHeight >= target.scrollHeight - 1;
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length !== 1) return;
    if (hasTriggeredTransition) {
      e.stopPropagation();
      return;
    }

    const currentY = e.touches[0].clientY;
    const currentX = e.touches[0].clientX;
    const deltaY = touchStartY - currentY; // positive = swipe up (scroll down), negative = swipe down (scroll up)
    const deltaX = touchStartX - currentX;

    // Only process vertical swipes
    if (Math.abs(deltaY) < Math.abs(deltaX)) return;

    const threshold = 40; // minimum swipe distance to trigger section switch
    if (!findScrollableElement(el, e.target)) return;

    e.stopPropagation();
    if ((deltaY > threshold && wasAtBottom) || (deltaY < -threshold && wasAtTop)) {
      const api = (window as Window & {
        fullpage_api?: { moveSectionDown(): void; moveSectionUp(): void };
      }).fullpage_api;
      if (!api) return;
      hasTriggeredTransition = true;
      if (e.cancelable) e.preventDefault();
      if (deltaY > 0) api.moveSectionDown();
      else api.moveSectionUp();
    }
  };

  el.addEventListener('wheel', handleWheel, { passive: true });
  el.addEventListener('touchstart', handleTouchStart, { passive: true });
  el.addEventListener('touchmove', handleTouchMove, { passive: false });

  return () => {
    el.removeEventListener('wheel', handleWheel);
    el.removeEventListener('touchstart', handleTouchStart);
    el.removeEventListener('touchmove', handleTouchMove);
  };
}
