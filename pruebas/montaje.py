"""Arma bandejas de prueba con granos REALES: recortes del conjunto público pegados sobre una
bandeja azul, al tamaño con que la app los ve. Usa solo granos que el clasificador no vio al entrenar.

Uso: python pruebas/montaje.py <carpeta soybean-seeds> <carpeta de salida> [cantidad de bandejas]
Escribe bandeja-real-N.jpg, .rgba y .json (dónde está cada grano y de qué clase es).
"""
import json, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from sklearn.model_selection import train_test_split

origen, salida = sys.argv[1], sys.argv[2]
cuantas = int(sys.argv[3]) if len(sys.argv) > 3 else 3
# "prueba": granos que el clasificador no vio. "entrenamiento": los demás, para entrenar con el proceso de la app.
parte = sys.argv[4] if len(sys.argv) > 4 else "prueba"
os.makedirs(salida, exist_ok=True)
CARPETAS = ["intacto", "quebrado", "piel_danada", "manchado", "inmaduro"]
CLASE = {"intacto": "sano", "quebrado": "quebrado", "piel_danada": "danado", "manchado": "danado", "inmaduro": "verde"}

# La misma partición que el entrenamiento: mismos archivos, mismo orden, misma semilla.
archivos, etiquetas = [], []
for k, c in enumerate(CARPETAS):
    for nombre in sorted(os.listdir(os.path.join(origen, c))):
        try:
            Image.open(os.path.join(origen, c, nombre)).verify()
        except Exception:
            continue
        archivos.append(os.path.join(origen, c, nombre))
        etiquetas.append(k)
entreno, prueba = train_test_split(np.arange(len(archivos)), test_size=0.2, random_state=7, stratify=etiquetas)
elegidos = prueba if parte == "prueba" else entreno
por_carpeta = {c: [archivos[i] for i in elegidos if etiquetas[i] == k] for k, c in enumerate(CARPETAS)}

W, H, D = 1400, 980, 46  # la app analiza a 1.400 píxeles de ancho; cada grano queda de unos 46
# En la prueba, la mezcla se parece a una muestra de verdad; para entrenar, las clases van parejas.
MEZCLA = [("intacto", 62), ("quebrado", 10), ("piel_danada", 7), ("manchado", 7), ("inmaduro", 10)]
if parte != "prueba":
    MEZCLA = [("intacto", 24), ("quebrado", 24), ("piel_danada", 12), ("manchado", 12), ("inmaduro", 24)]
prefijo = ("bandeja-variada" if os.environ.get("VARIAR") else "bandeja-real") if parte == "prueba" else "bandeja-entreno"
for n in range(cuantas):
    random.seed((100 if parte == "prueba" else 5000) + n)
    # cada bandeja, con su luz, su azul y su tamaño de grano: como fotos tomadas en momentos distintos
    D = random.choice([40, 44, 46, 50, 56]) if parte != "prueba" else 46
    azul = (38 + random.randint(-14, 14), 92 + random.randint(-18, 18), 196 + random.randint(-30, 20)) if parte != "prueba" else (38, 92, 196)
    # cómo «revela» la cámara esta bandeja: contraste, calidez y saturación
    gama = random.uniform(0.75, 1.45)
    calidez = random.uniform(0, 1)
    TINTE = (1.0, 0.9, random.uniform(0.5, 0.75))
    saturacion = random.uniform(0.8, 2.6)
    img = Image.new("RGB", (W, H), (150, 140, 125))
    ImageDraw.Draw(img).rounded_rectangle((36, 36, W - 36, H - 36), 36, fill=azul)
    lista = [(c, f) for c, cant in MEZCLA for f in random.sample(por_carpeta[c], cant)]
    random.shuffle(lista)
    granos = []
    for k, (c, f) in enumerate(lista):
        fila, col = divmod(k, 12)
        x = 150 + col * 100 + random.uniform(-14, 14)
        y = 120 + fila * 100 + random.uniform(-14, 14)
        g = Image.open(f).convert("RGB")
        # el grano viene sobre negro, en un círculo: esa es la máscara
        a = np.asarray(g).max(axis=2)
        yy, xx = np.mgrid[0:g.height, 0:g.width]
        circ = (xx - g.width / 2) ** 2 + (yy - g.height / 2) ** 2 < (g.width * 0.47) ** 2
        masc = Image.fromarray(((a > 45) & circ).astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(2))
        if parte != "prueba" or os.environ.get("VARIAR"):
            # Las fotos del conjunto son de laboratorio: grano pálido, luz dura. Un teléfono al aire libre
            # da un grano más amarillo, más saturado y con otro contraste. Se simula por bandeja.
            arr = np.asarray(g).astype(np.float32) / 255
            arr = arr ** gama                                   # contraste
            arr = arr * (1 - calidez * (1 - np.array(TINTE, dtype=np.float32)))  # tinte cálido
            gris = arr.mean(axis=2, keepdims=True)
            arr = gris + (arr - gris) * saturacion              # saturación
            g = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))
        d = int(D * random.uniform(0.92, 1.08))
        g = g.resize((d, d), Image.LANCZOS).rotate(random.uniform(0, 360), resample=Image.BICUBIC)
        masc = masc.resize((d, d), Image.LANCZOS).rotate(0)
        img.paste(g, (int(x - d / 2), int(y - d / 2)), masc)
        granos.append({"x": x / W, "y": y / H, "clase": CLASE[c], "origen": c})
    img = img.filter(ImageFilter.GaussianBlur(0.4 if parte == "prueba" else random.uniform(0.2, 0.9)))
    if parte != "prueba":
        # luz y tinte de la foto entera
        a = np.asarray(img).astype(np.float32) * random.uniform(0.82, 1.15) * np.array([random.uniform(0.94, 1.06) for _ in range(3)], dtype=np.float32)
        img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    base = os.path.join(salida, f"{prefijo}-{n + 1}")
    if parte == "prueba":
        img.save(base + ".jpg", quality=90)
    else:
        # la app guarda y analiza JPEG: se pasa por la misma compresión
        import io
        b = io.BytesIO(); img.save(b, "JPEG", quality=random.choice([70, 80, 88])); img = Image.open(b).convert("RGB")
    open(base + ".rgba", "wb").write(img.convert("RGBA").tobytes())
    json.dump({"w": W, "h": H, "granos": granos, "fuente": "Soybean Seeds, Lin et al., Mendeley Data, CC BY 4.0"}, open(base + ".json", "w"))
    if parte == "prueba" or n % 20 == 0:
        print(base, len(granos), "granos")
