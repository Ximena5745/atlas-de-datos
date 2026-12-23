crearTema("B03-T05", {
proposito: "Vivir el trabajo de BI Analyst: modelar datos para consulta, definir indicadores compartidos y diseñar un tablero que lleve a actuar.",
resultado: "Construir un modelo en estrella, calcular cumplimiento y margen y elegir la visualización.",
tiempo: "4 h en varias sesiones", nivel: "Inicial–intermedio", herramientas: "Editores SQL y Python integrados",
previos: "JOIN y GROUP BY (B01-T03), métricas (B03-T01).",
reto: { cita: "«Tengo 14 gráficos y sigo sin saber qué tienda necesita ayuda.»", quien: "Directora regional",
  html: `<p>Datos <b>sintéticos</b>: <b>ventas_bi.csv</b> (hechos) y <b>tiendas.csv</b> (dimensión con meta mensual).</p>`,
  pregunta: "¿Qué tres cosas debería ver primero y por qué?" },
ejemplos: [
  { titulo: "Básico: cumplimiento por tienda y mes", lenguaje: "sql", html: `
    <p><b>Modelo:</b> una tabla de hechos (ventas) y una dimensión (tiendas): la forma básica de una <b>estrella</b>. <b>Indicador:</b> cumplimiento = ingreso / meta.</p>`,
    codigo: `SELECT t.tienda, substr(v.fecha, 1, 7) AS mes,
       SUM(v.ingreso) AS ingreso, t.meta_mensual AS meta,
       ROUND(100.0 * SUM(v.ingreso) / t.meta_mensual, 1) AS cumplimiento_pct
FROM ventas_bi v JOIN tiendas t USING (tienda_id)
GROUP BY t.tienda_id, mes
ORDER BY mes DESC, cumplimiento_pct;
` },
  { titulo: "Técnico: indicadores con una sola definición", html: `
    <p><b>Problema:</b> que dos áreas no calculen distinto. <b>Método:</b> una función por indicador, usada en todas partes (la idea de la <i>capa semántica</i>).</p>
    <div class="formula">margen % = (ingreso − costo) / ingreso</div>`,
    codigo: `import pandas as pd

h = pd.read_csv("ventas_bi.csv", parse_dates=["fecha"]).merge(pd.read_csv("tiendas.csv"), on="tienda_id", validate="many_to_one")

INDICADORES = {
    "ingreso": lambda g: g.ingreso.sum(),
    "margen_pct": lambda g: round(100 * (g.ingreso.sum() - g.costo.sum()) / g.ingreso.sum(), 1),
    "ticket": lambda g: round(g.ingreso.sum() / len(g)),
}
filas = {tienda: {n: f(g) for n, f in INDICADORES.items()} for tienda, g in h.groupby("tienda")}
print(pd.DataFrame(filas).T)
print("\\ntotal margen %:", INDICADORES["margen_pct"](h))
` },
  { titulo: "Profesional multisectorial: un gráfico que dice qué hacer", html: `
    <p><b>Problema:</b> ver de un vistazo quién está bajo meta. <b>Sector:</b> retail (transferible a hospitales o programas académicos). <b>Método:</b> barras ordenadas con línea de meta y título que enuncia el hallazgo.</p>
    <p><b>Criterios:</b> barras desde cero, color solo para señalar, etiquetas directas y sin adornos.</p>`,
    codigo: `import pandas as pd
import matplotlib.pyplot as plt

h = pd.read_csv("ventas_bi.csv").merge(pd.read_csv("tiendas.csv"), on="tienda_id")
meses = h.fecha.str[:7].nunique()
g = h.groupby("tienda").agg(ingreso=("ingreso", "sum"), meta=("meta_mensual", "first"))
g["pct"] = 100 * g.ingreso / (g.meta * meses)
g = g.sort_values("pct")

barras = plt.barh(g.index, g.pct, color=["#eb6834" if p < 100 else "#9aa4b2" for p in g.pct])
plt.bar_label(barras, fmt="%.0f%%", padding=3)
plt.axvline(100, color="#333", lw=1)
plt.title(f"{(g.pct < 100).sum()} de {len(g)} tiendas bajo la meta del semestre")
plt.xlim(0, max(120, g.pct.max() * 1.15)); plt.show()
` }
],
fundamentos: `
<p>El <b>BI Analyst</b> hace que la organización siga su desempeño con datos consistentes: modela, define indicadores, construye tableros y acompaña su uso.</p>
<div data-info="estrella"></div>
<p><b>Hechos:</b> eventos medibles (ventas). <b>Dimensiones:</b> por quién o qué se analizan (tienda, producto, fecha). El <b>grano</b> es lo que representa una fila: declararlo primero evita sumas dobles.</p>
<p><b>Indicador (KPI):</b> definición, meta, frecuencia, responsable y acción cuando se desvía. Un número sin acción asociada es solo un dato.</p>
<p><b>Visual:</b> comparar → barras; evolución → líneas; detalle → tabla. Evita doble eje y color como única señal.</p>
<p><b>Ley de Goodhart (formulación habitual):</b> cuando una medida se vuelve objetivo, deja de ser buena medida. Acompaña cada meta con un contraindicador.</p>`,
historia: `<div data-info="lineaBI"></div>
<div class="tarjeta"><h4>Caso: cuentas abiertas sin autorización en Wells Fargo</h4><p>En 2016 se sancionó al banco porque empleados abrieron cuentas no autorizadas; las metas agresivas de venta se señalaron como factor. <b>Lección:</b> un indicador mal diseñado puede incentivar el daño.</p></div>
<p class="nota">Caso y fechas de consulta; no los verifiqué en esta sesión. Referencia de modelado: Kimball y Ross, <i>The Data Warehouse Toolkit</i>.</p>`,
lab: {
  ficha: [["Objetivo", "Construir un resumen ejecutivo con semáforo declarado y contraindicador"], ["Dificultad y tiempo", "Media · 45 min"], ["Datasets", "ventas_bi.csv y tiendas.csv. Sintéticos"], ["Instalación", "Ninguna. El mismo modelo se puede cargar en Power BI"], ["Resultado esperado", "La única tienda bajo meta es también la de mejor margen"], ["Errores frecuentes", "Sumar la meta una vez por cada venta"]],
  html: `<p><b>Experimentos:</b> cambia los cortes del semáforo; analiza solo el último mes. <b>Transferencia:</b> tablero de urgencias.</p>`,
  codigo: `import pandas as pd

h = pd.read_csv("ventas_bi.csv").merge(pd.read_csv("tiendas.csv"), on="tienda_id", validate="many_to_one")
meses = h.fecha.str[:7].nunique()
r = h.groupby(["region", "tienda"]).agg(ingreso=("ingreso", "sum"), costo=("costo", "sum"), meta=("meta_mensual", "first"))
r["cumple_pct"] = (100 * r.ingreso / (r.meta * meses)).round(1)
r["margen_pct"] = (100 * (r.ingreso - r.costo) / r.ingreso).round(1)

def estado(p):
    return "en meta" if p >= 100 else "atención" if p >= 85 else "crítico"

r["estado"] = r.cumple_pct.map(estado)
print(r[["ingreso", "cumple_pct", "margen_pct", "estado"]].sort_values("cumple_pct"))
`, pregunta: "¿A qué tienda ayudarías primero? ¿Qué acción y qué contraindicador propones?" },
ejercicios: [
["Declara el grano", "conceptual", "baja", 10, "Turismo", "Definir hechos", "Define el grano y dos dimensiones para reservas de un hotel.", "Ninguno", "Papel", "Una frase exacta", "Esquema", "El grano no es ambiguo", "¿Una fila es una reserva o una noche?", "Mezclar granos"],
["Barras, líneas o tabla", "comparativo", "baja", 10, "Sector público", "Elegir visual", "Elige para: trámites por mes, oficinas ordenadas por demora, detalle para auditar.", "Los tres", "Papel", "Justifica por la tarea", "Tabla", "Visual acorde a la pregunta", "¿Comparar o ver evolución?", "Pastel con 12 porciones"],
["Cumplimiento por región", "práctico guiado", "media", 25, "Retail", "Agregar metas", "Calcula en SQL el cumplimiento por región sin duplicar metas.", "ventas_bi y tiendas", "Editor SQL", "Usa subconsultas", "Consulta", "La meta regional es la suma de sus tiendas", "Agrupa ventas por tienda antes de unir", "SUM(meta) tras el JOIN de ventas"],
["Ficha de KPI", "práctico autónomo", "media", 30, "Salud", "Especificar indicadores", "Redacta la ficha completa de dos indicadores de urgencias, con contraindicador.", "Supuestos declarados", "Libre", "Incluye acción", "Dos fichas", "Todos los campos", "Piensa cómo se podría manipular", "Meta sin responsable"],
["Rediseño de tablero", "caso empresarial", "media-alta", 45, "Educación", "Priorizar información", "Reduce 14 gráficos a una página que responda tres preguntas; dibuja el boceto.", "El reto", "Papel o herramienta libre", "Máximo cinco elementos", "Boceto y argumento", "Cada elemento responde una pregunta", "Lo primero arriba a la izquierda", "Conservar todo más pequeño"],
["Modelo en Power BI", "desafío integrador", "alta", 75, "Comercio", "Integrar modelado y visual", "Carga las dos tablas, crea la relación, una tabla de fechas y tres medidas; valida contra SQL.", "ventas_bi y tiendas", "Power BI Desktop", "Las cifras deben coincidir", "Archivo y capturas", "Totales iguales a los de la app", "Compara antes de diseñar", "Columnas calculadas donde va una medida"]
],
mc: [
["En un modelo en estrella, «tienda» es…", ["Un hecho", "Una dimensión", "Una medida", "Un índice"]],
["El grano de una tabla es…", ["Su tamaño en disco", "El número de columnas", "Lo que representa cada fila", "Su formato"]],
["Para comparar categorías ordenadas conviene…", ["Pastel 3D", "Doble eje", "Nube de palabras", "Barras"]],
["Un KPI útil incluye…", ["Meta, responsable y acción", "Solo un color", "Muchos decimales", "Un logo"]],
["Un contraindicador sirve para…", ["Duplicar la meta", "Vigilar efectos no deseados", "Ocultar datos", "Ordenar tablas"]]
],
abiertas: ["¿Por qué dos áreas pueden tener cifras distintas y ambas «correctas»?", "Explica el riesgo de sumar metas después de un JOIN.", "¿Cómo sabrías si un tablero se usa para decidir?"],
criticas: ["«Más gráficos, más información». Analízalo.", "Se premia a las tiendas solo por ingreso. ¿Qué puede salir mal?"],
infografias: {
  estrella: () => Graficos.fig("Modelo en estrella", "Hechos al centro, dimensiones alrededor", `<div class="rejilla"><div class="tarjeta"><h4>Dim. tienda</h4>región, meta</div><div class="tarjeta" style="border:2px solid var(--b3)"><h4>Hechos: ventas</h4>unidades, ingreso, costo</div><div class="tarjeta"><h4>Dim. fecha</h4>día, mes, año</div><div class="tarjeta"><h4>Dim. producto</h4>categoría</div></div>`),
  lineaBI: () => Graficos.linea("Inteligencia de negocios", "Hitos de referencia", [["1958", "Término BI", "Luhn lo usa en un artículo de IBM."], ["1996", "Modelado dimensional", "Kimball publica su guía."], ["2010s", "BI de autoservicio", "Power BI, Tableau y otras."]])
}
});
