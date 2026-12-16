import photos from './stillsPhotos.json'

// Números de la secuencia exportada. Estas asociaciones visuales son provisionales
// hasta disponer de las etiquetas de ImageKit para cada fotografía.
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index)
const imagesAt = numbers => numbers.map(number => photos[number - 1]).filter(Boolean)

const projects = [
  { id: 'vindicta', name: 'Vindicta Studios', year: '2026', category: 'Fashion', numbers: range(69, 97) },
  { id: 'ugly-epoque', name: 'La Ugly Epoque', year: '2025', category: 'Fashion', numbers: range(26, 32) },
  { id: 'vivaracho', name: 'Vivaracho', year: '2026', category: 'Barbershop', numbers: range(13, 17) },
  { id: 'teresa-carreno', name: 'Teresa Carreño', year: '2026', category: 'Art', numbers: range(3, 7) },
  { id: 'noraneko', name: 'Noraneko', year: '2026', category: 'Gastronomía', numbers: [98, 99] },
  { id: 'david-jose', name: 'David Jose', year: '2026', category: 'Model', numbers: range(18, 25) },
  { id: 'mila', name: 'Mila', year: '2021', category: 'Model', numbers: range(8, 12) },
  { id: 'code-caribe', name: 'Code Caribe', year: '2025', category: 'Documental', numbers: range(51, 60) },
  { id: 'dani-venz', name: 'Dani Venz', year: '2026', category: 'Music', numbers: range(61, 68) },
  { id: 'unas-diablas', name: 'Unas Diablas (Big Soto, Baskiat)', year: '2026', category: 'Music', numbers: range(33, 50) }
]

export const stillsProjects = projects.map(({ numbers, ...project }) => ({
  ...project,
  images: imagesAt(numbers)
}))

export const stillsArchive = {
  id: 'archivo',
  name: 'Archivo completo',
  year: '',
  category: '',
  images: photos
}
