<template>
  <!-- Contacto: Instagram y correo en escalera, centrados en la pantalla -->
  <div class="contact">
    <div class="contact-lines">
      <a
        class="contact-line"
        :href="'https://www.instagram.com/' + instagram"
        target="_blank"
        rel="noopener"
      ><span class="contact-dot"></span>@{{ instagram }}</a>
      <!-- Correo: al hacer clic se copia la dirección; el punto rojo titila
           para confirmarlo, sin cambiar el texto ni el diseño -->
      <button
        type="button"
        class="contact-line contact-line--2"
        :class="{ 'is-copied': copied }"
        title="copiar correo"
        @click="copyEmail"
      >
        {{ email }}<span class="contact-dot"></span>
      </button>
    </div>
    <a
      class="contact-credit"
      href="https://gilbertosworldwideweb.com"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span>desarrollado por Gilberto</span>
      <img src="/gilberto-eyes.png" alt="" aria-hidden="true">
    </a>
  </div>
</template>

<script>
// Cuánto titila el punto rojo tras copiar el correo (debe coincidir con la
// animación contact-copied)
const COPIED_MS = 1200

export default {
  name: 'ContactInfo',
  data() {
    return {
      instagram: 'carite.films',
      email: 'caritefilms@gmail.com',
      copied: false
    }
  },
  beforeUnmount() {
    clearTimeout(this.copyTimer)
  },
  methods: {
    // Copia el correo y hace titilar el punto rojo un momento
    async copyEmail() {
      try {
        await navigator.clipboard.writeText(this.email)
      } catch (e) {
        // Navegadores sin la API del portapapeles: método antiguo
        const field = document.createElement('textarea')
        field.value = this.email
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.appendChild(field)
        field.select()
        document.execCommand('copy')
        field.remove()
      }
      // Se reinicia la animación aunque se haga clic varias veces seguidas
      this.copied = false
      await this.$nextTick()
      this.copied = true
      clearTimeout(this.copyTimer)
      this.copyTimer = setTimeout(() => { this.copied = false }, COPIED_MS)
    }
  }
}
</script>

<style>
.contact {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 24px 16px;
}

/* Dos líneas escalonadas, centradas como bloque */
.contact-lines {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 100%;
  font-family: 'Spectral', Georgia, 'Times New Roman', serif;
  font-size: clamp(12px, 1.25vw, 18px);
  line-height: 1.5;
}

.contact-line {
  position: relative;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
  color: #1a1a1a;
  text-decoration: none;
  white-space: nowrap;
  transition: opacity 0.25s ease;
}

.contact-line:hover,
.contact-line:focus-visible {
  opacity: 0.6;
}

.contact-line--2 {
  margin-left: 4em;
}

@media (max-width: 700px) {
  .contact-line--2 { margin-left: min(4em, 12vw); }
}

.contact-dot {
  display: inline-block;
  width: 0.62em;
  height: 0.62em;
  margin: 0 0.3em;
  border-radius: 50%;
  background: #e8251b;
  vertical-align: 0.02em;
}

.contact-line:first-child .contact-dot {
  margin-left: 0;
}

/* Confirmación de copiado: el punto titila tres veces, con cortes secos */
.contact-line.is-copied .contact-dot {
  animation: contact-copied 0.4s steps(1) 3;
}

.contact-credit {
  position: absolute;
  bottom: max(24px, env(safe-area-inset-bottom));
  left: 50%;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #1a1a1a;
  font-family: 'Spectral', Georgia, 'Times New Roman', serif;
  font-size: 12px;
  text-decoration: none;
  white-space: nowrap;
  transform: translateX(-50%);
}

.contact-credit img {
  display: block;
  width: 34px;
  height: 34px;
  object-fit: contain;
}

.contact-credit span {
  text-decoration: underline;
  text-underline-offset: 2px;
}

.contact-credit:hover,
.contact-credit:focus-visible {
  opacity: 0.6;
}

@keyframes contact-copied {
  50% {
    visibility: hidden;
  }
}

</style>
