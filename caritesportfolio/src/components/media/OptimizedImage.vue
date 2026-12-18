<template>
  <div class="optimized-image" :class="{ 'has-ratio': hasRatio, 'is-rotated': rotation !== 0 }" :style="frameStyle">
    <img
      v-if="displaySrc"
      :key="displaySrc"
      :src="displaySrc"
      :srcset="usingFallback ? undefined : generatedSrcset"
      :sizes="usingFallback ? undefined : sizes"
      :alt="alt"
      :width="hasRatio ? width : undefined"
      :height="hasRatio ? height : undefined"
      :loading="priority || !lazy ? 'eager' : 'lazy'"
      decoding="async"
      :fetchpriority="priority ? 'high' : undefined"
      :style="imageStyle"
      @error="handleError"
    >
    <span v-else class="placeholder" role="img" :aria-label="alt || 'Imagen no disponible'">
      Imagen no disponible
    </span>
  </div>
</template>

<script>
import { imagekitUrl, imagekitSrcSet, IMAGE_WIDTHS } from '../../utils/imagekit'

export default {
  name: 'OptimizedImage',
  props: {
    src: { type: String, default: '' },
    alt: { type: String, required: true },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    quality: { type: Number, default: 85 },
    sizes: { type: String, default: '(max-width: 700px) 100vw, 800px' },
    widths: { type: Array, default: () => IMAGE_WIDTHS.slice(0, 4) },
    lazy: { type: Boolean, default: true },
    priority: { type: Boolean, default: false },
    fallback: { type: String, default: '' },
    fit: { type: String, default: 'contain', validator: value => ['contain', 'cover'].includes(value) },
    rotation: { type: Number, default: 0, validator: value => [0, -90, 90].includes(value) }
  },
  data() {
    return { failed: false, fallbackFailed: false }
  },
  computed: {
    hasRatio() {
      return Number.isFinite(this.width) && this.width > 0 && Number.isFinite(this.height) && this.height > 0
    },
    frameStyle() {
      return this.hasRatio ? { aspectRatio: `${this.width} / ${this.height}` } : {}
    },
    imageStyle() {
      return {
        objectFit: this.fit,
        transform: this.rotation && this.hasRatio
          ? `rotate(${this.rotation}deg) scale(${this.height / this.width})`
          : undefined
      }
    },
    generatedSrc() {
      try {
        return imagekitUrl(this.src, { width: this.requestWidth, quality: this.quality })
      } catch {
        return ''
      }
    },
    generatedSrcset() {
      try {
        return imagekitSrcSet(this.src, { widths: this.widths, quality: this.quality })
      } catch {
        return ''
      }
    },
    requestWidth() {
      return Array.isArray(this.widths) && this.widths.length ? Math.max(...this.widths) : 800
    },
    usingFallback() {
      return (!this.generatedSrc || this.failed) && Boolean(this.fallback) && !this.fallbackFailed
    },
    displaySrc() {
      if (this.usingFallback) return this.fallback
      return this.failed ? '' : this.generatedSrc
    }
  },
  watch: {
    src: 'resetError',
    width: 'resetError',
    height: 'resetError',
    quality: 'resetError',
    fallback: 'resetError',
    widths: { handler: 'resetError', deep: true }
  },
  methods: {
    resetError() {
      this.failed = false
      this.fallbackFailed = false
    },
    handleError() {
      if (this.usingFallback) this.fallbackFailed = true
      else this.failed = true
    }
  }
}
</script>

<style scoped>
.optimized-image {
  position: relative;
  width: 100%;
}

.optimized-image img {
  display: block;
  width: 100%;
  height: auto;
}

.optimized-image.has-ratio img {
  position: absolute;
  inset: 0;
  height: 100%;
}

.optimized-image.is-rotated { overflow: hidden; }

.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 8rem;
  height: 100%;
  color: #555;
  font: inherit;
}
</style>
