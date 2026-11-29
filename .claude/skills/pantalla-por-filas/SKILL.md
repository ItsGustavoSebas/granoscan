---
name: pantalla-por-filas
description: >-
  Use this skill when designing or redesigning a GranoScan screen where someone
  creates or edits something (a reception, a supplier, the discount table, the
  collection point data) and it feels heavy, text-heavy or confusing on mobile.
  It is the procedure behind the "pantalla por filas": essentials on top, every
  optional field a row with its current value that opens a sheet.
---

# Pantalla por filas: crear o editar algo

Viene de Venduo, donde salió del formulario de producto: tenía todos los campos abiertos,
cada uno con su rótulo y su frase de ayuda, y se leía en vez de mirarse. En GranoScan
vale igual, y más: el recibidor llena la recepción de pie, al sol y con guantes.

## 1. Mirar la pantalla real antes de opinar

Capturas a **375 px** (Playwright, a `.playwright-mcp/`). Contar cuántos campos están
abiertos y cuántos son de verdad obligatorios, cuántas frases de ayuda hay, y qué se
escribe que podría tocarse: un número, un sí o no, elegir de una lista.

## 2. Recortar con _distill_

Invocar `impeccable` con `distill`. La pregunta es una sola: **¿sin qué no se puede
guardar?** En una recepción: la placa y el productor. Eso va arriba, grande y escrito
ahí mismo. Lo demás:

| Si el dato…                                | Va como                                          |
| ------------------------------------------ | ------------------------------------------------ |
| Es lo mínimo para que exista               | Campo arriba, grande, sin rótulo visible         |
| Es un número que se cambia casi siempre    | En su fila, con teclado numérico (peso, humedad) |
| Es un sí o no                              | Interruptor en la fila                           |
| Se elige de una lista (proveedor, punto)   | Fila con su valor, que abre una hoja             |
| Es una explicación                         | La descripción de su hoja, nunca bajo el campo   |

Agrupar las filas en dos o tres tarjetas **por para qué sirven** ("la carga", "la
muestra"), no por tipo de campo. Cada grupo es una `.pieza-tarjeta` con las filas
separadas por una regla, y la pantalla queda quieta al deslizar.

## 3. Proponer con boceto

Antes de escribir código: **dos opciones como máximo, en texto a 375 px**, con una
recomendada. Para eso está el agente `disenador`. La persona elige.

## 4. Construir

- Cada fila muestra **el valor actual en palabras** ("Acopio Norte", "13,0 %", "Sin
  agregar"). Lo vacío en tinta al 65%; lo cargado, en negrita.
- Tocar una fila abre una hoja con ese ajuste solo: sale de abajo en el celular.
- **Se sugiere en vez de preguntar**: el proveedor de la última recepción de esa placa,
  el punto de recepción del recibidor.
- La acción principal, fija abajo en una `.pieza-bandeja`, a 48 px.
- Un error pinta su fila en la señal con su mensaje, y un aviso dice "Revisa lo que quedó
  marcado".
- Abrir algo y no completarlo no es un error.

## 5. Revisar con _polish_

Invocar `impeccable` con `polish`. Lo que más se escapa: un rótulo que se parte en dos
renglones porque el valor ocupa lugar (acortarlo), fichas que bajan de renglón a su ancho
(van en grilla de columnas iguales o en una franja que se desliza), objetivos de menos de
48 px y texto secundario por debajo de tinta al 65%.

## 6. Verificar de verdad

375 y 1280 px sin desplazamiento horizontal, cada hoja abierta, guardar uno vacío para
ver los errores, y en modo avión si la pantalla es de la app del recibidor.

## Pantallas candidatas

Datos del camión (PRD §12, pantalla 2), la tabla de descuentos del panel, los
proveedores y los recibidores.
