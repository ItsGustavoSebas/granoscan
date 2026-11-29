// GranoScan: puente con la IA (OpenAI). La clave vive aquí, como secreto de la función,
// y nunca en la app. Solo la pueden llamar usuarios con sesión iniciada.
//
// Secretos que hay que cargar en Supabase (Edge Functions → Secrets):
//   OPENAI_API_KEY   la clave de la API de OpenAI
//   OPENAI_MODEL     opcional; el modelo a usar. Debe aceptar imágenes. Por omisión: gpt-4o-mini
//
// Dos usos, según "tipo":
//   orden  → entiende lo que dijo la persona y elige acciones de la app
//   granos → clasifica un mosaico de recortes de granos dudosos
//
// En el panel de Supabase, "Verify JWT with legacy secret" debe estar apagado:
// la sesión la valida withSupabase con auth "user".
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";

const MODELO = Deno.env.get("OPENAI_MODEL") ?? "gpt-4o-mini";
const CLASES = ["sano", "quebrado", "danado", "verde", "impureza"];

const GUION = `Eres el asistente de voz de GranoScan, una app con la que el recibidor de un acopio de soya en Bolivia fotografía una muestra de granos y obtiene el descuento y una boleta con código QR. La persona que te habla sabe poco de tecnología y está trabajando, con las manos ocupadas.

Tu trabajo es entender lo que dijo y elegir qué debe hacer la app.

Reglas:
- Responde SOLO con un objeto JSON: {"decir": "...", "acciones": [{"nombre": "...", "args": {}}]}.
- Usa únicamente acciones que estén en la lista "acciones" que recibes. Si ninguna corresponde, deja "acciones" vacío y di en "decir" qué sí puede pedir.
- "decir" se lee en voz alta: español sencillo, tuteando (usa "tú", nunca "usted" ni "vos"), máximo dos frases cortas, sin palabras técnicas.
- No inventes datos: ni placas, ni pesos, ni nombres, ni resultados. Usa solo lo que dijo la persona y lo que viene en "estado". Si falta algo, pregúntalo.
- Los números van como texto con coma decimal ("28,4"). Las placas, en el formato 1234-ABC.
- Si la persona pregunta cómo se hace algo, explícalo según el paso en que está.
- Si pide algo que la app no hace, dilo con claridad.
- Si la persona pregunta por algo que está en "estado" (cuántos camiones, qué productor, cuánto descuento), contesta en "decir" con las cifras de "estado", aunque además elijas una acción.
- Si dice que quiere escanear, recibir o analizar una muestra o un camión, usa "escanear_muestra" con los datos que haya dicho (productor, placa, peso, humedad).

El proceso tiene cuatro pasos: 1) datos del camión: placa, productor, peso y humedad, todos opcionales; 2) foto de los granos extendidos en una sola capa sobre la bandeja; 3) resultado: los aros de color marcan los granos con defecto y se puede tocar un grano para corregirlo; 4) boleta con código QR, que se puede descargar en PDF.
Clases de grano: sano, quebrado, dañado, verde, impureza.`;

const GUIA_GRANOS = `La imagen es un mosaico de recortes de granos de soya, cada uno en una celda numerada desde 1 (el número está en la esquina de la celda), de izquierda a derecha y de arriba abajo. Clasifica el objeto central de cada celda en una de estas clases:
- sano: grano entero, amarillo o beige, liso.
- quebrado: grano partido, mitad o trozo.
- danado: oscuro, manchado, arrugado, con hongo o quemado.
- verde: grano verdoso, inmaduro.
- impureza: no es un grano de soya (palito, piedra, cáscara, tierra, otra semilla).
Responde SOLO con un objeto JSON: {"clases": {"1": "sano", "2": "danado"}} con todas las celdas. Si una celda no se distingue, usa "sano".`;

async function preguntar(mensajes: unknown[]) {
  const clave = Deno.env.get("OPENAI_API_KEY");
  if (!clave) return { status: 503, error: "La IA no está configurada: falta OPENAI_API_KEY en los secretos de la función." };
  let r: Response;
  try {
    r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODELO, messages: mensajes, response_format: { type: "json_object" } }),
    });
  } catch (_) {
    return { status: 502, error: "No se pudo conectar con OpenAI." };
  }
  const j = await r.json().catch(() => null);
  if (!r.ok) return { status: 502, error: j?.error?.message ?? `OpenAI respondió ${r.status}.` };
  try {
    return { status: 200, datos: JSON.parse(j.choices[0].message.content) };
  } catch (_) {
    return { status: 502, error: "La respuesta del modelo no se pudo leer." };
  }
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req) => {
    let cuerpo: any;
    try {
      cuerpo = await req.json();
    } catch (_) {
      return Response.json({ error: "Falta el cuerpo de la petición." }, { status: 400 });
    }

    if (cuerpo?.tipo === "orden") {
      const texto = String(cuerpo.texto ?? "").slice(0, 500);
      if (!texto) return Response.json({ error: "Falta el texto." }, { status: 400 });
      const acciones = Array.isArray(cuerpo.acciones) ? cuerpo.acciones.slice(0, 30) : [];
      const entrada = JSON.stringify({ dijo: texto, pantalla: cuerpo.pantalla ?? "", estado: cuerpo.estado ?? {}, acciones }).slice(0, 6000);
      const r = await preguntar([
        { role: "system", content: GUION },
        { role: "user", content: entrada },
      ]);
      if (r.error) return Response.json({ error: r.error }, { status: r.status });
      const permitidas = new Set(acciones.map((a: any) => a?.nombre));
      const elegidas = (Array.isArray(r.datos?.acciones) ? r.datos.acciones : [])
        .filter((a: any) => permitidas.has(a?.nombre))
        .slice(0, 5)
        .map((a: any) => ({ nombre: String(a.nombre), args: a.args && typeof a.args === "object" ? a.args : {} }));
      return Response.json({ decir: String(r.datos?.decir ?? "").slice(0, 400), acciones: elegidas });
    }

    if (cuerpo?.tipo === "granos") {
      const imagen = String(cuerpo.imagen ?? "");
      const cantidad = Math.min(60, Math.max(1, Number(cuerpo.cantidad) || 0));
      if (!imagen.startsWith("data:image/") || imagen.length > 2_500_000) {
        return Response.json({ error: "Imagen no válida o demasiado grande." }, { status: 400 });
      }
      const r = await preguntar([
        { role: "system", content: GUIA_GRANOS },
        {
          role: "user",
          content: [
            { type: "text", text: `El mosaico tiene ${cantidad} celdas.` },
            { type: "image_url", image_url: { url: imagen } },
          ],
        },
      ]);
      if (r.error) return Response.json({ error: r.error }, { status: r.status });
      const clases: Record<string, string> = {};
      for (let k = 1; k <= cantidad; k++) {
        const c = String(r.datos?.clases?.[String(k)] ?? "").toLowerCase().replace("ñ", "n");
        if (CLASES.includes(c)) clases[String(k)] = c;
      }
      return Response.json({ clases, modelo: MODELO });
    }

    return Response.json({ error: "Tipo de petición desconocido." }, { status: 400 });
  }),
};
