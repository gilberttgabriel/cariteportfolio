import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import SectionView from './views/SectionView.vue'
import sections from './sections'
import HlsPlayer from './components/media/HlsPlayer.vue'

const TEST_PLAYBACK_ID = 'f0202t8zdZuKb0202KTWdwpoGeQ00AiM1ew02901009OsVb84iM'

// Una ruta por cada sección con página; cada una recibe su fondo como prop
const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/prueba-hls', name: 'prueba-hls', component: HlsPlayer, props: (route) => ({ playbackId: route.query.playbackId || TEST_PLAYBACK_ID }) },
  { path: '/test-images', name: 'test-images', component: () => import('./views/ImageTestView.vue') },
  { path: '/fotos', redirect: '/cinematography' },
  { path: '/direct', redirect: '/stills' },
  ...sections
    .filter((s) => s.to)
    .map((s) => ({ path: s.to, name: s.name, component: SectionView, props: { bg: s.bg, bgColor: s.bgColor, bgSize: s.bgSize, light: s.light, videos: s.videos, photos: s.photos, contact: s.contact, manifesto: s.manifesto } }))
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const siteUrl = 'https://www.caritefilms.com'
const pageMeta = {
  '/': ['Santiago Núñez — Dirección de fotografía y cine', 'Portafolio de Santiago Núñez, director de fotografía en Caracas: cinematografía, videos musicales y fotografía.'],
  '/cinematography': ['Cinematography / DoP — Santiago Núñez', 'Videos y proyectos de cinematografía de Santiago Núñez. Dirección de fotografía, edición y color.'],
  '/stills': ['Stills — Santiago Núñez', 'Fotografías y proyectos visuales de Santiago Núñez, organizados por proyecto.'],
  '/bio': ['Bio — Santiago Núñez', 'Conoce el trabajo y la mirada de Santiago Núñez, director de fotografía.'],
  '/contacto': ['Contacto — Santiago Núñez', 'Contacta a Santiago Núñez para proyectos de dirección de fotografía y producción audiovisual.']
}

router.afterEach((to) => {
  const [title, description] = pageMeta[to.path] || pageMeta['/']
  document.title = title
  const setMeta = (selector, value) => {
    const element = document.querySelector(selector)
    if (element) element.setAttribute('content', value)
  }
  setMeta('meta[name="description"]', description)
  setMeta('meta[property="og:title"]', title)
  setMeta('meta[property="og:description"]', description)
  setMeta('meta[property="og:url"]', siteUrl + to.path)
  const canonical = document.querySelector('link[rel="canonical"]')
  if (canonical) canonical.setAttribute('href', siteUrl + to.path)
})

export default router
