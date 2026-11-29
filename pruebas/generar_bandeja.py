"""Genera una foto sintética de bandeja con granos, para probar el análisis sin granos reales.
Uso: python3 pruebas/generar_bandeja.py salida.png  (escribe también salida.rgba y salida.json)"""
import json, math, random, sys
from PIL import Image, ImageDraw, ImageFilter

random.seed(11)
W, H = 1000, 700
img = Image.new("RGB", (W, H), (150, 140, 125))          # mesa
d = ImageDraw.Draw(img)
d.rounded_rectangle((30, 30, W - 30, H - 30), 30, fill=(38, 92, 196))  # bandeja azul

clases = ["sano"] * 90 + ["quebrado"] * 7 + ["danado"] * 5 + ["verde"] * 4 + ["impureza"] * 2
random.shuffle(clases)
color = {"sano": (220, 186, 118), "quebrado": (224, 190, 124), "danado": (112, 76, 46),
         "verde": (150, 176, 82), "impureza": (96, 97, 100)}
# Con --dificil los defectos se parecen más al grano sano: daño leve, verde amarillento y quebrados grandes.
DIFICIL = "--dificil" in sys.argv
if DIFICIL:
    random.seed(23)
    random.shuffle(clases)
    color.update({"danado": (150, 112, 70), "verde": (188, 180, 96)})
k = 0
for fila in range(9):
    for col in range(12):
        c = clases[k]; k += 1
        x = 110 + col * 71 + random.uniform(-9, 9)
        y = 95 + fila * 64 + random.uniform(-7, 7)
        rx, ry = (17, 14)
        if c == "quebrado": rx, ry = (13, 10) if DIFICIL else (11, 9)
        if c == "impureza": rx, ry = (26, 7)
        capa = Image.new("RGBA", (80, 80), (0, 0, 0, 0))
        dd = ImageDraw.Draw(capa)
        r, g, b = [max(0, min(255, v + random.randint(-10, 10))) for v in color[c]]
        dd.ellipse((40 - rx, 40 - ry, 40 + rx, 40 + ry), fill=(r, g, b, 255))
        capa = capa.rotate(random.uniform(0, 180))
        img.paste(capa, (int(x) - 40, int(y) - 40), capa)

# Luz despareja y un poco de desenfoque, como en una foto real.
luz = Image.linear_gradient("L").resize((W, H)).rotate(35).point(lambda v: 150 + v * 0.4)
img = Image.composite(img, Image.new("RGB", (W, H), (0, 0, 0)), luz).filter(ImageFilter.GaussianBlur(0.8))

# Con --pegados se agregan pares y tríos de granos sanos que se tocan.
extra = 0
if "--pegados" in sys.argv:
    random.seed(5)
    d2 = ImageDraw.Draw(img)
    for j in range(8):
        cx, cy = 150 + j * 95, 668 - 0
        cuantos = 2 if j % 2 == 0 else 3
        for m in range(cuantos):
            x = cx + m * 27 - 20; y = 646 + (m % 2) * 5
            d2.ellipse((x - 16, y - 11, x + 16, y + 11), fill=(220, 186, 118))
            extra += 1
    img = img.filter(ImageFilter.GaussianBlur(0.5))

salida = sys.argv[1]
img.save(salida)
open(salida.replace(".png", ".rgba"), "wb").write(img.convert("RGBA").tobytes())
esperado = {c: clases.count(c) for c in set(clases)}
esperado["sano"] += extra
json.dump({"w": W, "h": H, "esperado": esperado}, open(salida.replace(".png", ".json"), "w"))
print(esperado)
