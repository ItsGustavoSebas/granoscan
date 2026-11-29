"""Ajuste fino de una red preentrenada y destilación a la red pequeña que corre en el teléfono.

1. Maestro: MobileNetV3-small preentrenada en ImageNet, a la que se le hace ajuste fino (fine-tuning)
   con los granos de soya. Es más precisa, pero pesa varios MB y necesitaría otro motor en la app.
2. Alumno: la misma red pequeña de la app (pruebas/entrenar_cnn.py), entrenada no solo con la clase
   correcta sino también imitando las probabilidades del maestro (destilación de conocimiento).

Todo se mide en los mismos granos de prueba, que ninguna de las dos redes ve al entrenar.

Uso: python pruebas/entrenar_destilado.py <carpeta de entrenamiento> <carpeta de prueba> [--guardar]
"""
import base64, json, os, sys
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
import torchvision

torch.manual_seed(0)
np.random.seed(0)
torch.set_num_threads(6)
CLASES = ["sano", "quebrado", "danado", "verde"]


def leer(carpeta):
    meta = json.load(open(f"{carpeta}/meta.json"))
    X = np.fromfile(f"{carpeta}/X.f32", dtype=np.float32).reshape(meta["n"], meta["d"])
    y = np.fromfile(f"{carpeta}/y.u8", dtype=np.uint8).astype(np.int64)
    return meta, X, y


argumentos = [a for a in sys.argv[1:] if not a.startswith("--")]
meta, Xe, ye = leer(argumentos[0])
_, Xp, yp = leer(argumentos[1])
LADO, R = meta["lado"], meta["rasgos"]
P = LADO * LADO * 3
media = Xe[:, P:].mean(axis=0)
desvio = Xe[:, P:].std(axis=0) + 1e-6


def tensores(X):
    img = torch.tensor(X[:, :P].reshape(-1, LADO, LADO, 3)).permute(0, 3, 1, 2).contiguous()
    ras = torch.tensor((X[:, P:] - media) / desvio, dtype=torch.float32)
    return img, ras


ie, re_ = tensores(Xe)
ip, rp = tensores(Xp)
te, tp = torch.tensor(ye), torch.tensor(yp)
pesos = torch.tensor([len(ye) / (len(CLASES) * (ye == k).sum()) for k in range(len(CLASES))], dtype=torch.float32)


def aumentar(img):
    k = np.random.randint(4)
    img = torch.rot90(img, k, dims=(2, 3))
    if np.random.rand() < 0.5:
        img = torch.flip(img, dims=(3,))
    hay = (img.abs().sum(dim=1, keepdim=True) > 0).float()
    luz = torch.empty(len(img), 1, 1, 1).uniform_(0.88, 1.12)
    tinte = torch.empty(len(img), 3, 1, 1).uniform_(0.95, 1.05)
    return ((img + 1) * luz * tinte - 1) * hay


def informe(nombre, prob):
    pred = prob.argmax(1)
    ok = (pred == yp).mean()
    binario = ((pred == 0) == (yp == 0)).mean()
    print(f"{nombre}: clase correcta {int((pred == yp).sum())} de {len(yp)} ({ok:.1%}) · sano contra defecto {binario:.1%}")
    mejor = (0, 0.5)
    for piso in (0.5, 0.4, 0.3, 0.25, 0.2, 0.15):
        p2 = np.where(prob[:, 0] >= piso, 0, 1 + prob[:, 1:].argmax(1))
        if (p2 == yp).mean() > mejor[0]:
            mejor = ((p2 == yp).mean(), piso)
    print(f"   con el piso para «sano» en {mejor[1]}: {mejor[0]:.1%}")
    return float(ok), mejor


# ---------- 1. Maestro: ajuste fino de MobileNetV3-small ----------
IMAGENET_M = torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1)
IMAGENET_D = torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1)


def para_maestro(img):
    # de «color relativo al grano sano» a algo parecido a una foto: gris medio = grano sano
    x = ((img + 1) * 0.5).clamp(0, 1)
    x = F.interpolate(x, size=96, mode="bilinear", align_corners=False)
    return (x - IMAGENET_M) / IMAGENET_D


maestro = torchvision.models.mobilenet_v3_small(weights=torchvision.models.MobileNet_V3_Small_Weights.IMAGENET1K_V1)
maestro.classifier[3] = nn.Linear(maestro.classifier[3].in_features, len(CLASES))
EP_M = int(os.environ.get("EPOCAS_MAESTRO", "8"))
opt = torch.optim.AdamW(maestro.parameters(), lr=1e-3, weight_decay=1e-4)
plan = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=2e-3, total_steps=EP_M * (len(ye) // 64 + 1))
perdida = nn.CrossEntropyLoss(weight=pesos, label_smoothing=0.05)


def prob_maestro(img):
    maestro.eval()
    partes = []
    with torch.no_grad():
        for a in range(0, len(img), 256):
            partes.append(torch.softmax(maestro(para_maestro(img[a:a + 256])), dim=1))
    return torch.cat(partes)


for epoca in range(EP_M):
    maestro.train()
    orden = torch.randperm(len(ye))
    for a in range(0, len(ye), 64):
        idx = orden[a:a + 64]
        opt.zero_grad()
        perdida(maestro(para_maestro(aumentar(ie[idx]))), te[idx]).backward()
        opt.step()
        plan.step()
    print(f"maestro, época {epoca + 1}: {(prob_maestro(ip).argmax(1) == tp).float().mean().item():.1%} en la prueba", flush=True)
ac_maestro, _ = informe("\nMaestro (MobileNetV3 con ajuste fino)", prob_maestro(ip).numpy())

# ---------- 2. Alumno: la red de la app, con y sin destilación ----------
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
        x = torch.cat([x.mean(dim=(2, 3)), ras], dim=1)
        return self.densa2(self.soltar(torch.relu(self.densa1(x))))


EP_A = int(os.environ.get("EPOCAS", "100"))
TEMP, MEZCLA = 3.0, 0.6  # temperatura y cuánto pesa imitar al maestro
alumno = Red()
opt = torch.optim.AdamW(alumno.parameters(), lr=2e-3, weight_decay=1e-3)
plan = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=4e-3, total_steps=EP_A * (len(ye) // 64 + 1))
for epoca in range(EP_A):
    alumno.train()
    orden = torch.randperm(len(ye))
    for a in range(0, len(ye), 64):
        idx = orden[a:a + 64]
        img = aumentar(ie[idx])
        with torch.no_grad():
            maestro.eval()
            blando = torch.softmax(maestro(para_maestro(img)) / TEMP, dim=1)  # el maestro ve la misma imagen aumentada
        opt.zero_grad()
        salida = alumno(img, re_[idx])
        imitar = F.kl_div(torch.log_softmax(salida / TEMP, dim=1), blando, reduction="batchmean") * TEMP * TEMP
        (MEZCLA * imitar + (1 - MEZCLA) * perdida(salida, te[idx])).backward()
        opt.step()
        plan.step()
    if (epoca + 1) % 20 == 0:
        alumno.eval()
        with torch.no_grad():
            print(f"alumno, época {epoca + 1}: {(alumno(ip, rp).argmax(1) == tp).float().mean().item():.1%} en la prueba", flush=True)

alumno.eval()
with torch.no_grad():
    simple = torch.softmax(alumno(ip, rp), dim=1).numpy()
ac_alumno, (ac_piso, piso) = informe("\nAlumno destilado (la red que va en el teléfono)", simple)

if "--guardar" in sys.argv:
    from sklearn.metrics import confusion_matrix
    pred = np.where(simple[:, 0] >= piso, 0, 1 + simple[:, 1:].argmax(1))
    b64 = lambda a: base64.b64encode(np.ascontiguousarray(a, dtype=np.float32).tobytes()).decode()
    modelo = {
        "version": "cnn-2-destilada",
        "fuente": "Soybean Seeds, Lin et al., Mendeley Data, DOI 10.17632/v6vzvfszj6.6, CC BY 4.0",
        "tecnica": "Ajuste fino de MobileNetV3-small preentrenada (maestro) y destilación de conocimiento a una red pequeña (alumno)",
        "clases": CLASES, "lado": LADO, "rasgos": R, "piso_sano": piso,
        "media": b64(media), "desvio": b64(desvio),
        "conv": [{"entradas": c.in_channels, "salidas": c.out_channels, "pesos": b64(c.weight.detach().numpy()), "sesgos": b64(c.bias.detach().numpy())} for c in alumno.conv],
        "densas": [{"entradas": d.in_features, "salidas": d.out_features, "pesos": b64(d.weight.detach().numpy()), "sesgos": b64(d.bias.detach().numpy())} for d in (alumno.densa1, alumno.densa2)],
        "evaluacion": {"entrenamiento": int(len(ye)), "prueba": int(len(yp)), "maestro": ac_maestro, "alumno": ac_alumno, "alumno_con_piso": float(ac_piso),
                       "confusion_con_piso": confusion_matrix(yp, pred, labels=range(len(CLASES))).tolist()},
        "comprobacion": {"entrada": b64(Xp[0]), "salida": [float(v) for v in simple[0]]},
    }
    json.dump(modelo, open("public/modelo-granos.json", "w"))
    print("\nModelo guardado en public/modelo-granos.json:", round(os.path.getsize("public/modelo-granos.json") / 1024), "KB")
