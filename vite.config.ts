import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { compression } from 'vite-plugin-compression2'
import { readdirSync, statSync, unlinkSync, existsSync } from 'node:fs'
import { join } from 'node:path'

// Function to recursively delete .DS_Store files
function deleteDsStore(dir: string) {
  if (!existsSync(dir)) return
  const files = readdirSync(dir)
  files.forEach(file => {
    const fullPath = join(dir, file)
    if (statSync(fullPath).isDirectory()) {
      deleteDsStore(fullPath)
    } else if (file === '.DS_Store') {
      unlinkSync(fullPath)
    }
  })
}

// Custom plugin to exclude .DS_Store from dist
const excludeDsStore = () => ({
  name: 'exclude-ds-store',
  apply: 'build' as const,
  closeBundle: () => {
    deleteDsStore('dist')
  }
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
      VitePWA({
      registerType: 'prompt',
      injectRegister: 'auto',
      includeAssets: [
        'favicon.ico',
        'apple-touch-icon.png',
        'images/icon/*.png',
        'font/*.{woff2,ttf,otf}'
      ],
      manifest: {
        name: 'MeT Home - Developer Portfolio',
        short_name: 'MeT-Home',
        description: 'Portfolio of MeTerminator - Developer, Designer, and Tech Enthusiast',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        orientation: 'portrait',
        categories: ['portfolio', 'development', 'design'],
        icons: [
          {
            src: '/images/icon/192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/images/icon/512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: '/images/icon/512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,ttf,eot,otf,wasm,json}'], // removed webp, avif
        cleanupOutdatedCaches: true,
        skipWaiting: false,
        clientsClaim: true,
        maximumFileSizeToCacheInBytes: 100 * 1024 * 1024, // 100MB
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/music\.met6\.top:444\/.*\.mp3$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'music-audio-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 7 // 7 Days
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            // Specifically match WebP and AVIF using regex to handle potential MIME type issues
            urlPattern: /\.(?:webp|avif)(?:\?.*)?$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache-optimized',
              expiration: {
                maxEntries: 300,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 Days
              },
              cacheableResponse: {
                statuses: [0, 200]
              },
              matchOptions: {
                ignoreVary: true // Crucial for WebP/AVIF due to content negotiation
              }
            }
          },
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 Days
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: ({ request }) => request.destination === 'font',
            handler: 'CacheFirst',
            options: {
              cacheName: 'fonts-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 Year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 365 days
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: ({ request }) => request.destination === 'script' || request.destination === 'style',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'static-resources',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 Days
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      },
      devOptions: {
        enabled: true,
        type: 'module'
      }
    }),
    compression(),
    excludeDsStore()
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-three', test: /[\\/]node_modules[\\/]three[\\/]/ },
            { name: 'vendor-postprocessing', test: /[\\/]node_modules[\\/]postprocessing[\\/]/ },
            { name: 'vendor-face-api', test: /[\\/]node_modules[\\/]face-api\.js[\\/]/ },
            { name: 'vendor-gsap', test: /[\\/]node_modules[\\/]gsap[\\/]/ },
            { name: 'vendor-lyrics', test: /[\\/]node_modules[\\/]@applemusic-like-lyrics[\\/]/ },
            { name: 'vendor-fullpage', test: /[\\/]node_modules[\\/]vue-fullpage\.js[\\/]/ },
            { name: 'vendor-vue', test: /[\\/]node_modules[\\/](@vue|vue)[\\/]/ },
            { name: 'vendor-tensorflow', test: /[\\/]node_modules[\\/](@tensorflow|tfjs-[^\\/]+)[\\/]/ },
            { name: 'vendor-other', test: /[\\/]node_modules[\\/]/ },
          ],
        },
      }
    }
  },
})
