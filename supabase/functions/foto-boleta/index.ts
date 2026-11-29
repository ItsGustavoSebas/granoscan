// GranoScan: enlaces temporales de las fotos de una boleta.
// La página pública del QR la llama con el código de la boleta y recibe
// un enlace de una hora por cada foto. El bucket sigue siendo privado.
//
// Uso desde la app:
//   supabase.functions.invoke('foto-boleta', { body: { codigo } })
//
// En el panel de Supabase, esta función debe tener "Verify JWT" apagado:
// la llama un visitante sin cuenta, solo con la clave pública del proyecto.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";

export default {
  fetch: withSupabase({ auth: "publishable" }, async (req, ctx) => {
    let codigo = "";
    try {
      codigo = String((await req.json()).codigo ?? "");
    } catch (_) {
      return Response.json({ error: "Falta el código de la boleta." }, { status: 400 });
    }
    if (!/^[0-9a-zA-Z]{8,64}$/.test(codigo)) {
      return Response.json({ error: "Código no válido." }, { status: 400 });
    }

    const admin = ctx.supabaseAdmin;

    const { data: recepcion, error } = await admin
      .from("recepciones")
      .select("id")
      .eq("codigo_publico", codigo)
      .neq("estado", "borrador")
      .maybeSingle();
    if (error) return Response.json({ error: error.message }, { status: 500 });
    if (!recepcion) return Response.json({ error: "Boleta no encontrada." }, { status: 404 });

    const { data: fotos } = await admin
      .from("fotos")
      .select("orden, ruta")
      .eq("recepcion_id", recepcion.id)
      .order("orden");

    const enlaces = [];
    for (const foto of fotos ?? []) {
      const { data } = await admin.storage.from("fotos").createSignedUrl(foto.ruta, 3600);
      if (data?.signedUrl) enlaces.push({ orden: foto.orden, url: data.signedUrl });
    }
    return Response.json({ fotos: enlaces });
  }),
};
