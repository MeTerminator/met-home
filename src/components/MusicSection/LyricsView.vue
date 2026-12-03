<script setup lang="ts">
import { computed, defineAsyncComponent, shallowRef } from 'vue';
import type { LyricLineMouseEvent, LyricPlayerBase } from '@applemusic-like-lyrics/core';
import { musicStore } from '../../store/music';
import '@applemusic-like-lyrics/core/style.css';

const LyricPlayer = defineAsyncComponent(() =>
    import('@applemusic-like-lyrics/vue').then(({ LyricPlayer }) => LyricPlayer)
);

const { state, seek: seekStore } = musicStore;

const playerRef = shallowRef<{ lyricPlayer?: LyricPlayerBase } | null>(null);

const lyricPlayerStyles = computed(() => ({
    '--amll-lp-font-size': '2rem',
    '--amll-lp-color': 'rgba(0, 0, 0, 0.95)',
    'font-family': 'Inter, system-ui, sans-serif',
    'font-weight': '700',
}));

// Clean lyrics data for AMLL to avoid cloning issues with Vue proxies
const amLyricsData = computed(() => {
    if (!state.lyrics || state.lyrics.length === 0) return [];
    // Deep clone to provide a "clean" non-reactive object to the library
    return JSON.parse(JSON.stringify(state.lyrics));
});

const handleLineClick = (event: LyricLineMouseEvent) => {
    const time = seekStore(event.line.getLine().startTime);
    const player = playerRef.value?.lyricPlayer;
    if (time === undefined || !player) return;

    player.resetScroll();
    // AMLL 0.2 picks the alignment index before updating its buffered lines.
    player.setCurrentTime(time, true);
    player.setCurrentTime(time, true);
    void player.calcLayout(true);
};

let touchStart: { x: number; y: number; target: Element } | null = null;

const handleTouchStart = (event: TouchEvent) => {
    if (event.touches.length !== 1 || !(event.target instanceof Element)) {
        touchStart = null;
        return;
    }
    const touch = event.touches[0];
    touchStart = { x: touch.clientX, y: touch.clientY, target: event.target };
};

const handleTouchEnd = (event: TouchEvent) => {
    if (!touchStart || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    const moved = Math.hypot(touch.clientX - touchStart.x, touch.clientY - touchStart.y);
    const { target } = touchStart;
    touchStart = null;
    if (moved > 12) return;

    // AMLL handles lyric-row activation as a click, while its custom touch
    // scrolling prevents browsers from synthesizing one after a tap.
    if (!playerRef.value?.lyricPlayer?.getElement().contains(target)) return;
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();

    // Let the last momentum frame from a preceding swipe finish before seeking.
    requestAnimationFrame(() => {
        target.dispatchEvent(new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window,
            clientX: touch.clientX,
            clientY: touch.clientY,
        }));
    });
};
</script>

<template>
    <div class="lyrics-container w-full h-[75vh] md:h-[640px] relative overflow-hidden"
        @wheel.stop @touchmove.stop @touchstart.capture="handleTouchStart" @touchend.capture="handleTouchEnd">
        <div v-if="state.isLoadingLyrics"
            class="absolute inset-0 flex items-center justify-center text-black/20 italic text-xl">
            Loading lyrics...
        </div>
        <div v-else-if="amLyricsData.length > 0" class="w-full h-full">
            <LyricPlayer ref="playerRef" :lyric-lines="amLyricsData" :current-time="state.currentTime"
                :playing="state.isPlaying" :enableSpring="true" :enableScale="true" :alignPosition="0.25"
                :enableBlur="true" :style="lyricPlayerStyles" class="am-lyric" @line-click="handleLineClick" />
        </div>
        <div v-else class="absolute inset-0 flex items-center justify-center text-black/20 italic text-xl">
            No lyrics found
        </div>
    </div>
</template>

<style scoped>
.lyrics-container {
    mask-image: linear-gradient(to bottom,
            transparent 0%,
            black 15%,
            black 85%,
            transparent 100%);
    -webkit-mask-image: linear-gradient(to bottom,
            transparent 0%,
            black 15%,
            black 85%,
            transparent 100%);
}

:deep(.am-lyric) {
    width: 100%;
    height: 100%;
    position: absolute;
    left: 0;
    top: 0;
}
</style>
