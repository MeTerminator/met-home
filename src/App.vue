<script setup lang="ts">
import { onMounted } from 'vue';
import { useSectionNavigation } from './lib/sectionNavigation';
import { menuStore } from './store/menu';
import Cursor from './components/Cursor.vue';
import HeaderNavigation from './components/HeaderNavigation.vue';
import HeroSection from './components/HeroSection/HeroSection.vue';
import AboutSection from './components/AboutSection/AboutSection.vue';
import ShowSection from './components/ShowSection/ShowSection.vue';
import GallerySection from './components/GallerySection/GallerySection.vue';
import BlogSection from './components/BlogSection/BlogSection.vue';
import MusicSection from './components/MusicSection/MusicSection.vue';
import ContactSection from './components/ContactSection/ContactSection.vue';
import ReloadPrompt from './components/ReloadPrompt.vue';

const options = useSectionNavigation();

onMounted(() => {
  // 控制台输出
  const styleTitle1 = "font-size: 20px;font-weight: 600;color: rgb(244,167,89);";
  const styleTitle2 = "font-size:12px;color: rgb(244,167,89);";
  const styleContent = "color: rgb(30,152,255);";
  const title1 = "Home of MeTerminator";
  const title2 = `
  __  __   _______                  _             _             
 |  \/  | |__   __|                (_)           | |            
 | \  / | ___| | ___ _ __ _ __ ___  _ _ __   __ _| |_ ___  _ __ 
 | |\/| |/ _ \\ |/ _ \\ '__| '_ \` _ \\| | \'_ \\ / _\` | __/ _ \\| '__|
 | |  | |  __/ |  __/ |  | | | | | | | | | | (_| | || (_) | |   
 |_|  |_|\___|_|\___|_|  |_| |_| |_|_|_| |_|\__,_|\__\___/|_|   

`;
  const content = `\n\n主页: https://www.met6.top:444/\nGitHub: https://github.com/MeTerminator\nQQ Main: 3532095196\nQQ Furry: 3578235616\nEmail: 13290003080@163.com\n`;
  console.info(`%c${title1} %c${title2} %c${content}`, styleTitle1, styleTitle2, styleContent);
});

</script>

<template>
  <Cursor />
  <HeaderNavigation />
  <ReloadPrompt />

  <full-page :options="options" id="fullpage" :inert="menuStore.state.isMenuOpen">
    <HeroSection data-anchor="hero" class="hero" />
    <ShowSection data-anchor="show" class="show" />
    <AboutSection data-anchor="about" class="about" />
    <GallerySection data-anchor="gallery" class="gallery" />
    <BlogSection data-anchor="blog" class="blog" />
    <MusicSection data-anchor="music" class="music" />
    <ContactSection data-anchor="contact" class="contact" />
  </full-page>
</template>

<style>
/* Base imports for tailwind in style.css */
</style>
