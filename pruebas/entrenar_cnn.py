"""Entrena una red convolucional pequeña para clasificar granos de soya, con fotos reales.

Datos: «Soybean Seeds» (Lin et al., Mendeley Data, DOI 10.17632/v6vzvfszj6.6, CC BY 4.0).
La entrada de cada grano la calcula pruebas/volcar.ts con el mismo código de la app.

Uso: python pruebas/entrenar_cnn.py <carpeta con X.f32, y.u8, meta.json> [--guardar]
La red corre después en el teléfono, en src/vision/clasificador.ts.
"""
import base64, json, os, sys
import numpy as np
import torch
import torch.nn as nn
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split

torch.manual_seed(0)
np.random.seed(0)
torch.set_num_threads(6)

CLASES = ["sano", "quebrado", "danado", "verde"]


def leer(carpeta):
    meta = json.load(open(f"{carpeta}/meta.json"))
    X = np.fromfile(f"{carpeta}/X.f32", dtype=np.float32).reshape(meta["n"], meta["d"])
    y = np.fromfile(f"{carpeta}/y.u8", dtype=np.uint8)
    if not meta.get("clases_directas"):
        # recortes directos del conjunto: intacto → sano; quebrado; piel dañada y manchado → dañado; inmaduro → verde
        y = np.array([0, 1, 2, 2, 3])[y]
    return meta, X, y.astype(np.int64)


argumentos = [a for a in sys.argv[1:] if not a.startswith("--")]
meta, X, y = leer(argumentos[0])
LADO, R = meta["lado"], meta["rasgos"]
P = LADO * LADO * 3
if len(argumentos) > 1:
    # entrenamiento y prueba ya vienen separados (granos distintos, pasados por el análisis de la app)
    Xe, ye = X, y
    _, Xp, yp = leer(argumentos[1])
else:
    Xe, Xp, ye, yp = train_test_split(X, y, test_size=0.2, random_state=7, stratify=y)
N = len(ye) + len(yp)
media = Xe[:, P:].mean(axis=0)
desvio = Xe[:, P:].std(axis=0) + 1e-6


def tensores(X):
    img = torch.tensor(X[:, :P].reshape(-1, LADO, LADO, 3)).permute(0, 3, 1, 2).contiguous()  # canales primero
    ras = torch.tensor((X[:, P:] - media) / desvio, dtype=torch.float32)
    return img, ras


CANALES = tuple(int(v) for v in os.environ.get("CANALES", "16,32,64").split(","))


class Red(nn.Module):
    def __init__(self):
        super().__init__()
        c1, c2, c3 = CANALES
        self.conv = nn.ModuleList([nn.Conv2d(3, c1, 3, padding=1), nn.Conv2d(c1, c2, 3, padding=1), nn.Conv2d(c2, c3, 3, padding=1)])
        self.densa1 = nn.Linear(c3 + R, 64)
        self.densa2 = nn.Linear(64, len(CLASES))
        self.soltar = nn.Dropout(0.3)

    def forward(self, img, ras):
        x = img
        for k, c in enumerate(self.conv):
            x = torch.relu(c(x))
            if k < 2:
                x = torch.max_pool2d(x, 2)
        x = x.mean(dim=(2, 3))  # promedio de cada canal
        x = torch.cat([x, ras], dim=1)
        return self.densa2(self.soltar(torch.relu(self.densa1(x))))


def aumentar(img):
    # giros y espejos: un grano es el mismo en cualquier posición
    k = np.random.randint(4)
    img = torch.rot90(img, k, dims=(2, 3))
    if np.random.rand() < 0.5:
        img = torch.flip(img, dims=(3,))
    # un poco de cambio de luz y de color, solo donde hay grano
    hay = (img.abs().sum(dim=1, keepdim=True) > 0).float()
    luz = torch.empty(len(img), 1, 1, 1).uniform_(0.88, 1.12)
    tinte = torch.empty(len(img), 3, 1, 1).uniform_(0.95, 1.05)
    return ((img + 1) * luz * tinte - 1) * hay


ie, re_ = tensores(Xe)
ip, rp = tensores(Xp)
te, tp = torch.tensor(ye), torch.tensor(yp)
pesos = torch.tensor([len(ye) / (len(CLASES) * (ye == k).sum()) for k in range(len(CLASES))], dtype=torch.float32)
red = Red()
EPOCAS = int(os.environ.get("EPOCAS", "60"))
opt = torch.optim.AdamW(red.parameters(), lr=2e-3, weight_decay=1e-3)
plan = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=4e-3, total_steps=EPOCAS * (len(ye) // 64 + 1))
perdida = nn.CrossEntropyLoss(weight=pesos, label_smoothing=0.05)
for epoca in range(EPOCAS):
    red.train()
    orden = torch.randperm(len(ye))
    for a in range(0, len(ye), 64):
        idx = orden[a:a + 64]
        opt.zero_grad()
        perdida(red(aumentar(ie[idx]), re_[idx]), te[idx]).backward()
        opt.step()
        plan.step()
    if (epoca + 1) % 10 == 0:
        red.eval()
        with torch.no_grad():
            ac = (red(ip, rp).argmax(1) == tp).float().mean().item()
        print(f"época {epoca + 1}: {ac:.1%} en la prueba")

red.eval()
with torch.no_grad():
    # promedio de las 8 posiciones del grano: giros y espejos
    prob = 0
    for k in range(4):
        for espejo in (False, True):
            g = torch.rot90(ip, k, dims=(2, 3))
            if espejo:
                g = torch.flip(g, dims=(3,))
            prob = prob + torch.softmax(red(g, rp), dim=1)
    prob = (prob / 8).numpy()
    simple = torch.softmax(red(ip, rp), dim=1).numpy()


def medir(nombre, pred):
    ok = int((pred == yp).sum())
    m = confusion_matrix(yp, pred, labels=range(len(CLASES)))
    print(f"\n{nombre}: {ok} de {len(yp)} ({ok / len(yp):.1%})")
    print("real \\ dicho".ljust(14) + "".join(c.rjust(9) for c in CLASES))
    for k, c in enumerate(CLASES):
        print(c.ljust(14) + "".join(str(v).rjust(9) for v in m[k]) + f"   acierta {m[k][k] / max(1, m[k].sum()):.0%}")
    binario = int(((pred == 0) == (yp == 0)).sum())
    print(f"   sano contra defecto: {binario} de {len(yp)} ({binario / len(yp):.1%}); "
          f"defectos que pasan por sanos: {int(((pred == 0) & (yp != 0)).sum())} de {int((yp != 0).sum())}; "
          f"sanos marcados como defecto: {int(((pred != 0) & (yp == 0)).sum())} de {int((yp == 0).sum())}")
    return {"aciertos": ok, "total": int(len(yp)), "confusion": m.tolist(), "sano_o_defecto": binario}


print(f"\nGranos reales: {N}. Entrenamiento: {len(ye)}. Prueba (nunca vistos al entrenar): {len(yp)}.")
r_simple = medir("Red convolucional, una pasada", simple.argmax(1))
r_ocho = medir("Red convolucional, promedio de 8 posiciones", prob.argmax(1))
seg = simple.max(axis=1)
for umbral in (0.5, 0.6, 0.7, 0.8):
    firmes = seg >= umbral
    print(f"   con seguridad >= {umbral}: decide {firmes.mean():.0%} de los granos y acierta {(simple.argmax(1)[firmes] == yp[firmes]).mean():.0%}")

# En una muestra real hay muchos más granos sanos que defectuosos. Se prueba pedirle menos
# seguridad a «sano»: si su probabilidad pasa de un piso, el grano es sano.
print("\nPiso para llamar sano a un grano:")
for piso in (0.5, 0.4, 0.3, 0.25, 0.2, 0.15):
    pred = np.where(simple[:, 0] >= piso, 0, 1 + simple[:, 1:].argmax(1))
    ok = (pred == yp).mean()
    pasan = int(((pred == 0) & (yp != 0)).sum())
    falsos = int(((pred != 0) & (yp == 0)).sum())
    print(f"   piso {piso}: clase correcta {ok:.1%} · defectos que pasan por sanos {pasan} de {int((yp != 0).sum())} · sanos marcados como defecto {falsos} de {int((yp == 0).sum())}")

if "--guardar" in sys.argv:
    b64 = lambda a: base64.b64encode(np.ascontiguousarray(a, dtype=np.float32).tobytes()).decode()
    modelo = {
        "version": "cnn-1",
        "fuente": "Soybean Seeds, Lin et al., Mendeley Data, DOI 10.17632/v6vzvfszj6.6, CC BY 4.0",
        "clases": CLASES, "lado": LADO, "rasgos": R,
        "media": b64(media), "desvio": b64(desvio),
        # pesos de cada convolución en el orden [salida][entrada][fila][columna]
        "conv": [{"entradas": c.in_channels, "salidas": c.out_channels, "pesos": b64(c.weight.detach().numpy()), "sesgos": b64(c.bias.detach().numpy())} for c in red.conv],
        # pesos de cada capa densa en el orden [salida][entrada]
        "densas": [{"entradas": d.in_features, "salidas": d.out_features, "pesos": b64(d.weight.detach().numpy()), "sesgos": b64(d.bias.detach().numpy())} for d in (red.densa1, red.densa2)],
        "evaluacion": {"granos": int(N), "entrenamiento": int(len(ye)), "prueba": int(len(yp)), "red": r_simple, "red_8_posiciones": r_ocho},
        # un caso para comprobar que la app calcula lo mismo que el entrenamiento
        "comprobacion": {"entrada": b64(Xp[0]), "salida": [float(v) for v in simple[0]]},
    }
    json.dump(modelo, open("public/modelo-granos.json", "w"))
    print("\nModelo guardado en public/modelo-granos.json:", round(os.path.getsize("public/modelo-granos.json") / 1024), "KB")
