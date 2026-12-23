crearTema("B04-T05", {
proposito: "Construir un modelo que mejore una referencia y evaluarlo como se usará.",
resultado: "Comparar modelos con validación temporal, detectar una fuga y elegir según la capacidad de actuar.",
tiempo: "6 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python integrado (scikit-learn)",
previos: "EDA y fuga de información (B04-T03 y T04).",
reto: { cita: "«El modelo acierta casi siempre. Lo ponemos mañana.»", quien: "Proveedor (escenario ficticio)",
  html: `<p><b>citas_modelo.csv</b> (sintético) incluye una columna <b>minutos_en_sala</b>.</p>`,
  pregunta: "¿En qué momento se conoce «minutos en sala»? ¿Sirve para decidir a quién llamar?" },
ejemplos: [
  { titulo: "Básico: referencia contra modelo, respetando el tiempo", html: `
    <p><b>Método:</b> entrenar con las citas antiguas y probar con las recientes. La referencia asigna a todos la misma probabilidad.</p>`,
    codigo: `import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, average_precision_score, brier_score_loss

d = pd.read_csv("citas_modelo.csv", parse_dates=["fecha_cita"]).sort_values("fecha_cita")
V = ["edad", "distancia_km", "dias_anticipacion", "recordatorio", "inasistencias_previas"]
corte = int(len(d) * 0.75)
e, p = d.iloc[:corte], d.iloc[corte:]

for nombre, m in [("referencia", DummyClassifier(strategy="prior")), ("logística", LogisticRegression(max_iter=2000))]:
    pr = m.fit(e[V], e.no_asistio).predict_proba(p[V])[:, 1]
    print(f"{nombre:11} AUC={roc_auc_score(p.no_asistio, pr):.3f}  AP={average_precision_score(p.no_asistio, pr):.3f}  Brier={brier_score_loss(p.no_asistio, pr):.3f}")
print("tasa en prueba:", round(p.no_asistio.mean(), 3))
` },
  { titulo: "Técnico: provocar y reconocer una fuga", html: `
    <p><b>Método:</b> añadir la columna que solo existe después de la cita y ver el resultado. <b>Señal de alerta:</b> un desempeño casi perfecto en un problema incierto.</p>`,
    codigo: `import pandas as pd
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import roc_auc_score

d = pd.read_csv("citas_modelo.csv").sort_values("fecha_cita")
corte = int(len(d) * 0.75)
e, p = d.iloc[:corte], d.iloc[corte:]
base = ["distancia_km", "dias_anticipacion", "recordatorio", "inasistencias_previas"]

for V in (base, base + ["minutos_en_sala"]):
    m = DecisionTreeClassifier(max_depth=4, random_state=0).fit(e[V], e.no_asistio)
    print(f"{len(V)} variables  AUC={roc_auc_score(p.no_asistio, m.predict_proba(p[V])[:, 1]):.3f}",
          "<- incluye minutos_en_sala" if "minutos_en_sala" in V else "")
` },
  { titulo: "Profesional multisectorial: elegir por capacidad", html: `
    <p><b>Sector:</b> salud; igual en cobranza, fraude o mantenimiento, donde solo se atienden los primeros <i>k</i>. <b>Método:</b> precisión y cobertura entre los k de mayor riesgo.</p>
    <p><b>Límite:</b> alto riesgo no implica que la llamada lo cambie; eso se mide con un piloto.</p>`,
    codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("citas_modelo.csv").sort_values("fecha_cita")
V = ["edad", "distancia_km", "dias_anticipacion", "recordatorio", "inasistencias_previas"]
e, p = d.iloc[:1800], d.iloc[1800:]
p = p.assign(riesgo=LogisticRegression(max_iter=2000).fit(e[V], e.no_asistio).predict_proba(p[V])[:, 1])
orden = p.sort_values("riesgo", ascending=False)

print(f"prueba: {len(p)} citas, tasa {p.no_asistio.mean():.3f}")
for k in (30, 60, 120, 240):
    top = orden.head(k)
    print(f"k={k:3}  precisión={top.no_asistio.mean():.3f}  cobertura={top.no_asistio.sum() / p.no_asistio.sum():.3f}")
` }
],
fundamentos: `
<p>Modelar es aprender una regla a partir de ejemplos para aplicarla a casos nuevos. <b>Evaluar</b> es estimar cómo le irá en esos casos.</p>
<div data-info="c4_particion"></div>
<p>Empieza por la referencia y un modelo simple. La validación cruzada elige; la <b>prueba final se usa una vez</b>. Con tiempo, nunca mezcles futuro con pasado.</p>
<p><b>AUC</b> mide ordenamiento; <b>AP</b> resume precisión y cobertura; <b>Brier</b>, la calidad de las probabilidades. La métrica final la fija la decisión.</p>
<p>Revisa errores por segmento: un buen promedio puede fallar en un grupo.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: fugas en la ciencia con ML (2023)</h4><p>Kapoor y Narayanan revisaron estudios que reportaban errores en 17 áreas y encontraron que la fuga de información afectaba al menos a 294 artículos, con resultados demasiado optimistas. <b>Lección:</b> pregunta de cada variable cuándo existe.</p></div>
<p class="nota">Fuente: Kapoor y Narayanan (2023), «Leakage and the reproducibility crisis in machine-learning-based science», <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10499856/" target="_blank" rel="noopener">Patterns 4(9)</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Comparar tres modelos con validación temporal dentro del entrenamiento"], ["Dificultad y tiempo", "Media-alta · 90 min"], ["Dataset", "citas_modelo.csv. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "Los modelos superan la referencia; el más complejo no necesariamente gana"], ["Errores frecuentes", "Elegir mirando la prueba"]],
  html: `<p><b>Experimentos:</b> cambia la profundidad; quita variables; usa 3 o 8 particiones. No toques las últimas 600 citas: son tu prueba final.</p>`,
  codigo: `import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import TimeSeriesSplit, cross_val_score

d = pd.read_csv("citas_modelo.csv").sort_values("fecha_cita").iloc[:1800]   # la prueba final queda fuera
V = ["edad", "distancia_km", "dias_anticipacion", "recordatorio", "inasistencias_previas"]
modelos = {"referencia": DummyClassifier(strategy="prior"),
           "logística": LogisticRegression(max_iter=2000),
           "bosque": RandomForestClassifier(n_estimators=100, max_depth=5, random_state=0)}
for nombre, m in modelos.items():
    s = cross_val_score(m, d[V], d.no_asistio, cv=TimeSeriesSplit(5), scoring="average_precision")
    print(f"{nombre:11} AP={s.mean():.3f} ± {s.std():.3f}")
`, pregunta: "¿Qué modelo eliges, considerando variación entre particiones, explicabilidad y mantenimiento?" },
ejercicios: [
["Qué métrica", "conceptual", "baja", 10, "Seguros", "Relacionar métrica y decisión", "Elige métrica para: fraude con 1 % de casos, pronóstico de demanda, ordenar clientes a llamar.", "Los tres", "Papel", "Justifica", "Tabla", "Evita exactitud en el caso raro", "¿Qué error duele más?", "Exactitud siempre"],
["Aleatoria o temporal", "comparativo", "media", 15, "Retail", "Comparar particiones", "Explica cuándo cada una da una estimación honesta.", "El caso", "Papel", "Incluye clientes repetidos", "Comparación", "Menciona partición por grupo", "¿Cómo llegarán los datos nuevos?", "Mezclar siempre"],
["Una variable más", "práctico guiado", "media", 25, "Salud", "Evaluar aporte", "Añade sede y especialidad codificadas y mide con validación temporal.", "citas_modelo.csv", "Editor", "No usar la prueba", "Código", "Informa media y variación", "pd.get_dummies", "Quedarse con la mejora sin mirar la variación"],
["Errores por segmento", "práctico autónomo", "media-alta", 40, "Sector público", "Revisar equidad", "Calcula precisión y tasa de selección por tramo de edad entre los 120 de mayor riesgo.", "citas_modelo.csv", "Python", "Informar n", "Tabla y lectura", "Señala diferencias sin ocultarlas", "Agrupa la selección", "Mirar solo el total"],
["Valor esperado", "caso empresarial", "alta", 60, "Telecomunicaciones", "Elegir k", "Con costos y efectos supuestos, decide cuántos contactar y muestra la sensibilidad.", "Supuestos declarados", "Python", "Varios escenarios", "Recomendación", "El k cambia según supuestos y lo explicas", "Calcula el beneficio para cada k", "Umbral 0,5 por defecto"],
["Ficha del modelo", "desafío integrador", "alta", 75, "Educación", "Documentar", "Redacta uso previsto, usos prohibidos, datos, métricas, segmentos, límites y responsable.", "Tu modelo del laboratorio", "Libre", "Sin afirmar lo no medido", "Ficha", "Otra persona sabe cuándo no usarlo", "Empieza por lo que no hace", "Publicar solo la mejor métrica"]
],
mc: [
["Un AUC casi perfecto en un problema incierto sugiere…", ["Celebrar", "Revisar fuga de información", "Quitar la referencia", "Subir la profundidad"]],
["La prueba final se usa…", ["En cada ajuste", "Para limpiar", "Una vez, después de elegir", "Nunca"]],
["La referencia sirve para…", ["Saber si el modelo aporta", "Entrenar más rápido", "Eliminar variables", "Desplegar"]],
["Si solo se pueden llamar 60 personas, importa…", ["La exactitud global", "El número de columnas", "El tiempo de entrenamiento", "La precisión entre los 60 primeros"]],
["TimeSeriesSplit evita…", ["Los duplicados", "Entrenar con datos posteriores a los de validación", "Los faltantes", "El desbalance"]]
],
abiertas: ["Explica fuga de información a una persona no técnica.", "¿Por qué un modelo simple puede ser preferible?", "¿Qué significa que las probabilidades estén calibradas?"],
criticas: ["«Probamos 40 configuraciones y reportamos la mejor en prueba». Analízalo.", "Un modelo mejora el promedio y empeora para mayores de 65. ¿Qué harías?"],
infografias: {
  c4_particion: () => Graficos.fig("Partición temporal", "El pasado enseña; el futuro examina", `<div class="flujo"><span>Entrenamiento (antiguo)</span><span>Validación (elige)</span><span>Prueba (una vez)</span><span>Operación (nuevo)</span></div>`)
}
});
