crearTema("B05-T02", {
proposito: "Leer con criterio un modelo en salud: qué significa un resultado positivo y en qué población se probó.",
resultado: "Calcular sensibilidad, especificidad y valores predictivos, mover el umbral y validar en otra población.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio-avanzado", herramientas: "Editor Python integrado",
previos: "Probabilidad condicional (Bloque 1), evaluación (B04-T05).",
reto: { cita: "«La prueba acierta el 90 %. Si sale positivo, casi seguro está enfermo.»", quien: "Folleto de un proveedor (escenario ficticio)",
  html: `<p><b>tamizaje.csv</b> es <b>sintético</b>, con dos poblaciones: hospital y comunidad. Nada aquí es orientación clínica.</p>`,
  pregunta: "Si la enfermedad es rara, ¿qué proporción de los positivos estará realmente enferma? Estima antes de calcular." },
ejemplos: [
  { titulo: "Básico: el valor predictivo depende de la prevalencia", html: `
    <p><b>Método:</b> teorema de Bayes con la misma sensibilidad y especificidad (90 %) y distintas prevalencias.</p>`,
    codigo: `sens, esp = 0.90, 0.90
for prev in (0.01, 0.03, 0.18, 0.50):
    vp = sens * prev
    fp = (1 - esp) * (1 - prev)
    vn = esp * (1 - prev)
    fn = (1 - sens) * prev
    print(f"prevalencia {prev:4.0%}: valor predictivo positivo {vp/(vp+fp):5.1%}   negativo {vn/(vn+fn):6.2%}")
` },
  { titulo: "Técnico: elegir el punto de corte", html: `
    <p><b>Método:</b> mover el corte de un marcador y leer la matriz de confusión. Bajarlo detecta más enfermos y alarma a más sanos.</p>`,
    codigo: `import pandas as pd

d = pd.read_csv("tamizaje.csv").query("sede == 'Hospital'")
for corte in (35, 45, 50, 55, 65):
    pos = d.marcador >= corte
    vp = (pos & (d.enfermo == 1)).sum(); fn = (~pos & (d.enfermo == 1)).sum()
    fp = (pos & (d.enfermo == 0)).sum(); vn = (~pos & (d.enfermo == 0)).sum()
    print(f"corte {corte}: sens={vp/(vp+fn):.2f}  esp={vn/(vn+fp):.2f}  VPP={vp/(vp+fp):.2f}  sin detectar={fn:3}  falsas alarmas={fp}")
` },
  { titulo: "Profesional multisectorial: validación externa", html: `
    <p><b>Aplica a:</b> cualquier modelo que se traslada de lugar. <b>Método:</b> entrenar en el hospital y evaluar en la comunidad, comparando orden y calibración.</p>`,
    codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

d = pd.read_csv("tamizaje.csv")
V = ["edad", "marcador", "imc"]
h, c = d[d.sede == "Hospital"], d[d.sede == "Comunidad"]
m = LogisticRegression(max_iter=3000).fit(h[V], h.enfermo)
for nombre, g in [("hospital (entrenamiento)", h), ("comunidad (externa)", c)]:
    p = m.predict_proba(g[V])[:, 1]
    print(f"{nombre:26} AUC={roc_auc_score(g.enfermo, p):.3f}  riesgo medio previsto={p.mean():.3f}  observado={g.enfermo.mean():.3f}")
` }
],
fundamentos: `
<p>Usos: tamizaje, apoyo al diagnóstico, gestión de camas y citas, vigilancia epidemiológica.</p>
<div data-info="c5_salud"></div>
<p><b>Sensibilidad:</b> enfermos detectados. <b>Especificidad:</b> sanos descartados. <b>VPP:</b> positivos que sí están enfermos; cambia con la prevalencia.</p>
<p><b>Calibración:</b> entre quienes reciben 20 % de riesgo, unos 20 de cada 100 deberían tener el evento.</p>
<p>Los datos de salud son sensibles: minimiza, seudonimiza y controla acceso. Un modelo <b>apoya</b>, no reemplaza el juicio clínico, y puede estar sujeto a regulación de dispositivos médicos.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: modelo de sepsis de Epic (2021)</h4><p>Una validación externa en Michigan Medicine halló un AUC de 0,63, por debajo del rango de 0,76 a 0,83 que describía el proveedor, y alertas en cerca de una de cada cinco personas hospitalizadas. El proveedor discutió la interpretación. <b>Lección:</b> validar en la población propia y revisar cómo se definió el resultado.</p></div>
<p class="nota">Fuente: Wong et al. (2021), JAMA Internal Medicine 181(8), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8218233" target="_blank" rel="noopener">texto en PMC</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Revisar calibración por sede y ajustar a la nueva prevalencia"], ["Dificultad y tiempo", "Media-alta · 75 min"], ["Dataset", "tamizaje.csv: sede, edad, marcador, imc, enfermo. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "El modelo sobrestima el riesgo en la comunidad; recalibrar acerca el promedio a lo observado"], ["Errores frecuentes", "Recalibrar y evaluar con los mismos casos"]],
  html: `<p><b>Experimentos:</b> cambia el número de casos usados para recalibrar; observa los tramos con pocos casos.</p>`,
  codigo: `import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("tamizaje.csv")
V = ["edad", "marcador", "imc"]
h = d[d.sede == "Hospital"]
c = d[d.sede == "Comunidad"].sample(frac=1, random_state=1)
ajuste, prueba = c.iloc[:1000], c.iloc[1000:]
m = LogisticRegression(max_iter=3000).fit(h[V], h.enfermo)

logit = lambda X: m.decision_function(X[V]).reshape(-1, 1)
rec = LogisticRegression(C=1e6).fit(logit(ajuste), ajuste.enfermo)
for nombre, p in [("original", m.predict_proba(prueba[V])[:, 1]), ("recalibrado", rec.predict_proba(logit(prueba))[:, 1])]:
    tramo = pd.cut(p, [0, .05, .2, .5, 1], include_lowest=True)
    t = pd.DataFrame({"previsto": p, "observado": prueba.enfermo.values}).groupby(tramo, observed=True).agg(n=("previsto", "size"), previsto=("previsto", "mean"), observado=("observado", "mean"))
    print(f"\\n{nombre}"); print(t.round(3))
`, pregunta: "¿Cambió el orden de riesgo o solo las probabilidades? ¿Usarías el corte del hospital en la comunidad?" },
ejercicios: [
["Cuatro celdas", "conceptual", "baja", 10, "Salud", "Interpretar", "Define las cuatro celdas de la matriz para una prueba de embarazo y el daño de cada error.", "El caso", "Papel", "Lenguaje claro", "Tabla", "Las cuatro correctas", "Real contra predicho", "Invertir sensibilidad y VPP"],
["Dos cribados", "comparativo", "media", 15, "Salud", "Comparar objetivos", "Compara qué corte preferirías para descartar una enfermedad grave tratable y para confirmar antes de una cirugía.", "El caso", "Papel", "Justifica", "Comparación", "Sensibilidad frente a especificidad", "¿Qué error es peor?", "Un solo corte para todo"],
["Corte en comunidad", "práctico guiado", "media", 20, "Salud", "Trasladar", "Aplica el ejemplo 2 a la comunidad y compara el VPP.", "tamizaje.csv", "Editor", "Mismos cortes", "Tabla", "Relaciona con la prevalencia", "Cambia el filtro de sede", "Culpar al marcador"],
["Curva de decisión simple", "práctico autónomo", "media-alta", 40, "Salud", "Valorar costos", "Con costos supuestos de no detectar y de falsa alarma, halla el mejor corte en cada sede.", "tamizaje.csv", "Python", "Declara supuestos", "Código", "Los cortes pueden diferir", "Recorre cortes en un bucle", "Presentar costos como hechos"],
["Protocolo de alerta", "caso empresarial", "alta", 60, "Salud", "Diseñar uso", "Define quién recibe la alerta, qué hace, en cuánto tiempo y cómo evitar fatiga de alertas.", "Supuestos declarados", "Libre", "Incluye alternativa sin sistema", "Protocolo", "Carga de trabajo estimada", "Calcula alertas por turno", "Alertar sin acción posible"],
["Ficha de validación", "desafío integrador", "alta", 90, "Salud", "Evaluar antes de adoptar", "Escribe el plan para validar un modelo comprado: población, resultado, tamaño, segmentos y criterio de rechazo.", "Supuestos declarados", "Libre", "Criterio fijado antes", "Documento", "Permite decidir no usarlo", "Define primero el resultado clínico", "Aceptar la métrica del proveedor"]
],
mc: [
["El VPP sube cuando…", ["Baja la prevalencia", "Sube la prevalencia", "Se borra la especificidad", "No cambia nunca"]],
["Bajar el punto de corte de un marcador alto-es-riesgo…", ["Reduce la sensibilidad", "No cambia nada", "Aumenta la sensibilidad y las falsas alarmas", "Aumenta la especificidad"]],
["La calibración compara…", ["Probabilidad prevista con frecuencia observada", "Velocidad con memoria", "Dos colores", "Columnas con filas"]],
["Una validación externa…", ["Repite el entrenamiento", "Usa los mismos datos", "Es opcional siempre", "Evalúa en población distinta a la de desarrollo"]],
["Sobre datos de salud corresponde…", ["Compartirlos libremente", "Minimizar y controlar el acceso", "Publicar el identificador", "Guardarlos en el código"]]
],
abiertas: ["Explica el resultado del reto con 1.000 personas.", "¿Por qué un buen AUC no basta para usar un modelo?", "¿Cómo podría un modelo aumentar desigualdades en salud?"],
criticas: ["«El algoritmo es objetivo porque son datos médicos». Analízalo.", "Se entrena con diagnósticos registrados. ¿Qué pasa con quienes nunca consultan?"],
infografias: {
  c5_salud: () => Graficos.fig("Antes de usar un modelo clínico", "Cada puerta puede detenerlo", `<div class="flujo"><span>Validación interna</span><span>Validación externa</span><span>Calibración local</span><span>Prueba en sombra</span><span>Evaluación de beneficio</span></div>`)
}
});
