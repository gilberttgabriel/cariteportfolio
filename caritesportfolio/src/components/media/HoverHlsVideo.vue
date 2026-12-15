<template>
  <video ref="video" :poster="posterUrl" muted playsinline preload="none" loop aria-hidden="true"></video>
</template>

<script>
import { muxStreamUrl, muxThumbnailUrl } from '../../utils/mux'

export default {
  name: 'HoverHlsVideo',
  props: {
    playbackId: { type: String, required: true },
    active: { type: Boolean, default: false },
    soundEnabled: { type: Boolean, default: false }
  },
  computed: {
    posterUrl() { return muxThumbnailUrl(this.playbackId) }
  },
  watch: {
    active(value) { if (value) this.start(); else this.stop() },
    soundEnabled(value) {
      const video = this.$refs.video
      if (video) video.muted = !value
    },
    playbackId() { this.stop(); if (this.active) this.start() }
  },
  beforeUnmount() { this.stop() },
  methods: {
    stop() {
      this.generation = (this.generation || 0) + 1
      if (this.hls) {
        this.hls.destroy()
        this.hls = null
      }
      const video = this.$refs.video
      if (video) {
        video.pause()
        video.muted = true
        video.removeAttribute('src')
        video.load()
      }
    },
    async start() {
      const generation = this.generation = (this.generation || 0) + 1
      const video = this.$refs.video
      video.muted = !this.soundEnabled
      const url = muxStreamUrl(this.playbackId)
      const userAgent = navigator.userAgent
      const isSafari = /Safari/.test(userAgent) && !/Chrome|Chromium|CriOS|Edg|FxiOS/.test(userAgent)
      const useNativeHls = video.canPlayType('application/vnd.apple.mpegurl') && (/iPad|iPhone|iPod/.test(userAgent) || isSafari)
      try {
        if (useNativeHls) {
          video.src = url
          await video.play()
          return
        }
        const { default: Hls } = await import('hls.js')
        if (generation !== this.generation) return
        if (!Hls.isSupported()) return
        const noRetry = (policy) => ({ default: { ...policy.default, timeoutRetry: null, errorRetry: null } })
        const hls = new Hls({
          manifestLoadPolicy: noRetry(Hls.DefaultConfig.manifestLoadPolicy),
          playlistLoadPolicy: noRetry(Hls.DefaultConfig.playlistLoadPolicy),
          fragLoadPolicy: noRetry(Hls.DefaultConfig.fragLoadPolicy)
        })
        this.hls = hls
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal && generation === this.generation) this.stop()
        })
        hls.on(Hls.Events.MEDIA_ATTACHED, () => {
          if (generation === this.generation) hls.loadSource(url)
        })
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (generation === this.generation) video.play().catch(() => this.stop())
        })
        hls.attachMedia(video)
      } catch {
        if (generation === this.generation) this.stop()
      }
    }
  }
}
</script>

<style scoped>
video { display: block; width: 100%; height: 100%; object-fit: cover; }
</style>
