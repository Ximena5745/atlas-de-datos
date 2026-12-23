crearTema("B01-T04", {
proposito: "Rastrear cómo se formó la Ciencia de Datos, por qué no tiene una sola fecha de nacimiento y cómo es un análisis de extremo a extremo.",
resultado: "Recorrer pregunta → datos → modelo → evaluación y ajustar una recta, comparándola con una referencia simple.",
tiempo: "4–5 h en varias sesiones", nivel: "Inicial–intermedio", herramientas: "Editor Python integrado",
previos: "media (B01-T01), tablas y archivos (B01-T03).",
reto: {
  cita: "«Invertimos en publicidad cada semana. ¿Cuánto venderemos si invertimos 20?»", quien: "Responsable de marketing",
  html: `<p>Datos <b>sintéticos</b>: <b>campanas.csv</b> con 24 semanas de inversión y ventas, en miles de pesos.</p>`,
  pregunta: "¿Qué necesitarías saber antes de contestar con un número?" },
ejemplos: [
  { titulo: "Básico: ajustar una recta a mano", html: `
    <p><b>Problema:</b> relacionar inversión (x) y ventas (y). <b>Sector:</b> marketing. <b>Datos del cálculo:</b> x = 1, 2, 3; y = 3, 5, 8. <b>Método:</b> mínimos cuadrados.</p>
    <div class="formula">b = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² &nbsp;·&nbsp; a = ȳ − b·x̄</div>
    <p><b>Símbolos:</b> b es la pendiente (ventas por unidad invertida), a el intercepto. <b>Cálculo:</b> x̄ = 2, ȳ = 16/3. Numerador = (−1)(−7/3) + 0 + (1)(8/3) = 5. Denominador = 2. b = <b>2,5</b>; a = 16/3 − 5 = <b>0,33</b>.</p>
    <p><b>Supuestos:</b> relación aproximadamente lineal. <b>Límite:</b> asociación no prueba causa. <b>Alternativa:</b> predecir siempre la media.</p>`,
    codigo: `x = [1, 2, 3]
y = [3, 5, 8]
mx, my = sum(x) / len(x), sum(y) / len(y)
b = sum((xi - mx) * (yi - my) for xi, yi in zip(x, y)) / sum((xi - mx) ** 2 for xi in x)
a = my - b * mx
print("pendiente:", round(b, 2), " intercepto:", round(a, 2))
# Modifica y = [3, 5, 30] y observa cuánto cambia la pendiente
` },
  { titulo: "Técnico: entrenar, evaluar y comparar", html: `
    <p><b>Problema:</b> predecir ventas. <b>Método:</b> ajustar con 18 semanas y evaluar con las 6 siguientes, contra la referencia «predecir la media».</p>
    <div class="formula">EAM = (1/n) · Σ |y − ŷ|</div>
    <p><b>EAM</b> (error absoluto medio) está en las mismas unidades que las ventas. <b>Validación:</b> un modelo que no supera la referencia no aporta. <b>Limitación:</b> 6 semanas de prueba dan una estimación inestable. <b>Alternativa:</b> validación cruzada.</p>`,
    codigo: `import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("campanas.csv")
ent, pru = d.iloc[:18], d.iloc[18:]

x, y = ent.inversion_miles, ent.ventas_miles
b = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean()) ** 2).sum()
a = y.mean() - b * x.mean()

pred = a + b * pru.inversion_miles
print(f"ventas ≈ {a:.1f} + {b:.2f} · inversión")
print("EAM modelo   :", round((pru.ventas_miles - pred).abs().mean(), 1))
print("EAM con media:", round((pru.ventas_miles - y.mean()).abs().mean(), 1))

plt.figure(figsize=(7, 3.5))
plt.scatter(d.inversion_miles, d.ventas_miles, color="#2a78d6")
plt.plot(sorted(d.inversion_miles), [a + b * v for v in sorted(d.inversion_miles)], color="#eb6834")
plt.xlabel("Inversión (miles)"); plt.ylabel("Ventas (miles)")
plt.show()
` },
  { titulo: "Profesional multisectorial: la misma recta en energía", html: `
    <p><b>Problema:</b> estimar consumo según temperatura. <b>Sector:</b> energía (transferible a turismo o agricultura). <b>Datos:</b> inventados para el ejemplo. <b>Variables:</b> temperatura (°C), consumo (MWh).</p>
    <p><b>Método:</b> la misma recta. <b>Resultado:</b> los errores son grandes en los extremos porque la relación tiene forma de U (calefacción y aire acondicionado). <b>Interpretación:</b> transferir la técnica no transfiere sus supuestos. <b>Alternativa:</b> usar la distancia a 18 °C como variable.</p>`,
    codigo: `temp    = [4, 8, 12, 16, 18, 20, 24, 28, 32]
consumo = [92, 80, 68, 55, 50, 54, 66, 81, 94]

def ajustar(x, y):
    mx, my = sum(x) / len(x), sum(y) / len(y)
    b = sum((i - mx) * (j - my) for i, j in zip(x, y)) / sum((i - mx) ** 2 for i in x)
    return my - b * mx, b

for nombre, x in (("temperatura", temp), ("distancia a 18 °C", [abs(t - 18) for t in temp])):
    a, b = ajustar(x, consumo)
    eam = sum(abs(c - (a + b * v)) for v, c in zip(x, consumo)) / len(x)
    print(f"{nombre:18s} pendiente={b:6.2f}  error medio={eam:5.1f}")
` }
],
fundamentos: `
<p>La <b>Ciencia de Datos</b> combina estadística, computación y conocimiento del problema para aprender de datos y apoyar decisiones. <b>No tiene un nacimiento único:</b> el nombre, las ideas y la profesión aparecieron en momentos distintos.</p>
<div data-info="interseccion"></div>
<p>Breiman (2001) describió <b>dos culturas</b>: la que supone un modelo de cómo se generan los datos e interpreta sus parámetros, y la algorítmica, que juzga sobre todo por la capacidad de predecir. En la práctica se necesitan ambas preguntas: ¿por qué? y ¿qué tan bien acierta?</p>
<div data-info="procesos"></div>
<p><b>KDD</b> describe el descubrimiento de conocimiento desde la selección hasta la interpretación. <b>CRISP-DM</b>, de finales de los años noventa, parte de la comprensión del negocio y es iterativo. Se estudian a fondo en el bloque 4.</p>
<p><b>Predecir no es explicar ni intervenir.</b> Que semanas con más inversión vendan más no prueba que invertir cause las ventas: quizá se invierte más en temporada alta. Para afirmarlo haría falta un experimento o un diseño causal.</p>`,
historia: `<div data-info="lineaDS"></div>
<div class="tarjeta"><h4>Caso: la propuesta de Cleveland</h4><p><b>Problema:</b> la formación en estadística no cubría la práctica con datos y computación. <b>Propuesta:</b> ampliar las áreas técnicas del campo y llamarlo «Data Science» (2001). <b>Lectura posterior:</b> Donoho (2017) sitúa esa propuesta en una línea que arranca con Tukey en 1962. <b>Lección:</b> una disciplina se define tanto por sus preguntas como por sus herramientas.</p></div>
<div class="aviso"><b>Hipótesis para discutir, no un hecho:</b> la popularidad del rol «científico de datos» suele asociarse a un artículo de Davenport y Patil (2012) en <i>Harvard Business Review</i>. No lo verifiqué en esta sesión.</div>
<p class="nota">Fuentes: Donoho, D. (2017). 50 years of data science. <i>Journal of Computational and Graphical Statistics, 26</i>(4), 745–766 (<a href="https://courses.csail.mit.edu/18.337/2015/docs/50YearsDataScience.pdf" target="_blank" rel="noopener">versión previa</a>), que comenta a Tukey (1962) y Cleveland (2001). Breiman, L. (2001). <i>Statistical Science, 16</i>(3), 199–231. Las fechas de Naur y CRISP-DM varían según la fuente consultada.</p>`,
lab: {
  ficha: [["Objetivo", "Recorrer un proyecto corto de extremo a extremo y probar su estabilidad"], ["Dificultad y tiempo", "Media · 60 min"], ["Dataset", "campanas.csv: semana, inversion_miles, ventas_miles. Sintético: 50 + 6,2·inversión + ruido"], ["Instalación", "Ninguna"], ["Resultado esperado", "La pendiente ronda 6 pero varía entre remuestreos"], ["Errores frecuentes", "Informar un único número sin incertidumbre; extrapolar fuera del rango"]],
  html: `<p>Comprueba los datos, ajusta la recta y repite el ajuste con 1000 remuestreos (<i>bootstrap</i>) para ver cuánto varía.</p>
    <p><b>Experimentos:</b> usa solo 8 semanas; añade un valor extremo; predice con inversión 100. <b>Transferencia:</b> horas de estudio y puntajes, con las mismas advertencias causales.</p>`,
  codigo: `import pandas as pd
import numpy as np

d = pd.read_csv("campanas.csv")
print("faltantes:", int(d.isna().sum().sum()), " filas:", len(d))
print("rango de inversión:", d.inversion_miles.min(), "a", d.inversion_miles.max())

x, y = d.inversion_miles.to_numpy(), d.ventas_miles.to_numpy()
b, a = np.polyfit(x, y, 1)
print(f"ventas ≈ {a:.1f} + {b:.2f} · inversión  →  con 20: {a + b * 20:.0f}")

rng = np.random.default_rng(7)
pendientes = []
for _ in range(1000):
    i = rng.integers(0, len(x), len(x))
    pendientes.append(np.polyfit(x[i], y[i], 1)[0])
print("pendiente, 95 % de los remuestreos:", np.percentile(pendientes, [2.5, 97.5]).round(2))
`,
  pregunta: "¿Qué le responderías a marketing sobre invertir 20, incluyendo la incertidumbre y el límite causal?" },
ejercicios: [
["¿Cuándo nació?", "conceptual", "baja", 10, "Investigación", "Distinguir nombre, ideas y profesión", "Explica por qué no hay una única fecha de nacimiento de la Ciencia de Datos.", "La línea de tiempo", "Papel", "Cita al menos tres hitos", "Un párrafo argumentado", "Separa término, método y rol", "¿Qué significa «nacer» para una disciplina?", "Dar una sola fecha como hecho"],
["Dos culturas", "comparativo", "media", 15, "Salud", "Comparar explicar y predecir", "Para el reingreso hospitalario, compara qué exigirías a un modelo que explica y a uno que predice.", "El caso descrito", "Papel", "Incluye métrica y uso de cada uno", "Tabla comparativa", "No confunde asociación con causa", "¿Quién actúa sobre el resultado?", "Creer que predecir bien explica"],
["Mide tu modelo", "práctico guiado", "media", 25, "Marketing", "Evaluar con EAM", "Modifica el ejemplo técnico: entrena con 12 semanas y prueba con 12. Compara ambos EAM.", "campanas.csv", "Editor Python", "Cambia solo la partición", "Salidas y comparación", "Reporta modelo y referencia", "iloc[:12] e iloc[12:]", "Recalcular la media con los datos de prueba"],
["Calificaciones", "práctico autónomo", "media", 30, "Educación", "Ajustar y evaluar de cero", "Genera datos sintéticos de horas y puntaje, documenta la generación, ajusta una recta y compárala con la media.", "Creados por ti con semilla", "Laboratorio", "Declara que son sintéticos", "Código, gráfico y conclusiones", "Reproducible: misma semilla, mismo resultado", "random.seed", "Evaluar con los datos de entrenamiento"],
["Comprensión del negocio", "caso empresarial", "media-alta", 45, "Banca", "Formular el problema", "Un banco quiere «usar datos para reducir la mora». Convierte el deseo en pregunta, variable objetivo, datos, métrica y riesgos.", "Supuestos declarados", "Plantilla libre", "No propongas algoritmo antes de la pregunta", "Ficha de una página", "La métrica se liga a una decisión", "¿Qué se hará con la predicción?", "Empezar por la herramienta"],
["Mini proyecto reproducible", "desafío integrador", "alta", 90, "Medio ambiente", "Integrar todo el bloque", "Con un dataset público verificable de calidad del aire o clima, plantea una pregunta, carga, resume, ajusta y evalúa.", "Fuente oficial; registra enlace, fecha y licencia", "Python y SQL", "Sin datos personales; documenta transformaciones", "Informe, código y diccionario", "Otra persona puede repetirlo", "Empieza con pocas variables", "No registrar de dónde salió el dato"]
],
mc: [
["¿Quién publicó «The Future of Data Analysis» en 1962?", ["Turing", "Codd", "Breiman", "Tukey"]],
["El plan de acción de Cleveland (2001) propuso…", ["Ampliar las áreas técnicas de la estadística bajo el nombre Data Science", "Eliminar la estadística", "Crear SQL", "Usar solo redes neuronales"]],
["Las «dos culturas» de Breiman son…", ["Python y R", "Modelado de datos y modelado algorítmico", "Teoría y negocio", "SQL y NoSQL"]],
["El EAM se expresa en…", ["Porcentaje siempre", "Unidades al cuadrado", "Las unidades de la variable objetivo", "No tiene unidades"]],
["Una asociación fuerte entre dos variables…", ["Prueba causalidad", "No basta para probar causalidad", "Implica que no hay sesgos", "Permite extrapolar sin límite"]]
],
abiertas: ["Describe los pasos de un proyecto desde la pregunta hasta la decisión.", "¿Para qué sirve una referencia simple (baseline)?", "Con ventas ≈ 50 + 6·inversión, ¿qué predices para 20 y qué advertencias añades?"],
criticas: ["«El modelo tiene poco error, así que subir la inversión aumentará las ventas». Analízalo.", "¿Qué gana y qué pierde una organización al contratar un «científico de datos» sin preguntas definidas?"],
infografias: {
  interseccion: () => Graficos.fig("Qué combina la Ciencia de Datos", "Ninguna parte basta por sí sola", `<div class="rejilla"><div class="tarjeta" style="border-top:4px solid var(--ac)"><h4>Estadística</h4>Incertidumbre e inferencia</div><div class="tarjeta" style="border-top:4px solid var(--ac2)"><h4>Computación</h4>Datos, algoritmos y escala</div><div class="tarjeta" style="border-top:4px solid var(--s2)"><h4>Dominio</h4>La pregunta que vale la pena y el costo del error</div></div>`),
  procesos: () => Graficos.fig("CRISP-DM", "Seis fases que se recorren de forma iterativa", `<div class="flujo"><span>Negocio</span><span>Datos</span><span>Preparación</span><span>Modelado</span><span>Evaluación</span><span>Despliegue</span></div>`),
  lineaDS: () => Graficos.linea("Cómo se formó la Ciencia de Datos", "Hitos seleccionados; no hay un único origen", [
    ["1962", "Tukey", "«The future of data analysis»: analizar datos como ciencia propia."],
    ["1974", "Naur", "Usa «data science» para los métodos de procesamiento de datos; el término tiene usos previos."],
    ["1996", "KDD", "Fayyad y colegas describen el proceso de descubrimiento de conocimiento."],
    ["2001", "Cleveland y Breiman", "Un plan llamado Data Science y el debate de las dos culturas."],
    ["2017", "Donoho", "«50 years of data science»: revisión del recorrido.", "https://courses.csail.mit.edu/18.337/2015/docs/50YearsDataScience.pdf", "Texto"]])
}
});
