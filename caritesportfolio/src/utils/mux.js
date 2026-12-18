function validPlaybackId(playbackId) {
  const id = typeof playbackId === 'string' ? playbackId.trim() : ''
  if (!id) throw new Error('El Playback ID de Mux es obligatorio.')
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error('El Playback ID de Mux no es válido.')
  return id
}

export function muxStreamUrl(playbackId) {
  return `https://stream.mux.com/${validPlaybackId(playbackId)}.m3u8?min_resolution=2160p`
}

export function muxThumbnailUrl(playbackId) {
  return `https://image.mux.com/${validPlaybackId(playbackId)}/thumbnail.webp`
}
