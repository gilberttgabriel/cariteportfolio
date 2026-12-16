import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import SectionView from './views/SectionView.vue'
import sections from './sections'
import HlsPlayer from './components/media/HlsPlayer.vue'

const TEST_PLAYBACK_ID = 'f0202t8zdZuKb0202KTWdwpoGeQ00AiM1ew02901009OsVb84iM'

// Una ruta por cada sección con página; cada una recibe su fondo y su foto como props
const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/prueba-hls', name: 'prueba-hls', component: HlsPlayer, props: (route) => ({ playbackId: route.query.playbackId || TEST_PLAYBACK_ID }) },
  { path: '/test-images', name: 'test-images', component: () => import('./views/ImageTestView.vue') },
  { path: '/fotos', redirect: '/cinematography' },
  { path: '/direct', redirect: '/stills' },
  ...sections
    .filter((s) => s.to)
    .map((s) => ({ path: s.to, name: s.name, component: SectionView, props: { bg: s.bg, bgColor: s.bgColor, bgSize: s.bgSize, light: s.light, img: s.img, videos: s.videos, photos: s.photos, contact: s.contact, manifesto: s.manifesto } }))
]

export default createRouter({
  history: createWebHistory(),
  routes
})
