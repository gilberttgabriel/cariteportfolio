// Páginas internas. El router crea una ruta por cada una.
// bg: fondo de la página (opcional). img: foto de su galería.
// Opcionales para fondos que no son textura:
//   bgColor: color debajo del fondo. bgSize: 'contain' lo muestra completo
//   (por defecto cubre la pantalla). light: fondo claro.
//   videos: cinematography. photos: Stills. contact: datos de contacto.
//   manifesto: página del manifiesto.
export default [
  {
    name: 'cinematography',
    to: '/cinematography',
    // Videos con portadas que se revelan al pasar el cursor.
    bgColor: '#ffffff',
    light: true,
    videos: true,
    img: '/fotosimg.jpg'
  },
  {
    name: 'stills',
    to: '/stills',
    // Blanco puro, como la galería de referencia
    bgColor: '#ffffff',
    light: true,
    // Fotografías servidas desde ImageKit.
    photos: true,
    img: '/directimg.jpg'
  },
  {
    name: 'bio',
    to: '/bio',
    // Manifiesto: dos textos y una foto en diagonal sobre blanco
    bgColor: '#ffffff',
    light: true,
    manifesto: true,
    img: '/bioimg.jpg'
  },
  {
    name: 'contacto',
    to: '/contacto',
    // Teléfono, Instagram y correo en escalera sobre blanco
    bgColor: '#ffffff',
    light: true,
    contact: true,
    img: '/contactimg.jpg'
  }
]
