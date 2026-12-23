/* Proyecto integrador del Bloque 4: del problema al prototipo y su monitoreo. */
(function () {
const campo = (id, texto) => `<label class="campo" for="${id}"><span>${texto}</span><textarea id="${id}" data-r></textarea></label>`;
const ficha = n => `<dl class="ficha">${n.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;

const TABLA = `import pandas as pd

crudo = pd.read_csv("pedidos_hist.csv")
d = crudo.drop_duplicates("pedido_id").copy()
d["zona"] = d.zona.fillna("Sin dato")
assert d.pedido_id.is_unique
d = d.sort_values("pedido_id")              # el consecutivo refleja el orden de llegada
V = ["distancia_km", "items", "hora_pedido", "lluvia", "carga_bodega", "valor"]
corte = int(len(d) * 0.75)
ent, pru = d.iloc[:corte], d.iloc[corte:]
`;
const preparar = TABLA + `
print("filas:", len(crudo), "->", len(d), " repetidas:", len(crudo) - len(d))
print("zona sin dato:", (d.zona == "Sin dato").sum())
print("entrenamiento:", len(ent), " prueba:", len(pru))
`;
const explorar = TABLA + `
import matplotlib.pyplot as plt

print("tasa de tardanza (entrenamiento):", round(ent.tarde.mean(), 3))
print(ent.groupby("zona").tarde.agg(["count", "mean"]).round(3))
print(ent.groupby("lluvia").tarde.agg(["count", "mean"]).round(3))
t = ent.groupby(pd.qcut(ent.carga_bodega, 4), observed=True).tarde.mean()
plt.bar([str(i) for i in t.index], t, color="#2a78d6")
plt.title("Tardanza según carga de bodega"); plt.ylabel("proporción"); plt.show()
`;
const modelar = TABLA + `
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import TimeSeriesSplit, cross_val_score

for nombre, m in {"referencia": DummyClassifier(strategy="prior"),
                  "logística": LogisticRegression(max_iter=5000),
                  "bosque": RandomForestClassifier(n_estimators=100, max_depth=5, random_state=0)}.items():
    s = cross_val_score(m, ent[V], ent.tarde, cv=TimeSeriesSplit(4), scoring="average_precision")
    print(f"{nombre:11} AP={s.mean():.3f} ± {s.std():.3f}")
# Ojo: hay una columna del archivo que no está en V. Explica por qué.
`;
const PIPE = TABLA + `
from sklearn.linear_model import LogisticRegression
m = LogisticRegression(max_iter=5000).fit(ent[V], ent.tarde)
`;
const prototipo = PIPE + `
def priorizar(pedidos, k=20):
    validos = pedidos[V].notna().all(axis=1) & (pedidos.distancia_km >= 0) & pedidos.carga_bodega.between(0, 100)
    r = pedidos[validos].assign(riesgo=m.predict_proba(pedidos[validos][V])[:, 1])
    return r.nlargest(k, "riesgo"), pedidos[~validos]

top, rechazados = priorizar(pru)
assert len(top) == 20 and rechazados.empty
print("precisión en los 20 primeros:", round(top.tarde.mean(), 3), " tasa en prueba:", round(pru.tarde.mean(), 3))
print(top[["pedido_id", "distancia_km", "carga_bodega", "lluvia", "riesgo"]].head(8).round(3).to_string(index=False))
`;
const monitorear = PIPE + `
op = pd.read_csv("pedidos_operacion.csv")
op["riesgo"] = m.predict_proba(op[V])[:, 1]
for sem, g in op.groupby("semana"):
    rural = (g.zona == "Rural").mean()
    print(f"semana {sem}: rural={rural:.2f}  previsto={g.riesgo.mean():.3f}  real={g.tarde.mean():.3f}  precisión20={g.nlargest(20, 'riesgo').tarde.mean():.2f}")
# El modelo no usa la zona: ¿qué efecto tiene cuando cambia la mezcla?
`;

const paso = (id, titulo, html, pregunta) => ({ id, titulo, html: `${html}<div data-editor="${id}"></div>${campo(id, pregunta)}` });

window.TEMAS["B04-P"] = {
  titulo: "Proyecto integrador: entregas a tiempo", sesion: "Proyecto", tiempo: "10–12 h", nivel: "Intermedio",
  proposito: "Recorrer el ciclo completo en un problema nuevo: anticipar pedidos que llegarán tarde.",
  resultado: "Un expediente con problema, datos verificados, exploración, modelo comparado, prototipo y plan de monitoreo.",
  herramientas: "Editor Python integrado (pandas, scikit-learn, matplotlib)",
  entrega: ["problema", "preparar", "explorar", "modelar", "prototipo", "monitorear", "decision", "riesgos"],
  nombres: ["Ficha del problema", "Datos", "Exploración", "Modelo", "Prototipo", "Monitoreo", "Recomendación", "Riesgos"],
  editores: Object.fromEntries(Object.entries({ preparar, explorar, modelar, prototipo, monitorear })
    .map(([k, codigo]) => [k, { lenguaje: "python", codigo }])),
  pasos: [
    { id: "problema", titulo: "Problema", html: `
      <div class="cita">«Los clientes se enteran del retraso cuando el pedido ya no llegó.»<small>Operación de una distribuidora (escenario ficticio)</small></div>
      ${ficha([["Fuentes", "pedidos_hist.csv, pedidos_operacion.csv (8 semanas)"], ["Datos", "Sintéticos, con un cambio sembrado en la operación"], ["Restricción", "Se pueden gestionar 20 pedidos de riesgo por tanda"], ["Alcance", "Prototipo, no un sistema en producción"]])}
      <div data-info="c4_entrega"></div>
      ${campo("problema", "Ficha: decisión, momento, responsable, línea base, métricas, restricciones y criterio de parada")}` },
    paso("preparar", "Datos", "", "¿Qué problemas hallaste, qué decidiste y qué dato conocerías en el momento de decidir?"),
    paso("explorar", "Exploración", "", "Tres hallazgos como hipótesis, con su límite"),
    paso("modelar", "Modelo", `<div class="aviso">Antes de ejecutar, anota qué diferencia frente a la referencia justificaría usar el modelo.</div>`, "¿Qué modelo eliges y por qué? ¿Qué columna excluiste y por qué?"),
    paso("prototipo", "Prototipo", "", "Añade una prueba del contrato y describe cómo lo usaría la operación"),
    paso("monitorear", "Monitoreo", "", "¿Qué cambió, cuándo lo habrías detectado y qué acción tomarías?"),
    { id: "cierre", titulo: "Decisión y riesgos", html: `
      ${campo("decision", "Recomendación en una página: usar, pilotar o descartar, y cómo medirás el efecto")}
      ${campo("riesgos", "Privacidad, equidad entre zonas, costo, mantenimiento y uso indebido")}` },
    { id: "entrega", titulo: "Entrega", html: `
      <h4>Criterios esenciales</h4><ol><li>Problema, decisión y métrica definidos antes del análisis.</li><li>Datos verificados y decisiones de limpieza registradas.</li><li>Exploración sin afirmar causalidad.</li><li>Modelo comparado con referencia, sin fuga.</li><li>Prototipo con contrato y una prueba propia.</li><li>Monitoreo con umbral, responsable y acción.</li></ol>
      <p class="nota">Se avanza sin refuerzo con al menos 5 de 6.</p>
      <button class="btn" data-copiar="B04-P">Copiar mi entrega</button> <span class="nota" data-msg></span>
      <textarea data-salida hidden readonly rows="10" aria-label="Entrega para copiar"></textarea>` }
  ]
};
Graficos.INFO.c4_entrega = () => Graficos.fig("Expediente del proyecto", "Cada paso deja una evidencia", `<div class="flujo"><span>Ficha</span><span>Tabla verificada</span><span>Hipótesis</span><span>Comparación</span><span>Prototipo probado</span><span>Plan de monitoreo</span></div>`);
})();
