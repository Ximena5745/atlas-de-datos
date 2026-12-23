crearTema("B02-T03", {
proposito: "Analizar datos ordenados en el tiempo: tendencia, estacionalidad, ruido y un pronóstico que se evalúe sin mirar el futuro.",
resultado: "Suavizar una serie, comparar pronósticos ingenuos y medir su error respetando el orden temporal.",
tiempo: "4–5 h en varias sesiones", nivel: "Inicial–intermedio", herramientas: "Editor Python integrado",
previos: "media y error absoluto (B01-T01 y B01-T04).",
reto: { cita: "«¿Cuántas unidades vamos a vender en diciembre? Necesito comprar ya.»", quien: "Encargado de compras",
  html: `<p>Datos <b>sintéticos</b>: <b>demanda.csv</b>, unidades por mes de 2022 a 2025.</p>`,
  pregunta: "Sin programar: ¿qué dato del pasado usarías y por qué?" },
ejemplos: [
  { titulo: "Básico: ver la serie y suavizarla", html: `
    <p><b>Problema:</b> separar la tendencia del vaivén. <b>Método:</b> media móvil de 12 meses, que promedia un ciclo completo. <b>Ejemplo manual:</b> media móvil de 3 de 10, 14, 12, 18 → (10+14+12)/3 = 12 y (14+12+18)/3 = 14,67.</p>
    <p><b>Limitación:</b> la media móvil va retrasada y pierde los primeros puntos. <b>Alternativa:</b> suavizamiento exponencial.</p>`,
    codigo: `import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("demanda.csv", parse_dates=["mes"]).set_index("mes")
d["movil_12"] = d.unidades.rolling(12).mean()
d.plot(figsize=(7, 3.5), color=["#2a78d6", "#eb6834"])
plt.ylabel("unidades"); plt.show()
print(d.groupby(d.index.month).unidades.mean().round(0))
` },
  { titulo: "Técnico: tres pronósticos y un año de prueba", html: `
    <p><b>Problema:</b> pronosticar 2025 con datos hasta 2024. <b>Métodos:</b> último valor, mismo mes del año anterior y ese valor más el crecimiento anual.</p>
    <div class="formula">EAM = (1/n) · Σ |yₜ − ŷₜ|</div>
    <p><b>Regla:</b> en series de tiempo no se mezclan los datos al azar; la prueba es siempre posterior. <b>Alternativas:</b> Holt-Winters o ARIMA, que deben superar estas referencias para justificarse.</p>`,
    codigo: `import pandas as pd

y = pd.read_csv("demanda.csv", parse_dates=["mes"]).set_index("mes").unidades
ent, pru = y[:"2024-12"], y["2025-01":]

crecimiento = ent["2024"].mean() - ent["2023"].mean()
pronosticos = {
    "último valor": [ent.iloc[-1]] * 12,
    "mismo mes año anterior": ent["2024"].values,
    "estacional + crecimiento": ent["2024"].values + crecimiento,
}
for nombre, p in pronosticos.items():
    print(f"{nombre:26s} EAM = {abs(pru.values - p).mean():5.1f}")
` },
  { titulo: "Profesional multisectorial: detectar una anomalía", html: `
    <p><b>Problema:</b> avisar cuando un consumo se sale de lo esperado. <b>Sector:</b> servicios públicos (transferible a ciberseguridad o salud). <b>Datos:</b> consumo diario <b>simulado</b> con ciclo semanal y un salto sembrado.</p>
    <p><b>Método:</b> comparar con el mismo día de semanas anteriores (mediana). <b>Límite:</b> un cambio permanente dejaría de verse como anomalía tras unas semanas. <b>Alternativa:</b> gráficos de control.</p>`,
    codigo: `import numpy as np
import pandas as pd

rng = np.random.default_rng(3)
dias = pd.date_range("2025-03-01", periods=70)
consumo = pd.Series(100 + np.where(dias.dayofweek >= 5, 25, 0) + rng.normal(0, 3, 70), index=dias)
consumo.iloc[52] += 40                       # fuga sembrada

esperado = pd.concat([consumo.shift(7 * k) for k in (1, 2, 3, 4)], axis=1).median(axis=1)
resto = consumo - esperado
limite = 4 * resto.abs().median()
print("límite:", round(limite, 1))
print(resto[resto.abs() > limite].round(1))
` }
],
fundamentos: `
<p>Una <b>serie de tiempo</b> es una variable observada en momentos ordenados. El orden contiene información: barajar las filas la destruye.</p>
<div data-info="componentes"></div>
<p><b>Frecuencia</b> (diaria, mensual), <b>horizonte</b> (cuánto adelante) y <b>estacionalidad</b> (periodo que se repite) definen el problema. Una serie es <b>estacionaria</b> si su comportamiento medio no cambia con el tiempo.</p>
<p>La <b>autocorrelación</b> mide cuánto se parece la serie a sí misma desplazada k periodos.</p>
<p><b>Fuga de información:</b> usar para entrenar algo que no conocerías en el momento de pronosticar. Es el error más común y produce resultados que parecen excelentes.</p>
<p><b>Evítalas o matízalas</b> cuando hay muy poca historia o un cambio estructural (una pandemia, un producto nuevo).</p>`,
historia: `<div data-info="lineaST"></div>
<div class="tarjeta"><h4>Caso: la competencia de pronósticos M4</h4><p>Comparó muchos métodos sobre 100 000 series. Entre sus conclusiones publicadas: las combinaciones de métodos rindieron muy bien y los métodos puramente de aprendizaje automático no destacaron por sí solos. <b>Lección:</b> compara siempre contra referencias simples.</p></div>
<p class="nota">Fuentes de consulta: Hyndman, R. J. y Athanasopoulos, G., <i>Forecasting: Principles and Practice</i> (<a href="https://otexts.com/fpp3/" target="_blank" rel="noopener">libro abierto</a>); Makridakis et al. (2020), <i>International Journal of Forecasting, 36</i>(1). No las verifiqué en esta sesión.</p>`,
lab: {
  ficha: [["Objetivo", "Pronosticar con suavizamiento exponencial y elegir su parámetro sin mirar la prueba"], ["Dificultad y tiempo", "Media-alta · 60 min"], ["Dataset", "demanda.csv: mes, unidades. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "Supera al ingenuo estacional, pero queda lejos de «estacional + crecimiento» del ejemplo 2"], ["Errores frecuentes", "Elegir alfa con el año de prueba"]],
  html: `<p>α alto da más peso a lo reciente. Se elige con 2024 y se evalúa una sola vez en 2025.</p>`,
  codigo: `import pandas as pd

y = pd.read_csv("demanda.csv", parse_dates=["mes"]).set_index("mes").unidades

def suavizar(serie, alfa):
    nivel = serie.iloc[0]
    for v in serie.iloc[1:]:
        nivel = alfa * v + (1 - alfa) * nivel
    return nivel

errores = {}
for alfa in (0.1, 0.3, 0.5, 0.8):
    pred = [suavizar(y[:i], alfa) for i in range(24, 36)]        # un paso adelante, 2024
    errores[alfa] = abs(y.iloc[24:36].values - pred).mean()
    print(f"alfa {alfa}: EAM validación {errores[alfa]:.1f}")

mejor = min(errores, key=errores.get)
pred = [suavizar(y[:i], mejor) for i in range(36, 48)]
print("elegido:", mejor, " EAM 2025:", round(abs(y.iloc[36:].values - pred).mean(), 1))
print("estacional ingenuo:", round(abs(y.iloc[36:].values - y.iloc[24:36].values).mean(), 1))
`, pregunta: "¿Qué método usarías para comprar en diciembre y con qué margen?" },
ejercicios: [
["Componentes", "conceptual", "baja", 10, "Turismo", "Identificar patrones", "Describe tendencia, estacionalidad y ruido en las reservas de un hotel de playa.", "Tu descripción", "Papel", "Un ejemplo por componente", "Párrafo", "Distingue estacionalidad de ciclo", "¿Se repite con periodo fijo?", "Llamar tendencia a una temporada"],
["Azar frente a orden", "comparativo", "media", 20, "Finanzas", "Comparar validaciones", "Explica y muestra qué cambia si divides al azar en vez de por fecha.", "demanda.csv", "Python", "Misma métrica", "Comparación", "Identifica la fuga", "¿Qué sabría el modelo de sus vecinos?", "Creer que el menor error es el mejor"],
["Media móvil a mano", "práctico guiado", "baja", 20, "Retail", "Calcular y verificar", "Calcula la media móvil de 3 para 10, 14, 12, 18, 20 y verifica con pandas.", "Los cinco valores", "Papel y Python", "Muestra cada ventana", "Cálculos", "Tres resultados correctos", "rolling(3).mean()", "Centrar la ventana sin decirlo"],
["Pronóstico semanal", "práctico autónomo", "media", 35, "Transporte", "Construir referencia", "Genera 20 semanas de pasajeros diarios y compara último valor contra mismo día de la semana anterior.", "Simulados tuyos", "Laboratorio", "Semilla fija", "Código y EAM", "Prueba posterior al entrenamiento", "shift(7)", "Usar datos del día que predices"],
["Plan de compras", "caso empresarial", "media-alta", 45, "Manufactura", "Decidir con error asimétrico", "Faltar cuesta el triple que sobrar. Propón cuánto pedir para diciembre y justifica.", "demanda.csv", "Python y libre", "Declara supuestos de costo", "Recomendación de una página", "El pedido considera el costo asimétrico", "Pide por encima del punto central", "Optimizar solo el EAM"],
["Pronóstico con seguimiento", "desafío integrador", "alta", 75, "Energía", "Integrar y monitorear", "Con un dataset público de consumo o clima, pronostica, evalúa en ventanas sucesivas y define cuándo reentrenar.", "Fuente oficial documentada", "Python", "Sin fuga temporal", "Notebook y regla de monitoreo", "Error por ventana y referencia", "Validación de origen móvil", "Una sola partición"]
],
mc: [
["En una serie de tiempo la división de prueba debe ser…", ["Aleatoria", "Posterior en el tiempo", "La primera parte", "No importa"]],
["Una media móvil de 12 meses en datos mensuales…", ["Aumenta el ruido", "Predice el futuro sola", "Suaviza la estacionalidad anual", "Elimina la tendencia"]],
["El pronóstico ingenuo estacional usa…", ["El mismo periodo del ciclo anterior", "El promedio de todo", "Un número al azar", "El máximo"]],
["La fuga de información ocurre cuando…", ["Faltan datos", "Se usa una media móvil", "La serie es corta", "El modelo usa datos que no tendría al pronosticar"]],
["Con α cercano a 1 el suavizamiento…", ["Ignora lo reciente", "Sigue casi el último valor", "Da un promedio de todo", "No cambia nunca"]]
],
abiertas: ["¿Por qué barajar destruye una serie de tiempo?", "Explica qué añade una referencia estacional a la de último valor.", "¿Qué harías si tu serie tiene un cambio brusco por un evento único?"],
criticas: ["«El error en entrenamiento es casi cero, el pronóstico es excelente». Analízalo.", "¿Qué riesgo tiene automatizar compras a partir de un pronóstico sin revisión?"],
infografias: {
  componentes: () => Graficos.fig("Anatomía de una serie", "Observado = tendencia + estacionalidad + ruido", `<div class="rejilla"><div class="tarjeta"><h4>Tendencia</h4><svg viewBox="0 0 100 40"><polyline points="2,36 98,6" fill="none" stroke="var(--s1)" stroke-width="3"/></svg>Dirección de largo plazo</div><div class="tarjeta"><h4>Estacionalidad</h4><svg viewBox="0 0 100 40"><polyline points="2,30 14,8 26,30 38,8 50,30 62,8 74,30 86,8 98,30" fill="none" stroke="var(--s2)" stroke-width="3"/></svg>Patrón de periodo fijo</div><div class="tarjeta"><h4>Ruido</h4><svg viewBox="0 0 100 40"><polyline points="2,20 10,25 18,15 26,22 34,12 42,28 50,18 58,24 66,14 74,21 82,26 90,16 98,20" fill="none" stroke="var(--mu)" stroke-width="2"/></svg>Lo que no explica lo anterior</div></div>`),
  lineaST: () => Graficos.linea("Pronosticar", "Hitos de referencia", [["1927", "Autorregresión", "Yule modela una serie a partir de sus valores pasados."], ["1957-60", "Suavizamiento exponencial", "Holt y Winters incorporan tendencia y estacionalidad."], ["1970", "Box y Jenkins", "Metodología ARIMA."], ["2018", "Competencia M4", "Comparación masiva de métodos."]])
}
});
