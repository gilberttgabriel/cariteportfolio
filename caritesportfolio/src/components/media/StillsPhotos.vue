<template>
  <section class="stills-experience" aria-label="Stills">
    <aside class="stills-sidebar">
      <RouterLink class="stills-wordmark" to="/" aria-label="Volver al inicio">
        SANTIAGO NUÑEZ©
      </RouterLink>

      <nav class="stills-index" aria-label="Proyectos de fotografía">
        <button
          v-for="project in projects"
          :key="project.id"
          class="project-row"
          :class="{ 'is-selected': activeProjectId === project.id }"
          type="button"
          :aria-current="activeProjectId === project.id ? 'true' : undefined"
          @click="selectProject(project.id)"
        >
          <span class="project-name">{{ project.name }}</span>
          <span>{{ project.year }}</span>
          <span>{{ project.category }}</span>
        </button>
        <button
          class="project-row archive-row"
          :class="{ 'is-selected': activeProjectId === archive.id }"
          type="button"
          :aria-current="activeProjectId === archive.id ? 'true' : undefined"
          @click="selectProject(archive.id)"
        >
          <span class="project-name">{{ archive.name }}</span>
          <span>{{ archive.images.length }}</span>
          <span>Stills</span>
        </button>
      </nav>

      <span class="stills-credit">SN 2026©</span>
    </aside>

    <div ref="stage" class="stills-stage" :class="{ 'is-project': activeProject }">
      <div v-if="!activeProject" class="stills-collage" aria-label="Fotografías movibles">
        <figure
          v-for="(card, index) in covers"
          :key="card.photo.src"
          class="collage-card"
          :class="{ 'trim-border': card.trim }"
          :style="cardStyle(card, index)"
          @pointerdown="startDrag(index, $event)"
          @pointermove="moveDrag(index, $event)"
          @pointerup="endDrag(index, $event)"
          @pointercancel="endDrag(index, $event)"
          @dragstart.prevent
        >
          <OptimizedImage
            class="collage-image"
            :src="card.photo.src"
            :alt="`Fotografía del archivo, imagen ${card.number}`"
            :width="card.photo.width"
            :height="card.photo.height"
            :rotation="card.photo.rotation || 0"
            :widths="collageWidths"
            :quality="85"
            sizes="(max-width: 700px) 45vw, 27vw"
          />
        </figure>
      </div>

      <div v-else class="stills-slideshow" :aria-label="`Fotografías de ${activeProject.name}`">
        <button class="back-to-collage" type="button" aria-label="Volver al collage" @click="closeProject">×</button>
        <button
          v-if="activeProject.images.length > 1"
          class="slide-arrow slide-prev"
          type="button"
          aria-label="Fotografía anterior"
          @click="changeSlide(-1)"
        >
          &lt;
        </button>

        <div v-if="slidePhoto" class="slide-media" :class="{ 'is-portrait': slidePhoto.width < slidePhoto.height }">
          <OptimizedImage
            :key="slidePhoto.src"
            :src="slidePhoto.src"
            :alt="`${activeProject.name}, fotografía ${slideIndex + 1} de ${activeProject.images.length}`"
            :width="slidePhoto.width"
            :height="slidePhoto.height"
            :rotation="slidePhoto.rotation || 0"
            :widths="slideWidths"
            :quality="90"
            :sizes="slidePhoto.width < slidePhoto.height ? '(max-width: 700px) 65vw, 30vw' : '(max-width: 700px) 82vw, 45vw'"
          />
        </div>
        <p v-else class="unassigned-message">Fotografías pendientes de asignación a este proyecto.</p>

        <button
          v-if="activeProject.images.length > 1"
          class="slide-arrow slide-next"
          type="button"
          aria-label="Fotografía siguiente"
          @click="changeSlide(1)"
        >
          &gt;
        </button>
        <span v-if="slidePhoto" class="slide-count">{{ slideIndex + 1 }} / {{ activeProject.images.length }}</span>
      </div>
    </div>
  </section>
</template>

<script>
import OptimizedImage from './OptimizedImage.vue'
import photos from '../../data/stillsPhotos.json'
import { stillsProjects, stillsArchive } from '../../data/stillsProjects'

const COVER_LAYOUT = [
  { number: 6, x: 0, y: 0, w: 47, trim: true },
  { number: 13, x: 47, y: 0, w: 47, trim: true },
  { number: 70, x: 71, y: 0, w: 29 },
  { number: 1, x: 0, y: 29, w: 38 },
  { number: 26, x: 29, y: 29, w: 29 },
  { number: 30, x: 76, y: 42, w: 24 },
  { number: 12, x: 58, y: 29, w: 24 },
  { number: 7, x: 0, y: 71, w: 43, bottom: true, trim: true },
  { number: 99, x: 43, y: 67, w: 57, bottom: true, right: true, trim: true },
  { number: 87, x: 38, y: 56, w: 34 }
]

export default {
  name: 'StillsPhotos',
  components: { OptimizedImage },
  data() {
    return {
      projects: stillsProjects,
      archive: stillsArchive,
      covers: COVER_LAYOUT.map(card => ({ ...card, photo: photos[card.number - 1] })),
      collageWidths: [400, 800],
      slideWidths: [400, 800, 1200, 1600],
      activeProjectId: null,
      slideIndex: 0,
      stageSize: { width: 0, height: 0 },
      offsets: {},
      zIndexes: {},
      zCounter: COVER_LAYOUT.length,
      drag: null
    }
  },
  computed: {
    activeProject() {
      return this.activeProjectId === this.archive.id
        ? this.archive
        : this.projects.find(project => project.id === this.activeProjectId)
    },
    slidePhoto() {
      return this.activeProject?.images[this.slideIndex] || null
    }
  },
  mounted() {
    window.addEventListener('keydown', this.onKeydown)
    window.addEventListener('resize', this.measureStage)
    if (typeof ResizeObserver !== 'undefined') {
      this.stageObserver = new ResizeObserver(this.measureStage)
      this.stageObserver.observe(this.$refs.stage)
    }
    this.measureStage()
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.onKeydown)
    window.removeEventListener('resize', this.measureStage)
    this.stageObserver?.disconnect()
  },
  methods: {
    measureStage() {
      const stage = this.$refs.stage
      if (!stage) return
      const { width, height } = stage.getBoundingClientRect()
      this.stageSize = { width, height }
    },
    cardPixelWidth(card) {
      const { width, height } = this.stageSize
      if (!width || !height) return 0
      const requested = width * card.w / 100
      if (card.right) return Math.min(requested, height * .36 * card.photo.width / card.photo.height)
      if (card.bottom) return Math.min(requested, height * card.photo.width / card.photo.height)
      const availableHeight = height * (1 - card.y / 100)
      return Math.min(requested, availableHeight * card.photo.width / card.photo.height)
    },
    selectProject(id) {
      if (this.activeProjectId === id) return this.closeProject()
      this.activeProjectId = id
      this.slideIndex = 0
    },
    closeProject() {
      this.activeProjectId = null
      this.slideIndex = 0
    },
    changeSlide(delta) {
      const length = this.activeProject?.images.length || 0
      if (length < 2) return
      this.slideIndex = (this.slideIndex + delta + length) % length
    },
    onKeydown(event) {
      if (!this.activeProject) return
      if (event.key === 'Escape') this.closeProject()
      else if (event.key === 'ArrowLeft') this.changeSlide(-1)
      else if (event.key === 'ArrowRight') this.changeSlide(1)
      else return
      event.preventDefault()
    },
    cardStyle(card, index) {
      const offset = this.offsets[index] || { x: 0, y: 0 }
      const width = this.cardPixelWidth(card)
      return {
        left: card.right ? 'auto' : `${card.x}%`,
        right: card.right ? '0' : 'auto',
        top: card.bottom ? 'auto' : `${card.y}%`,
        bottom: card.bottom ? '0' : 'auto',
        width: width ? `${width}px` : `${card.w}%`,
        aspectRatio: `${card.photo.width} / ${card.photo.height}`,
        zIndex: this.zIndexes[index] || index + 1,
        transform: `translate(${offset.x}px, ${offset.y}px)`
      }
    },
    startDrag(index, event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      const offset = this.offsets[index] || { x: 0, y: 0 }
      this.drag = { index, pointerId: event.pointerId, x: event.clientX, y: event.clientY, offset }
      this.zCounter += 1
      this.zIndexes = { ...this.zIndexes, [index]: this.zCounter }
      event.currentTarget.setPointerCapture(event.pointerId)
      event.preventDefault()
    },
    moveDrag(index, event) {
      if (!this.drag || this.drag.index !== index || this.drag.pointerId !== event.pointerId) return
      const card = this.covers[index]
      const panel = event.currentTarget.parentElement.getBoundingClientRect()
      const width = this.cardPixelWidth(card) || panel.width * card.w / 100
      const height = width * card.photo.height / card.photo.width
      const baseX = card.right ? panel.width - width : panel.width * card.x / 100
      const baseY = card.bottom ? panel.height - height : panel.height * card.y / 100
      const keepWhole = window.innerWidth <= 700
      const x = this.drag.offset.x + event.clientX - this.drag.x
      const y = this.drag.offset.y + event.clientY - this.drag.y
      this.offsets = {
        ...this.offsets,
        [index]: {
          x: Math.max((keepWhole ? 0 : 32 - width) - baseX, Math.min(panel.width - (keepWhole ? width : 32) - baseX, x)),
          y: Math.max((keepWhole ? 0 : 32 - height) - baseY, Math.min(panel.height - (keepWhole ? height : 32) - baseY, y))
        }
      }
    },
    endDrag(index, event) {
      if (!this.drag || this.drag.index !== index || this.drag.pointerId !== event.pointerId) return
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
      this.drag = null
    }
  }
}
</script>

<style scoped>
.stills-experience {
  display: grid;
  grid-template-columns: 41% minmax(0, 1fr);
  width: 100%;
  height: 100vh;
  min-height: 540px;
  overflow: hidden;
  background: #fff;
}

.stills-sidebar {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 26px 22px 24px;
  background: #fff;
  color: #080808;
}

.stills-wordmark {
  align-self: flex-start;
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  text-decoration: none;
  font-family: 'Anton', Impact, 'Arial Narrow', sans-serif;
  font-size: clamp(30px, 4.4vw, 66px);
  line-height: 1.12;
  letter-spacing: -.035em;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}

.stills-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: auto 0;
}

.project-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 65px 78px;
  gap: 4px;
  width: 100%;
  padding: 1px 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-family: Arial, Helvetica, sans-serif;
  font-size: clamp(8px, .82vw, 11px);
  line-height: 1.18;
  text-align: left;
  cursor: pointer;
}

.project-name {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.project-row:hover .project-name,
.project-row.is-selected .project-name { color: #233cdb; }
.project-row:focus-visible,
.stills-wordmark:focus-visible,
.slide-arrow:focus-visible,
.back-to-collage:focus-visible { outline: 2px solid #233cdb; outline-offset: 3px; }
.archive-row { margin-top: 10px; }

.stills-credit {
  align-self: center;
  font: 10px Arial, Helvetica, sans-serif;
  white-space: nowrap;
}

.stills-stage {
  position: relative;
  min-width: 0;
  overflow: hidden;
  background: #2437d4;
}

.stills-stage.is-project { background: #fff; }
.stills-collage { position: absolute; inset: 0; }

.collage-card {
  position: absolute;
  margin: 0;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.collage-card:active { cursor: grabbing; }
.collage-card.trim-border { overflow: hidden; }
.collage-image { width: 100%; pointer-events: none; }
.collage-image :deep(img) { pointer-events: none; }
.collage-card.trim-border .collage-image :deep(img) { transform: scale(1.03); }

.stills-slideshow {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.slide-media {
  width: min(74%, 760px);
  max-height: 68vh;
}

.slide-media.is-portrait { width: min(47%, 420px); }
.slide-media :deep(.optimized-image) { max-height: 68vh; }

.slide-arrow {
  position: absolute;
  top: 50%;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 48px;
  height: 74px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #111;
  font: 400 30px/1 'Courier New', Courier, monospace;
  cursor: pointer;
  transform: translateY(-50%);
}

.slide-prev { left: 4%; }
.slide-next { right: 4%; }

.back-to-collage {
  position: absolute;
  top: 20px;
  right: 24px;
  z-index: 2;
  padding: 0;
  border: 0;
  background: transparent;
  color: #111;
  font: 28px Arial, sans-serif;
  cursor: pointer;
}

.slide-count {
  position: absolute;
  bottom: 20px;
  left: 50%;
  font: 11px Arial, sans-serif;
  transform: translateX(-50%);
}

.unassigned-message {
  max-width: 70%;
  color: #333;
  font: 12px Arial, sans-serif;
  text-align: center;
}

@media (max-width: 700px) {
  .stills-experience {
    display: flex;
    flex-direction: column;
    height: 100dvh;
    min-height: 0;
    overflow: hidden;
  }

  .stills-sidebar {
    box-sizing: border-box;
    flex: 0 0 clamp(215px, 43dvh, 340px);
    min-height: 0;
    padding: 14px 16px 12px;
  }
  .stills-wordmark { font-size: clamp(32px, 9vw, 54px); }
  .project-row { grid-template-columns: minmax(0, 1fr) 45px 78px; font-size: 9px; }
  .stills-credit { margin-top: 8px; }
  .stills-stage { flex: 1 1 auto; min-height: 0; }
  .stills-slideshow { box-sizing: border-box; padding: 36px 36px 28px; }
  .slide-media,
  .slide-media.is-portrait { display: flex; align-items: center; width: 100%; height: 100%; min-width: 0; min-height: 0; max-height: none; }
  .slide-media :deep(.optimized-image) { width: 100%; height: 100%; max-height: none; aspect-ratio: auto !important; }
  .slide-media :deep(img) { object-fit: contain; }
  .slide-prev { left: 1%; }
  .slide-next { right: 1%; }
  .slide-arrow { width: 32px; font-size: 26px; }
  .back-to-collage { top: 6px; right: 12px; }
  .slide-count { bottom: 8px; }
}
</style>
