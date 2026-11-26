/* ==========================================================================
   CLUBSTUDIOGALI - Funcionalidad
   Índice:
   1. Configuración
   2. Formulario de turno -> WhatsApp
   3. Animación al hacer scroll
   4. Inicio
   ========================================================================== */

// Todo va dentro de una función que se ejecuta sola (IIFE).
// Así las variables no quedan "sueltas" en toda la página y no chocan con otros scripts.
(() => {
  "use strict"; // modo estricto: el navegador avisa de errores comunes


  /* ========================================================================
     1. CONFIGURACIÓN (lo único que se cambia por cliente)
     ======================================================================== */
  const CONFIG = {
    // Código de país + código de área + número. Sin "+", sin espacios, sin 0 ni 15.
    // Ejemplo (Buenos Aires): 54 9 11 12345678 -> "5491112345678"
    whatsappNumber: "5491127267607",
  };

  const isValidNumber = (number) => /^\d{10,15}$/.test(number);

  const buildWhatsAppUrl = (text) =>
    `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;


  /* ========================================================================
     2. FORMULARIO DE TURNO -> WHATSAPP
     ======================================================================== */
  function initBookingForm() {
    const form = document.getElementById("form-turno");
    if (!form) return; // si el formulario no existe, no hacemos nada

    const nameInput = form.elements["nombre"];

    // Si la clienta corrige el nombre, se borra el mensaje de error anterior
    nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));

    form.addEventListener("submit", (event) => {
      event.preventDefault(); // evita que el navegador recargue la página

      const nombre = nameInput.value.trim();
      const servicio = form.elements["servicio"].value;
      const mensaje = form.elements["mensaje"].value.trim();

      // "required" acepta un nombre con solo espacios; acá lo controlamos
      if (!nombre) {
        nameInput.setCustomValidity("Escribí tu nombre.");
        nameInput.reportValidity();
        return;
      }

      if (!isValidNumber(CONFIG.whatsappNumber)) {
        console.error("Falta configurar CONFIG.whatsappNumber en js/main.js");
        return;
      }

      // Armamos el mensaje línea por línea
      const lineas = [
        `Hola! Soy ${nombre}.`,
        `Quiero reservar un turno para: ${servicio}.`,
      ];
      if (mensaje) {
        lineas.push(`Mensaje: ${mensaje}`);
      }

      // "noopener" por seguridad: la pestaña nueva no puede controlar la nuestra
      window.open(buildWhatsAppUrl(lineas.join("\n")), "_blank", "noopener");

      form.reset();
    });
  }


  /* ========================================================================
     3. ANIMACIÓN AL HACER SCROLL
     ======================================================================== */
  function initRevealOnScroll() {
    // Si la persona prefiere menos movimiento, o el navegador es muy viejo,
    // no animamos nada y todo queda visible como siempre.
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

    const targets = document.querySelectorAll(
  ".section h2, .card, .service-card, .gallery figure, .steps li, .faq details, .contact-info, .form"
);

    // El observador avisa cuando un elemento entra en pantalla
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target); // ya apareció: dejamos de vigilarlo
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((element) => {
      // Escalonado: cada hermano aparece 100 ms después del anterior (máximo 4)
      const posicion = Array.from(element.parentElement.children).indexOf(element);
      element.style.setProperty("--reveal-delay", `${Math.min(posicion, 4) * 100}ms`);

      element.classList.add("reveal");
      observer.observe(element);
    });
  }


  /* ========================================================================
     4. INICIO
     (el script tiene "defer": cuando se ejecuta, el HTML ya está cargado)
     ======================================================================== */
  initBookingForm();
  initRevealOnScroll();
})();