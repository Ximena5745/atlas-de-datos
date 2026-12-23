/* Proyecto integrador del Bloque 5: una misma técnica en dos industrias. */
(function () {
const campo = (id, texto) => `<label class="campo" for="${id}"><span>${texto}</span><textarea id="${id}" data-r></textarea></label>`;
const ficha = n => `<dl class="ficha">${n.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;

const BASE = `import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, average_precision_score
`;
const CRED = `
c = pd.read_csv("creditos_proyecto.csv")
V = ["ingreso_millones", "deuda_ingreso", "moras_previas", "antiguedad_meses"]
ent, pru = c.iloc[:2200], c.iloc[2200:].copy()
y, grupo = "incumplio", "region"
`;
const EDU = `
c = pd.read_csv("estudiantes_proyecto.csv")
V = ["asistencia", "nota_parcial", "actividades"]
ent, pru = c[c.cohorte < 2026], c[c.cohorte == 2026].copy()
y, grupo = "deserto", "jornada"
`;
const EVAL = `
m = LogisticRegression(max_iter=3000).fit(ent[V], ent[y])
pru["riesgo"] = m.predict_proba(pru[V])[:, 1]
k = 80                                   # capacidad de atención
top = pru.nlargest(k, "riesgo")
print(f"casos: entrenamiento {len(ent)}, prueba {len(pru)}  tasa: {pru[y].mean():.3f}")
print(f"AUC={roc_auc_score(pru[y], pru.riesgo):.3f}  AP={average_precision_score(pru[y], pru.riesgo):.3f}")
print(f"precisión en {k}: {top[y].mean():.3f}   cobertura: {top[y].sum() / pru[y].sum():.3f}")
print("proporción seleccionada por grupo:")
print(pru.assign(sel=pru.index.isin(top.index)).groupby(grupo).sel.mean().round(3))
`;
const banca = BASE + CRED + EVAL;
const educacion = BASE + EDU + EVAL;
const comparar = BASE + `
def medir(c, V, ent, pru, y, k=80):
    pru = pru.assign(riesgo=LogisticRegression(max_iter=3000).fit(ent[V], ent[y]).predict_proba(pru[V])[:, 1])
    top = pru.nlargest(k, "riesgo")
    base = pru[y].mean()
    return {"tasa": base, "precision_k": top[y].mean(), "mejora_vs_azar": top[y].mean() / base,
            "cobertura": top[y].sum() / pru[y].sum()}

filas = {}
` + CRED + `filas["banca"] = medir(c, V, ent, pru, y)
` + EDU + `filas["educación"] = medir(c, V, ent, pru, y)
print(pd.DataFrame(filas).T.round(3))
`;
const paso = (id, titulo, html, pregunta) => ({ id, titulo, html: `${html}<div data-editor="${id}"></div>${campo(id, pregunta)}` });

window.TEMAS["B05-P"] = {
  titulo: "Proyecto integrador: una técnica, dos industrias", sesion: "Proyecto", tiempo: "10–12 h", nivel: "Intermedio-avanzado",
  proposito: "Priorizar casos con capacidad limitada en banca y en educación, y explicar qué se transfiere y qué no.",
  resultado: "Un expediente comparativo: problema, costo de los errores, resultados, equidad, uso previsto y recomendación por sector.",
  herramientas: "Editor Python integrado (pandas, scikit-learn)",
  entrega: ["problema", "banca", "educacion", "comparar", "transferencia", "decision", "riesgos"],
  nombres: ["Dos problemas", "Banca", "Educación", "Comparación", "Qué se transfiere", "Recomendación", "Riesgos"],
  editores: Object.fromEntries(Object.entries({ banca, educacion, comparar }).map(([k, codigo]) => [k, { lenguaje: "python", codigo }])),
  pasos: [
    { id: "problema", titulo: "Dos problemas", html: `
      <div class="cita">«Solo podemos atender 80 casos. Díganme cuáles y qué hacer con ellos.»<small>Dos organizaciones ficticias: una entidad de crédito y una institución educativa</small></div>
      ${ficha([["Fuentes", "creditos_proyecto.csv, estudiantes_proyecto.csv"], ["Datos", "Sintéticos"], ["Restricción", "80 casos atendibles en cada organización"], ["Alcance", "Comparación y prototipo, no un sistema en producción"]])}
      <div data-info="c5_compara"></div>
      ${campo("problema", "Para cada sector: decisión, persona afectada, acción, costo de cada error y línea base")}` },
    paso("banca", "Banca", "", "Interpreta el resultado y las diferencias por región. ¿Qué acción es aceptable para un caso priorizado?"),
    paso("educacion", "Educación", "", "Interpreta el resultado y las diferencias por jornada. ¿En qué cambia la acción respecto a la banca?"),
    paso("comparar", "Comparación", `<div class="aviso">Antes de ejecutar, anota en cuál sector esperas que la técnica aporte más y por qué.</div>`, "¿Por qué no basta comparar la precisión? ¿Qué indica la mejora frente al azar?"),
    { id: "transferencia", titulo: "Qué se transfiere", html: `
      <p>Completa una tabla: método, variables, métrica, umbral, regulación, explicación, reclamo y monitoreo. Marca cada fila como <b>igual</b>, <b>se adapta</b> o <b>no se transfiere</b>.</p>
      ${campo("transferencia", "Tabla de transferencia con una justificación por fila")}` },
    { id: "cierre", titulo: "Decisión y riesgos", html: `
      ${campo("decision", "Recomendación para cada sector: usar, pilotar o descartar, y cómo medirás que la acción ayuda")}
      ${campo("riesgos", "Privacidad, equidad, estigma, sesgo de selección, mantenimiento y uso indebido")}` },
    { id: "entrega", titulo: "Entrega", html: `
      <h4>Criterios esenciales</h4><ol><li>Decisión y costo de los errores definidos por sector.</li><li>Resultado comparado con el azar o una referencia.</li><li>Diferencias entre grupos informadas.</li><li>Tabla de transferencia justificada.</li><li>Acción proporcionada y con vía de reclamo.</li><li>Límites de los datos sintéticos declarados.</li></ol>
      <p class="nota">Se avanza sin refuerzo con al menos 5 de 6.</p>
      <button class="btn" data-copiar="B05-P">Copiar mi entrega</button> <span class="nota" data-msg></span>
      <textarea data-salida hidden readonly rows="10" aria-label="Entrega para copiar"></textarea>` }
  ]
};
Graficos.INFO.c5_compara = () => Graficos.fig("Misma técnica, distinto contexto", "El método viaja mejor que la decisión", `<div class="flujo"><span>Método: igual</span><span>Variables: cambian</span><span>Costo del error: cambia</span><span>Acción y garantías: cambian</span></div>`);
})();
