# Costos, viabilidad e impacto

Para los criterios C (impacto con supuestos explícitos) y F (viabilidad y sostenibilidad) de la rúbrica.

**Todo número de este documento es un supuesto o una estimación, salvo que diga lo contrario.** Los supuestos están numerados para poder cambiarlos. Antes de presentarlo, el equipo debe reemplazar los que pueda por datos de un acopio real.

## 1. Impacto: cuánto vale medir bien

### Supuestos

| N.º | Supuesto | Valor | Cómo comprobarlo |
|---|---|---|---|
| S1 | Camiones que recibe un acopio mediano por día en cosecha | 40 | Preguntar en un acopio |
| S2 | Toneladas por camión | 28 | Boletas de balanza |
| S3 | Precio de la soya | US$ 310 por tonelada | Precio que paga el acopio ese día |
| S4 | Diferencia entre lo que estima un recibidor y otro, en puntos de descuento | 1 punto | Que dos recibidores evalúen las mismas 20 muestras |
| S5 | Días de cosecha al año | 90 | Calendario del acopio |
| S6 | Minutos que toma hoy la inspección visual de una muestra | 5 | Cronómetro en la playa de recepción |
| S7 | Minutos con GranoScan, de la foto a la boleta | 1 | Cronómetro con la app |

S4 es el supuesto del que depende casi todo y es el menos comprobado. No tenemos una medición propia.

### Cálculo

- **Un punto de descuento mal aplicado, por camión:** S2 × 1 % × S3 = 28 × 0,01 × 310 = **US$ 86,80**.
- **Por día:** × S1 = **US$ 3.472** que cambian de manos según quién miró la muestra.
- **Por cosecha:** × S5 = **US$ 312.480**.

No es plata que GranoScan «ahorre» completa: es el tamaño de lo que hoy se decide a ojo en un solo acopio. El beneficio real es la parte de esa diferencia que deja de ser arbitraria, más los reclamos que se cierran con una foto.

- **Tiempo:** (S6 − S7) × S1 = 4 × 40 = **160 minutos por día** de recibidor, y la misma reducción en la fila de camiones.

### A quién beneficia

- **La empresa:** paga por la calidad que realmente recibe y puede auditar a su personal.
- **El recibidor:** tiene respaldo cuando le discuten un descuento.
- **El productor:** ve la foto y el conteo de su carga.

## 2. Costos

### Infraestructura

| Componente | Hoy | Con clientes |
|---|---|---|
| App (Vercel) | Gratis, plan Hobby, que es para uso no comercial | Vercel Pro o Cloudflare Pages. **Precio por confirmar** |
| Base, fotos y cuentas (Supabase) | Gratis: 500 MB de base y 1 GB de archivos | Plan Pro, alrededor de US$ 25 al mes. **NO VERIFICADO** |
| Análisis de la foto, incluida la red que clasifica | Cero: corre en el teléfono | Cero, con cualquier cantidad de camiones |
| Entrenar la red | Cero: unos 5 minutos en una computadora común, sin tarjeta gráfica | Reentrenar con muestras propias de cada zona, al mismo costo |

**Almacenamiento:** cada foto guardada pesa entre 100 y 200 KB (medido en las pruebas: se reduce a 1.000 píxeles de lado). Con 40 camiones por día y 2 fotos por camión son unos 12 a 16 MB por día. El gigabyte gratuito alcanza para dos a tres meses de un acopio.

### IA (OpenAI)

La IA se usa en dos momentos, y los dos son opcionales:

| Uso | Cuándo se llama | Tamaño estimado por llamada |
|---|---|---|
| Entender una frase libre | Solo si las reglas no la entienden | Unos 1.000 a 1.500 tokens de entrada y menos de 100 de salida |
| Revisar granos dudosos | Solo si la persona lo pide | Una imagen de mosaico más unos 300 tokens de texto; unos 150 de salida |

Los tamaños son estimaciones a partir del largo de los textos que se envían, **no una medición**. Las órdenes cortas («foto», «confirmar») y la frase con los datos del camión no llaman a la IA.

**Costo por camión:** no lo afirmamos con un número, porque depende del modelo y de su precio, que no verificamos. La forma de saberlo es directa: el panel de uso de OpenAI muestra lo gastado en las pruebas de hoy; dividirlo por la cantidad de llamadas da el costo real por llamada.

**Peor caso razonable:** 3 frases libres y 1 revisión de dudosos por camión son 4 llamadas. Con 40 camiones, 160 llamadas por día.

**Cómo se controla el gasto:**

- Reglas primero, IA después: la mayoría de las órdenes no gastan nada.
- La función corta el texto de entrada y limita el tamaño de la imagen.
- Solo usuarios con sesión pueden llamarla.
- Si la empresa no quiere gasto variable, la IA se apaga quitando la clave y todo sigue funcionando.

## 3. Escalabilidad técnica

- **El análisis no escala en servidores**, porque no usa servidores: cada teléfono procesa su foto.
- **La base** es Postgres con seguridad por fila: sumar un acopio es sumar filas, no infraestructura.
- **Límite conocido:** el tablero trae las últimas 500 recepciones y calcula los promedios en el navegador. Con años de historia habría que mover esos cálculos a la base.
- **Límite conocido:** guardar necesita conexión. Para acopios sin señal falta la cola de envío diferido.

## 4. Quién lo usa y quién lo mantiene

- **Usuarios:** recibidores (a diario, en la playa de recepción) y jefes de acopio o de calidad (tablero y auditoría).
- **Quién paga:** la empresa que recibe el grano. Hipótesis de precio: suscripción mensual por punto de recepción. **El monto no está validado con ningún cliente.**
- **Mantenimiento:**
  - Reentrenar el clasificador con muestras reales de cada zona y cada cosecha. Las correcciones que hacen los recibidores quedan guardadas y sirven de ejemplos (`pruebas/entrenar_cnn.py`).
  - Mantener la tabla de descuentos, que cada empresa edita sola desde el panel.
  - Actualizar dependencias y el modelo de IA configurado.
- **Después del evento:** un piloto gratuito en un acopio durante una cosecha, a cambio de muestras reales y de una carta de referencia.
