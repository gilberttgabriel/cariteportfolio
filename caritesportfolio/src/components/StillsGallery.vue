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
        :class="{ 'is-active': i === active, 'is-open': open === i }"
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
          <button
            type="button"
            class="stills-cover"
            :aria-expanded="open === i"
            :aria-label="'Ver ' + project.name"
            @focus="onFocus(i)"
            @blur="onBlur(i)"
            @click="toggle(i)"
          >
            <HoverHlsVideo class="stills-cover-img" :playback-id="project.playbackId" :active="i === active" :sound-enabled="soundOn === i" />
            <span class="stills-name">{{ project.name }}</span>
          </button>
          <button
            type="button"
            class="stills-sound"
            :aria-label="soundOn === i ? 'Silenciar video' : 'Activar sonido del video'"
            :aria-pressed="soundOn === i"
            @focus="onFocus(i)"
            @click="toggleSound(i)"
          >
            <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <path d="M5 12.5h5.2l6-5.2v17.4l-6.1-5.1H5z" />
              <path v-if="soundOn === i" d="M21 11.2c2.2 2.1 2.3 7.4 0 9.7m3.3-13c4 4.1 4.1 12.1-.1 16.2" />
              <path v-else d="m21 12 7 9m0-9-7 9" />
            </svg>
            <span>{{ soundOn === i ? 'silenciar' : 'sonido' }}</span>
          </button>
        </div>

        <!-- Contenido desplegable -->
        <div class="stills-content">
          <div class="stills-content-inner">
            <p class="stills-caption">{{ project.text }}</p>
          </div>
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
  }
]

const TOUCH_QUERY = '(hover: none)'

export default {
  name: 'StillsGallery',
  components: { HoverHlsVideo },
  data() {
    return { projects: PROJECTS, active: -1, hovered: -1, open: -1, soundOn: -1, firstSpace: 30 }
  },
  mounted() {
    this.touch = window.matchMedia(TOUCH_QUERY)
    this.onResize = () => {
      this.updateFirstOffset()
      this.onScroll()
    }
    window.addEventListener('resize', this.onResize)
    // La página que se desplaza es la de la sección (contenedor de arriba):
    // se escucha el scroll en fase de captura para enterarse igual
    document.addEventListener('scroll', this.onResize, { capture: true, passive: true })
    this.$nextTick(this.onResize)
  },
  beforeUnmount() {
    cancelAnimationFrame(this.frame)
    window.removeEventListener('resize', this.onResize)
    document.removeEventListener('scroll', this.onResize, { capture: true })
  },
  methods: {
    updateFirstOffset() {
      const first = this.$refs.covers && this.$refs.covers[0]
      const cover = first && first.querySelector('.stills-cover')
      if (cover) this.firstSpace = Math.max(30, Math.round((window.innerHeight - cover.getBoundingClientRect().height) / 2))
    },
    onEnter(i, event) {
      if (event.pointerType === 'touch') return
      this.hovered = i
      this.active = i
    },
    onLeave(i, event) {
      if (event.pointerType === 'touch' || this.hovered !== i) return
      this.hovered = -1
      if (this.active === i) this.active = -1
      if (this.soundOn === i) this.soundOn = -1
      if (this.touch.matches) this.onScroll()
    },
    onFocus(i) {
      if (!this.touch.matches) this.active = i
    },
    onBlur(i) {
      if (!this.touch.matches && this.hovered !== i && this.active === i) this.active = -1
    },
    toggleSound(i) {
      this.active = i
      this.soundOn = this.soundOn === i ? -1 : i
    },
    // Abre un proyecto (y cierra el que estuviera abierto)
    toggle(i) {
      this.open = this.open === i ? -1 : i
    },
    // En celular, la portada más cercana al centro de la pantalla se revela
    onScroll() {
      // En computadora no hace falta (el color va con el cursor): no se hace
      // ningún trabajo durante el scroll
      if (!this.touch.matches || this.hovered !== -1) return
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
  overflow-x: hidden;
}

/* Columna centrada y simétrica, casi de borde a borde. --w: ancho */
.stills-column {
  --w: min(1040px, calc(100vw - 2 * clamp(16px, 3vw, 48px)), 152.888vh);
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
  padding: 18px 0 10px;
  white-space: pre-line;
  font-family: 'Spectral', Georgia, 'Times New Roman', serif;
  font-size: clamp(20px, 2.4vw, 34px);
  color: #1a1a1a;
}

.stills-project {
  position: relative;
  display: grid;
  grid-template-rows: 30px auto auto 30px;
}

.stills-project:first-child {
  grid-template-rows: auto auto auto 30px;
}

/* Portada en blanco y negro. Con el cursor (o al pasar por el centro de la
   pantalla en celular) se revela a color con su nombre */
.stills-cover-wrap {
  position: relative;
}

.stills-cover {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  max-height: 86vh;
  padding: 0;
  border: 0;
  background: #000000;
  cursor: pointer;
  overflow: hidden;
}

.stills-sound {
  position: absolute;
  right: clamp(10px, 2vw, 20px);
  bottom: clamp(10px, 2vw, 20px);
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 5px;
  border: 0;
  background: transparent;
  color: #fff;
  font-family: 'Reenie Beanie', 'Bradley Hand', cursive;
  font-size: clamp(20px, 2vw, 28px);
  line-height: 1;
  text-shadow: 0 1px 3px #000, 0 0 6px #000;
  cursor: pointer;
  transform: rotate(-4deg);
}

.stills-sound svg {
  width: 28px;
  height: 28px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 1px 2px #000);
}

.stills-sound:focus-visible {
  outline: 2px dashed currentColor;
  outline-offset: 3px;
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
  position: absolute;
  pointer-events: none;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  font-family: 'Spectral', Georgia, serif;
  font-weight: 700;
  font-size: clamp(22px, 3.6vw, 56px);
  letter-spacing: 0.04em;
  color: #ffffff;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
  visibility: hidden;
}

/* Revelada: colores reales y nombre del proyecto, de golpe */
.stills-cover:hover .stills-cover-img,
.stills-project.is-active .stills-cover-img,
.stills-project.is-open .stills-cover-img {
  filter: none;
}

.stills-cover:hover .stills-name,
.stills-project.is-active .stills-name,
.stills-project.is-open .stills-name {
  visibility: visible;
}

/* Contenido desplegable: se abre hacia abajo (grid 0fr → 1fr) */
.stills-content {
  display: grid;
  min-height: 0;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.stills-project.is-open .stills-content {
  grid-template-rows: 1fr;
}

.stills-content-inner {
  overflow: hidden;
}

.stills-photos {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 4px 0;
  background: #ffffff;
}

.stills-photos img {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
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

/* Celular */
@media (max-width: 700px) {
  .stills-column {
    --w: min(94vw, 500px, 68.8vh);
  }

  .stills-cover {
    aspect-ratio: 4 / 5;
  }

  .stills-photos {
    grid-template-columns: 1fr;
  }
}
</style>
