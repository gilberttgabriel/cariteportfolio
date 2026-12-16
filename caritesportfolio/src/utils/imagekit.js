export const IMAGE_WIDTHS = Object.freeze([400, 800, 1200, 1600, 2560])

export const IMAGE_PRESETS = Object.freeze({
  thumbnail: Object.freeze({ width: 400, quality: 80 }),
  mobile: Object.freeze({ width: 800, quality: 85 }),
  desktop: Object.freeze({ width: 1600, quality: 90 }),
  expanded: Object.freeze({ width: 2560, quality: 95 })
})

const DEFAULT_ENDPOINT = process.env.VUE_APP_IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/ib8un7tux'
const MAX_WIDTH = 8192

function endpointUrl(endpoint) {
  if (typeof endpoint !== 'string' || !endpoint.trim()) return null
  try {
    const url = new URL(endpoint.trim())
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null
    url.pathname = url.pathname.replace(/\/+$/, '')
    return url
  } catch {
    return null
  }
}

function sourceUrl(src, endpoint) {
  if (typeof src !== 'string' || !src.trim()) return null
  const raw = src.trim()
  if (raw.startsWith('//') || /^(?!https?:)[a-z][a-z\d+.-]*:/i.test(raw)) return null

  try {
    const basePath = endpoint.pathname.replace(/\/+$/, '')
    const base = `${endpoint.origin}${basePath}/`
    const source = /^https?:\/\//i.test(raw)
      ? new URL(raw)
      : new URL(raw.replace(/^\/+/, ''), base)
    const prefix = `${basePath}/`
    if (source.protocol !== 'https:' || source.origin !== endpoint.origin || source.username || source.password) return null
    if (!source.pathname.startsWith(prefix) || source.pathname === prefix || source.pathname.endsWith('/')) return null
    source.search = ''
    source.hash = ''
    return source
  } catch {
    return null
  }
}

function validWidth(width) {
  return Number.isInteger(width) && width >= 2 && width <= MAX_WIDTH
}

function validQuality(quality) {
  return Number.isInteger(quality) && quality >= 1 && quality <= 100
}

export function isImageKitConfigured(endpoint = DEFAULT_ENDPOINT) {
  return Boolean(endpointUrl(endpoint))
}

// Una sola dimensión conserva la proporción. c-at_max impide ampliar el original.
export function imagekitUrl(src, { width = IMAGE_PRESETS.mobile.width, quality = IMAGE_PRESETS.mobile.quality, endpoint = DEFAULT_ENDPOINT } = {}) {
  if (!validWidth(width)) throw new RangeError('ImageKit width debe ser un entero entre 2 y 8192')
  if (!validQuality(quality)) throw new RangeError('ImageKit quality debe ser un entero entre 1 y 100')
  const base = endpointUrl(endpoint)
  if (!base) return ''
  const source = sourceUrl(src, base)
  if (!source) return ''
  return `${source.origin}${source.pathname}?tr=w-${width},q-${quality},c-at_max,f-auto`
}

export function imagekitSrcSet(src, { widths = IMAGE_WIDTHS, quality = IMAGE_PRESETS.mobile.quality, endpoint = DEFAULT_ENDPOINT } = {}) {
  if (!Array.isArray(widths) || widths.length < 1 || widths.length > 8 || widths.some((width) => !validWidth(width))) {
    throw new RangeError('ImageKit widths debe contener entre 1 y 8 anchos válidos')
  }
  if (!validQuality(quality)) throw new RangeError('ImageKit quality debe ser un entero entre 1 y 100')
  if (!isImageKitConfigured(endpoint)) return ''
  return [...new Set(widths)].sort((a, b) => a - b)
    .map((width) => {
      const url = imagekitUrl(src, { width, quality, endpoint })
      return url ? `${url} ${width}w` : ''
    })
    .filter(Boolean)
    .join(', ')
}
