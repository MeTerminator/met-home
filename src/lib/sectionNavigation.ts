import { onUnmounted } from 'vue';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { menuStore } from '../store/menu';

gsap.registerPlugin(CustomEase);

export const HOME_ANCHOR = 'hero';
const ANCHORS = [HOME_ANCHOR, 'show', 'about', 'gallery', 'blog', 'music', 'contact'];

const darkSections = new Set(['about', 'blog', 'contact']);

type Section = { anchor: string };

const dispatchSectionEvent = (anchor: string, action: 'enter' | 'reset' | 'exit') => {
  window.dispatchEvent(new Event(`section:${anchor}:${action}`));
};

export function useSectionNavigation() {
  const ease = CustomEase.create('section-transition', 'M0,0 C0.52,0.01 0.16,1 1,1');
  let pendingEntry: ReturnType<typeof setTimeout> | undefined;
  let transition: gsap.core.Timeline | undefined;

  onUnmounted(() => {
    clearTimeout(pendingEntry);
    transition?.kill();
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
      dispatchSectionEvent(destination.anchor, 'reset');
      pendingEntry = setTimeout(() => dispatchSectionEvent(destination.anchor, 'enter'), 50);
    },
    onLeave(origin: Section, destination: Section, direction: string) {
      if (menuStore.state.isMenuOpen) menuStore.toggleMenu({ isMenuOpen: false });
      clearTimeout(pendingEntry);
      dispatchSectionEvent(origin.anchor, 'exit');
      document.body.classList.toggle('darkGradient', darkSections.has(destination.anchor));

      const section = document.querySelector(`#fullpage > .${destination.anchor}`);
      if (!section) return;
      const down = direction === 'down';
      const ripple = section.querySelectorAll(down ? '.rounded__div__down' : '.rounded__div__up');
      const elements = section.querySelectorAll('.anime');
      const height = window.innerWidth > 540 ? 17 : 5;

      transition?.progress(1).kill();
      transition = gsap.timeline();
      if (ripple.length) {
        transition.fromTo(ripple, { height: `${height}vh` }, { height: '0vh', duration: 1.2, ease }, 0.1);
      }
      if (elements.length) {
        transition.fromTo(elements, { y: down ? '30vh' : '-30vh' },
          { y: '0vh', duration: 1.1, stagger: down ? 0.1 : -0.08, ease }, 0.3);
      }
    },
  };
}
