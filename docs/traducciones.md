# Hoja de revisión de traducciones

Quechua, aymara y guaraní se tradujeron **sin un hablante nativo**. Esta hoja es para que alguien que hable el idioma los revise.

Cómo usarla: lea cada fila, corrija lo que esté mal en la columna de su idioma y devuelva la hoja. Una celda vacía significa que ese texto todavía sale en español. Los textos entre llaves, como `{n}`, son números que la app pone sola: no se traducen.

Los cambios se cargan en `src/i18n.tsx`. Cuando un idioma quede revisado, se cambia `revisado: false` por `true` en la lista `IDIOMAS` y desaparece el aviso de «traducción en borrador».

Cobertura actual: quechua 58 de 86 textos, aymara 49, guaraní 44.

| Clave | Español | Quechua | Aymara | Guaraní |
|---|---|---|---|---|
| `idioma` | Idioma | Simi | Aru | Ñe'ẽ |
| `nav.recepcion` | Recepción | Chaskiy | Katuqaña | Ñemog̃uahẽ |
| `nav.historial` | Historial | Ñawpaq chaskisqakuna | Nayra katuqatanaka |  |
| `nav.panel` | Panel |  |  |  |
| `nav.salir` | Salir | Lluqsiy | Mistuña | Sẽ |
| `nav.conCuenta` | Entrar con cuenta | Cuentawan yaykuy | Cuentampi mantaña | Eike cuenta reheve |
| `entrar` | Entrar | Yaykuy | Mantaña | Eike |
| `entrar.entrando` | Entrando… | Yaykushan… | Mantaski… | Oike hína… |
| `entrar.correo` | Correo |  |  |  |
| `entrar.clave` | Contraseña | Pakasqa simi | Imt'ata aru | Ñe'ẽ ñemi |
| `entrar.probar` | Probar sin cuenta | Mana cuentayuq qhawariy | Jan cuentampi yant'aña | Eha'ã cuenta'ỹre |
| `entrar.malas` | Correo o contraseña incorrectos. | Correo chayri pakasqa simi mana allinchu. | Correo jan ukax imt'ata aruw jan walïkiti. |  |
| `cargando` | Cargando… | Suyariy… | Suyt'am… | Eha'arõ… |
| `prueba.aviso` | Modo de prueba: la recepción no se guarda y los descuentos son de ejemplo. |  |  |  |
| `rec.nueva` | Nueva recepción | Musuq chaskiy | Machaq katuqaña | Ñemog̃uahẽ pyahu |
| `rec.placa` | Placa del camión | Camionpa placan | Camionan placapa | Camión placa |
| `rec.productor` | Productor | Tarpuq | Yapuchiri | Ñemitỹhára |
| `rec.productor.ej` | Nombre del productor | Tarpuqpa sutin | Yapuchirin sutipa | Ñemitỹhára réra |
| `rec.peso` | Peso bruto (t) | Tukuy llasaynin (t) | Taqpach jathi (t) | Pohyikue opaite (t) |
| `rec.humedad` | Humedad (%) | Juq'u kaynin (%) | Juri (%) | He'õ (%) |
| `continuar` | Continuar | Ñawpaqman | Sarantaña | Eho tenonde |
| `volver` | Volver | Kutiy | Kutt'aña | Jevy |
| `foto.titulo` | Foto de la muestra | Muestrapa fotun | Muestran fotopa | Techapyrã ra'anga |
| `foto.tituloN` | Foto {n} de la muestra | Muestrapa {n} ñiqin fotun |  |  |
| `foto.guia1` | 1. Extiende los granos en la bandeja, en una sola capa. | 1. Mujukunata bandejapi mast'ay, juk patallapi. |  |  |
| `foto.guia2` | 2. Toma la foto desde arriba, con la bandeja ocupando toda la imagen. | 2. Patamanta fotota jap'iy, bandeja tukuy fotota junt'achun. |  |  |
| `foto.guia3` | 3. Evita el sol directo y las sombras duras. | 3. Ama inti k'anchaypichu, nitaq llanthupichu. |  |  |
| `foto.tomar` | Tomar foto | Fotota jap'iy | Foto apsuña | Enohẽ ta'anga |
| `foto.galeria` | Elegir de la galería | Galeriamanta akllay | Galeriat ajlliña | Eiporavo galería-gui |
| `foto.n` | Foto {n} | Foto {n} | Foto {n} | Ta'anga {n} |
| `foto.sinGranos` | No se encontraron granos. Revisa que la bandeja ocupe toda la foto y que haya buena luz. |  |  |  |
| `foto.ilegible` | No se pudo leer la foto. Prueba con otra. |  |  |  |
| `foto.analizando` | Analizando la foto… | Fotota qhawashan… | Foto uñakipaski… | Ojehecha hína ta'anga… |
| `res.titulo` | Resultado | Tarisqa | Jikxatata | Ojejuhúva |
| `res.elegido` | Grano elegido: {clase}. Cámbialo si está mal clasificado: | Akllasqa muju: {clase}. Mana allinchu kaptin, tikray: |  |  |
| `res.tocar` | Toca un grano en la foto para corregir su clase. | Fotopi juk mujuta llamiy, clasenta allinchanapaq. |  |  |
| `res.contados` | {n} granos contados en {f} foto(s) · {d} dudosos | {n} muju yupasqa, {f} fotopi · {d} iskayrayaq | {n} jatha jakhuta, {f} fotona · {d} payacht\'ata | {n} ra'ỹi ojepapa, {f} ta'angápe · {d} oĩ py'amokõi |
| `res.corregidos` | {n} corregidos a mano | {n} makiwan allinchasqa |  |  |
| `res.rechazada` | Carga rechazada. | Apamusqan mana chaskisqachu. | Apanita yänakax janiw katuqatäkiti. |  |
| `res.descuento` | Descuento | Pisiyachiy | Iraqata | Ñemboguejy |
| `res.neto` | Peso neto | Ch'uya llasaynin | Q'uma jathi | Pohyikue potĩ |
| `res.agregar` | Agregar foto | Fotota yapay | Foto yapaña | Embojoapy ta'anga |
| `res.maximo` | Máximo 3 fotos | Kimsa fotolla |  |  |
| `res.confirmar` | Confirmar | Takyachiy | Chiqanchaña | Emoneĩ |
| `res.quitar` | Quitar esta foto | Kay fotota qichuy | Aka foto apaqaña | Eipe'a ko ta'anga |
| `res.editar` | Editar datos | Willaykunata allinchay | Yatiyawinak askichaña |  |
| `res.guardando` | Guardando la recepción… | Chaskiyta waqaychashan… | Katuqaña imaski… | Oñeñongatu hína… |
| `res.noGuardo` | No se guardó la recepción: {motivo}. Revisa la conexión y vuelve a intentar. |  |  |  |
| `bol.titulo` | Boleta de calidad | Allin kayninmanta boleta | Suma kankañat boleta | Boleta tekoporã rehegua |
| `bol.verificada` | Boleta verificada | Chiqanchasqa boleta | Chiqanchata boleta |  |
| `bol.original` | Este es el registro original de la recepción, tal como quedó guardado. |  |  |  |
| `bol.boleta` | Boleta |  |  |  |
| `bol.sinGuardar` | Sin guardar |  |  |  |
| `bol.acopio` | Acopio | Tantana wasi | Apthapiñ uta | Ñembyaty renda |
| `bol.fecha` | Fecha | P'unchay | Uru | Ára |
| `bol.placa` | Placa |  |  |  |
| `bol.pesoBruto` | Peso bruto | Tukuy llasaynin | Taqpach jathi | Pohyikue opaite |
| `bol.humedad` | Humedad | Juq'u kaynin | Juri | He'õ |
| `bol.granos` | Granos contados | Yupasqa mujukuna | Jakhuta jathanaka | Ra'ỹi ojepapáva |
| `bol.fuera` | Fuera de calidad | Mana allin | Jan suma | Naiporãiva |
| `bol.anulada` | Boleta anulada. |  |  |  |
| `bol.escanea` | Escanea para verificar | Chiqanchanapaq escaneay | Chiqanchañatak escaneaña | Escanea ehechajey hag̃ua |
| `bol.escaneaDetalle` | Foto, conteo y hora de la recepción. |  |  |  |
| `bol.sinQr` | Esta boleta no se guardó, así que no tiene código QR. |  |  |  |
| `bol.codigo` | Código de esta boleta |  |  |  |
| `bol.codigoDetalle` | Quien lo escanee verá esta misma página. |  |  |  |
| `bol.pdf` | Descargar PDF | PDF-ta uraykachiy | PDF apaqaña | Emboguejy PDF |
| `bol.pdfGenerando` | Generando PDF… |  |  |  |
| `bol.pdfError` | No se pudo generar el PDF. Vuelve a intentar. |  |  |  |
| `bol.cargando` | Cargando la boleta… | Boletata apamushan… |  |  |
| `bol.noExiste` | No existe una boleta con este código. |  |  |  |
| `bol.error` | No se pudo cargar la boleta. Revisa la conexión y vuelve a intentar. |  |  |  |
| `aviso.oscura` | La foto salió oscura. Con más luz el resultado es más exacto. |  |  |  |
| `aviso.encuadre` | Se ve mucha mesa alrededor. Acerque el teléfono hasta que la bandeja llene la foto. |  |  |  |
| `aviso.amontonados` | Hay muchos granos pegados o encimados. Extiéndalos mejor y repita la foto. |  |  |  |
| `aviso.pocos` | Hay pocos granos en la foto. Con más granos, o con otra foto, el resultado representa mejor la carga. |  |  |  |
| `ia.revisar` | Revisar los {n} dudosos con IA |  |  |  |
| `ia.revisando` | La IA está revisando los granos dudosos… |  |  |  |
| `ia.listo` | La IA revisó {n} granos y cambió la clase de {m}. |  |  |  |
| `ia.fallo` | La IA no está disponible ahora. El resultado queda como estaba. |  |  |  |
| `clase.sano` | Sano | Allin | Suma | Hesãi |
| `clase.quebrado` | Quebrado | P'akisqa | P'akita | Jeka |
| `clase.danado` | Dañado | Waqllisqa | Jan walt'ata | Mbyaipyre |
| `clase.verde` | Verde | Q'umir | Ch'uxña | Aky |
| `clase.impureza` | Impureza | Qhilli | Q'añu | Ky'a |
