crearTema("B04-T06", {
proposito: "Poner un modelo al servicio de una decisión y vigilar que siga sirviendo.",
resultado: "Puntuar por lotes con contrato de entrada, monitorear cambios y desempeño, y definir cuándo actuar.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python integrado",
previos: "Evaluación (B04-T05), servicio y PSI (B03-T04).",
reto: { cita: "«Lleva dos meses funcionando y nadie se ha quejado. Debe estar bien.»", quien: "Jefatura (escenario ficticio)",
  html: `<p><b>citas_entrenamiento.csv</b> y 12 semanas de <b>citas_produccion.csv</b>, <b>sintéticos</b>.</p>`,
  pregunta: "¿Qué podría haber cambiado sin que nadie lo note?" },
ejemplos: [
  { titulo: "Básico: empaquetar modelo y contrato", html: `
    <p><b>Método:</b> guardar el modelo junto con variables, versión y tasa de entrenamiento, y comprobar que al recargarlo predice igual.</p>
    <p><b>Seguridad:</b> no cargues archivos <i>pickle</i> de origen desconocido: pueden ejecutar código.</p>`,
    codigo: `import json, pickle
import pandas as pd
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("citas_entrenamiento.csv")
V = ["edad", "distancia_km", "dias_anticipacion", "recordatorio", "inasistencias_previas"]
m = LogisticRegression(max_iter=2000).fit(d[V], d.no_asistio)

paquete = pickle.dumps(m)
ficha = {"version": "1.0", "variables": V, "filas": len(d), "tasa_entrenamiento": round(float(d.no_asistio.mean()), 3)}
recargado = pickle.loads(paquete)
assert (recargado.predict_proba(d[V]) == m.predict_proba(d[V])).all()
print(json.dumps(ficha, indent=1, ensure_ascii=False))
print("tamaño del modelo:", len(paquete), "bytes")
` },
  { titulo: "Técnico: puntuación por lotes con contrato", html: `
    <p><b>Método:</b> validar cada fila, apartar las inválidas con motivo y puntuar el resto. Para una lista semanal no hace falta un servicio en línea.</p>`,
    codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression

V = ["edad", "distancia_km", "dias_anticipacion", "recordatorio", "inasistencias_previas"]
RANGOS = {"edad": (18, 100), "distancia_km": (0, 100), "dias_anticipacion": (0, 120), "recordatorio": (0, 1), "inasistencias_previas": (0, 30)}
d = pd.read_csv("citas_entrenamiento.csv")
m = LogisticRegression(max_iter=2000).fit(d[V], d.no_asistio)

lote = pd.read_csv("citas_produccion.csv").query("semana == 1").head(40).copy()
lote["edad"] = lote.edad.astype(float)
lote.loc[lote.index[0], "edad"] = 5           # errores de prueba: fuera de rango
lote.loc[lote.index[1], "edad"] = None        # y vacío

valida = pd.concat([lote[v].between(*RANGOS[v]) for v in V], axis=1).all(axis=1)
print("rechazadas:", list(lote[~valida].cita_id), "(fuera de rango o vacías)")
salida = lote[valida].assign(riesgo=m.predict_proba(lote[valida][V])[:, 1].round(3), version="1.0")
print(salida.sort_values("riesgo", ascending=False)[["cita_id", "riesgo", "version"]].head(8).to_string(index=False))
` },
  { titulo: "Profesional multisectorial: detectar cambio en las entradas", html: `
    <p><b>Aplica a:</b> crédito, manufactura, retail. <b>Método:</b> PSI entre entrenamiento y cada semana. Los umbrales 0,1 y 0,25 son <b>convenciones</b>, no leyes; con 150 filas hay ruido.</p>`,
    codigo: `import numpy as np
import pandas as pd

ref = pd.read_csv("citas_entrenamiento.csv")
prod = pd.read_csv("citas_produccion.csv")

def psi(a, b, k=5):
    cortes = np.unique(np.quantile(a, np.linspace(0, 1, k + 1)))
    cortes[0], cortes[-1] = -np.inf, np.inf
    pa = np.histogram(a, cortes)[0] / len(a) + 1e-4
    pb = np.histogram(b, cortes)[0] / len(b) + 1e-4
    return float(np.sum((pb - pa) * np.log(pb / pa)))

for sem, g in prod.groupby("semana"):
    v = psi(ref.dias_anticipacion, g.dias_anticipacion)
    print(f"semana {sem:2}: PSI anticipación = {v:.3f}  {'ALERTA' if v > 0.25 else 'revisar' if v > 0.1 else ''}")
` }
],
fundamentos: `
<p><b>Desplegar</b> es integrar el resultado en el proceso de alguien: un archivo semanal, una consulta en línea o una pantalla. Elige lo más simple que cumpla la latencia.</p>
<div data-info="c4_monitoreo"></div>
<p>Antes de publicar: contrato de entrada, versión, responsable, prueba en sombra o piloto y forma de <b>volver atrás</b>.</p>
<p><b>Cambian</b> los datos de entrada, la relación con el resultado o el proceso. Las etiquetas llegan tarde: vigila primero entradas y puntajes.</p>
<p>Si la llamada evita inasistencias, los datos futuros quedan afectados por el propio modelo: conserva un grupo de comparación, con criterio ético.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: Google Flu Trends</h4><p>Estimaba la actividad de gripe a partir de búsquedas. Lazer y colegas documentaron grandes sobreestimaciones y las relacionaron con confiar en el volumen de datos y con cambios en el propio buscador. <b>Lección:</b> un modelo que sirvió puede dejar de servir; hay que contrastarlo y recalibrarlo.</p></div>
<p class="nota">Fuente: Lazer, Kennedy, King y Vespignani (2014), «The parable of Google Flu», Science 343:1203–1205, <a href="https://dash.harvard.edu/handle/1/12016836" target="_blank" rel="noopener">repositorio de Harvard</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Tablero semanal de cambio y desempeño"], ["Dificultad y tiempo", "Media-alta · 75 min"], ["Dataset", "citas_entrenamiento.csv y citas_produccion.csv. Sintéticos, con un cambio sembrado"], ["Instalación", "Ninguna"], ["Resultado esperado", "Las entradas cambian desde la semana 8"], ["Errores frecuentes", "Reentrenar sin diagnosticar; ignorar la demora de la etiqueta"]],
  html: `<p><b>Experimentos:</b> cambia el umbral de alerta; vigila el recordatorio; exige dos semanas seguidas antes de alertar.</p>`,
  codigo: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression

V = ["edad", "distancia_km", "dias_anticipacion", "recordatorio", "inasistencias_previas"]
d = pd.read_csv("citas_entrenamiento.csv")
m = LogisticRegression(max_iter=2000).fit(d[V], d.no_asistio)
p = pd.read_csv("citas_produccion.csv")
p["riesgo"] = m.predict_proba(p[V])[:, 1]

filas = []
for sem, g in p.groupby("semana"):
    top = g.nlargest(30, "riesgo")
    filas.append((sem, g.dias_anticipacion.mean(), g.recordatorio.mean(), g.riesgo.mean(), g.no_asistio.mean(), top.no_asistio.mean()))
t = pd.DataFrame(filas, columns=["semana", "anticipación", "recordatorio", "riesgo_previsto", "tasa_real", "precisión_top30"])
print(t.round(3).to_string(index=False))
plt.plot(t.semana, t.riesgo_previsto, "o-", label="previsto")
plt.plot(t.semana, t.tasa_real, "s--", label="real")
plt.xlabel("semana"); plt.ylabel("tasa"); plt.legend(); plt.show()
`, pregunta: "¿En qué semana avisarías, a quién y con qué acción? ¿Qué podías ver antes de conocer el resultado?" },
ejercicios: [
["Lote o en línea", "conceptual", "baja", 10, "Banca", "Elegir despliegue", "Elige para: aprobar una transacción, lista semanal de cobranza, alerta de máquina.", "Los tres", "Papel", "Justifica por latencia", "Tabla", "La opción más simple suficiente", "¿Cuándo se usa la respuesta?", "Servicio en línea para todo"],
["Dos tipos de cambio", "comparativo", "media", 15, "Retail", "Distinguir derivas", "Compara cambio en las entradas con cambio en la relación entrada–resultado.", "Ejemplos propios", "Papel", "Di cómo detectar cada uno", "Comparación", "Uno puede ocurrir sin el otro", "¿Necesitas la etiqueta?", "Confundir ambos"],
["Vigilar otra variable", "práctico guiado", "media", 20, "Salud", "Extender el monitor", "Aplica psi a distancia_km y comenta cuándo cambia.", "Archivos del tema", "Editor", "Mismo umbral", "Código y lectura", "Identifica la semana", "Reutiliza la función", "Leer una sola semana como tendencia"],
["Pruebas del contrato", "práctico autónomo", "media-alta", 35, "Manufactura", "Probar el servicio", "Escribe cuatro pruebas: vacío, fuera de rango, columna ausente y fila válida.", "Ejemplo 2", "Python (assert)", "Mensajes claros", "Código", "Cada fallo tiene motivo", "Convierte la validación en función", "Que la columna ausente rompa sin explicación"],
["Plan de incidente", "caso empresarial", "alta", 55, "Transporte", "Operar", "El puntaje promedio se duplica un lunes. Define diagnóstico, comunicación, reversión y cierre.", "Supuestos declarados", "Libre", "Incluye alternativa manual", "Plan", "Primero protege la decisión", "Revisa datos antes que modelo", "Reentrenar de inmediato"],
["Monitor completo", "desafío integrador", "alta", 90, "Energía", "Integrar", "Construye un reporte semanal con entradas, puntajes, desempeño, segmentos y regla de reentrenamiento probada.", "Archivos del tema", "Python", "Sin alertas por ruido", "Script y guía", "La regla se justifica con las 12 semanas", "Exige persistencia", "Alertar por cualquier variación"]
],
mc: [
["Cuando las etiquetas tardan, lo primero que se vigila es…", ["La exactitud", "Las entradas y los puntajes", "El salario", "El número de gráficos"]],
["Volver atrás significa…", ["Borrar los datos", "Apagar la clínica", "Restaurar la versión o el proceso anterior", "Reentrenar con todo"]],
["Un PSI alto indica…", ["Que el modelo falla con certeza", "Que la distribución cambió y hay que investigar", "Que no hay datos", "Que hay fuga"]],
["Un piloto en sombra…", ["Puntúa sin influir en las decisiones", "Decide en secreto por el usuario", "No usa datos reales", "Reemplaza el monitoreo"]],
["Cargar un pickle desconocido es…", ["Seguro", "Obligatorio", "Irrelevante", "Un riesgo de ejecución de código"]]
],
abiertas: ["¿Qué incluirías en la ficha de una versión del modelo?", "Explica cómo la intervención puede alterar los datos futuros.", "¿Quién debe recibir una alerta y qué puede hacer?"],
criticas: ["«Reentrenamos cada noche, así no hace falta monitorear». Analízalo.", "El modelo se usa para cancelar citas de alto riesgo. ¿Es el uso previsto? ¿Qué harías?"],
infografias: {
  c4_monitoreo: () => Graficos.fig("Qué vigilar", "De lo inmediato a lo que tarda", `<div class="flujo"><span>Servicio</span><span>Calidad de entrada</span><span>Distribuciones</span><span>Desempeño</span><span>Valor de negocio</span></div>`)
}
});
