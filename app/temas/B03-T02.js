crearTema("B03-T02", {
proposito: "Vivir el trabajo de Data Scientist: formular una hipótesis, comparar contra una referencia, modelar y decir cuánta incertidumbre queda.",
resultado: "Entrenar un clasificador, evaluarlo con las métricas adecuadas y elegir un umbral según costos.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python con scikit-learn",
previos: "proporciones, train/test (B01-P) y métricas básicas.",
reto: { cita: "«Quiero saber quién se va a ir antes de que se vaya. Tengo presupuesto para llamar a 50 personas.»", quien: "Jefa de fidelización",
  html: `<p>Datos <b>simulados</b>: <b>abandono.csv</b>, 600 clientes con antigüedad, reclamos, uso, plan y si abandonaron.</p>`,
  pregunta: "¿Cuál sería una solución sin modelo? ¿Cómo sabrías si un modelo la mejora?" },
ejemplos: [
  { titulo: "Básico: la referencia antes del modelo", html: `
    <p><b>Problema:</b> ordenar clientes por riesgo. <b>Método:</b> tasa base y una regla simple por reclamos. <b>Métrica:</b> cuántos de los 50 elegidos realmente abandonan.</p>`,
    codigo: `import pandas as pd

d = pd.read_csv("abandono.csv")
print("tasa base:", round(d.abandono.mean(), 3))
print(d.groupby("reclamos").abandono.agg(["count", "mean"]).round(2))
top = d.sort_values(["reclamos", "antiguedad_meses"], ascending=[False, True]).head(50)
print("regla: aciertos entre los 50 =", int(top.abandono.sum()))
` },
  { titulo: "Técnico: regresión logística con prueba reservada", html: `
    <p><b>Método:</b> dividir antes de ajustar, estandarizar dentro de un flujo y evaluar en la prueba. <b>Métrica:</b> AUC (capacidad de ordenar) y precisión entre los primeros.</p>
    <div class="formula">p = 1 / (1 + e^−(b₀ + b₁x₁ + … + bₙxₙ))</div>
    <p><b>Alternativas:</b> árboles o gradient boosting; deben superar a este para justificarse. <b>Límite:</b> los coeficientes describen asociación, no causa.</p>`,
    codigo: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import roc_auc_score

d = pd.read_csv("abandono.csv")
X = pd.get_dummies(d[["antiguedad_meses", "reclamos", "uso_horas", "plan"]], columns=["plan"], dtype=int)
Xe, Xp, ye, yp = train_test_split(X, d.abandono, test_size=0.3, stratify=d.abandono, random_state=1)

m = make_pipeline(StandardScaler(), LogisticRegression()).fit(Xe, ye)
p = m.predict_proba(Xp)[:, 1]
print("AUC:", round(roc_auc_score(yp, p), 3))
print("tasa en prueba:", round(yp.mean(), 3), " tasa en los 50 de más riesgo:", round(yp.values[p.argsort()[::-1][:50]].mean(), 2))
for n, c in zip(X.columns, m[-1].coef_[0]):
    print(f"{n:18s} {c:+.2f}")
` },
  { titulo: "Profesional multisectorial: ¿la llamada funciona?", html: `
    <p><b>Problema:</b> predecir quién se va no dice si llamar lo evita. <b>Sector:</b> suscripciones (transferible a salud o educación). <b>Método:</b> experimento A/B <b>simulado</b> e intervalo de la diferencia por remuestreo.</p>
    <p><b>Lectura:</b> si el intervalo incluye el cero, no hay evidencia suficiente. <b>Condición:</b> la asignación debe ser aleatoria.</p>`,
    codigo: `import numpy as np

rng = np.random.default_rng(7)
control = rng.binomial(1, 0.30, 200)     # sin llamada
llamada = rng.binomial(1, 0.24, 200)     # con llamada
dif = control.mean() - llamada.mean()
boot = [rng.choice(control, 200).mean() - rng.choice(llamada, 200).mean() for _ in range(5000)]
bajo, alto = np.percentile(boot, [2.5, 97.5])
print(f"abandono control {control.mean():.3f}  con llamada {llamada.mean():.3f}")
print(f"reducción {dif:.3f}  IC 95% [{bajo:.3f}, {alto:.3f}]")
` }
],
fundamentos: `
<p>El <b>Data Scientist</b> usa estadística y aprendizaje automático para explicar, predecir o recomendar. Su trabajo incluye formular el problema, validar y comunicar incertidumbre, no solo entrenar.</p>
<div data-info="matriz"></div>
<div class="formula">precisión = VP / (VP + FP) · exhaustividad = VP / (VP + FN)</div>
<p><b>Ejemplo:</b> 30 aciertos de 50 llamadas → precisión 0,60. Si había 80 que se irían, exhaustividad 30/80 = 0,375.</p>
<p>La <b>exactitud</b> engaña con clases desbalanceadas. El <b>umbral</b> no es 0,5 por ley: sale de los costos de cada error.</p>
<p><b>Ética:</b> revisa quién queda sin atención, no uses variables sensibles sin justificación y vigila que el modelo no refuerce decisiones pasadas.</p>`,
historia: `<div data-info="lineaDS"></div>
<div class="tarjeta"><h4>Caso: el premio Netflix (2006-2009)</h4><p>Netflix ofreció un millón de dólares por mejorar en 10 % la precisión de su recomendador. Se logró, pero la empresa explicó después que no implementó toda la solución ganadora porque la mejora adicional no justificaba el esfuerzo de ingeniería. <b>Lección:</b> la mejor métrica no siempre es la mejor solución.</p></div>
<p class="nota">Este caso y las fechas son de consulta; no los verifiqué en esta sesión.</p>`,
lab: {
  ficha: [["Objetivo", "Elegir el umbral que minimiza el costo"], ["Dificultad y tiempo", "Media-alta · 60 min"], ["Dataset", "abandono.csv: antigüedad, reclamos, uso, plan, abandono. Simulado"], ["Instalación", "Ninguna (scikit-learn se descarga al ejecutar)"], ["Resultado esperado", "El mejor umbral queda por debajo de 0,5"], ["Errores frecuentes", "Elegir el umbral mirando la prueba final"]],
  html: `<p>Supuesto: perder un cliente cuesta 100 y una llamada 15. El umbral se elige con validación cruzada sobre el entrenamiento. <b>Experimento:</b> cambia los costos.</p>`,
  codigo: `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_predict
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("abandono.csv")
X = d[["antiguedad_meses", "reclamos", "uso_horas"]]
Xe, Xp, ye, yp = train_test_split(X, d.abandono, test_size=0.3, stratify=d.abandono, random_state=1)
m = LogisticRegression(max_iter=1000)

def costo(y, p, u, perdida=100, llamada=15):
    llama = p >= u
    return int(perdida * ((~llama) & (y == 1)).sum() + llamada * llama.sum())

p_val = cross_val_predict(m, Xe, ye, cv=5, method="predict_proba")[:, 1]
umbrales = np.arange(0.05, 0.75, 0.05)
mejor = min(umbrales, key=lambda u: costo(ye.values, p_val, u))
p = m.fit(Xe, ye).predict_proba(Xp)[:, 1]
print("umbral elegido:", round(mejor, 2))
for u in (mejor, 0.5, 0.0, 1.1):
    print(f"umbral {u:.2f}: costo en prueba {costo(yp.values, p, u)}")
`, pregunta: "¿Qué umbral propondrías si solo se pueden hacer 50 llamadas?" },
ejercicios: [
["Qué tipo de problema", "conceptual", "baja", 10, "Agricultura", "Formular problemas", "Clasifica: estimar cosecha, detectar hoja enferma, agrupar fincas parecidas.", "Los tres", "Papel", "Indica variable objetivo si existe", "Tabla", "Regresión, clasificación y agrupamiento", "¿Hay respuesta conocida?", "Forzar objetivo donde no hay"],
["Exactitud engañosa", "comparativo", "media", 15, "Ciberseguridad", "Elegir métrica", "Con 1 % de ataques, compara un detector que nunca alerta con otro de 90 % de exhaustividad y 5 % de falsas alarmas.", "10 000 eventos", "Papel", "Calcula matrices", "Dos matrices", "Muestra que la exactitud favorece al inútil", "Cuenta casos", "Comparar solo exactitud"],
["Matriz a mano", "práctico guiado", "baja", 20, "Salud", "Calcular métricas", "Con VP=30, FP=20, FN=50, VN=200 calcula precisión, exhaustividad y exactitud.", "Los conteos", "Papel y Python", "Muestra fórmulas", "Cálculos", "Tres valores correctos", "Total 300", "Confundir FP y FN"],
["Otro modelo", "práctico autónomo", "media-alta", 40, "Telecomunicaciones", "Comparar modelos", "Añade un árbol de profundidad 3 y compáralo con validación cruzada.", "abandono.csv", "scikit-learn", "Misma división", "Tabla y conclusión", "Sin usar la prueba para elegir", "cross_val_score", "Elegir por el entrenamiento"],
["Plan de experimento", "caso empresarial", "alta", 45, "Educación", "Diseñar un A/B", "Diseña una prueba de tutorías contra deserción: unidad, asignación, métrica, tamaño y ética.", "Supuestos declarados", "Libre", "Nadie queda sin apoyo esencial", "Plan de dos páginas", "Aleatorización y métrica definidas antes", "Lista de espera como control", "Elegir la métrica después"],
["Modelo con revisión de equidad", "desafío integrador", "alta", 90, "Finanzas", "Integrar y auditar", "Con un dataset público, modela riesgo y compara errores entre dos grupos; propone mitigaciones.", "Fuente con licencia documentada", "Python", "No publicar datos personales", "Notebook e informe", "Errores por grupo y límites", "Mira falsos negativos por grupo", "Creer que quitar la columna sensible basta"]
],
mc: [
["Antes de entrenar un modelo conviene…", ["Definir una referencia simple", "Elegir la red más grande", "Borrar la prueba", "Usar 0,5 como umbral"]],
["La precisión responde…", ["Cuántos positivos encontré", "De los que marqué, cuántos eran positivos", "Cuántos datos tengo", "La velocidad"]],
["Un AUC de 0,5 indica…", ["Modelo perfecto", "50 % de exactitud siempre", "No ordena mejor que el azar", "Fuga de datos"]],
["El umbral de decisión debe salir de…", ["La costumbre", "La prueba final", "El tamaño del archivo", "Los costos y capacidades"]],
["Para saber si una intervención reduce el abandono se necesita…", ["Un experimento o diseño causal", "Un AUC alto", "Más variables", "Un tablero"]]
],
abiertas: ["¿Por qué predecir y causar no son lo mismo?", "Explica qué es fuga de información con un ejemplo de abandono.", "¿Qué le dirías a la jefa sobre la incertidumbre del modelo?"],
criticas: ["«El modelo tiene 95 % de exactitud, a producción». Analízalo.", "Un modelo asigna menos llamadas a clientes de zonas pobres. ¿Qué revisarías?"],
infografias: {
  matriz: () => Graficos.fig("Matriz de confusión", "Cuatro resultados posibles", `<div class="scroll"><table><tr><th></th><th>Predice «se va»</th><th>Predice «se queda»</th></tr><tr><th>Se fue</th><td><b>VP</b> a tiempo</td><td><b>FN</b> cliente perdido</td></tr><tr><th>Se quedó</th><td><b>FP</b> llamada de más</td><td><b>VN</b> correcto</td></tr></table></div>`),
  lineaDS: () => Graficos.linea("Ciencia de datos aplicada", "Hitos de referencia", [["2001", "Cleveland", "Propone ampliar la estadística hacia la ciencia de datos."], ["2006", "Netflix Prize", "Competencia abierta de recomendación."], ["2012", "Popularización del rol", "Davenport y Patil publican sobre el Data Scientist en HBR."]])
}
});
