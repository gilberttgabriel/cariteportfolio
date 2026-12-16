<template>
  <!-- Los videos conservan el formato y la apertura de las portadas de Stills. -->
  <div class="stills">
    <div class="stills-column">
      <section
        v-for="(project, i) in projects"
        :key="project.playbackId"
        ref="covers"
        :data-i="i"
        class="stills-project"
        :class="{ 'is-active': i === active }"
      >
        <!-- Espacio para ilustración, con notas a mano -->
        <div class="stills-space" :style="i === 0 ? { height: firstSpace + 'px' } : null">
          <span
            v-for="(note, n) in project.notes"
            :key="n"
            class="stills-note"
            :style="{ left: note.x + '%', top: note.y + '%', transform: `rotate(${note.r || 0}deg)` }"
          >{{ note.text }}</span>
        </div>

        <div
          class="stills-cover-wrap"
          @pointerenter="onEnter(i, $event)"
          @pointermove="onEnter(i, $event)"
          @pointerleave="onLeave(i, $event)"
        >
          <div class="stills-media">
            <div class="stills-cover">
              <HoverHlsVideo
                class="stills-cover-img"
                :playback-id="project.playbackId"
                :active="i === active"
                :sound-enabled="soundOn === i"
                @timeupdate="onProgress(i, $event)"
                @durationchange="onProgress(i, $event)"
                @loadedmetadata="onProgress(i, $event)"
                @emptied="onProgress(i, $event)"
                @play="playing[i] = true"
                @pause="playing[i] = false"
                @webkitendfullscreen="onNativeFullscreenEnd(i)"
              />
            </div>
            <div class="stills-controls" role="group" :aria-label="'Controles de ' + project.name" @focusin="onFocus(i)" @focusout="onBlur(i)">
              <button type="button" class="stills-control stills-play" :aria-label="playing[i] ? 'Pausar video' : 'Reproducir video'" :disabled="!times[i].duration" @click="togglePlayback(i)">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path v-if="playing[i]" d="M6 4h4v16H6zm8 0h4v16h-4z" />
                  <path v-else d="M6 3.5v17l14-8.5z" />
                </svg>
              </button>
              <button type="button" class="stills-control stills-skip" aria-label="Retroceder 10 segundos" :disabled="!times[i].duration" @click="seekBy(i, -10)">↶10</button>
              <input
                class="stills-seek"
                type="range"
                min="0"
                :max="times[i].duration || 1"
                step="0.1"
                :value="times[i].currentTime"
                :disabled="!times[i].duration"
                :aria-label="'Posición de ' + project.name"
                @input="seekTo(i, $event.target.value)"
              >
              <button type="button" class="stills-control stills-skip" aria-label="Adelantar 10 segundos" :disabled="!times[i].duration" @click="seekBy(i, 10)">10↷</button>
              <span class="stills-time">{{ formatTime(times[i].currentTime) }} / {{ formatTime(times[i].duration) }}</span>
              <button
                type="button"
                class="stills-sound"
                :aria-label="soundOn === i ? 'Silenciar video' : 'Activar sonido del video'"
                :aria-pressed="soundOn === i"
                @click="toggleSound(i)"
              >
                <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
                  <path d="M5 12.5h5.2l6-5.2v17.4l-6.1-5.1H5z" />
                  <path v-if="soundOn === i" d="M21 11.2c2.2 2.1 2.3 7.4 0 9.7m3.3-13c4 4.1 4.1 12.1-.1 16.2" />
                  <path v-else d="m21 12 7 9m0-9-7 9" />
                </svg>
                <span>{{ soundOn === i ? 'silenciar' : 'sonido' }}</span>
              </button>
              <button type="button" class="stills-fullscreen" :aria-label="fullscreen === i ? 'Salir de pantalla completa' : 'Pantalla completa'" :disabled="!times[i].duration" @click="openFullscreen(i)">
                <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
                  <path d="M5 12V5h7M20 5h7v7M27 20v7h-7M12 27H5v-7" />
                </svg>
              </button>
            </div>
          </div>
          <span class="stills-name">{{ project.name }}</span>
          <p class="stills-caption">{{ project.text }}</p>
        </div>
        <div class="stills-space"></div>
      </section>
    </div>
  </div>
</template>

<script>
import HoverHlsVideo from './media/HoverHlsVideo.vue'

// Añadir aquí los siguientes videos con playbackId, nombre y texto.
const PROJECTS = [
  {
    name: 'terminal - Dani Venz (Video Oficial) 2026',
    playbackId: 'uaL85Kf31yYj0202nActiyBrjC9SPMQPa82LPgV25ddDg',
    text: 'Hice:\nDirección, Dirección de Fotografía, Edit & Color',
    notes: []
  },
  {
    name: 'repartemeelpeso - Dani Venz 2026',
    playbackId: 'f0202t8zdZuKb0202KTWdwpoGeQ00AiM1ew02901009OsVb84iM',
    text: 'Hice:\nDirección, Dirección de Fotografía',
    notes: []
  },
  {
    name: 'Teaser V-11 Vindicta Studios 2026',
    playbackId: '01900pGNYFOQXD19tCBhJ57xt26rZ4B004dUo48vJuHuFs',
    text: 'Hice:\nDirección, Edit & Color',
    notes: []
  },
  {
    name: "The road to Juno's from home. Casabana & Mario Puglia 2026",
    playbackId: 'xhGndvwBu00JJDNa55b4RPaxp3HgdtdIdeVBi2jLFU5s',
    text: 'Hice:\nDirección de Fotografía, Edit & Color',
    notes: []
  },
  {
    name: 'Fashion Film Casabana 2025',
    playbackId: 'PE2ygoSoXuAdV7FSmFahUvIi3AMs8DCPSDNSTpsAN3A',
    text: 'Hice:\nCo-Dirección, Dirección de Fotografía, Edit & Color',
    notes: []
  },
  {
    name: 'Mishori - Baskiat (VISUALIZER) 2025',
    playbackId: 'jK5p5AcAr9TJfas9juupk6THL01lgtgNmZ23LfiYVA0100',
    text: 'Hice:\nDirección, Dirección de Fotografía',
    notes: []
  },
  {
    name: 'Platos Rotos - Baskiat ft Maya Endo (VISUALIZER) 2025',
    playbackId: 'JiTefLrOxS01vICRmn7n1R73J81chf7DibYnWuvBGlAQ',
    text: 'Hice:\nDirección, Dirección de Fotografía',
    notes: []
  },
  {
    name: 'vision board - Mario Puglia (Video Oficial) 2025',
    playbackId: 'ZNI02h01YyZcYfkj018ejT5LnyILks01U91LC7vi9GeJ4wI',
    text: 'Hice:\nDirección, Dirección de Fotografía, Edit & Color.',
    notes: []
  },
  {
    name: 'Emociones - Mario Puglia (Video Oficial) 2025',
    playbackId: 'EP4dAUXYYCEnkciBWFkIV901NJQOCLFOjMel4KPxDctg',
    text: 'Hice:\nCo-Dirección, Dirección de Fotografía, Edit',
    notes: []
  },
  {
    name: 'DE NUEVO - Mario Puglia ft Dromedarios Mágicos (VISUALIZER) 2025',
    playbackId: 'ha4yzswSQ1Y00eTcuOLkukPDbX97nmI3GKOR2mGsHrZY',
    text: 'Hice:\nDirección, Dirección de Fotografía, Edit & Color',
    notes: []
  }
]

const TOUCH_QUERY = '(hover: none)'

export default {
  name: 'StillsGallery',
  components: { HoverHlsVideo },
  data() {
    return {
      projects: PROJECTS,
      active: -1,
      hovered: -1,
      fullscreen: -1,
      soundOn: -1,
      firstSpace: 30,
      playing: PROJECTS.map(() => false),
      times: PROJECTS.map(() => ({ currentTime: 0, duration: 0 }))
    }
  },
  mounted() {
    this.touch = window.matchMedia(TOUCH_QUERY)
    this.onResize = () => {
      this.updateFirstOffset()
      this.onScroll()
    }
    window.addEventListener('resize', this.onResize)
    document.addEventListener('fullscreenchange', this.onFullscreenChange)
    // La página que se desplaza es la de la sección (contenedor de arriba):
    // se escucha el scroll en fase de captura para enterarse igual
    document.addEventListener('scroll', this.onResize, { capture: true, passive: true })
    this.$nextTick(this.onResize)
  },
  beforeUnmount() {
    cancelAnimationFrame(this.frame)
    window.removeEventListener('resize', this.onResize)
    document.removeEventListener('fullscreenchange', this.onFullscreenChange)
    document.removeEventListener('scroll', this.onResize, { capture: true })
  },
  methods: {
    updateFirstOffset() {
      const first = this.$refs.covers && this.$refs.covers[0]
      const content = first && first.querySelector('.stills-cover-wrap')
      const minTop = window.innerWidth <= 700 ? 30 : 24
      if (content) this.firstSpace = Math.max(minTop, Math.round((window.innerHeight - content.getBoundingClientRect().height) / 2))
    },
    onEnter(i, event) {
      if (event.pointerType === 'touch') return
      this.hovered = i
      this.active = i
    },
    onLeave(i, event) {
      if (event.pointerType === 'touch' || this.hovered !== i) return
      this.hovered = -1
      if (this.fullscreen === i) return
      if (this.active === i) this.active = -1
      if (this.soundOn === i) this.soundOn = -1
      if (this.touch.matches) this.onScroll()
    },
    onFocus(i) {
      if (!this.touch.matches) this.active = i
    },
    onBlur(i, event) {
      if (event && event.currentTarget.contains(event.relatedTarget)) return
      if (this.fullscreen === i) return
      if (!this.touch.matches && this.hovered !== i && this.active === i) this.active = -1
    },
    videoAt(i) {
      return this.$refs.covers?.[i]?.querySelector('video')
    },
    onProgress(i, event) {
      const video = event.target
      this.times[i] = {
        currentTime: Number.isFinite(video.currentTime) ? video.currentTime : 0,
        duration: Number.isFinite(video.duration) ? video.duration : 0
      }
    },
    seekTo(i, value) {
      const video = this.videoAt(i)
      if (!video || !Number.isFinite(video.duration)) return
      video.currentTime = Math.max(0, Math.min(video.duration, Number(value)))
      this.onProgress(i, { target: video })
    },
    seekBy(i, seconds) {
      const video = this.videoAt(i)
      if (video) this.seekTo(i, video.currentTime + seconds)
    },
    togglePlayback(i) {
      const video = this.videoAt(i)
      if (!video) return
      if (video.paused) video.play().catch(() => {})
      else video.pause()
    },
    formatTime(seconds) {
      const time = Number.isFinite(seconds) ? Math.floor(seconds) : 0
      return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`
    },
    async openFullscreen(i) {
      const media = this.$refs.covers?.[i]?.querySelector('.stills-media')
      const video = this.videoAt(i)
      if (!media || !video) return
      if (document.fullscreenElement === media) {
        await document.exitFullscreen()
        return
      }
      this.active = i
      this.fullscreen = i
      try {
        const nativeIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && video.webkitEnterFullscreen
        if (nativeIos) {
          video.controls = true
          video.removeAttribute('aria-hidden')
          video.webkitEnterFullscreen()
        } else if (media.requestFullscreen) await media.requestFullscreen()
        else if (video.webkitEnterFullscreen) {
          video.controls = true
          video.removeAttribute('aria-hidden')
          video.webkitEnterFullscreen()
        }
        else this.finishFullscreen()
      } catch {
        video.controls = false
        video.setAttribute('aria-hidden', 'true')
        this.finishFullscreen()
      }
    },
    onFullscreenChange() {
      const video = this.videoAt(this.fullscreen)
      if (!document.fullscreenElement && !video?.webkitDisplayingFullscreen) this.finishFullscreen()
    },
    onNativeFullscreenEnd(i) {
      const video = this.videoAt(i)
      if (video) {
        video.controls = false
        video.setAttribute('aria-hidden', 'true')
      }
      this.finishFullscreen()
    },
    finishFullscreen() {
      if (this.fullscreen === -1) return
      const video = this.videoAt(this.fullscreen)
      if (video) {
        video.controls = false
        video.setAttribute('aria-hidden', 'true')
      }
      this.fullscreen = -1
      if (this.hovered !== -1) this.active = this.hovered
      else if (this.touch.matches) {
        this.$nextTick(() => requestAnimationFrame(this.onResize))
      }
      else {
        this.active = -1
        this.soundOn = -1
      }
    },
    toggleSound(i) {
      this.active = i
      this.soundOn = this.soundOn === i ? -1 : i
    },
    // En celular, la portada más cercana al centro de la pantalla se revela
    onScroll() {
      // En computadora no hace falta (el color va con el cursor): no se hace
      // ningún trabajo durante el scroll
      if (!this.touch.matches || this.hovered !== -1 || this.fullscreen !== -1) return
      if (this.frame) return
      this.frame = requestAnimationFrame(() => {
        this.frame = null
        const middle = window.innerHeight / 2
        let best = -1
        let bestDist = Infinity
        ;(this.$refs.covers || []).forEach((el) => {
          const box = el.querySelector('.stills-cover').getBoundingClientRect()
          if (box.bottom <= 0 || box.top >= window.innerHeight) return
          const dist = Math.abs(box.top + box.height / 2 - middle)
          if (dist < bestDist) {
            bestDist = dist
            best = Number(el.dataset.i)
          }
        })
        if (this.active !== best) this.soundOn = -1
        this.active = best
      })
    }
  }
}
</script>

<style>
/* Se desplaza junto con la página de la sección (SectionView) */
.stills {
  position: relative;
  overflow-x: clip;
}

/* Columna centrada y simétrica, casi de borde a borde. --w: ancho */
.stills-column {
  --w: min(calc(100vw - 2 * clamp(16px, 3vw, 48px)), calc(225vh - 168.75px));
  width: var(--w);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
}

/* Espacios iguales arriba y abajo de cada cuadro. */
.stills-space {
  position: relative;
  min-height: 30px;
}

.stills-caption {
  margin: 0;
  padding: 0 0 0 16px;
  white-space: pre-line;
  font-family: 'Spectral', Georgia, 'Times New Roman', serif;
  font-size: clamp(12px, 0.9vw, 16px);
  line-height: 1;
  text-align: left;
  color: #1a1a1a;
}

.stills-project {
  position: relative;
  display: grid;
  grid-template-rows: 30px auto 30px;
}

.stills-project:first-child {
  grid-template-rows: auto auto 30px;
}

.stills-project:first-child .stills-space:first-child {
  min-height: 24px;
}

/* Portada en blanco y negro. Con el cursor (o al pasar por el centro de la
   pantalla en celular) se revela a color. */
.stills-cover-wrap {
  position: relative;
}

.stills-media {
  position: relative;
}

.stills-cover {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 2.25 / 1;
  max-height: calc(100vh - 75px);
  padding: 0;
  border: 0;
  background: #000000;
  overflow: hidden;
}

.stills-controls {
  position: absolute;
  left: clamp(8px, 1.5vw, 18px);
  right: clamp(8px, 1.5vw, 18px);
  bottom: clamp(8px, 1.5vw, 18px);
  z-index: 2;
  display: flex;
  align-items: center;
  gap: clamp(3px, 0.8vw, 10px);
  padding: 4px 6px;
  background: transparent;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
}

.stills-project.is-active .stills-controls,
.stills-controls:focus-within,
.stills-media:fullscreen .stills-controls {
  opacity: 1;
  pointer-events: auto;
}

.stills-controls button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  min-width: 28px;
  min-height: 28px;
  padding: 0 2px;
  border: 0;
  background: transparent;
  color: #fff;
  font-family: 'Reenie Beanie', 'Bradley Hand', cursive;
  font-size: clamp(20px, 2vw, 26px);
  line-height: 1;
  text-shadow: 0 1px 3px #000, 0 0 6px #000;
  cursor: pointer;
}

.stills-controls .stills-control {
  display: none;
}

.stills-play svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}

.stills-media:fullscreen .stills-controls {
  background: rgba(0, 0, 0, 0.38);
}

.stills-media:fullscreen .stills-controls .stills-control {
  display: inline-flex;
}

.stills-controls button:disabled {
  opacity: 0.5;
  cursor: default;
}

.stills-controls button:focus-visible,
.stills-seek:focus-visible {
  outline: 2px dashed #fff;
  outline-offset: 2px;
}

.stills-skip {
  white-space: nowrap;
}

.stills-seek {
  display: none;
  flex: 1 1 auto;
  min-width: 36px;
  margin: 0;
  accent-color: #fff;
  cursor: pointer;
}

.stills-media:fullscreen .stills-seek {
  display: block;
}

.stills-seek:disabled {
  opacity: 0.5;
  cursor: default;
}

.stills-time {
  display: none;
  color: #fff;
  font-family: 'Spectral', Georgia, serif;
  font-size: 12px;
  white-space: nowrap;
  text-shadow: 0 1px 3px #000;
}

.stills-media:fullscreen .stills-time {
  display: inline;
}

.stills-sound {
  gap: 3px;
  margin-left: auto;
  transform: rotate(-4deg);
}

.stills-sound svg,
.stills-fullscreen svg {
  width: 28px;
  height: 28px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 1px 2px #000);
}

.stills-media:fullscreen {
  width: 100vw;
  height: 100vh;
  background: #000;
}

.stills-media:fullscreen .stills-cover {
  height: 100%;
  max-height: none;
  aspect-ratio: auto;
}

.stills-media:fullscreen .stills-cover-img {
  object-fit: contain;
}

.stills-cover-img {
  position: absolute;
  inset: 0;
  pointer-events: none;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: grayscale(1);
}

.stills-name {
  display: block;
  pointer-events: none;
  margin-top: clamp(10px, 1.4vw, 18px);
  padding-left: 16px;
  font-family: 'Spectral', Georgia, 'Times New Roman', serif;
  font-weight: 400;
  font-size: clamp(12px, 0.9vw, 16px);
  line-height: 1;
  letter-spacing: 0.025em;
  text-align: left;
  text-transform: uppercase;
  color: #1a1a1a;
}

/* El video recupera sus colores al activarse. */
.stills-cover:hover .stills-cover-img,
.stills-project.is-active .stills-cover-img {
  filter: none;
}

/* Textos a mano regados por la página */
.stills-note {
  position: absolute;
  pointer-events: none;
  white-space: nowrap;
  font-family: 'Reenie Beanie', 'Bradley Hand', 'Segoe Script', cursive;
  font-size: clamp(20px, 2.6vw, 38px);
  line-height: 1;
  color: #2a2a2a;
  opacity: 0.85;
}

@media (min-width: 701px) {
  .stills-controls {
    background: rgba(0, 0, 0, 0.38);
  }

  .stills-controls .stills-skip {
    display: inline-flex;
  }

  .stills-controls .stills-play {
    display: inline-flex;
  }

  .stills-seek {
    display: block;
  }

  .stills-time {
    display: inline;
  }
}

/* Celular */
@media (max-width: 700px) {
  /* Safari puede retener los gestos sobre el video tras salir del reproductor nativo. */
  .stills-cover::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
  }

  .stills-column {
    --w: 100vw;
  }

  .stills-project:first-child .stills-space:first-child {
    min-height: 30px;
  }

  .stills-cover {
    aspect-ratio: 3 / 5;
    max-height: calc(100vh - 120px);
  }

  .stills-name,
  .stills-caption {
    font-size: 13px;
    line-height: 1;
  }

  .stills-media:fullscreen .stills-time,
  .stills-sound span {
    display: none;
  }
}
</style>
