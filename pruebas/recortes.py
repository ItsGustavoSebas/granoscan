"""Convierte las fotos de granos descargadas en tiras de recortes crudos, para pruebas/volcar.ts.

Uso: python pruebas/recortes.py <carpeta soybean-seeds> <carpeta de salida> [lado]
Cada clase queda en <clase>.rgb: un recorte de lado×lado tras otro, 3 bytes por píxel.
"""
import os, sys
from PIL import Image

origen, salida = sys.argv[1], sys.argv[2]
lado = int(sys.argv[3]) if len(sys.argv) > 3 else 64
os.makedirs(salida, exist_ok=True)
for clase in ("intacto", "quebrado", "piel_danada", "manchado", "inmaduro"):
    n = 0
    with open(os.path.join(salida, clase + ".rgb"), "wb") as f:
        for nombre in sorted(os.listdir(os.path.join(origen, clase))):
            try:
                img = Image.open(os.path.join(origen, clase, nombre)).convert("RGB").resize((lado, lado), Image.BOX)
            except Exception:
                continue  # archivo incompleto
            f.write(img.tobytes())
            n += 1
    print(clase, n)
