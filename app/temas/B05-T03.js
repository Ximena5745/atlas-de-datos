crearTema("B05-T03", {
proposito: "Usar datos de compra para surtir, recomendar y conocer clientes sin confundir coincidencia con efecto.",
resultado: "Segmentar con RFM, medir asociación entre productos y pronosticar demanda contra una referencia estacional.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editores Python y SQL integrados",
previos: "Series de tiempo (B02-T03), SQL (B02-T06).",
reto: { cita: "«Quienes compran pasta compran salsa. Pongamos la salsa en oferta para vender más pasta.»", quien: "Gerencia de tienda (escenario ficticio)",
  html: `<p><b>cesta.csv</b> (líneas de venta) y <b>demanda_tienda.csv</b> (unidades diarias) son <b>sintéticos</b>.</p>`,
  pregunta: "¿Que dos cosas se compren juntas demuestra que la oferta funcionará?" },
ejemplos: [
  { titulo: "Básico: segmentos RFM en SQL", lenguaje: "sql", html: `
    <p><b>Método:</b> por cliente, <b>R</b>ecencia (última compra), <b>F</b>recuencia (tiquetes) y valor <b>M</b>onetario.</p>`,
    codigo: `SELECT cliente_id,
       MAX(fecha) AS ultima_compra,
       COUNT(DISTINCT ticket_id) AS tiquetes,
       SUM(cantidad * precio) AS valor
FROM cesta
GROUP BY cliente_id
ORDER BY valor DESC
LIMIT 10;
` },
  { titulo: "Técnico: reglas de asociación", html: `
    <p><b>Método:</b> soporte, confianza y <i>lift</i>. Lift mayor que 1 indica que aparecen juntos más de lo esperado al azar.</p>
    <p><b>Límite:</b> no dice que uno cause la compra del otro.</p>`,
    codigo: `from itertools import combinations
import pandas as pd

v = pd.read_csv("cesta.csv")
m = v.pivot_table(index="ticket_id", columns="producto", values="cantidad", aggfunc="sum", fill_value=0) > 0
filas = []
for a, b in combinations(m.columns, 2):
    s = (m[a] & m[b]).mean()
    filas.append((a, b, s, s / m[a].mean(), s / (m[a].mean() * m[b].mean())))
r = pd.DataFrame(filas, columns=["a", "b", "soporte", "confianza_a_b", "lift"])
print(r.sort_values("lift", ascending=False).head(6).round(3).to_string(index=False))
` },
  { titulo: "Profesional multisectorial: pronóstico frente a referencia", html: `
    <p><b>Aplica a:</b> energía, urgencias, transporte. <b>Método:</b> la referencia repite el mismo día de la semana anterior; un modelo debe superarla en datos posteriores.</p>`,
    codigo: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.linear_model import LinearRegression

d = pd.read_csv("demanda_tienda.csv", parse_dates=["fecha"])
d["t"] = np.arange(len(d))
X = pd.get_dummies(d.fecha.dt.dayofweek, prefix="dia").astype(int).assign(t=d.t)
n = len(d) - 56
pred = LinearRegression().fit(X[:n], d.unidades[:n]).predict(X[n:])
ingenuo = d.unidades.shift(7)[n:]
# la referencia ve la semana previa (7 días); el modelo se ajustó una sola vez (hasta 56 días)
for nombre, p in [("semana anterior", ingenuo), ("tendencia + día", pred)]:
    print(f"{nombre:16} error absoluto medio: {np.mean(np.abs(d.unidades[n:] - p)):.2f}")
plt.plot(d.fecha[n:], d.unidades[n:], label="real", color="#888")
plt.plot(d.fecha[n:], pred, label="modelo", color="#2a78d6")
plt.legend(); plt.xticks(rotation=45); plt.tight_layout(); plt.show()
` }
],
fundamentos: `
<p>Usos: pronóstico e inventario, surtido, recomendación, precios, promociones y retención.</p>
<div data-info="c5_retail"></div>
<p>La venta observada no es la demanda: si no había existencias, se ve cero. Las <b>promociones, festivos y quiebres</b> deben quedar registrados.</p>
<p><b>Recomendar</b> puede basarse en popularidad, en contenido o en lo que compran otros. Los clientes o productos nuevos no tienen historia (arranque en frío).</p>
<p>Para saber si una oferta <i>causa</i> ventas se necesita un experimento.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: recomendación ítem a ítem en Amazon</h4><p>En 2003, Linden, Smith y York describieron un método que compara productos entre sí en lugar de comparar clientes, para poder recomendar en tiempo real con catálogos y bases de clientes muy grandes. <b>Lección:</b> el diseño debe considerar la escala y la operación, no solo la precisión.</p></div>
<p class="nota">Fuente: Linden, Smith y York (2003), IEEE Internet Computing 7(1):76–80, <a href="https://ieeexplore.ieee.org/document/1167344" target="_blank" rel="noopener">doi 10.1109/MIC.2003.1167344</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Construir un recomendador ítem a ítem y compararlo con popularidad"], ["Dificultad y tiempo", "Media-alta · 75 min"], ["Dataset", "cesta.csv: ticket_id, cliente_id, fecha, producto, cantidad, precio. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "La similitud acierta las parejas sembradas; popularidad es una referencia difícil en otros casos"], ["Errores frecuentes", "Recomendar lo que ya está en la cesta; evaluar con las mismas ventas"]],
  html: `<p><b>Experimentos:</b> recomienda dos productos en vez de uno; evalúa solo cestas con pasta o café.</p>`,
  codigo: `import numpy as np
import pandas as pd

v = pd.read_csv("cesta.csv").sort_values("fecha")
corte = v.fecha.iloc[int(len(v) * 0.75)]
m = lambda d: d.pivot_table(index="ticket_id", columns="producto", values="cantidad", aggfunc="sum", fill_value=0).gt(0).astype(int)
e, p = m(v[v.fecha < corte]), m(v[v.fecha >= corte])
co = e.T @ e
norma = np.sqrt(np.diag(co))
sim = co / np.outer(norma, norma)
valores = sim.to_numpy().copy()
np.fill_diagonal(valores, 0)
sim = pd.DataFrame(valores, index=sim.index, columns=sim.columns)
popular = e.sum().sort_values(ascending=False).index

aciertos = {"similitud": 0, "popularidad": 0}
casos = 0
rng = np.random.default_rng(0)
for _, fila in p.iterrows():
    items = list(fila[fila == 1].index)
    if len(items) < 2:
        continue
    oculto = items[rng.integers(len(items))]
    visto = [i for i in items if i != oculto]
    casos += 1
    aciertos["similitud"] += sim[visto].sum(axis=1).drop(visto).idxmax() == oculto
    aciertos["popularidad"] += next(i for i in popular if i not in visto) == oculto
print("cestas evaluadas:", casos)
for k, a in aciertos.items():
    print(f"{k:12} acierto en 1 recomendación: {a / casos:.3f}")
`, pregunta: "¿Cuánto mejora sobre popularidad? ¿En qué cestas no aporta y cómo medirías si aumenta las ventas?" },
ejercicios: [
["Soporte y lift", "conceptual", "baja", 10, "Retail", "Interpretar", "Explica una regla con confianza alta y lift cercano a 1.", "Ejemplo propio", "Papel", "Con números", "Explicación", "Entiende la popularidad del consecuente", "Compara con la base", "Creer que confianza alta basta"],
["Venta o demanda", "comparativo", "media", 15, "Retail", "Distinguir", "Compara ambas cuando hubo quiebre de inventario.", "El caso", "Papel", "Propón un registro", "Comparación", "Demanda censurada reconocida", "¿Qué habrías vendido?", "Entrenar con los ceros"],
["Segmentos con nombre", "práctico guiado", "media", 25, "Comercio electrónico", "Segmentar", "Añade puntajes 1–3 de R, F y M y nombra tres segmentos con una acción.", "cesta.csv", "Python o SQL", "Fecha de corte fija", "Tabla", "Cada segmento tiene acción", "pd.qcut", "Segmentos sin uso"],
["Error por día", "práctico autónomo", "media-alta", 35, "Turismo", "Analizar errores", "Calcula el error del ejemplo 3 por día de la semana y propón una mejora.", "demanda_tienda.csv", "Python", "No ajustar con la prueba final", "Tabla", "Identifica el peor día", "Agrupa por dayofweek", "Mirar solo el promedio"],
["Cuánto pedir", "caso empresarial", "alta", 55, "Retail", "Decidir con incertidumbre", "Con el pronóstico, costo de faltante y de sobrante supuestos, decide el pedido diario.", "demanda_tienda.csv", "Python", "Usar cuantiles del error", "Recomendación", "El colchón depende de los costos", "Cuantil = faltante/(faltante+sobrante)", "Pedir el promedio siempre"],
["Prueba de promoción", "desafío integrador", "alta", 75, "Retail", "Diseñar experimento", "Diseña la prueba de la oferta de salsa: unidades, duración, métrica de margen y canibalización.", "Supuestos declarados", "Libre", "Grupo de control", "Protocolo", "Mide margen total, no solo unidades", "Tiendas comparables", "Comparar antes y después sin control"]
],
mc: [
["Lift de 1 significa…", ["Asociación perfecta", "Coincidencia como la esperada al azar", "Causalidad", "Sin ventas"]],
["La recencia mide…", ["Cuánto gastó", "Cuántas veces", "Qué tan reciente fue la última compra", "La edad"]],
["Sin existencias, las ventas registradas…", ["Subestiman la demanda", "Son la demanda exacta", "Sobran datos", "Eliminan la estacionalidad"]],
["El arranque en frío es…", ["Un servidor apagado", "Ventas en invierno", "Un error de SQL", "No tener historia de un cliente o producto"]],
["Para saber si una oferta causa ventas…", ["Basta el lift", "Se necesita comparación controlada", "Se usa la recencia", "Se borran festivos"]]
],
abiertas: ["¿Cuándo una recomendación puede ser inapropiada aunque acierte?", "Explica por qué se compara con «la semana anterior».", "¿Qué datos de clientes no usarías y por qué?"],
criticas: ["«El recomendador genera el 30 % de las ventas» porque se compraron productos mostrados. Analízalo.", "Precios distintos según el celular del cliente. ¿Qué riesgos tiene?"],
infografias: {
  c5_retail: () => Graficos.fig("Del tiquete a la decisión", "Tres preguntas distintas", `<div class="flujo"><span>¿Quién compra? RFM</span><span>¿Qué va junto? Asociación</span><span>¿Cuánto venderé? Pronóstico</span></div>`)
}
});
