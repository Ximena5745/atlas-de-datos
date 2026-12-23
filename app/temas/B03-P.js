/* Proyecto integrador del Bloque 3: un mismo caso desde cinco roles. */
(function () {
const campo = (id, texto) => `<label class="campo" for="${id}"><span>${texto}</span><textarea id="${id}" data-r></textarea></label>`;
const ficha = n => `<dl class="ficha">${n.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;

const TABLA = `import pandas as pd

sus = pd.read_csv("suscriptores.csv").drop_duplicates("suscriptor_id")
tk = pd.read_csv("tickets.csv")
huerfanos = tk[~tk.suscriptor_id.isin(sus.suscriptor_id)]
resumen = tk.groupby("suscriptor_id").agg(tickets=("ticket_id", "count"), horas=("horas_respuesta", "mean"))
tabla = sus.merge(resumen, on="suscriptor_id", how="left", validate="one_to_one").fillna({"tickets": 0, "horas": 0})
assert len(tabla) == len(sus)
`;

const ingeniero = TABLA + `
print("suscriptores:", len(sus), " tickets:", len(tk), " tickets sin suscriptor:", len(huerfanos))
print(tabla.head().to_string(index=False))
`;
const analista = TABLA + `
print("cancelación total:", round(tabla.cancelo.mean(), 3))
print(tabla.groupby("plan").cancelo.agg(["count", "mean"]).round(3))
print(tabla.groupby("tickets").cancelo.agg(["count", "mean"]).round(3))
`;
const cientifico = TABLA + `
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

X = tabla[["cuota", "uso_horas", "tickets", "horas"]]
Xe, Xp, ye, yp = train_test_split(X, tabla.cancelo, test_size=0.3, stratify=tabla.cancelo, random_state=5)
m = LogisticRegression(max_iter=2000).fit(Xe, ye)
p = m.predict_proba(Xp)[:, 1]
top = p.argsort()[::-1][:30]
print("AUC:", round(roc_auc_score(yp, p), 3))
print("cancelación en prueba:", round(yp.mean(), 3), " entre los 30 de más riesgo:", round(yp.values[top].mean(), 3))
`;
const mlops = TABLA + `
from sklearn.linear_model import LogisticRegression

V = ["cuota", "uso_horas", "tickets", "horas"]
m = LogisticRegression(max_iter=2000).fit(tabla[V], tabla.cancelo)

def puntuar(fila):
    faltan = [v for v in V if fila.get(v) is None]
    if faltan or fila["uso_horas"] < 0:
        return {"ok": False, "motivo": f"entrada inválida {faltan}"}
    return {"ok": True, "version": "0.1", "riesgo": round(float(m.predict_proba(pd.DataFrame([fila])[V])[0, 1]), 3)}

assert puntuar({"cuota": 25000, "uso_horas": -3, "tickets": 0, "horas": 0})["ok"] is False
assert puntuar({"cuota": 25000, "uso_horas": 5, "tickets": None, "horas": 0})["ok"] is False
print(puntuar({"cuota": 25000, "uso_horas": 5, "tickets": 4, "horas": 40}))
print("pruebas del contrato: ok")
`;
const bi = TABLA + `
import matplotlib.pyplot as plt

r = tabla.groupby("plan").agg(clientes=("suscriptor_id", "count"), tasa=("cancelo", "mean"))
r["ingreso_en_riesgo"] = tabla[tabla.cancelo == 1].groupby("plan").cuota.sum()
r = r.sort_values("ingreso_en_riesgo")
print(r.round(3))
barras = plt.barh(r.index, r.ingreso_en_riesgo / 1e6, color="#2a78d6")
plt.bar_label(barras, fmt="%.1f M", padding=3)
plt.title("Cuota mensual de quienes cancelaron, por plan"); plt.xlabel("millones de COP")
plt.xlim(0, r.ingreso_en_riesgo.max() / 1e6 * 1.2); plt.show()
`;

window.TEMAS["B03-P"] = {
  titulo: "Proyecto integrador: un caso, cinco roles", sesion: "Proyecto", tiempo: "8–10 h", nivel: "Intermedio",
  proposito: "Resolver la cancelación de suscripciones pasando por los cinco roles y ver qué entrega cada uno al siguiente.",
  resultado: "Un expediente con tabla confiable, diagnóstico, modelo, servicio probado, indicador y decisión.",
  herramientas: "Editor Python integrado (pandas, scikit-learn, matplotlib)",
  entrega: ["negocio", "ingeniero", "analista", "cientifico", "mlops", "bi", "decision", "riesgos", "rol"],
  nombres: ["Problema y decisión", "Data Engineer", "Data Analyst", "Data Scientist", "ML Engineer", "BI Analyst", "Recomendación", "Riesgos", "Reflexión sobre roles"],
  editores: { ingeniero: { lenguaje: "python", codigo: ingeniero }, analista: { lenguaje: "python", codigo: analista },
    cientifico: { lenguaje: "python", codigo: cientifico }, mlops: { lenguaje: "python", codigo: mlops }, bi: { lenguaje: "python", codigo: bi } },
  pasos: [
    { id: "problema", titulo: "Problema", html: `
      <div class="cita">«Estamos perdiendo suscriptores. Soporte dice que es el precio; comercial dice que es soporte.»<small>Gerencia de una empresa de suscripción (escenario ficticio)</small></div>
      ${ficha([["Fuentes", "suscriptores.csv, tickets.csv"], ["Datos", "Sintéticos; la relación con tickets y uso está sembrada"], ["Restricción", "Capacidad de contactar 30 clientes por semana"], ["Alcance", "Prototipo, no un sistema en producción"]])}
      <div data-info="relevo"></div>
      ${campo("negocio", "Define el problema, la decisión, la métrica de éxito y una solución sin modelo")}` },
    { id: "ingeniero", titulo: "Data Engineer", html: `<p>Entrega: una fila por suscriptor, reconciliada.</p><div data-editor="ingeniero"></div>${campo("ingeniero", "¿Qué problemas de calidad hallaste, qué hiciste con ellos y a quién avisarías?")}` },
    { id: "analista", titulo: "Data Analyst", html: `<div data-editor="analista"></div>${campo("analista", "¿Quién tiene razón, soporte o comercial? ¿Qué no puedes afirmar con estos datos?")}` },
    { id: "cientifico", titulo: "Data Scientist", html: `<div class="aviso">Antes de ejecutar, anota tu referencia y qué resultado te haría descartar el modelo.</div><div data-editor="cientifico"></div>${campo("cientifico", "Referencia, resultado, límites y posible fuga de información")}` },
    { id: "mlops", titulo: "ML Engineer", html: `<div data-editor="mlops"></div>${campo("mlops", "Añade una prueba. ¿Cómo desplegarías, qué vigilarías y cómo volverías atrás?")}` },
    { id: "bi", titulo: "BI Analyst", html: `<div data-editor="bi"></div>${campo("bi", "Define el indicador, su meta, responsable, acción y contraindicador")}` },
    { id: "cierre", titulo: "Decisión y riesgos", html: `
      ${campo("decision", "Tu recomendación en una página: qué hacer, con quién y cómo sabrás si funcionó")}
      ${campo("riesgos", "Privacidad, equidad, costo, mantenimiento y uso indebido")}
      ${campo("rol", "¿Qué rol disfrutaste más, cuál te costó y qué vas a reforzar?")}` },
    { id: "entrega", titulo: "Entrega", html: `
      <h4>Criterios esenciales</h4><ol><li>Problema y métrica definidos antes del análisis.</li><li>Tabla reconciliada y problemas de calidad declarados.</li><li>Diagnóstico sin afirmar causalidad.</li><li>Modelo comparado con una referencia.</li><li>Una prueba propia del contrato.</li><li>Indicador con acción y contraindicador.</li></ol>
      <p class="nota">Se avanza sin refuerzo con al menos 5 de 6.</p>
      <button class="btn" data-copiar="B03-P">Copiar mi entrega</button> <span class="nota" data-msg></span>
      <textarea data-salida hidden readonly rows="10" aria-label="Entrega para copiar"></textarea>` }
  ]
};
Graficos.INFO.relevo = () => Graficos.fig("El relevo entre roles", "Cada entrega es la materia prima de la siguiente", `<div class="flujo"><span>Engineer: tabla</span><span>Analyst: diagnóstico</span><span>Scientist: modelo</span><span>ML Engineer: servicio</span><span>BI: seguimiento</span></div>`);
})();
