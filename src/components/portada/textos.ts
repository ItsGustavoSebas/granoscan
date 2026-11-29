/**
 * Los textos de la landing, uno por idioma. El tipo obliga a que cada idioma
 * tenga todos: si falta una frase, no compila.
 *
 * El español es la referencia. Portugués, inglés y alemán están completos.
 * Quechua, aymara y guaraní son BORRADORES hechos sin un hablante nativo, con el
 * mismo vocabulario que la app (`src/i18n.tsx`): hay que revisarlos antes de
 * mostrárselos a un cliente. La landing lo avisa mientras uno de ellos está
 * elegido. Los nombres propios (GranoScan, Soyi, BoopFace, QR) no se traducen.
 */
import { useIdioma, type Idioma } from "@/i18n"
import type { ClaseDeGrano } from "@/components/portada/datos"

interface Paso {
  titulo: string
  detalle: string
}

interface Cosa {
  titulo: string
  /** Lo que se hacía a mano antes: el nombre de la tarea. */
  antes: string
  detalle: string
}

export interface TextosPortada {
  /** El título de la pestaña del navegador. */
  tituloPagina: string
  borrador: string | null
  anclas: { comoFunciona: string; queIncluye: string; preguntas: string; entrar: string }
  pedirDemo: string
  pedirDemoCorto: string
  menu: string
  entrada: {
    /** Lo que va antes de Soyi en el titular. Puede ir vacío. */
    antes: string
    despues: string
    clave: string
    bajada: string
    verComo: string
  }
  demo: { asi: string; pasos: [Paso, Paso, Paso] }
  porQue: {
    titulo: string
    clave: string
    bajadaAntes: string
    resaltado: string
    bajadaDespues: string
    lineas: [string, string, string]
    fotoMuestra: string
    boleta: string
    aceptada: string
    descuento: string
  }
  incluye: {
    titulo: string
    clave: string
    resumen: string
    etiqueta: string
    asiLoHace: string
    asiSeVe: string
    cosas: [Cosa, Cosa, Cosa, Cosa, Cosa, Cosa]
  }
  preguntas: { titulo: string; items: { p: string; r: string }[] }
  cierre: {
    linea1: string
    linea2: string
    clave: string
    prueba: string
    lugar: string
    descargo: string
  }
  video: {
    etiqueta: string
    ver: string
    pausar: string
    quitarSonido: string
    activarSonido: string
    asi: string
  }
  pantallas: {
    fotoDe: string
    centra: string
    resultado: string
    sano: string
    granos: string
    resumen: string
    descuentoCarga: string
    segunTabla: string
    granoSano: string
    humedad: string
    netas: string
    emitir: string
    boleta: string
    aceptada: string
    sanoMayus: string
    descuento: string
    escanea: string
    compartir: string
    nueva: string
    hoy: string
    recepciones: string
    observada: string
    revisar: string
    fotoMuestra: string
    fechaHora: string
    recibio: string
    granosContados: string
    punto: string
    verificada: string
    productor: string
    recibidor: string
    fecha: string
  }
  clases: Record<ClaseDeGrano, string>
}

const BORRADOR = "Traducción en borrador: falta la revisión de un hablante."

const es: TextosPortada = {
  tituloPagina: "GranoScan: la calidad de la soya, medida con una foto",
  borrador: null,
  anclas: { comoFunciona: "Cómo funciona", queIncluye: "Qué incluye", preguntas: "Preguntas", entrar: "Entrar" },
  pedirDemo: "Pedir una demo",
  pedirDemoCorto: "Pedir demo",
  menu: "Menú",
  entrada: {
    antes: "Tu",
    despues: "recepción de soya, medida",
    clave: "con una foto.",
    bajada:
      "El recibidor fotografía la muestra y GranoScan cuenta el grano sano, quebrado, dañado, verde y la impureza. Con el descuento, la boleta y su respaldo.",
    verComo: "Ver cómo funciona",
  },
  demo: {
    asi: "Así funciona",
    pasos: [
      { titulo: "La foto", detalle: "La muestra, extendida en la bandeja." },
      { titulo: "El conteo", detalle: "Cada grano marcado por su clase." },
      { titulo: "La boleta", detalle: "Con la foto, el descuento y su QR." },
    ],
  },
  porQue: {
    titulo: "El mismo criterio en",
    clave: "todos los turnos.",
    bajadaAntes:
      "Hoy el descuento depende del ojo de quien recibe, y no queda nada que lo respalde. Con GranoScan, cada recepción se mide igual y deja",
    resaltado: "foto, conteo, fecha y hora",
    bajadaDespues: ".",
    lineas: [
      "Auditas a tu personal con la foto de cada muestra.",
      "Respondes un reclamo con la boleta, no de memoria.",
      "Ves la calidad por proveedor y por recibidor.",
    ],
    fotoMuestra: "Foto de la muestra",
    boleta: "Boleta",
    aceptada: "Aceptada",
    descuento: "Descuento",
  },
  incluye: {
    titulo: "Lo que hoy se hace a ojo,",
    clave: "queda con foto.",
    resumen:
      "Mirar la muestra, contar granos, sacar el descuento, llenar la boleta, pasar todo a la planilla y discutir en la fila.",
    etiqueta: "Qué incluye",
    asiLoHace: "así lo hace GranoScan",
    asiSeVe: "así se ve en GranoScan",
    cosas: [
      {
        titulo: "Captura guiada",
        antes: "Mirar la muestra a ojo",
        detalle:
          "Ya no se estima a ojo: se extiende la muestra en la bandeja y la app guía las 2 o 3 fotos, con el marco y la escala.",
      },
      {
        titulo: "Conteo por clase",
        antes: "Contar granos a mano",
        detalle:
          "Ya no se cuenta a mano: cada grano se separa y se clasifica en sano, quebrado, dañado, verde o impureza, en el mismo teléfono y sin internet.",
      },
      {
        titulo: "Descuento",
        antes: "Sacar el descuento",
        detalle:
          "Ya no depende de quién recibe: el descuento sale de la tabla de tu acopio, con el mismo criterio en todos los turnos.",
      },
      {
        titulo: "Boleta con QR",
        antes: "Llenar la boleta de papel",
        detalle:
          "Ya no queda solo un número anotado: el productor recibe una boleta con la foto y el detalle, y la abre con el QR sin instalar nada.",
      },
      {
        titulo: "Panel del acopio",
        antes: "Pasar todo a la planilla",
        detalle:
          "Ya no se pasa nada a la planilla: las recepciones del día llegan al panel, por proveedor y por recibidor.",
      },
      {
        titulo: "Respaldo",
        antes: "Discutir en la fila",
        detalle:
          "Ya no se discute de memoria: cada descuento queda con foto, conteo, fecha y hora. Ante un reclamo, se muestra.",
      },
    ],
  },
  preguntas: {
    titulo: "Lo que pregunta primero un jefe de acopio.",
    items: [
      {
        p: "¿Reemplaza al laboratorio?",
        r: "No. GranoScan reemplaza la inspección visual de la muestra, no el calado ni la medición de humedad. No es un instrumento certificado: le da a tu recepción un mismo criterio y un respaldo con foto.",
      },
      {
        p: "¿Necesita internet en la playa de recepción?",
        r: "No. El análisis corre en el mismo teléfono, también en modo avión. Las recepciones se envían al panel cuando vuelve la señal.",
      },
      {
        p: "¿Hay que instalar algo?",
        r: "No hace falta una tienda de aplicaciones. GranoScan se abre desde un enlace y se instala desde el navegador del celular.",
      },
      {
        p: "¿Qué granos clasifica?",
        r: "Por ahora, soya, en cinco clases: sano, quebrado, dañado, verde e impureza. Maíz, sorgo y girasol vienen después.",
      },
      {
        p: "¿Usa la tabla de descuentos de mi acopio?",
        r: "Sí. Cada acopio carga su propia tabla, y el descuento sale de ahí. Así todos tus recibidores aplican el mismo criterio.",
      },
      {
        p: "¿El productor necesita una cuenta?",
        r: "No. Recibe la boleta con un QR y la abre con su celular para ver la foto, el conteo y el descuento.",
      },
    ],
  },
  cierre: {
    linea1: "Cada camión, con su foto.",
    linea2: "Cada descuento,",
    clave: "con respaldo.",
    prueba: "Buscamos un acopio de Santa Cruz para probarlo durante una cosecha, sin costo.",
    lugar: "Santa Cruz, Bolivia · National Tech Hackathon Bolivia 2026",
    descargo:
      "Las pantallas son de un prototipo. La muestra, sus porcentajes, el descuento, las placas y el productor son de ejemplo. GranoScan no reemplaza el calado ni la medición de humedad. Soyi se mueve con",
  },
  video: {
    etiqueta: "GranoScan: la foto de la muestra, el conteo por clase y la boleta con QR",
    ver: "Ver el video",
    pausar: "Pausar el video",
    quitarSonido: "Quitar sonido",
    activarSonido: "Activar sonido",
    asi: "Así funciona GranoScan.",
  },
  pantallas: {
    fotoDe: "Foto 1 de 3",
    centra: "Centra la bandeja en el marco",
    resultado: "Resultado",
    sano: "sano",
    granos: "granos",
    resumen: "Resumen",
    descuentoCarga: "Descuento de la carga",
    segunTabla: "Según la tabla de tu acopio",
    granoSano: "Grano sano",
    humedad: "Humedad (medida aparte)",
    netas: "Toneladas netas",
    emitir: "Emitir boleta",
    boleta: "Boleta",
    aceptada: "Aceptada",
    sanoMayus: "Sano",
    descuento: "Descuento",
    escanea: "Escanea para ver la foto",
    compartir: "Compartir",
    nueva: "Nueva recepción",
    hoy: "Hoy",
    recepciones: "recepciones",
    observada: "observada",
    revisar: "Revisar la de las 10:12",
    fotoMuestra: "Foto de la muestra",
    fechaHora: "Fecha y hora",
    recibio: "Recibió",
    granosContados: "Granos contados",
    punto: "Punto de recepción 1",
    verificada: "Boleta verificada",
    productor: "Productor de ejemplo",
    recibidor: "Recibidor 2",
    fecha: "14-mar",
  },
  clases: { sano: "Sano", quebrado: "Quebrado", danado: "Dañado", verde: "Verde", impureza: "Impureza" },
}

const en: TextosPortada = {
  tituloPagina: "GranoScan: soybean quality, measured with a photo",
  borrador: null,
  anclas: { comoFunciona: "How it works", queIncluye: "What's included", preguntas: "FAQ", entrar: "Sign in" },
  pedirDemo: "Request a demo",
  pedirDemoCorto: "Get a demo",
  menu: "Menu",
  entrada: {
    antes: "Your",
    despues: "soybean intake, measured",
    clave: "with one photo.",
    bajada:
      "The receiver photographs the sample and GranoScan counts sound, split, damaged and green beans and foreign matter. With the discount, the ticket and its record.",
    verComo: "See how it works",
  },
  demo: {
    asi: "How it works",
    pasos: [
      { titulo: "The photo", detalle: "The sample, spread on the tray." },
      { titulo: "The count", detalle: "Every bean marked by its class." },
      { titulo: "The ticket", detalle: "With the photo, the discount and its QR code." },
    ],
  },
  porQue: {
    titulo: "The same criteria on",
    clave: "every shift.",
    bajadaAntes:
      "Today the discount depends on the eye of whoever receives the load, and nothing backs it up. With GranoScan, every intake is measured the same way and leaves",
    resaltado: "a photo, count, date and time",
    bajadaDespues: ".",
    lineas: [
      "You audit your staff with the photo of every sample.",
      "You answer a complaint with the ticket, not from memory.",
      "You see quality by supplier and by receiver.",
    ],
    fotoMuestra: "Sample photo",
    boleta: "Ticket",
    aceptada: "Accepted",
    descuento: "Discount",
  },
  incluye: {
    titulo: "What's done by eye today",
    clave: "now has a photo.",
    resumen:
      "Eyeballing the sample, counting beans, working out the discount, filling in the ticket, copying everything into a spreadsheet and arguing in the queue.",
    etiqueta: "What's included",
    asiLoHace: "how GranoScan does it",
    asiSeVe: "how it looks in GranoScan",
    cosas: [
      {
        titulo: "Guided capture",
        antes: "Eyeballing the sample",
        detalle:
          "No more estimating by eye: the sample is spread on the tray and the app guides the 2 or 3 photos, with the frame and the scale.",
      },
      {
        titulo: "Count by class",
        antes: "Counting beans by hand",
        detalle:
          "No more counting by hand: every bean is separated and classed as sound, split, damaged, green or foreign matter, on the same phone and offline.",
      },
      {
        titulo: "Discount",
        antes: "Working out the discount",
        detalle:
          "It no longer depends on who receives the load: the discount comes from your facility's table, with the same criteria on every shift.",
      },
      {
        titulo: "Ticket with QR",
        antes: "Filling in the paper ticket",
        detalle:
          "No more just a number written down: the grower gets a ticket with the photo and the details, and opens it with the QR code without installing anything.",
      },
      {
        titulo: "Facility dashboard",
        antes: "Copying it all into a spreadsheet",
        detalle:
          "Nothing gets copied into a spreadsheet: the day's intakes reach the dashboard, by supplier and by receiver.",
      },
      {
        titulo: "Record",
        antes: "Arguing in the queue",
        detalle:
          "No more arguing from memory: every discount is kept with photo, count, date and time. If there's a complaint, you show it.",
      },
    ],
  },
  preguntas: {
    titulo: "What a grain facility manager asks first.",
    items: [
      {
        p: "Does it replace the lab?",
        r: "No. GranoScan replaces the visual inspection of the sample, not probe sampling or the moisture test. It isn't a certified instrument: it gives your intake one consistent criterion and a photo record.",
      },
      {
        p: "Does it need internet at the receiving area?",
        r: "No. The analysis runs on the phone itself, even in airplane mode. Intakes are sent to the dashboard when the signal comes back.",
      },
      {
        p: "Do I have to install anything?",
        r: "No app store needed. GranoScan opens from a link and installs from the phone's browser.",
      },
      {
        p: "Which grains does it grade?",
        r: "For now, soybeans, in five classes: sound, split, damaged, green and foreign matter. Corn, sorghum and sunflower come later.",
      },
      {
        p: "Does it use my facility's discount table?",
        r: "Yes. Each facility loads its own table, and the discount comes from it. That way all your receivers apply the same criteria.",
      },
      {
        p: "Does the grower need an account?",
        r: "No. They get the ticket with a QR code and open it on their phone to see the photo, the count and the discount.",
      },
    ],
  },
  cierre: {
    linea1: "Every truck, with its photo.",
    linea2: "Every discount,",
    clave: "on record.",
    prueba: "We're looking for a grain facility in Santa Cruz to try it during a harvest, free of charge.",
    lugar: "Santa Cruz, Bolivia · National Tech Hackathon Bolivia 2026",
    descargo:
      "The screens come from a prototype. The sample, its percentages, the discount, the plates and the grower are examples. GranoScan does not replace probe sampling or the moisture test. Soyi moves with",
  },
  video: {
    etiqueta: "GranoScan: the sample photo, the count by class and the ticket with QR code",
    ver: "Watch the video",
    pausar: "Pause the video",
    quitarSonido: "Mute",
    activarSonido: "Turn sound on",
    asi: "How GranoScan works.",
  },
  pantallas: {
    fotoDe: "Photo 1 of 3",
    centra: "Center the tray in the frame",
    resultado: "Result",
    sano: "sound",
    granos: "beans",
    resumen: "Summary",
    descuentoCarga: "Load discount",
    segunTabla: "From your facility's table",
    granoSano: "Sound beans",
    humedad: "Moisture (measured separately)",
    netas: "Net tonnes",
    emitir: "Issue ticket",
    boleta: "Ticket",
    aceptada: "Accepted",
    sanoMayus: "Sound",
    descuento: "Discount",
    escanea: "Scan to see the photo",
    compartir: "Share",
    nueva: "New intake",
    hoy: "Today",
    recepciones: "intakes",
    observada: "flagged",
    revisar: "Check the 10:12 one",
    fotoMuestra: "Sample photo",
    fechaHora: "Date and time",
    recibio: "Received by",
    granosContados: "Beans counted",
    punto: "Intake point 1",
    verificada: "Verified ticket",
    productor: "Sample grower",
    recibidor: "Receiver 2",
    fecha: "Mar 14",
  },
  clases: { sano: "Sound", quebrado: "Split", danado: "Damaged", verde: "Green", impureza: "Foreign matter" },
}

const pt: TextosPortada = {
  tituloPagina: "GranoScan: a qualidade da soja, medida com uma foto",
  borrador: null,
  anclas: { comoFunciona: "Como funciona", queIncluye: "O que inclui", preguntas: "Perguntas", entrar: "Entrar" },
  pedirDemo: "Pedir uma demo",
  pedirDemoCorto: "Pedir demo",
  menu: "Menu",
  entrada: {
    antes: "Sua",
    despues: "recepção de soja, medida",
    clave: "com uma foto.",
    bajada:
      "Quem recebe a carga fotografa a amostra e o GranoScan conta os grãos sadios, quebrados, avariados e verdes e as impurezas. Com o desconto, o comprovante e o seu registro.",
    verComo: "Ver como funciona",
  },
  demo: {
    asi: "Assim funciona",
    pasos: [
      { titulo: "A foto", detalle: "A amostra, espalhada na bandeja." },
      { titulo: "A contagem", detalle: "Cada grão marcado pela sua classe." },
      { titulo: "O comprovante", detalle: "Com a foto, o desconto e o QR." },
    ],
  },
  porQue: {
    titulo: "O mesmo critério em",
    clave: "todos os turnos.",
    bajadaAntes:
      "Hoje o desconto depende do olho de quem recebe, e não fica nada que o comprove. Com o GranoScan, cada recepção é medida do mesmo jeito e deixa",
    resaltado: "foto, contagem, data e hora",
    bajadaDespues: ".",
    lineas: [
      "Você audita sua equipe com a foto de cada amostra.",
      "Você responde a uma reclamação com o comprovante, não de memória.",
      "Você vê a qualidade por fornecedor e por recebedor.",
    ],
    fotoMuestra: "Foto da amostra",
    boleta: "Comprovante",
    aceptada: "Aceita",
    descuento: "Desconto",
  },
  incluye: {
    titulo: "O que hoje se faz no olho",
    clave: "passa a ter foto.",
    resumen:
      "Olhar a amostra, contar grãos, calcular o desconto, preencher o comprovante, passar tudo para a planilha e discutir na fila.",
    etiqueta: "O que inclui",
    asiLoHace: "assim o GranoScan faz",
    asiSeVe: "assim fica no GranoScan",
    cosas: [
      {
        titulo: "Captura guiada",
        antes: "Olhar a amostra no olho",
        detalle:
          "Não se estima mais no olho: a amostra é espalhada na bandeja e o app guia as 2 ou 3 fotos, com a moldura e a escala.",
      },
      {
        titulo: "Contagem por classe",
        antes: "Contar grãos à mão",
        detalle:
          "Não se conta mais à mão: cada grão é separado e classificado como sadio, quebrado, avariado, verde ou impureza, no próprio celular e sem internet.",
      },
      {
        titulo: "Desconto",
        antes: "Calcular o desconto",
        detalle:
          "Não depende mais de quem recebe: o desconto sai da tabela do seu armazém, com o mesmo critério em todos os turnos.",
      },
      {
        titulo: "Comprovante com QR",
        antes: "Preencher o comprovante em papel",
        detalle:
          "Não fica mais só um número anotado: o produtor recebe um comprovante com a foto e o detalhe, e o abre com o QR sem instalar nada.",
      },
      {
        titulo: "Painel do armazém",
        antes: "Passar tudo para a planilha",
        detalle:
          "Nada mais vai para a planilha: as recepções do dia chegam ao painel, por fornecedor e por recebedor.",
      },
      {
        titulo: "Registro",
        antes: "Discutir na fila",
        detalle:
          "Não se discute mais de memória: cada desconto fica com foto, contagem, data e hora. Diante de uma reclamação, é só mostrar.",
      },
    ],
  },
  preguntas: {
    titulo: "O que um gerente de armazém pergunta primeiro.",
    items: [
      {
        p: "Substitui o laboratório?",
        r: "Não. O GranoScan substitui a inspeção visual da amostra, não a calagem nem a medição de umidade. Não é um instrumento certificado: dá à sua recepção um mesmo critério e um registro com foto.",
      },
      {
        p: "Precisa de internet no pátio de recepção?",
        r: "Não. A análise roda no próprio celular, inclusive em modo avião. As recepções são enviadas ao painel quando o sinal volta.",
      },
      {
        p: "É preciso instalar algo?",
        r: "Não precisa de loja de aplicativos. O GranoScan abre por um link e se instala pelo navegador do celular.",
      },
      {
        p: "Quais grãos ele classifica?",
        r: "Por enquanto, soja, em cinco classes: sadio, quebrado, avariado, verde e impureza. Milho, sorgo e girassol vêm depois.",
      },
      {
        p: "Usa a tabela de descontos do meu armazém?",
        r: "Sim. Cada armazém carrega a própria tabela, e o desconto sai dela. Assim todos os seus recebedores aplicam o mesmo critério.",
      },
      {
        p: "O produtor precisa de uma conta?",
        r: "Não. Ele recebe o comprovante com um QR e o abre no celular para ver a foto, a contagem e o desconto.",
      },
    ],
  },
  cierre: {
    linea1: "Cada caminhão, com sua foto.",
    linea2: "Cada desconto,",
    clave: "com registro.",
    prueba: "Procuramos um armazém de Santa Cruz para testá-lo durante uma safra, sem custo.",
    lugar: "Santa Cruz, Bolívia · National Tech Hackathon Bolivia 2026",
    descargo:
      "As telas são de um protótipo. A amostra, suas porcentagens, o desconto, as placas e o produtor são de exemplo. O GranoScan não substitui a calagem nem a medição de umidade. Soyi se move com",
  },
  video: {
    etiqueta: "GranoScan: a foto da amostra, a contagem por classe e o comprovante com QR",
    ver: "Ver o vídeo",
    pausar: "Pausar o vídeo",
    quitarSonido: "Tirar o som",
    activarSonido: "Ativar o som",
    asi: "Assim funciona o GranoScan.",
  },
  pantallas: {
    fotoDe: "Foto 1 de 3",
    centra: "Centralize a bandeja na moldura",
    resultado: "Resultado",
    sano: "sadio",
    granos: "grãos",
    resumen: "Resumo",
    descuentoCarga: "Desconto da carga",
    segunTabla: "Pela tabela do seu armazém",
    granoSano: "Grão sadio",
    humedad: "Umidade (medida à parte)",
    netas: "Toneladas líquidas",
    emitir: "Emitir comprovante",
    boleta: "Comprovante",
    aceptada: "Aceita",
    sanoMayus: "Sadio",
    descuento: "Desconto",
    escanea: "Escaneie para ver a foto",
    compartir: "Compartilhar",
    nueva: "Nova recepção",
    hoy: "Hoje",
    recepciones: "recepções",
    observada: "observada",
    revisar: "Revisar a das 10:12",
    fotoMuestra: "Foto da amostra",
    fechaHora: "Data e hora",
    recibio: "Recebeu",
    granosContados: "Grãos contados",
    punto: "Ponto de recepção 1",
    verificada: "Comprovante verificado",
    productor: "Produtor de exemplo",
    recibidor: "Recebedor 2",
    fecha: "14-mar",
  },
  clases: { sano: "Sadio", quebrado: "Quebrado", danado: "Avariado", verde: "Verde", impureza: "Impureza" },
}

const de: TextosPortada = {
  tituloPagina: "GranoScan: Sojaqualität, gemessen mit einem Foto",
  borrador: null,
  anclas: { comoFunciona: "So funktioniert's", queIncluye: "Leistungen", preguntas: "Fragen", entrar: "Anmelden" },
  pedirDemo: "Demo anfragen",
  pedirDemoCorto: "Demo anfragen",
  menu: "Menü",
  entrada: {
    antes: "Ihre",
    despues: "Soja-Annahme, gemessen",
    clave: "mit einem Foto.",
    bajada:
      "Wer annimmt, fotografiert die Probe, und GranoScan zählt gesunde, gebrochene, beschädigte und grüne Bohnen sowie den Besatz. Mit Abzug, Beleg und Nachweis.",
    verComo: "So funktioniert's",
  },
  demo: {
    asi: "So funktioniert's",
    pasos: [
      { titulo: "Das Foto", detalle: "Die Probe, auf dem Tablett ausgebreitet." },
      { titulo: "Die Zählung", detalle: "Jede Bohne nach ihrer Klasse markiert." },
      { titulo: "Der Beleg", detalle: "Mit Foto, Abzug und QR-Code." },
    ],
  },
  porQue: {
    titulo: "Dieselben Kriterien in",
    clave: "jeder Schicht.",
    bajadaAntes:
      "Heute hängt der Abzug vom Auge dessen ab, der annimmt, und nichts belegt ihn. Mit GranoScan wird jede Annahme gleich gemessen und hinterlässt",
    resaltado: "Foto, Zählung, Datum und Uhrzeit",
    bajadaDespues: ".",
    lineas: [
      "Sie prüfen Ihr Personal mit dem Foto jeder Probe.",
      "Sie beantworten eine Reklamation mit dem Beleg, nicht aus dem Gedächtnis.",
      "Sie sehen die Qualität nach Lieferant und nach Annehmer.",
    ],
    fotoMuestra: "Foto der Probe",
    boleta: "Beleg",
    aceptada: "Angenommen",
    descuento: "Abzug",
  },
  incluye: {
    titulo: "Was heute nach Augenmaß geht,",
    clave: "bekommt ein Foto.",
    resumen:
      "Die Probe ansehen, Bohnen zählen, den Abzug berechnen, den Beleg ausfüllen, alles in die Tabelle übertragen und in der Schlange diskutieren.",
    etiqueta: "Leistungen",
    asiLoHace: "so macht es GranoScan",
    asiSeVe: "so sieht es in GranoScan aus",
    cosas: [
      {
        titulo: "Geführte Aufnahme",
        antes: "Die Probe nach Augenmaß ansehen",
        detalle:
          "Kein Schätzen nach Augenmaß mehr: Die Probe wird auf dem Tablett ausgebreitet, und die App führt durch 2 oder 3 Fotos, mit Rahmen und Maßstab.",
      },
      {
        titulo: "Zählung nach Klasse",
        antes: "Bohnen von Hand zählen",
        detalle:
          "Kein Zählen von Hand mehr: Jede Bohne wird getrennt und als gesund, gebrochen, beschädigt, grün oder Besatz eingestuft, auf demselben Handy und ohne Internet.",
      },
      {
        titulo: "Abzug",
        antes: "Den Abzug berechnen",
        detalle:
          "Er hängt nicht mehr davon ab, wer annimmt: Der Abzug kommt aus der Tabelle Ihres Lagers, mit denselben Kriterien in jeder Schicht.",
      },
      {
        titulo: "Beleg mit QR-Code",
        antes: "Den Papierbeleg ausfüllen",
        detalle:
          "Nicht mehr nur eine notierte Zahl: Der Erzeuger erhält einen Beleg mit Foto und Details und öffnet ihn über den QR-Code, ohne etwas zu installieren.",
      },
      {
        titulo: "Lager-Dashboard",
        antes: "Alles in die Tabelle übertragen",
        detalle:
          "Nichts wird mehr in eine Tabelle übertragen: Die Annahmen des Tages landen im Dashboard, nach Lieferant und nach Annehmer.",
      },
      {
        titulo: "Nachweis",
        antes: "In der Schlange diskutieren",
        detalle:
          "Kein Streit aus dem Gedächtnis mehr: Jeder Abzug bleibt mit Foto, Zählung, Datum und Uhrzeit gespeichert. Bei einer Reklamation zeigen Sie ihn.",
      },
    ],
  },
  preguntas: {
    titulo: "Was ein Lagerleiter zuerst fragt.",
    items: [
      {
        p: "Ersetzt es das Labor?",
        r: "Nein. GranoScan ersetzt die Sichtprüfung der Probe, nicht die Probenahme und nicht die Feuchtemessung. Es ist kein zertifiziertes Messgerät: Es gibt Ihrer Annahme ein einheitliches Kriterium und einen Nachweis mit Foto.",
      },
      {
        p: "Braucht es Internet auf dem Annahmeplatz?",
        r: "Nein. Die Analyse läuft auf dem Handy selbst, auch im Flugmodus. Die Annahmen gehen ans Dashboard, sobald wieder Empfang da ist.",
      },
      {
        p: "Muss man etwas installieren?",
        r: "Kein App-Store nötig. GranoScan öffnet sich über einen Link und wird über den Browser des Handys installiert.",
      },
      {
        p: "Welche Körner werden eingestuft?",
        r: "Vorerst Soja, in fünf Klassen: gesund, gebrochen, beschädigt, grün und Besatz. Mais, Sorghum und Sonnenblumen kommen später.",
      },
      {
        p: "Nutzt es die Abzugstabelle meines Lagers?",
        r: "Ja. Jedes Lager hinterlegt seine eigene Tabelle, und der Abzug kommt daraus. So wenden alle Ihre Annehmer dasselbe Kriterium an.",
      },
      {
        p: "Braucht der Erzeuger ein Konto?",
        r: "Nein. Er erhält den Beleg mit einem QR-Code und öffnet ihn auf seinem Handy, um Foto, Zählung und Abzug zu sehen.",
      },
    ],
  },
  cierre: {
    linea1: "Jeder Lkw mit seinem Foto.",
    linea2: "Jeder Abzug",
    clave: "mit Nachweis.",
    prueba: "Wir suchen ein Lager in Santa Cruz, das es während einer Ernte kostenlos testet.",
    lugar: "Santa Cruz, Bolivien · National Tech Hackathon Bolivia 2026",
    descargo:
      "Die Bildschirme stammen aus einem Prototyp. Die Probe, ihre Prozentwerte, der Abzug, die Kennzeichen und der Erzeuger sind Beispiele. GranoScan ersetzt weder die Probenahme noch die Feuchtemessung. Soyi bewegt sich mit",
  },
  video: {
    etiqueta: "GranoScan: das Foto der Probe, die Zählung nach Klasse und der Beleg mit QR-Code",
    ver: "Video ansehen",
    pausar: "Video pausieren",
    quitarSonido: "Ton aus",
    activarSonido: "Ton an",
    asi: "So funktioniert GranoScan.",
  },
  pantallas: {
    fotoDe: "Foto 1 von 3",
    centra: "Tablett im Rahmen zentrieren",
    resultado: "Ergebnis",
    sano: "gesund",
    granos: "Bohnen",
    resumen: "Übersicht",
    descuentoCarga: "Abzug der Ladung",
    segunTabla: "Laut Tabelle Ihres Lagers",
    granoSano: "Gesunde Bohnen",
    humedad: "Feuchte (separat gemessen)",
    netas: "Nettotonnen",
    emitir: "Beleg ausstellen",
    boleta: "Beleg",
    aceptada: "Angenommen",
    sanoMayus: "Gesund",
    descuento: "Abzug",
    escanea: "Scannen, um das Foto zu sehen",
    compartir: "Teilen",
    nueva: "Neue Annahme",
    hoy: "Heute",
    recepciones: "Annahmen",
    observada: "beanstandet",
    revisar: "Die von 10:12 prüfen",
    fotoMuestra: "Foto der Probe",
    fechaHora: "Datum und Uhrzeit",
    recibio: "Angenommen von",
    granosContados: "Gezählte Bohnen",
    punto: "Annahmestelle 1",
    verificada: "Beleg verifiziert",
    productor: "Beispiel-Erzeuger",
    recibidor: "Annehmer 2",
    fecha: "14. März",
  },
  clases: { sano: "Gesund", quebrado: "Gebrochen", danado: "Beschädigt", verde: "Grün", impureza: "Besatz" },
}

// BORRADOR: quechua (sur, de Bolivia). Mismo vocabulario que la app. Revisar con un hablante.
const qu: TextosPortada = {
  tituloPagina: "GranoScan: soyapa allin kaynin, juk fotowan tupusqa",
  borrador: BORRADOR,
  anclas: { comoFunciona: "Imaynatam llamk'an", queIncluye: "Imakunatam apamun", preguntas: "Tapukuykuna", entrar: "Yaykuy" },
  pedirDemo: "Demota mañakuy",
  pedirDemoCorto: "Demo",
  menu: "Menú",
  entrada: {
    antes: "",
    despues: "Soya chaskiyniyki,",
    clave: "juk fotollawan tupusqa.",
    bajada:
      "Chaskiqqa muestrata fotografian, GranoScan-taq allin, p'akisqa, waqllisqa, q'umir mujukunata, qhillitapas yupan. Pisiyachiywan, boletawan, respaldonwan ima.",
    verComo: "Imaynatam llamk'an qhaway",
  },
  demo: {
    asi: "Kayhinam llamk'an",
    pasos: [
      { titulo: "Foto", detalle: "Muestra, bandejapi mast'asqa." },
      { titulo: "Yupay", detalle: "Sapa muju clasenman jina sut'ichasqa." },
      { titulo: "Boleta", detalle: "Fotowan, pisiyachiywan, QR-ninwan." },
    ],
  },
  porQue: {
    titulo: "Kikin kamachiy",
    clave: "tukuy turnokunapi.",
    bajadaAntes:
      "Kunanqa pisiyachiy chaskiqpa ñawinmantam kan, manataq ima respaldopas qhepanchu. GranoScan-wanqa sapa chaskiy kikillantam tupukun, saqintaq",
    resaltado: "foto, yupay, p'unchay, hora ima",
    bajadaDespues: ".",
    lineas: [
      "Sapa muestrapa fotunwan llamk'aqkunaykita qhawanki.",
      "Juk quejata boletawan kutichinki, mana yuyayllawanchu.",
      "Proveedorman, chaskiqman jina allin kayninta rikunki.",
    ],
    fotoMuestra: "Muestrapa fotun",
    boleta: "Boleta",
    aceptada: "Chaskisqa",
    descuento: "Pisiyachiy",
  },
  incluye: {
    titulo: "Kunan ñawillawan ruwasqaqa,",
    clave: "fotowanmi qhepan.",
    resumen:
      "Muestrata qhaway, mujukunata yupay, pisiyachiyta horqoy, boletata junt'achiy, planillaman tukuyta apay, filapi rimanakuy.",
    etiqueta: "Imakunatam apamun",
    asiLoHace: "kayhinam GranoScan ruwan",
    asiSeVe: "kayhinam GranoScan-pi rikukun",
    cosas: [
      {
        titulo: "Pusasqa foto",
        antes: "Muestrata ñawillawan qhaway",
        detalle:
          "Manaña ñawillawanchu: muestraqa bandejapi mast'akun, appritaq 2 chayri 3 fotokunata pusan, marcowan escalawan.",
      },
      {
        titulo: "Clasenman jina yupay",
        antes: "Mujukunata makiwan yupay",
        detalle:
          "Manaña makiwanchu: sapa muju t'aqakun, allin, p'akisqa, waqllisqa, q'umir chayri qhilli nisqaman churakun, kikin celularpi, mana internetniyuq.",
      },
      {
        titulo: "Pisiyachiy",
        antes: "Pisiyachiyta horqoy",
        detalle:
          "Manaña pi chaskisqanmanchu: pisiyachiyqa tantana wasiykipa tablanmanta lloqsin, tukuy turnokunapi kikin kamachiywan.",
      },
      {
        titulo: "QR-niyuq boleta",
        antes: "Papel boletata junt'achiy",
        detalle:
          "Manaña juk yupayllachu qhepan: tarpuqqa fotoyuq, detalleyuq boletata chaskin, QR-wan kicharin mana imata instalaspa.",
      },
      {
        titulo: "Tantana wasipa panelnin",
        antes: "Planillaman tukuyta apay",
        detalle:
          "Manaña planillaman imapas apakunchu: p'unchaypa chaskiyninkuna panelman chayamun, proveedorman, chaskiqman jina.",
      },
      {
        titulo: "Respaldo",
        antes: "Filapi rimanakuy",
        detalle:
          "Manaña yuyayllawan rimanakunchu: sapa pisiyachiy fotowan, yupaywan, p'unchaywan, horawan qhepan. Queja kaptinqa, rikuchikun.",
      },
    ],
  },
  preguntas: {
    titulo: "Tantana wasipa umalliqnin ñawpaqta tapukun.",
    items: [
      {
        p: "Laboratoriota rantinchu?",
        r: "Mana. GranoScan-qa muestrata ñawiwan qhawayllata rantin, manam caladota nitaq juq'u kaynin tupuyta. Manam certificado instrumentochu: chaskiyniykiman kikin kamachiyta, fotowan respaldota ima qon.",
      },
      {
        p: "Chaskina pampapi internetta munanchu?",
        r: "Mana. Qhawayqa kikin celularpi purin, modo aviónpipas. Chaskiykunaqa señal kutimuptin panelman kachakun.",
      },
      {
        p: "Imatapas instalanachu?",
        r: "Mana aplicaciones tiendata munanchu. GranoScan-qa juk enlacemanta kicharikun, celularpa navegadorninmanta instalakun.",
      },
      {
        p: "Mayqen mujukunatam t'aqan?",
        r: "Kunanqa soyallata, pichqa clasepi: allin, p'akisqa, waqllisqa, q'umir, qhilli. Sara, sorgo, girasol ima qhepaman jamunqa.",
      },
      {
        p: "Tantana wasiypa pisiyachiy tablanta llamk'achinchu?",
        r: "Arí. Sapa tantana wasi kikin tablanta churan, pisiyachiytaq chaymanta lloqsin. Chhaynapi tukuy chaskiqniykikuna kikin kamachiyta churanku.",
      },
      {
        p: "Tarpuqqa cuentata munanchu?",
        r: "Mana. QR-niyuq boletata chaskin, celularninwan kicharin fotota, yupayta, pisiyachiyta ima rikunanpaq.",
      },
    ],
  },
  cierre: {
    linea1: "Sapa camión, fotunwan.",
    linea2: "Sapa pisiyachiy,",
    clave: "respaldowan.",
    prueba: "Santa Cruzpi juk tantana wasita maskhashayku, juk cosecha pachapi mana qolqeyuq pruebanapaq.",
    lugar: "Santa Cruz, Bolivia · National Tech Hackathon Bolivia 2026",
    descargo:
      "Pantallakunaqa juk prototipomantam. Muestra, porcentajenkuna, pisiyachiy, placakuna, tarpuq ima ejemplollam. GranoScan-qa manam caladota nitaq juq'u kaynin tupuyta rantinchu. Soyi kuyurin",
  },
  video: {
    etiqueta: "GranoScan: muestrapa fotun, clasenman jina yupay, QR-niyuq boleta",
    ver: "Videota qhaway",
    pausar: "Videota sayachiy",
    quitarSonido: "Ch'inyachiy",
    activarSonido: "Uyarichiy",
    asi: "Kayhinam GranoScan llamk'an.",
  },
  pantallas: {
    fotoDe: "Foto 1 kimsamanta",
    centra: "Bandejata marcopi chawpichay",
    resultado: "Tarisqa",
    sano: "allin",
    granos: "mujukuna",
    resumen: "Pisichasqa",
    descuentoCarga: "Cargapa pisiyachiynin",
    segunTabla: "Tantana wasiykipa tablanman jina",
    granoSano: "Allin muju",
    humedad: "Juq'u kaynin (sapaqmanta tupusqa)",
    netas: "Ch'uya llasaynin (t)",
    emitir: "Boletata horqoy",
    boleta: "Boleta",
    aceptada: "Chaskisqa",
    sanoMayus: "Allin",
    descuento: "Pisiyachiy",
    escanea: "Fotota rikunaykipaq escaneay",
    compartir: "Rakinakuy",
    nueva: "Musuq chaskiy",
    hoy: "Kunan",
    recepciones: "chaskiykuna",
    observada: "qhawasqa",
    revisar: "10:12 kaqta qhawariy",
    fotoMuestra: "Muestrapa fotun",
    fechaHora: "P'unchay, hora",
    recibio: "Chaskirqan",
    granosContados: "Yupasqa mujukuna",
    punto: "Chaskina 1",
    verificada: "Chiqanchasqa boleta",
    productor: "Ejemplo tarpuq",
    recibidor: "Chaskiq 2",
    fecha: "14-mar",
  },
  clases: { sano: "Allin", quebrado: "P'akisqa", danado: "Waqllisqa", verde: "Q'umir", impureza: "Qhilli" },
}

// BORRADOR: aymara. Mismo vocabulario que la app. Revisar con un hablante.
const ay: TextosPortada = {
  tituloPagina: "GranoScan: sojan suma kankañapa, mä fotompi tupuyata",
  borrador: BORRADOR,
  anclas: { comoFunciona: "Kunjamsa irnaqi", queIncluye: "Kunanaksa apani", preguntas: "Jiskt'anaka", entrar: "Mantaña" },
  pedirDemo: "Demo mayiña",
  pedirDemoCorto: "Demo",
  menu: "Menú",
  entrada: {
    antes: "",
    despues: "Soya katuqawima,",
    clave: "mä fotompi tupuyata.",
    bajada:
      "Katuqirix muestra fotompi apsu, GranoScan ukax suma, p'akita, jan walt'ata, ch'uxña jathanaka, q'añumpi jakhu. Iraqatampi, boletampi, respaldompi.",
    verComo: "Kunjamsa irnaqi uñjaña",
  },
  demo: {
    asi: "Ukhamaw irnaqi",
    pasos: [
      { titulo: "Foto", detalle: "Muestra, bandejan ch'iqiyata." },
      { titulo: "Jakhuña", detalle: "Sapa jatha clasepar uñachayata." },
      { titulo: "Boleta", detalle: "Fotompi, iraqatampi, QR-pampi." },
    ],
  },
  porQue: {
    titulo: "Pachpa amtawi",
    clave: "taqi turnonakanxa.",
    bajadaAntes:
      "Jichhax iraqatax katuqirin nayrapatakiw, janiw kuna respaldos qhiparkiti. GranoScan-ampixa sapa katuqawix pachpakiw tupusi, ukatx jaytaraki",
    resaltado: "foto, jakhuta, uru, hora",
    bajadaDespues: ".",
    lineas: [
      "Sapa muestran fotopampiw irnaqirinakamar uñakipta.",
      "Mä quejarux boletampiw kutt'ayta, janiw amtasikiti.",
      "Proveedorarjama, katuqirirjama suma kankañap uñjta.",
    ],
    fotoMuestra: "Muestran fotopa",
    boleta: "Boleta",
    aceptada: "Katuqata",
    descuento: "Iraqata",
  },
  incluye: {
    titulo: "Jichha nayrampik luratax,",
    clave: "fotompiw qhipari.",
    resumen:
      "Muestra uñakipaña, jathanak jakhuña, iraqata apsuña, boleta phuqhantaña, planillar taqi apaña, filan aruskipaña.",
    etiqueta: "Kunanaksa apani",
    asiLoHace: "ukhamaw GranoScan luri",
    asiSeVe: "ukhamaw GranoScan-an uñjasi",
    cosas: [
      {
        titulo: "Irpata foto",
        antes: "Muestra nayrampik uñakipaña",
        detalle:
          "Janiw nayrampikxiti: muestrax bandejan ch'iqiyasi, appix 2 jan ukax 3 fotonak irpi, marcompi escalampi.",
      },
      {
        titulo: "Clasearjam jakhuña",
        antes: "Jathanak amparampi jakhuña",
        detalle:
          "Janiw amparampixiti: sapa jathax t'aqasi, suma, p'akita, jan walt'ata, ch'uxña jan ukax q'añu sasaw uchasi, pachpa celularana, jan internetampi.",
      },
      {
        titulo: "Iraqata",
        antes: "Iraqata apsuña",
        detalle:
          "Janiw khitis katuqi ukarukxiti: iraqatax apthapiñ utaman tablapat mistu, taqi turnonakan pachpa amtawimpi.",
      },
      {
        titulo: "QR-ni boleta",
        antes: "Papel boleta phuqhantaña",
        detalle:
          "Janiw mä jakhukix qhiparxiti: yapuchirix fotoni, detalleni boleta katuqi, QR-mpi jist'ari jan kuns instalasa.",
      },
      {
        titulo: "Apthapiñ utan panelapa",
        antes: "Planillar taqi apaña",
        detalle:
          "Janiw planillar kunas apasxiti: urun katuqawinakapax panelar puri, proveedorarjama, katuqirirjama.",
      },
      {
        titulo: "Respaldo",
        antes: "Filan aruskipaña",
        detalle:
          "Janiw amtasisak aruskipxiti: sapa iraqatax fotompi, jakhutampi, urumpi, horampi qhipari. Queja utjipanxa, uñachayasi.",
      },
    ],
  },
  preguntas: {
    titulo: "Apthapiñ utan p'iqiñapax nayraqat jiskt'i.",
    items: [
      {
        p: "¿Laboratorio lantinti?",
        r: "Janiwa. GranoScan ukax muestra nayrampi uñakipañakiw lanti, janiw calado ni juri tupuña. Janiw certificado instrumentokiti: katuqawimar pachpa amtawi, fotompi respaldo churi.",
      },
      {
        p: "¿Katuqañ pampan internet munaspati?",
        r: "Janiwa. Uñakipawix pachpa celularanw sari, modo avionans. Katuqawinakax señal kutt'anipan panelar apayasi.",
      },
      {
        p: "¿Kuns instalañati?",
        r: "Janiw aplicacionanak tienda munaskiti. GranoScan ukax mä enlacet jist'arasi, celularan navegadorapat instalasi.",
      },
      {
        p: "¿Kawki jathanaksa t'aqi?",
        r: "Jichhax sojakiw, phisqa clasen: suma, p'akita, jan walt'ata, ch'uxña, q'añu. Tunqu, sorgo, girasol qhipat jutani.",
      },
      {
        p: "¿Apthapiñ utajan iraqat tablap apnaqi?",
        r: "Jisa. Sapa apthapiñ utax pachpa tablap uchi, iraqatax ukat mistu. Ukhamatw taqi katuqirinakamax pachpa amtawi uchapxi.",
      },
      {
        p: "¿Yapuchirix cuenta munaspati?",
        r: "Janiwa. QR-ni boleta katuqi, celularapampi jist'ari foto, jakhuta, iraqata uñjañataki.",
      },
    ],
  },
  cierre: {
    linea1: "Sapa camión, fotopampi.",
    linea2: "Sapa iraqata,",
    clave: "respaldompi.",
    prueba: "Santa Cruzan mä apthapiñ uta thaqtapxta, mä cosecha pachan jan qullqimp yant'añataki.",
    lugar: "Santa Cruz, Bolivia · National Tech Hackathon Bolivia 2026",
    descargo:
      "Pantallanakax mä prototipot jutapxi. Muestra, porcentajenakapa, iraqata, placanaka, yapuchiri ejemplokiw. GranoScan ukax janiw calado ni juri tupuña lantkiti. Soyi ukax sarnaqi",
  },
  video: {
    etiqueta: "GranoScan: muestran fotopa, clasearjam jakhuta, QR-ni boleta",
    ver: "Video uñjaña",
    pausar: "Video sayt'ayaña",
    quitarSonido: "Ch'amakt'ayaña",
    activarSonido: "Ist'ayaña",
    asi: "Ukhamaw GranoScan irnaqi.",
  },
  pantallas: {
    fotoDe: "Foto 1 kimsat",
    centra: "Bandeja marcon taypichaña",
    resultado: "Jikxatata",
    sano: "suma",
    granos: "jathanaka",
    resumen: "Juk'achata",
    descuentoCarga: "Cargan iraqatapa",
    segunTabla: "Apthapiñ utaman tablaparjama",
    granoSano: "Suma jatha",
    humedad: "Juri (yaqhat tupuyata)",
    netas: "Q'uma jathi (t)",
    emitir: "Boleta apsuña",
    boleta: "Boleta",
    aceptada: "Katuqata",
    sanoMayus: "Suma",
    descuento: "Iraqata",
    escanea: "Foto uñjañatak escaneaña",
    compartir: "Churaña",
    nueva: "Machaq katuqaña",
    hoy: "Jichhuru",
    recepciones: "katuqawinaka",
    observada: "uñakipata",
    revisar: "10:12 ukat uñakipaña",
    fotoMuestra: "Muestran fotopa",
    fechaHora: "Uru, hora",
    recibio: "Katuqäna",
    granosContados: "Jakhuta jathanaka",
    punto: "Katuqañ chiqa 1",
    verificada: "Chiqanchata boleta",
    productor: "Ejemplo yapuchiri",
    recibidor: "Katuqiri 2",
    fecha: "14-mar",
  },
  clases: { sano: "Suma", quebrado: "P'akita", danado: "Jan walt'ata", verde: "Ch'uxña", impureza: "Q'añu" },
}

// BORRADOR: guaraní. El guaraní boliviano difiere del paraguayo. Revisar con un hablante.
const gn: TextosPortada = {
  tituloPagina: "GranoScan: soja tekoporã, ojeha'ãva peteĩ ta'ãngápe",
  borrador: BORRADOR,
  anclas: { comoFunciona: "Mba'éichapa omba'apo", queIncluye: "Mba'épa oguereko", preguntas: "Porandu", entrar: "Eike" },
  pedirDemo: "Ejerure peteĩ demo",
  pedirDemoCorto: "Demo",
  menu: "Menú",
  entrada: {
    antes: "Nde",
    despues: "soja ñemog̃uahẽ, ojeha'ãmbýva",
    clave: "peteĩ ta'ãngápe.",
    bajada:
      "Ohupytýva onohẽ techapyrã ra'anga ha GranoScan ombohapejapa ra'ỹi hesãi, jeka, mbyaipyre, aky ha ky'a. Ñemboguejy, boleta ha jehechaukarã reheve.",
    verComo: "Ehecha mba'éichapa omba'apo",
  },
  demo: {
    asi: "Péicha omba'apo",
    pasos: [
      { titulo: "Ta'anga", detalle: "Techapyrã, bandeja ári mosarambipyre." },
      { titulo: "Ñepapa", detalle: "Opa ra'ỹi ojehechauka iclase rupi." },
      { titulo: "Boleta", detalle: "Ta'anga, ñemboguejy ha QR reheve." },
    ],
  },
  porQue: {
    titulo: "Pe tekorã peteĩchagua",
    clave: "opa turno-pe.",
    bajadaAntes:
      "Ko'ág̃a ñemboguejy odepende ohupytývape resa, ha ndopytái mba'eve ohechaukáva. GranoScan reheve, opa ñemog̃uahẽ ojeha'ã peteĩchaguáicha ha ohejánte",
    resaltado: "ta'anga, ñepapa, ára ha aravo",
    bajadaDespues: ".",
    lineas: [
      "Ehesa'ỹijo nde rembiapoitekuéra opa techapyrã ra'anga reheve.",
      "Embohovái peteĩ ñembyasy boleta reheve, ndaha'éi mandu'ápe.",
      "Ehecha tekoporã ome'ẽva ha ohupytýva rupi.",
    ],
    fotoMuestra: "Techapyrã ra'anga",
    boleta: "Boleta",
    aceptada: "Ojeguerohorýva",
    descuento: "Ñemboguejy",
  },
  incluye: {
    titulo: "Ko'ág̃a ojejapóva resa rupi,",
    clave: "opyta ta'anga reheve.",
    resumen:
      "Ojesareko techapyrãre, ojepapa ra'ỹi, ojeguenohẽ ñemboguejy, oñemyenyhẽ boleta, oñembohasa opa mba'e planilla-pe ha oñemongeta fila-pe.",
    etiqueta: "Mba'épa oguereko",
    asiLoHace: "péicha ojapo GranoScan",
    asiSeVe: "péicha ojehecha GranoScan-pe",
    cosas: [
      {
        titulo: "Ta'anga ñemoñe'ẽmbyre",
        antes: "Ojesareko techapyrãre resa rupi",
        detalle:
          "Noñembotuichavéima resa rupi: techapyrã oñemosarambi bandeja ári ha app omoñe'ẽ 2 térã 3 ta'anga, marco ha escala reheve.",
      },
      {
        titulo: "Ñepapa clase rupi",
        antes: "Ojepapa ra'ỹi po rupi",
        detalle:
          "Nojepapavéima po rupi: opa ra'ỹi oñemboja'o ha oñemoĩ hesãi, jeka, mbyaipyre, aky térã ky'a, pe celular voínte ha internet'ỹre.",
      },
      {
        titulo: "Ñemboguejy",
        antes: "Ojeguenohẽ ñemboguejy",
        detalle:
          "Nodependevéima mávapa ohupyty: ñemboguejy osẽ nde ñembyaty renda tabla-gui, pe tekorã peteĩchagua reheve opa turno-pe.",
      },
      {
        titulo: "Boleta QR reheve",
        antes: "Oñemyenyhẽ boleta kuatiápe",
        detalle:
          "Ndopytavéima peteĩ papapy añónte: ñemitỹhára ohupyty peteĩ boleta ta'anga ha mba'emimi reheve, ha oipe'a QR reheve oinstala'ỹre mba'eve.",
      },
      {
        titulo: "Ñembyaty renda panel",
        antes: "Oñembohasa opa mba'e planilla-pe",
        detalle:
          "Noñembohasavéima mba'eve planilla-pe: ára ñemog̃uahẽnguéra og̃uahẽ panel-pe, ome'ẽva ha ohupytýva rupi.",
      },
      {
        titulo: "Jehechaukarã",
        antes: "Oñemongeta fila-pe",
        detalle:
          "Noñemongetavéima mandu'ápe: opa ñemboguejy opyta ta'anga, ñepapa, ára ha aravo reheve. Oĩramo ñembyasy, ojehechauka.",
      },
    ],
  },
  preguntas: {
    titulo: "Mba'épa oporandu raẽ peteĩ ñembyaty renda ruvicha.",
    items: [
      {
        p: "¿Omyengovia laboratorio?",
        r: "Nahániri. GranoScan omyengovia techapyrã jesareko resa rupi, ndaha'éi calado ni he'õ ñeha'ã. Ndaha'éi instrumento certificado: ome'ẽ nde ñemog̃uahẽme peteĩ tekorã ha jehechaukarã ta'anga reheve.",
      },
      {
        p: "¿Oikotevẽpa internet ñemog̃uahẽ rendápe?",
        r: "Nahániri. Ñehesa'ỹijo oiko pe celular voínte, modo avión-pe jepe. Ñemog̃uahẽnguéra oñemondo panel-pe oujeývo señal.",
      },
      {
        p: "¿Oñeinstalava'erãpa mba'eve?",
        r: "Ndoikotevẽi aplicaciones tienda. GranoScan ojeipe'a peteĩ enlace-gui ha oñeinstala celular navegador-gui.",
      },
      {
        p: "¿Mba'e ra'ỹipa oiporavo?",
        r: "Ko'ág̃a, soja, po clase-pe: hesãi, jeka, mbyaipyre, aky ha ky'a. Avati, sorgo ha girasol ou upe rire.",
      },
      {
        p: "¿Oipurura che ñembyaty renda ñemboguejy tabla?",
        r: "Héẽ. Opa ñembyaty renda omoĩ itabla, ha ñemboguejy osẽ upégui. Péicha opavave nde ohupytyharakuéra oipuru pe tekorã peteĩchagua.",
      },
      {
        p: "¿Ñemitỹhára oikotevẽpa cuenta?",
        r: "Nahániri. Ohupyty boleta QR reheve ha oipe'a icelular-pe ohecha hag̃ua ta'anga, ñepapa ha ñemboguejy.",
      },
    ],
  },
  cierre: {
    linea1: "Opa camión, ita'anga reheve.",
    linea2: "Opa ñemboguejy,",
    clave: "jehechaukarã reheve.",
    prueba: "Roheka peteĩ ñembyaty renda Santa Cruz-pe roha'ã hag̃ua peteĩ cosecha aja, repy'ỹre.",
    lugar: "Santa Cruz, Bolivia · National Tech Hackathon Bolivia 2026",
    descargo:
      "Umi pantalla ou peteĩ prototipo-gui. Techapyrã, iporcentaje, ñemboguejy, placakuéra ha ñemitỹhára ha'e techapyrãnte. GranoScan nomyengoviái calado ni he'õ ñeha'ã. Soyi oñemongu'e",
  },
  video: {
    etiqueta: "GranoScan: techapyrã ra'anga, ñepapa clase rupi ha boleta QR reheve",
    ver: "Ehecha video",
    pausar: "Epyta video",
    quitarSonido: "Embokirirĩ",
    activarSonido: "Ehendu",
    asi: "Péicha omba'apo GranoScan.",
  },
  pantallas: {
    fotoDe: "Ta'anga 1 mbohapýgui",
    centra: "Emoĩ bandeja marco mbytépe",
    resultado: "Ojejuhúva",
    sano: "hesãi",
    granos: "ra'ỹi",
    resumen: "Mbykymi",
    descuentoCarga: "Carga ñemboguejy",
    segunTabla: "Nde ñembyaty renda tabla rupi",
    granoSano: "Ra'ỹi hesãi",
    humedad: "He'õ (ojeha'ã ijehegui)",
    netas: "Pohyikue potĩ (t)",
    emitir: "Emoñepyrũ boleta",
    boleta: "Boleta",
    aceptada: "Ojeguerohorýva",
    sanoMayus: "Hesãi",
    descuento: "Ñemboguejy",
    escanea: "Escanea ehecha hag̃ua ta'anga",
    compartir: "Emoherakuã",
    nueva: "Ñemog̃uahẽ pyahu",
    hoy: "Ko'ág̃a",
    recepciones: "ñemog̃uahẽ",
    observada: "ojehesa'ỹijova'erã",
    revisar: "Ehesa'ỹijo 10:12 peguáva",
    fotoMuestra: "Techapyrã ra'anga",
    fechaHora: "Ára ha aravo",
    recibio: "Ohupytýva",
    granosContados: "Ra'ỹi ojepapáva",
    punto: "Ñemog̃uahẽ renda 1",
    verificada: "Boleta oñemoneĩva",
    productor: "Ñemitỹhára techapyrã",
    recibidor: "Ohupytýva 2",
    fecha: "14-mar",
  },
  clases: { sano: "Hesãi", quebrado: "Jeka", danado: "Mbyaipyre", verde: "Aky", impureza: "Ky'a" },
}

export const TEXTOS_PORTADA: Record<Idioma, TextosPortada> = { es, en, pt, de, qu, ay, gn }

/** Los textos de la landing en el idioma elegido (el mismo selector que la app). */
export function useTextosPortada(): TextosPortada {
  return TEXTOS_PORTADA[useIdioma().idioma]
}
