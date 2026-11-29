"""Entrena el clasificador de granos con fotos reales y lo compara con las reglas.

Datos: «Soybean Seeds» (Lin et al., Mendeley Data, DOI 10.17632/v6vzvfszj6.6, CC BY 4.0).
La entrada de cada grano la calcula pruebas/volcar.ts con el mismo código de la app.

Uso: python pruebas/entrenar.py <carpeta con X.f32, y.u8, meta.json> [--guardar]
"""
import base64, json, sys
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler

carpeta = sys.argv[1]
meta = json.load(open(f"{carpeta}/meta.json"))
N, D, LADO, R = meta["n"], meta["d"], meta["lado"], meta["rasgos"]
X = np.fromfile(f"{carpeta}/X.f32", dtype=np.float32).reshape(N, D)
origen = np.fromfile(f"{carpeta}/y.u8", dtype=np.uint8)
CLASES = ["sano", "quebrado", "danado", "verde"]
# intacto → sano; quebrado → quebrado; piel dañada y manchado → dañado; inmaduro → verde
y = np.array([0, 1, 2, 2, 3])[origen]
P = LADO * LADO * 3  # la imagen reducida; después vienen los rasgos

Xe, Xp, ye, yp = train_test_split(X, y, test_size=0.2, random_state=7, stratify=origen)
print(f"Granos reales: {N}. Entrenamiento: {len(ye)}. Prueba (nunca vistos al entrenar): {len(yp)}.")
print("Por clase en la prueba:", {c: int((yp == k).sum()) for k, c in enumerate(CLASES)})


def medir(nombre, pred):
    ok = int((pred == yp).sum())
    m = confusion_matrix(yp, pred, labels=range(len(CLASES)))
    print(f"\n{nombre}: {ok} de {len(yp)} ({ok / len(yp):.1%})")
    print("real \\ dicho".ljust(14) + "".join(c.rjust(9) for c in CLASES))
    for k, c in enumerate(CLASES):
        print(c.ljust(14) + "".join(str(v).rjust(9) for v in m[k]) + f"   acierta {m[k][k] / max(1, m[k].sum()):.0%}")
    # Lo que más pesa en el descuento: distinguir un grano sano de uno con algún defecto.
    binario = int(((pred == 0) == (yp == 0)).sum())
    print(f"   sano contra defecto: {binario} de {len(yp)} ({binario / len(yp):.1%}); "
          f"defectos que pasan por sanos: {int(((pred == 0) & (yp != 0)).sum())} de {int((yp != 0).sum())}; "
          f"sanos marcados como defecto: {int(((pred != 0) & (yp == 0)).sum())} de {int((yp == 0).sum())}")
    return {"aciertos": ok, "total": int(len(yp)), "confusion": m.tolist(), "sano_o_defecto": binario}


# 1. Sin aprendizaje: las reglas de color promedio que usaba la app.
ras = Xp[:, P:]
reglas = np.where(ras[:, 2] * 60 >= 20, 3, np.where(ras[:, 0] < 0.64, 2, 0))
r_reglas = medir("1. Reglas de color promedio (sin aprendizaje)", reglas)

# 2. Regresión logística sobre los 16 rasgos.
esc_r = StandardScaler().fit(Xe[:, P:])
lr = LogisticRegression(max_iter=2000, class_weight="balanced").fit(esc_r.transform(Xe[:, P:]), ye)
medir("2. Regresión logística sobre los rasgos", lr.predict(esc_r.transform(Xp[:, P:])))

# 3. Árboles potenciados sobre los rasgos (referencia: no se exporta).
gb = HistGradientBoostingClassifier(max_iter=300, learning_rate=0.08, class_weight="balanced", random_state=0).fit(Xe[:, P:], ye)
medir("3. Árboles potenciados sobre los rasgos", gb.predict(Xp[:, P:]))


# 4. Red neuronal pequeña sobre la imagen reducida y los rasgos, con aumento de datos.
def aumentar(X, y, rng):
    img = X[:, :P].reshape(-1, LADO, LADO, 3)
    partes_x, partes_y = [], []
    for k in range(4):
        for espejo in (False, True):
            g = np.rot90(img, k, axes=(1, 2))
            if espejo:
                g = g[:, :, ::-1, :]
            # un poco de cambio de luz y de color, solo donde hay grano
            luz = rng.uniform(0.9, 1.1, size=(len(g), 1, 1, 1)).astype(np.float32)
            tinte = rng.uniform(0.96, 1.04, size=(len(g), 1, 1, 3)).astype(np.float32)
            hay = (np.abs(g).sum(axis=3, keepdims=True) > 0)
            g2 = np.where(hay, (g + 1) * luz * tinte - 1, 0).astype(np.float32)
            partes_x.append(np.hstack([g2.reshape(len(g), -1), X[:, P:]]))
            partes_y.append(y)
    return np.vstack(partes_x), np.concatenate(partes_y)


rng = np.random.default_rng(0)
Xa, ya = aumentar(Xe, ye, rng)
# equilibrar: «dañado» tiene el doble de ejemplos
pesos = np.array([len(ya) / (len(CLASES) * (ya == k).sum()) for k in range(len(CLASES))])
idx = rng.choice(len(ya), size=len(ya), p=(pesos[ya] / pesos[ya].sum()))
Xa, ya = Xa[idx], ya[idx]
esc = StandardScaler().fit(Xa)
import os
OCULTAS = tuple(int(v) for v in os.environ.get('OCULTAS', '96,32').split(','))
red = MLPClassifier(hidden_layer_sizes=OCULTAS, alpha=float(os.environ.get('ALFA', '2e-3')), learning_rate_init=1e-3, max_iter=120,
                    early_stopping=True, validation_fraction=0.1, n_iter_no_change=12, random_state=0)
red.fit(esc.transform(Xa), ya)
prob = red.predict_proba(esc.transform(Xp))
r_red = medir("4. Red neuronal (imagen reducida + rasgos)", prob.argmax(axis=1))

# Qué tan seguro está cuando acierta y cuando no: sirve para marcar los dudosos.
seg = prob.max(axis=1)
for umbral in (0.5, 0.6, 0.7, 0.8):
    firmes = seg >= umbral
    print(f"   con seguridad >= {umbral}: decide {firmes.mean():.0%} de los granos y acierta {(prob.argmax(axis=1)[firmes] == yp[firmes]).mean():.0%}")

if "--guardar" in sys.argv:
    b64 = lambda a: base64.b64encode(np.asarray(a, dtype=np.float32).tobytes()).decode()
    modelo = {
        "version": "red-1",
        "fuente": "Soybean Seeds, Lin et al., Mendeley Data, DOI 10.17632/v6vzvfszj6.6, CC BY 4.0",
        "clases": CLASES, "lado": LADO, "rasgos": R,
        "media": b64(esc.mean_), "desvio": b64(esc.scale_),
        "capas": [{"entradas": int(w.shape[0]), "salidas": int(w.shape[1]), "pesos": b64(w), "sesgos": b64(b)}
                  for w, b in zip(red.coefs_, red.intercepts_)],
        "evaluacion": {"granos": int(N), "entrenamiento": int(len(ye)), "prueba": int(len(yp)),
                       "reglas": r_reglas, "red": r_red},
    }
    json.dump(modelo, open("public/modelo-granos.json", "w"))
    print("\nModelo guardado en public/modelo-granos.json")
