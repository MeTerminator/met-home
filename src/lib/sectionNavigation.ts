import { onUnmounted } from 'vue';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { menuStore } from '../store/menu';

gsap.registerPlugin(CustomEase);

export const HOME_ANCHOR = 'hero';
const ANCHORS = [HOME_ANCHOR, 'show', 'about', 'gallery', 'blog', 'music', 'contact'];

const darkSections = new Set(['about', 'blog', 'contact']);

type Section = { anchor: string; item: HTMLElement };

const dispatchSectionEvent = (anchor: string, action: 'prepare' | 'enter' | 'reset' | 'exit') => {
  window.dispatchEvent(new Event(`section:${anchor}:${action}`));
};

export function useSectionNavigation() {
  const ease = CustomEase.create('section-transition', 'M0,0 C0.52,0.01 0.16,1 1,1');
  let pendingEntry: ReturnType<typeof setTimeout> | undefined;
  let transition: gsap.core.Timeline | undefined;
  let backdrop: HTMLElement | undefined;

  function useSectionBackdrop(section: Section) {
    const background = getComputedStyle(section.item);
    backdrop = section.item.parentElement ?? undefined;
    if (backdrop) {
      // The transformed sections can expose a fraction of a pixel between them.
      backdrop.style.backgroundColor = background.backgroundColor;
      backdrop.style.backgroundImage = background.backgroundImage;
    }
    return background;
  }

  onUnmounted(() => {
    clearTimeout(pendingEntry);
    transition?.kill();
    backdrop?.style.removeProperty('background-color');
    backdrop?.style.removeProperty('background-image');
    document.body.classList.remove('darkGradient');
  });

  return {
    licenseKey: 'gplv3-license',
    autoScrolling: true,
    scrollOverflow: false,
    scrollingSpeed: 1300,
    easingcss3: 'cubic-bezier(.70,0,.30,1)',
    anchors: ANCHORS,
    recordHistory: true,
    credits: { enabled: false },
    afterLoad(origin: Section | null, destination: Section) {
      clearTimeout(pendingEntry);
      if (origin && origin.anchor !== destination.anchor) dispatchSectionEvent(origin.anchor, 'reset');

      document.body.classList.toggle('darkGradient', darkSections.has(destination.anchor));
      useSectionBackdrop(destination);
      dispatchSectionEvent(destination.anchor, 'prepare');
      dispatchSectionEvent(destination.anchor, 'reset');
      pendingEntry = setTimeout(() => dispatchSectionEvent(destination.anchor, 'enter'), 50);
    },
    onLeave(origin: Section, destination: Section, direction: string) {
      if (menuStore.state.isMenuOpen) menuStore.toggleMenu({ isMenuOpen: false });
      clearTimeout(pendingEntry);
      dispatchSectionEvent(origin.anchor, 'exit');
      dispatchSectionEvent(destination.anchor, 'prepare');
      document.body.classList.toggle('darkGradient', darkSections.has(destination.anchor));

      const section = document.querySelector(`#fullpage > .${destination.anchor}`);
      if (!section) return;
      const down = direction === 'down';
      const ripple = section.querySelector<HTMLElement>(down ? '.rounded__div__down' : '.rounded__div__up');
      const elements = section.querySelectorAll('.anime');
      const height = window.innerWidth > 540 ? 17 : 5;

      const background = useSectionBackdrop(origin);
      transition?.progress(1).kill();
      transition = gsap.timeline();
      if (ripple) {
        ripple.style.backgroundColor = background.backgroundColor;
        ripple.style.backgroundImage = background.backgroundImage;
        transition.fromTo(ripple, { height: `${height}vh` }, { height: '0vh', duration: 1.2, ease }, 0.1);
      }
      if (elements.length) {
        transition.fromTo(elements, { y: down ? '30vh' : '-30vh' },
          { y: '0vh', duration: 1.1, stagger: down ? 0.1 : -0.08, ease }, 0.3);
      }
    },
  };
}
