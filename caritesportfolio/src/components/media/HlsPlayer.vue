<template>
  <div class="hls-player">
    <p v-if="!playbackId" class="message">Introduce un Playback ID público en la URL con ?playbackId=TU_ID</p>
    <template v-else>
      <div class="media">
        <video
          ref="video"
          :controls="started"
          :poster="posterUrl"
          preload="none"
          playsinline
          @error="onVideoError"
        ></video>
        <button v-if="!started" class="play" type="button" :disabled="loading" aria-label="Reproducir video" @click="start">
          {{ loading ? 'Cargando…' : '▶ Reproducir' }}
        </button>
      </div>
      <p v-if="error" class="message" role="alert">{{ error }} <button type="button" @click="reset">Reintentar</button></p>
    </template>
  </div>
</template>

<script>
import { muxStreamUrl, muxThumbnailUrl } from '../../utils/mux'

export default {
  name: 'HlsPlayer',
  props: {
    playbackId: { type: String, required: true },
    poster: { type: String, default: '' }
  },
  data() {
    return { started: false, loading: false, error: '', hls: null, generation: 0 }
  },
  computed: {
    posterUrl() {
      if (this.poster) return this.poster
      try { return this.playbackId ? muxThumbnailUrl(this.playbackId) : '' } catch { return '' }
    }
  },
  watch: {
    playbackId() { this.reset() }
  },
  beforeUnmount() { this.release() },
  methods: {
    release() {
      this.generation++
      if (this.hls) {
        this.hls.destroy()
        this.hls = null
      }
      const video = this.$refs.video
      if (video) {
        video.pause()
        video.removeAttribute('src')
        video.load()
      }
    },
    reset() {
      this.release()
      this.started = false
      this.loading = false
      this.error = ''
    },
    fail(reason) {
      this.release()
      this.started = false
      this.loading = false
      this.error = `No se pudo reproducir el video${reason ? ` (${reason})` : ''}.`
    },
    onVideoError() {
      if (this.started && !this.hls) this.fail(`error multimedia ${this.$refs.video.error?.code || 'desconocido'}`)
    },
    async start() {
      if (this.loading || this.started) return
      this.error = ''
      this.loading = true
      const generation = ++this.generation
      const video = this.$refs.video
      try {
        const url = muxStreamUrl(this.playbackId)
        const userAgent = navigator.userAgent
        const isSafari = /Safari/.test(userAgent) && !/Chrome|Chromium|CriOS|Edg|FxiOS/.test(userAgent)
        const useNativeHls = video.canPlayType('application/vnd.apple.mpegurl') && (/iPad|iPhone|iPod/.test(userAgent) || isSafari)
        if (useNativeHls) {
          video.src = url
          this.started = true
          this.loading = false
          await video.play()
        } else {
          const { default: Hls } = await import('hls.js')
          if (generation !== this.generation) return
          if (!Hls.isSupported()) throw new Error('HLS no compatible')
          const noRetry = (policy) => ({ default: { ...policy.default, timeoutRetry: null, errorRetry: null } })
          const hls = new Hls({
            manifestLoadPolicy: noRetry(Hls.DefaultConfig.manifestLoadPolicy),
            playlistLoadPolicy: noRetry(Hls.DefaultConfig.playlistLoadPolicy),
            fragLoadPolicy: noRetry(Hls.DefaultConfig.fragLoadPolicy)
          })
          this.hls = hls
          hls.on(Hls.Events.ERROR, (_, data) => {
            if (data.fatal && generation === this.generation) this.fail(data.details)
          })
          hls.attachMedia(video)
          hls.on(Hls.Events.MEDIA_ATTACHED, () => {
            if (generation === this.generation) hls.loadSource(url)
          })
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            if (generation !== this.generation) return
            this.started = true
            this.loading = false
            video.play().catch((error) => {
              if (generation === this.generation) this.fail(error.name)
            })
          })
        }
      } catch (error) {
        if (generation === this.generation) this.fail(error.message)
      }
    }
  }
}
</script>

<style scoped>
.hls-player { width: min(100%, 960px); color: white; }
.media { position: relative; width: 100%; background: #111; }
video { display: block; width: 100%; height: auto; max-height: 80vh; }
.play { position: absolute; inset: 0; width: 100%; border: 0; background: rgba(0, 0, 0, .25); color: white; font: inherit; font-size: 1.3rem; cursor: pointer; }
.play:disabled { cursor: wait; }
.message { padding: 1rem; }
.message button { margin-left: .5rem; }
</style>
