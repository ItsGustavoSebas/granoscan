# PRD: GranoScan

Clasificador de calidad de soya por foto para acopios de Santa Cruz.

| | |
|---|---|
| Versión | 0.2 (enfoque en la empresa que recibe el grano) |
| Fecha | 29-nov-2026 |
| Evento | National Tech Hackathon Bolivia 2026, categoría Agroindustria y Logística |
| Fechas clave | Departamental: 28-nov-2026. Final nacional: 4 al 6-dic-2026 |
| Equipo | 3 personas |
| Estado | Nada construido todavía. Existe un video conceptual en `videos/` |

Lo que este documento da por cierto sin haberlo comprobado está marcado como **[SUPUESTO]**. La sección 16 reúne todo lo que hay que confirmar.

## 1. Resumen

Cuando un camión de soya llega a un acopio, un recibidor saca una muestra con calador, la mira y estima cuánto grano está dañado, quebrado, verde o es impureza. De esa estimación sale el descuento que se aplica a toda la carga. No queda foto ni registro que respalde el número.

GranoScan es una app web instalable en el celular del recibidor. El recibidor extiende la muestra en una bandeja, toma 2 o 3 fotos y la app cuenta y clasifica cada grano en el mismo teléfono, sin internet. Con eso calcula el descuento según la tabla del acopio y emite una boleta digital con QR que el productor puede abrir para ver la foto y el detalle. El acopio ve todas las recepciones en un panel.

La app reemplaza la inspección visual, no el calado ni la medición de humedad.

**Enfoque (decidido el 29-nov-2026).** GranoScan es una herramienta para la empresa que recibe el grano: acopios, industrias aceiteras y cooperativas. Ella la compra, la instala y la usa para controlar su propia recepción. El productor no la pide ni la paga; recibe la boleta con QR como un beneficio adicional, que a la empresa le sirve para cerrar reclamos.

## 2. Problema

La versión completa está en `docs/problematica.md`. Visto desde la empresa que recibe:

- La calidad que define cuánto paga depende del ojo de cada recibidor.
- Dos recibidores, o dos turnos, pueden dar resultados distintos para la misma muestra.
- Si el recibidor descuenta de menos, la empresa paga por una calidad que no recibió. Si descuenta de más, pierde al proveedor.
- La empresa no puede auditar a su personal ni comprobar después qué entró: no queda foto ni conteo.
- Ante un reclamo de un proveedor no tiene con qué demostrar su clasificación, y la discusión frena la fila de camiones.
- No tiene datos de calidad por proveedor, por zona ni por recibidor para negociar o para decidir a quién comprar.

## 3. Objetivos

### 3.1 Para el hackatón

1. Una demo de 3 minutos, en vivo, que clasifique una muestra real de soya frente al jurado.
2. Mostrar el ciclo completo: foto, resultado, boleta con QR, panel del acopio.
3. Llegar con al menos una prueba hecha con granos de un acopio real y una frase de un jefe de acopio o de un recibidor.

### 3.2 Para el producto

1. Que la empresa reciba con un mismo criterio en todos sus turnos, recibidores y puntos de recepción.
2. Que cada descuento tenga respaldo (foto, conteo y fecha) para auditar al personal y para responder reclamos.
3. Que la empresa tenga datos de calidad por proveedor, por zona y por recibidor.

### 3.3 Metas medibles del prototipo

Son metas propuestas por nosotros, no cifras de un estándar.

| Meta | Valor | Cómo se mide |
|---|---|---|
| Tiempo por muestra | Menos de 60 segundos desde la primera foto hasta la boleta | Cronómetro, 10 muestras |
| Exactitud | Diferencia de 2 puntos porcentuales o menos por clase contra el conteo manual | 20 muestras contadas a mano por dos personas |
| Repetibilidad | La misma muestra, mezclada y fotografiada 3 veces, varía 1,5 puntos o menos | 10 muestras |
| Sin conexión | Todo el flujo funciona en modo avión | Prueba manual |
| Costo por análisis | Cero: sin llamadas a modelos de pago | Revisión del código |

### 3.4 Fuera de los objetivos

- Reemplazar un laboratorio o ser un instrumento certificado.
- Medir humedad, proteína o aceite: no se pueden ver en una foto.
- Otros granos (maíz, sorgo, girasol, arroz). Quedan para después de la soya.

## 4. Usuarios y cliente

| Persona | Qué hace | Qué necesita |
|---|---|---|
| Jefe de acopio o de calidad (quien decide la compra) | Responde por lo que la empresa paga y por los reclamos | Un mismo criterio en toda la recepción, auditar a su personal, comparar proveedores, exportar datos |
| Recibidor (quien la usa a diario) | Recibe el camión, saca la muestra y decide la calidad | Rapidez, pocas pantallas, que funcione con guantes, polvo y mala señal; un respaldo cuando le discuten |
| Productor o transportista (no es usuario) | Entrega la carga y recibe el pago | Recibe la boleta con QR. No instala nada ni necesita cuenta |

Cliente que paga: la empresa que recibe el grano, sea acopio, industria aceitera o cooperativa. El productor no puede exigirle una app a quien le compra, así que el producto se vende y se justifica por lo que le resuelve a la empresa.

## 5. Alcance

### 5.1 Dentro del prototipo (para el 28-nov)

- Soya solamente.
- Cinco clases: sano, quebrado, dañado, verde, impureza.
- Captura guiada con bandeja de color uniforme y marcador de escala.
- Análisis en el teléfono, sin internet.
- Tabla de descuentos configurable por acopio.
- Boleta digital con QR y página pública de verificación.
- Panel web del acopio con las recepciones del día.
- Un acopio y un usuario por rol, cargados a mano.

### 5.2 Fuera del prototipo

- Integración con balanzas o con el sistema del acopio.
- Facturación y pagos.
- Varios acopios con alta por autoservicio.
- App nativa en tiendas (Play Store, App Store).
- Subtipos de daño (por hongo, por calor, por chinche). **[SUPUESTO]** En el prototipo todo va en «dañado»; hay que confirmar si los acopios los separan.

## 6. Flujo principal

1. El recibidor abre la app e inicia una recepción: placa del camión, productor y, si lo tiene, el peso de la carga.
2. Saca la muestra con calador, como hoy.
3. Vierte una porción en la bandeja y la extiende en una sola capa, sin granos encimados.
4. Toma la foto. La app revisa que la bandeja esté completa, que haya luz suficiente y que los granos no estén amontonados. Si algo falla, pide repetirla.
5. Repite con 1 o 2 porciones más de la misma muestra.
6. La app muestra la foto con cada grano marcado por color y el porcentaje de cada clase.
7. El recibidor puede corregir un grano mal clasificado tocándolo. La corrección queda registrada.
8. Escribe la humedad que le dio su medidor.
9. La app calcula el descuento con la tabla del acopio y muestra el resumen.
10. El recibidor confirma. Se genera la boleta con QR, que queda como registro de la empresa.
11. La recepción aparece en el panel del acopio en cuanto el teléfono tiene señal. El jefe puede abrirla y ver la foto y el conteo.
12. Si el productor o el transportista quiere, escanea el QR y ve la foto, el conteo, el descuento y la hora.

## 7. Requisitos funcionales

Prioridad: **P0** sin esto no hay demo. **P1** debería estar. **P2** si sobra tiempo.

### Captura

| Id | Requisito | Prioridad |
|---|---|---|
| RF-01 | Abrir la cámara trasera desde la app y mostrar un marco guía para la bandeja | P0 |
| RF-02 | Detectar la bandeja y el marcador de escala, y enderezar la imagen | P0 |
| RF-03 | Rechazar fotos borrosas, oscuras o con granos amontonados, con un mensaje que diga qué corregir | P1 |
| RF-04 | Aceptar de 1 a 3 fotos por muestra y sumar los resultados | P0 |
| RF-05 | Permitir cargar una foto de la galería (plan de respaldo para la demo) | P0 |

### Análisis

| Id | Requisito | Prioridad |
|---|---|---|
| RF-10 | Separar cada grano del fondo y contarlo | P0 |
| RF-11 | Clasificar cada grano en sano, quebrado, dañado, verde o impureza | P0 |
| RF-12 | Calcular el porcentaje por clase, ponderado por el área de cada grano | P0 |
| RF-13 | Mostrar la foto con cada grano contorneado en el color de su clase, con animación de escaneo | P0 |
| RF-14 | Marcar como «dudoso» el grano con confianza baja y mostrar cuántos hay | P1 |
| RF-15 | Dejar que el recibidor corrija la clase de un grano y guardar la corrección | P1 |
| RF-16 | Todo el análisis ocurre en el teléfono, sin enviar la foto a ningún servidor | P0 |

### Descuento y boleta

| Id | Requisito | Prioridad |
|---|---|---|
| RF-20 | Tabla de descuentos por acopio: tolerancia y porcentaje de descuento por cada clase y por humedad | P0 |
| RF-21 | Campo para la humedad medida con el equipo del acopio | P0 |
| RF-22 | Calcular el descuento total y, si hay peso, las toneladas netas | P0 |
| RF-23 | Generar la boleta con número, fecha, placa, productor, resultados, descuento y QR | P0 |
| RF-24 | Página pública de verificación a la que lleva el QR, con la foto y el detalle, sin necesidad de cuenta | P0 |
| RF-25 | Guardar una huella (hash SHA-256) de cada foto para detectar si se cambió después | P1 |
| RF-26 | Compartir la boleta como PDF o imagen | P2 |

### Panel del acopio

| Id | Requisito | Prioridad |
|---|---|---|
| RF-30 | Lista de recepciones del día con su resultado y su descuento | P0 |
| RF-31 | Totales del día: camiones, toneladas, promedio de cada clase | P0 |
| RF-32 | Comparación entre recibidores y entre proveedores. Con el enfoque en la empresa, es la pantalla que vende el producto | P0 |
| RF-33 | Editar la tabla de descuentos | P1 |
| RF-34 | Exportar a CSV | P2 |
| RF-35 | Mapa de calidad por zona de origen | P2 |
| RF-36 | Detalle de una recepción para auditar: fotos, conteo y correcciones que hizo el recibidor | P1 |
| RF-37 | Aviso cuando una recepción se aleja mucho del promedio de ese proveedor o tiene muchas correcciones manuales | P2 |

### Cuentas

| Id | Requisito | Prioridad |
|---|---|---|
| RF-40 | Inicio de sesión con correo y dos roles: recibidor y jefe | P1 |
| RF-41 | Cada usuario ve solo los datos de su acopio | P1 |

## 8. Requisitos no funcionales

- **Sin conexión.** La captura, el análisis y la boleta funcionan sin internet. Las recepciones se guardan en el teléfono y se suben cuando vuelve la señal.
- **Velocidad.** El análisis de una foto tarda menos de 5 segundos en un Android de gama media. **[SUPUESTO]** Hay que medirlo en el teléfono más modesto del equipo.
- **Costo.** Ningún análisis llama a un modelo de pago. No se usa ningún LLM en el flujo.
- **Instalación.** Es una PWA: se abre desde un enlace y se instala desde el navegador.
- **Uso en campo.** Botones grandes, texto legible bajo el sol, pocos pasos, todo en español.
- **Privacidad.** La página pública del QR muestra solo esa recepción. La placa y el nombre del productor no aparecen en ninguna lista pública.
- **Trazabilidad.** Cada resultado guarda la versión del modelo y la tabla de descuentos con que se calculó.

## 9. Arquitectura propuesta

```
Celular del recibidor (PWA)
├── Cámara
├── OpenCV.js ......... endereza la bandeja y separa cada grano
├── ONNX Runtime Web .. clasifica cada recorte
├── IndexedDB ......... guarda recepciones sin conexión
└── Sincronización ──────────► Supabase
                               ├── Postgres (recepciones, tablas)
                               ├── Storage (fotos)
                               └── Auth
Panel del acopio (web) ◄────── Supabase (tiempo real)
Página del QR (web) ◄───────── Supabase (lectura pública de una boleta)
```

| Capa | Elección | Por qué |
|---|---|---|
| App y panel | Vite, React, TypeScript, Tailwind, en un solo proyecto | Lo que el equipo ya puede construir rápido con Claude Code |
| Visión clásica | OpenCV.js | Corre en el navegador y no cuesta nada |
| Clasificador | Red pequeña (MobileNetV3 o EfficientNet-Lite) exportada a ONNX | Pesa pocos MB y corre en el teléfono |
| Inferencia | ONNX Runtime Web (WASM; WebGPU si el teléfono lo tiene) | Sin servidor |
| Datos | Supabase, plan gratuito | Base, archivos, cuentas y tiempo real sin backend propio |
| Entrenamiento | PyTorch en Google Colab | GPU gratis |
| Hosting | Cloudflare Pages, plan gratuito | HTTPS, que la cámara y la PWA exigen; permite uso comercial (el plan gratuito de Vercel no) |

## 10. Visión por computadora

### 10.1 Enfoque: separar primero, clasificar después

Con la bandeja de color uniforme, los granos se separan del fondo con visión clásica (umbral de color, y watershed para los que se tocan). Cada grano recortado pasa por un clasificador pequeño.

Lo recomiendo sobre un detector tipo YOLO, que fue la idea inicial, por tres razones:

1. **Etiquetar es mucho más rápido.** Para un clasificador basta con arrastrar recortes a cinco carpetas. Para YOLO hay que dibujar una caja por grano en fotos con cientos de granos. Con 13 días, esto decide.
2. **Necesita menos datos.** Un clasificador con transferencia de aprendizaje funciona con unos cientos de recortes por clase.
3. **Licencia.** Ultralytics YOLO es AGPL-3.0, lo que complica vender el producto sin pagar su licencia comercial. Conviene confirmarlo antes de depender de él.

YOLO queda como alternativa si la separación clásica falla con granos muy juntos.

### 10.2 La bandeja

- Fondo de color uniforme que contraste con la soya. **[SUPUESTO]** Azul; hay que probar dos o tres colores con granos reales.
- Marcador impreso en una esquina (ArUco o un cuadrado de tamaño conocido) para la escala y para enderezar la imagen.
- Tamaño que quepa en una foto a 25 o 30 cm de altura.
- Para la demo: una bandeja impresa o pintada, y una caja o aro de luz si la sala es oscura.

### 10.3 Datos

No encontramos un conjunto público de granos de soya boliviana. Hay conjuntos académicos de otros países que sirven para arrancar, pero **el modelo final tiene que entrenarse con granos de Santa Cruz y con nuestra bandeja**.

- Conseguir de 2 a 5 kg de soya de al menos dos orígenes, incluyendo grano rechazado o con descuento.
- Separar a mano, con ayuda de un recibidor si se puede, unos cientos de granos por clase.
- Fotografiar cada clase por separado en la bandeja: así cada recorte ya sale etiquetado.
- Meta mínima: 300 recortes por clase. Deseable: más de 1.000.
- Guardar 20 muestras mezcladas y contadas a mano, que no se usan para entrenar, para medir las metas de 3.3.

### 10.4 Límites que hay que decir en voz alta

- **Cuenta área, no peso.** Los descuentos se definen por peso. La app estima el peso con el área de cada grano. Es una aproximación y hay que compararla contra el pesaje manual de las 20 muestras.
- **Una sola cara.** La foto ve un lado del grano. Un daño en la otra cara no se ve.
- **No mide humedad.** Se ingresa a mano.
- **El muestreo sigue siendo el del acopio.** Si el calado es malo, el resultado también.
- **La luz importa.** Sol directo y sombras duras bajan la exactitud.

## 11. Modelo de datos

| Tabla | Campos principales |
|---|---|
| `acopios` | id, nombre, ubicación |
| `usuarios` | id, acopio_id, nombre, rol |
| `tablas_descuento` | id, acopio_id, versión, vigente_desde, reglas (por clase: tolerancia y factor) |
| `proveedores` | id, acopio_id, nombre, zona |
| `recepciones` | id, acopio_id, usuario_id, proveedor_id, placa, peso_bruto, humedad, fecha, estado, tabla_descuento_id, versión_modelo, descuento_total, código_público |
| `fotos` | id, recepción_id, ruta, hash, granos_total |
| `resultados` | recepción_id, clase, cantidad, porcentaje |
| `correcciones` | id, foto_id, posición, clase_modelo, clase_corregida, usuario_id |

## 12. Pantallas

**App del recibidor**

1. Inicio: botón grande «Nueva recepción» y las últimas del día.
2. Datos del camión: placa, productor, peso.
3. Cámara con marco guía.
4. Resultado: foto con granos coloreados, barras por clase, botón «Otra foto».
5. Resumen: humedad, descuento, toneladas netas.
6. Boleta con QR.

**Panel del acopio**

1. Hoy: totales y lista de recepciones en vivo.
2. Detalle de una recepción: fotos y conteo.
3. Comparación entre recibidores y proveedores.
4. Tabla de descuentos.

**Página pública**

1. Boleta verificada: foto, conteo, descuento, fecha y hora.

## 13. Demo de 3 minutos

| Tiempo | Qué pasa |
|---|---|
| 0:00 a 0:25 | El problema de la empresa: paga según el ojo de cada recibidor y no puede comprobarlo. Con la frase de un jefe de acopio o un recibidor real |
| 0:25 a 1:25 | En vivo: se vierte soya en la bandeja, foto, los defectos se marcan en pantalla y aparece el resultado |
| 1:25 a 2:10 | Panel del acopio en la pantalla grande: la recepción recién hecha, y la comparación entre recibidores y entre proveedores |
| 2:10 a 2:30 | Boleta con QR. Un jurado la escanea con su propio celular y ve la foto: así se cierra un reclamo |
| 2:30 a 3:00 | Cliente, referentes de Canadá y Argentina, y qué se haría con el capital semilla |

Respaldos obligatorios: el teléfono en modo avión para demostrar que no depende del wifi, una foto ya tomada lista para cargar desde la galería, y el video de `videos/` por si falla todo.

## 14. Plan

Quedan 13 días hasta el departamental. Reparto sugerido: una persona en visión y datos, una en la app y el panel, una en campo, negocio y demo.

| Días | Visión y datos | App y panel | Campo y demo |
|---|---|---|---|
| 15 al 17-nov | Bandeja, primeras fotos, separación de granos con OpenCV | Esqueleto de la PWA, cámara, Supabase | Visitar un acopio, conseguir granos y la tabla de descuentos real |
| 18 al 20-nov | Fotografiar y etiquetar por clase; primer clasificador | Flujo de recepción completo con resultados simulados | Entrevistas: 3 recibidores o productores |
| 21 al 23-nov | Modelo en ONNX dentro de la app; medir exactitud | Boleta, QR y página pública | Contar a mano las 20 muestras de prueba |
| 24 al 25-nov | Reentrenar con los errores; controles de calidad de foto | Panel del acopio; modo sin conexión | Probar con un recibidor real y anotar qué le cuesta |
| 26-nov | Congelar el modelo | Congelar funciones; solo arreglos | Guion y diapositivas |
| 27-nov | Ensayo general en las condiciones de la sala, con cronómetro, 5 veces | | |
| 28-nov | Departamental | | |
| 29-nov al 3-dic | Mejoras según lo que diga el jurado; más datos | Lo que quedó en P1 | Carta de intención de un acopio, si se consigue |

**Punto de decisión, 20-nov.** Si ese día la separación de granos o el clasificador no funcionan con granos reales, se reduce a tres clases (sano, defecto, impureza) y se sigue. Una demo sólida con tres clases vale más que una frágil con cinco.

## 15. Modelo de negocio

Todo esto es hipótesis hasta hablar con acopios.

- **Quién paga:** la empresa que recibe el grano. Es una decisión del equipo, no una hipótesis.
- **Por qué pagaría:** deja de pagar por calidad que no recibe, usa un mismo criterio en todos sus puntos, puede auditar a su personal y responde reclamos con una foto.
- **Cómo:** suscripción mensual por punto de recepción, con la bandeja incluida.
- **Precio:** por definir en las entrevistas. La referencia para compararlo es lo que cuesta hoy una disputa o un punto de descuento mal aplicado en un camión.
- **Entrada:** un piloto gratuito durante una cosecha en un solo acopio, a cambio de datos y de una carta de referencia.
- **Después:** maíz, sorgo y girasol con el mismo método; datos de calidad agregados para gremios y exportadores.

## 16. Riesgos

| Riesgo | Qué tan probable | Qué hacemos |
|---|---|---|
| No conseguir granos con defectos a tiempo | Media | Pedirlos el primer día a un acopio, a un productor o a Anapo; como último recurso, dañar granos a mano solo para la demo y decirlo |
| El modelo se equivoca en vivo | Media | Foto de respaldo en la galería; mostrar el contador de «dudosos» en vez de esconder el error |
| La luz de la sala es distinta a la del entrenamiento | Alta | Entrenar con varias luces; llevar luz propia; ensayar en la sala si dejan |
| Granos encimados que no se separan | Media | Control que pide extender mejor; bandeja con poca cantidad por foto |
| El proceso real del acopio no es como lo describimos | Media | La visita de los primeros días; ajustar clases y flujo ahí |
| El jurado pregunta por la certificación oficial | Alta | Respuesta honesta: es una herramienta de respaldo y consistencia, no un instrumento certificado; Argentina ya validó el método en 2025 |
| El recibidor siente que la app lo vigila | Alta, porque ahora la auditoría es parte de lo que se vende | Presentarla como su respaldo ante un reclamo; él confirma y puede corregir; involucrar a un recibidor en las pruebas |
| El productor desconfía de una herramienta que es del comprador | Media | La boleta con QR le muestra la misma foto y el mismo conteo que ve la empresa |
| La empresa cree que hoy el criterio «a ojo» le conviene | Media | Preguntarlo en las entrevistas; mostrar el costo de descontar de menos y de perder proveedores |
| Depender de YOLO con licencia AGPL | Baja | El enfoque de la sección 10 no lo usa |

## 17. Preguntas abiertas

1. ¿Qué factores y qué tolerancias usa de verdad un acopio cruceño para la soya? ¿Hay una norma boliviana que los fije? No la busqué todavía.
2. ¿Los descuentos son por peso de cada defecto, como suponemos?
3. ¿El recibidor usa su propio celular o uno del acopio? ¿Hay señal en la zona de recepción?
4. ¿Cuántos camiones recibe un acopio por día en cosecha y cuánto tarda hoy la inspección?
5. ¿Cuántas disputas hay y cómo se resuelven?
6. ¿Qué exige el hackatón: repositorio público, formato de la demo, criterios de puntaje? No encontré las bases.
7. ¿En qué fechas es la próxima cosecha, para ofrecer un piloto?
8. ¿Quién decide una compra así dentro de la empresa: el jefe de acopio, calidad o gerencia?
9. ¿La empresa siente que pierde plata por la inspección a ojo, o cree que le favorece? De esta respuesta depende todo el argumento de venta.

## 18. Referentes

Los enlaces y las fechas están en la sección 12 del informe de ideas: https://claude.ai/artifact/CM135xpGLXsB3xpyrzAfPJ

- **Canadá, 2025.** Grain Discovery, Inarix y Sevita: proyecto de CAD 1,24 millones con Protein Industries Canada para evaluar soya con la cámara del celular.
- **Argentina, 2025.** ZoomAgri: análisis de granos por imagen, validado por la Resolución 135/2025 para el control de semillas.
- **Bolivia.** No encontramos una herramienta equivalente en uso. Eso significa «no hallada en la búsqueda», no «comprobado que no existe».

Las cifras de este documento y de `docs/problematica.md` salen de resúmenes de búsqueda. Hay que abrir cada fuente antes de mostrarlas al jurado.
