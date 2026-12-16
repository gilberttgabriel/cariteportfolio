<template>
  <main class="image-test">
    <h1>Prueba aislada de ImageKit</h1>
    <p v-if="!configured">Configura VUE_APP_IMAGEKIT_URL_ENDPOINT en .env.local y reinicia el servidor.</p>
    <form @submit.prevent="applyPath">
      <label for="image-path">Ruta de una foto subida a ImageKit</label>
      <input id="image-path" v-model.trim="draftPath" type="text" placeholder="carpeta/foto.jpg" autocomplete="off">
      <label for="image-preset">Tamaño de prueba</label>
      <select id="image-preset" v-model="presetName">
        <option v-for="name in presetNames" :key="name" :value="name">{{ name }}</option>
      </select>
      <label for="original-width">Ancho original (px, opcional)</label>
      <input id="original-width" v-model.number="originalWidth" type="number" min="1" step="1">
      <label for="original-height">Alto original (px, opcional)</label>
      <input id="original-height" v-model.number="originalHeight" type="number" min="1" step="1">
      <label class="inline"><input v-model="showFallback" type="checkbox"> Usar foto local si falla la carga</label>
      <button type="submit">Cargar imagen</button>
    </form>
    <p>La ruta se aplica al pulsar «Cargar imagen». Sin ruta y endpoint no se consulta ImageKit.</p>
    <p v-if="appliedPath">URL generada: <code>{{ previewUrl || 'Ruta o configuración no válida' }}</code></p>
    <section v-if="appliedPath" class="sample">
      <h2>Imagen principal</h2>
      <OptimizedImage
        :src="appliedPath"
        alt="Fotografía de prueba"
        :width="displayWidth"
        :height="displayHeight"
        :quality="preset.quality"
        :widths="candidateWidths"
        sizes="(max-width: 700px) 100vw, 80vw"
        :fallback="showFallback ? '/fotosimg-800.jpg' : ''"
        :lazy="false"
      />
    </section>
    <section v-if="appliedPath" class="sample lazy-sample">
      <h2>La misma imagen con carga diferida</h2>
      <OptimizedImage
        :src="appliedPath"
        alt="Fotografía de prueba con carga diferida"
        :width="displayWidth"
        :height="displayHeight"
        :quality="preset.quality"
        :widths="candidateWidths"
        sizes="(max-width: 700px) 100vw, 80vw"
        :fallback="showFallback ? '/fotosimg-800.jpg' : ''"
      />
    </section>
  </main>
</template>

<script>
import OptimizedImage from '../components/media/OptimizedImage.vue'
import { IMAGE_PRESETS, IMAGE_WIDTHS, imagekitUrl, isImageKitConfigured } from '../utils/imagekit'

// Foto de prueba proporcionada por el usuario; cambia esta ruta para probar otra.
const TEST_IMAGE_PATH = 'stills/R1-08660-0006.JPG'

export default {
  name: 'ImageTestView',
  components: { OptimizedImage },
  data() {
    return {
      draftPath: TEST_IMAGE_PATH,
      appliedPath: TEST_IMAGE_PATH,
      presetName: 'mobile',
      originalWidth: '',
      originalHeight: '',
      showFallback: false
    }
  },
  computed: {
    configured() { return isImageKitConfigured() },
    presetNames() { return Object.keys(IMAGE_PRESETS) },
    preset() { return IMAGE_PRESETS[this.presetName] },
    candidateWidths() { return IMAGE_WIDTHS.filter(width => width <= this.preset.width) },
    hasDimensions() {
      return Number.isInteger(this.originalWidth) && this.originalWidth > 0 &&
        Number.isInteger(this.originalHeight) && this.originalHeight > 0
    },
    displayWidth() { return this.hasDimensions ? this.originalWidth : null },
    displayHeight() { return this.hasDimensions ? this.originalHeight : null },
    previewUrl() {
      try {
        return imagekitUrl(this.appliedPath, this.preset)
      } catch {
        return ''
      }
    }
  },
  methods: {
    applyPath() { this.appliedPath = this.draftPath }
  }
}
</script>

<style scoped>
.image-test { max-width: 1000px; margin: 2rem auto; padding: 1.5rem; color: #222; background: #fff; }
.image-test form { display: grid; gap: .5rem; max-width: 30rem; }
.image-test input, .image-test select, .image-test button { font: inherit; padding: .4rem; }
.inline { display: flex; align-items: center; gap: .4rem; }
.sample { margin-top: 2rem; }
.lazy-sample { margin-top: 100vh; }
code { overflow-wrap: anywhere; }
</style>
