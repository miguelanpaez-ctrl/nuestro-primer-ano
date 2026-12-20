/* ==========================================================================
   UNA STORIA D'AMORE — CONFIGURACIÓN PERSONALIZABLE
   Edita cualquier texto, fecha o detalle aquí sin tocar el resto del código.
   ========================================================================== */

window.ANIVERSARIO_CONFIG = {
  // Cómo la llamas con cariño
  apodo: "mi niña",

  // Fecha exacta en que comenzó su historia (con zona horaria -05:00)
  fechaInicio: "2025-12-20T00:00:00-05:00",

  // OPCIONAL: Tu número de WhatsApp con código de país sin "+" (ej: "573001234567").
  // Si lo dejas vacío "", WhatsApp se abrirá con el mensaje listo para que ella elija tu chat.
  whatsappNumero: "",

  // MUY IMPORTANTE — SORPRESA DEL RESTAURANTE:
  // true  -> Al raspar la tarjeta dorada se revela "Storia D'Amore" y su subtítulo.
  // false -> Oculta el nombre del restaurante y muestra la pista secreta
  //          ("Ubicación secreta · Pista: un rinconcito de Italia 🇮🇹") hasta que lleguen.
  revelarRestaurante: true,

  // Datos oficiales de la cita de primer aniversario
  cita: {
    restaurante: "Storia D'Amore",
    subtituloRestaurante: "Una historia de amor… la nuestra",
    fechaTexto: "Domingo 20 de diciembre de 2026",
    horaTexto: "4:00 PM",
    fechaISOInicio: "2026-12-20T16:00:00-05:00",
    fechaISOFin: "2026-12-20T18:30:00-05:00",
    dressCode: "Nuestra mesa ya nos espera… solo dame la mano y disfruta esta tarde conmigo 🤎",
    pistaSecreta: "Ubicación secreta · Pista: un rinconcito de Italia 🇮🇹"
  },

  // Metadatos del título y capítulos (en español con sutiles toques italianos)
  tituloSitio: "Una Storia D'Amore — Capítulo I",
  capituloBadge: "Capítulo I · 20·12·2025 — 20·12·2026",

  // Etapa 0: Portada / Sobre sellado
  sobre: {
    pretitulo: "Una Storia D'Amore",
    titulo: "Capítulo I · 365 días contigo",
    subtitulo: "Para mi niña 🤎 · Preparé esta pequeña velada digital solo para ti.",
    contadorEtiquetaAntes: "Tiempo juntos desde el 20 de diciembre de 2025",
    contadorEtiquetaDespues: "Llevamos escribiendo nuestra historia",
    contadorEtiquetaFalta: "Cuenta regresiva para nuestro primer día juntos",
    previewTitulo: "Para mi niña 🤎",
    previewSubtitulo: "Tócame cuando estés lista para recordar nuestro año",
    indicacion: "Toca el sello de cera para abrir tu carta"
  },

  // Etapa 1: Antipasto — La Carta
  carta: {
    etiquetaCurso: "Antipasto · La Carta",
    saludo: "Mi niña hermosa,",
    fechaLinea: "20 de diciembre de 2026",
    parrafos: [
      "Parece increíble que ya haya pasado todo un año desde aquel 20 de diciembre en que decidimos caminar juntos. Cuando cierro los ojos y miro atrás, no solo veo fechas ni fotos: veo tu risa, tus mensajes que iluminan mis días y la calma tan bonita que siento cuando estoy contigo.",
      "En estos 365 días aprendí que amar no es solo celebrar los momentos perfectos, sino elegirnos cada mañana con cariño, escucharnos con paciencia, reírnos de nuestras bobadas y hacer equipo incluso cuando el día pesa un poquito más.",
      "Gracias por ser mi lugar seguro, por cuidar nuestro amor con tanta ternura y por regalarme el mejor capítulo que he vivido hasta ahora. Cada día a tu lado me confirma que volvería a elegirte mil veces.",
      "Si el Capítulo I fue así de inolvidable, no puedo esperar para escribir contigo todo lo que viene en el Año Dos. Pero antes… prepárate, porque hoy te guardé varias sorpresitas 🤎."
    ],
    firma: "Con todo mi amor, tuyo siempre 🤎",
    botonSeguir: "Seguir leyendo… 🤎",
    botonFinal: "Encender nuestro cielo ✨"
  },

  // Etapa 2: Primo — Nuestro Cielo (8 estrellas que forman un corazón)
  constelacion: {
    etiquetaCurso: "Primo · Nuestro Cielo",
    titulo: "8 estrellas de nuestro primer año",
    subtitulo: "Toca cada estrellita para iluminarla y guardar un pedacito de nuestra historia",
    mensajeInicial: "Toca cualquier estrella que titila para encender su recuerdo…",
    frases: [
      {
        titulo: "El inicio",
        texto: "Aquel 20 de diciembre empezó la historia más bonita que he escrito en mi vida."
      },
      {
        titulo: "Tu risa",
        texto: "Tu risa sigue siendo mi sonido favorito; tiene el poder de arreglarme cualquier día gris."
      },
      {
        titulo: "Nuestro equipo",
        texto: "Contigo aprendí que somos un equipo real: nos cuidamos, nos escuchamos y crecemos juntos."
      },
      {
        titulo: "Los detalles",
        texto: "Amo nuestras conversaciones largas, tus abrazos sin prisa y las pequeñas locuras que solo entendemos tú y yo."
      },
      {
        titulo: "Tu corazón",
        texto: "Admiro tu forma de querer, tu luz y la ternura con la que haces más cálido todo lo que tocas."
      },
      {
        titulo: "La calma",
        texto: "Eres mi paz en medio del ruido, mi hogar favorito y el abrazo al que siempre quiero volver."
      },
      {
        titulo: "Lo aprendido",
        texto: "Cada día de este primer año me enseñó a quererte mejor, con más paciencia y más intención."
      },
      {
        titulo: "Te elijo",
        texto: "365 días después te vuelvo a elegir hoy, mañana y en todos los capítulos que nos esperan."
      }
    ],
    botonSiguiente: "Abrir nuestra cápsula del año ✨"
  },

  // Etapa 3: Secondo — Nuestra Cápsula del Primer Año
  capsula: {
    etiquetaCurso: "Secondo · Nuestra Cápsula",
    titulo: "Un año en cuatro capítulos",
    subtitulo: "Toca cada tarjeta para descubrir un pedacito de nuestro primer año",
    cifras: [
      { valor: "1", etiqueta: "Año juntos" },
      { valor: "12", etiqueta: "Meses" },
      { valor: "52", etiqueta: "Semanas" },
      { valor: "∞", etiqueta: "Motivos" }
    ],
    capitulos: [
      {
        icono: "✨",
        etiqueta: "I · 20·12·2025",
        titulo: "El comienzo",
        mensaje: "Aquel día dijimos sí sin imaginar lo bonito que sería construir este primer año juntos. Desde entonces, cada fecha contigo tiene un brillo especial."
      },
      {
        icono: "😄",
        etiqueta: "II · 365 días",
        titulo: "Tu risa",
        mensaje: "Tu forma de reír, tus gestos y nuestras conversaciones largas siguen siendo mi parte favorita de cada semana. Nunca te imaginas cuánta luz me das."
      },
      {
        icono: "🤎",
        etiqueta: "III · Tú y yo",
        titulo: "Nuestro equipo",
        mensaje: "Aprendimos a escucharnos con paciencia, a celebrar los logros pequeños y a abrazarnos más fuerte cuando el día se pone cuesta arriba."
      },
      {
        icono: "🥂",
        etiqueta: "IV · Año II",
        titulo: "Lo que viene",
        mensaje: "Si este primer capítulo me enamoró tanto, no puedo esperar por las aventuras, los viajes y las tardes tranquilas que vamos a escribir en el Año Dos."
      }
    ],
    deseoTitulo: "Sella un deseo para nuestro Año Dos",
    deseoSubtitulo: "Escribe un sueño, un viaje o un plan que te haría feliz vivir conmigo este nuevo año (opcional):",
    deseoPlaceholder: "Ej: Ver un atardecer juntos frente al mar, cocinar pasta desde cero…",
    botonSellar: "Sellar deseo con cera 🤎",
    botonEditarDeseo: "Cambiar deseo",
    botonSiguiente: "Ir al postre especial 🌻"
  },

  // Etapa 4: Dolce — El Girasol (Embed de girasol/index.html?embed=1)
  girasol: {
    etiquetaCurso: "Dolce · El Girasol",
    titulo: "Un girasol eterno para ti",
    subtitulo: "Gíralo, admíralo con calma… y cuando estés lista, abre tu última sorpresa.",
    urlEmbed: "girasol/index.html?embed=1",
    urlStandalone: "girasol/index.html",
    botonPantallaCompleta: "Ver girasol en pantalla completa ↗",
    botonContinuar: "Abrir mi última sorpresa ✨",
    notaCarga: "Preparando tu girasol…"
  },

  // Control de acceso anti-spoiler para la Etapa 5 (Raspadito dorado)
  accesoSorpresa: {
    // Pon en `false` si alguna vez quieres desactivar el bloqueo por completo.
    activarBloqueo: true,
    // Se abre automáticamente y en silencio 10 minutos antes de la cita (domingo 20 dic 2026, 3:50 PM -05:00).
    fechaDesbloqueoISO: "2026-12-20T15:50:00-05:00",
    // Clave secreta manual: dísela cuando quieras que entre, o envíale tu link con ?abrir=2012#sorpresa
    codigoDesbloqueo: "2012",
    tituloBloqueado: "Por el momento esta página no está habilitada",
    subtituloBloqueado: "Esta página está bloqueada temporalmente. Vuelve más tarde.",
    botonMostrarClave: "Acceso con clave",
    placeholderClave: "Clave de acceso",
    botonDesbloquear: "Habilitar",
    errorClave: "Clave incorrecta.",
    botonVolver: "← Volver"
  },

  // Etapa 5: Il Gran Finale — Tarjeta Raspadito Dorado
  final: {
    etiquetaCurso: "Il Gran Finale · La Invitación",
    titulo: "Tu invitación de aniversario",
    subtituloAntes: "Raspa el dorado con tu dedo (o cursor) para descubrir el plan que preparé para ti",
    subtituloDespues: "¡Sorpresa revelada! Ya casi llegamos, mi niña 🤎",
    textoFoilPrincipal: "Raspa aquí con tu dedo ✨",
    textoFoilSecundario: "Invitación reservada · 20 · 12 · 2026",
    selloInvitacion: "INVITACIÓN OFICIAL · AÑO I",
    tituloSecreto: "Ubicación secreta",
    etiquetaFecha: "Cuándo",
    etiquetaHora: "Hora",
    etiquetaLugar: "Dónde",
    etiquetaDressCode: "Para este momento",
    notaFinal: "Ya estás aquí, preciosa como siempre, y hoy toda esta tarde es para celebrar nuestro primer año juntos 🤎.",
    botonCalendario: "Guardar en mi calendario 📅",
    botonWhatsApp: "Confirmar por WhatsApp 💬",
    botonCopiar: "Copiar mensaje 📋",
    botonRepetirRaspadito: "Volver a ver el raspadito ✨",
    botonRevelarAccesible: "Revelar invitación ahora"
  },

  // Mensajes generados para WhatsApp y calendario (.ics)
  calendario: {
    tituloRevelado: "Aniversario Año I — Storia D'Amore 🤎",
    tituloSecreto: "Aniversario Año I — Cita secreta 🤎",
    descripcionExtra: "Nuestro primer aniversario juntos. ¡Te amo, mi niña!"
  }
};
