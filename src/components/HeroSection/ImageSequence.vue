<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { gsap } from 'gsap';
import { subscribeDeviceOrientation } from '../../lib/deviceOrientation';

const props = defineProps<{
  sectionElement: HTMLElement | null;
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const context = canvas.getContext('2d');

  const frameCount = 121;
  const currentFrame = (index: number) => `/met-hero-modal/${index.toString().padStart(3, '0')}.avif`;

  const images: HTMLImageElement[] = [];
  const state = { frame: 60 };

  for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.onload = () => {
      if (i === state.frame) render();
    };
    img.src = currentFrame(i);
    images.push(img);
  }

  function render() {
    if (!context || !canvas) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(images[state.frame], 0, 0);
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

  onUnmounted(() => {
    gsap.killTweensOf(state);
    window.removeEventListener('mousemove', handleMouseMove);
    removeOrientation?.();
  });
});
</script>

<template>
  <div class="contrast-110 absolute left-0 top-0 z-10 flex h-full w-full items-center justify-center overflow-hidden">
    <canvas ref="canvasRef" width="1024" height="1024" id="hero-lightpass"
      class="max-w-full max-h-[85dvh] w-auto h-auto object-contain"></canvas>
  </div>
</template>
