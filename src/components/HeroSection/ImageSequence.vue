<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { gsap } from 'gsap';
import { subscribeDeviceOrientation } from '../../lib/deviceOrientation';

const props = defineProps<{
  sectionElement: HTMLElement | null;
}>();

const frameImage = ref<HTMLImageElement | null>(null);
let dispose: (() => void) | undefined;

onMounted(() => {
  const frameCount = 121;
  const state = { frame: 60 };
  let displayed = 60;
  let loading = false;
  let disposed = false;

  // Coalesce movement while an image decodes and keep the last good frame visible.
  async function render() {
    const frame = state.frame;
    if (disposed || loading || frame === displayed || !frameImage.value) return;
    loading = true;
    const image = new Image();
    image.src = `/met-hero-modal/${String(frame).padStart(3, '0')}.avif`;
    try {
      await image.decode();
      if (!disposed && frameImage.value) {
        frameImage.value.src = image.src;
        displayed = frame;
      }
    } catch {
      // A later movement can retry a missing frame.
    } finally {
      loading = false;
      if (state.frame !== frame) void render();
    }
  }

  let removeOrientation: (() => void) | undefined;
  let handleMouseMove: (event: MouseEvent) => void;

  const initEvents = () => {
    handleMouseMove = (event: MouseEvent) => {
      const section = props.sectionElement ?? document.querySelector<HTMLElement>('.section__1');
      if (!section) return;

      const bounds = section.getBoundingClientRect();
      if (
        event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom
      ) return;

      const progress = gsap.utils.clamp(0, 1, (event.clientX - bounds.left) / bounds.width);
      const nextFrame = Math.round(progress * (frameCount - 1));

      gsap.to(state, {
        frame: nextFrame,
        overwrite: true,
        snap: 'frame',
        ease: 'none',
        duration: 0.2,
        onUpdate: render,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);

    const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null) return;
      // Center the range around the device's initial orientation and map a
      // comfortable 60 degree tilt to the full image sequence.
      const mappedX = gsap.utils.clamp(0, frameCount - 1, ((event.gamma + 30) / 60) * (frameCount - 1));
      gsap.to(state, {
        frame: Math.round(mappedX),
        overwrite: true,
        snap: 'frame',
        ease: 'none',
        duration: 0.2,
        onUpdate: render,
      });
    };

    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768) {
      removeOrientation = subscribeDeviceOrientation(handleDeviceOrientation);
    }
  };

  initEvents();

  dispose = () => {
    disposed = true;
    gsap.killTweensOf(state);
    window.removeEventListener('mousemove', handleMouseMove);
    removeOrientation?.();
  };
});
onUnmounted(() => dispose?.());
</script>

<template>
  <div class="contrast-110 absolute left-0 top-0 z-10 flex h-full w-full items-center justify-center overflow-hidden">
    <img ref="frameImage" src="/met-hero-modal/060.avif" fetchpriority="high" alt="" width="1024" height="1024" id="hero-lightpass"
      class="max-w-full max-h-[85dvh] w-auto h-auto object-contain" />
  </div>
</template>
