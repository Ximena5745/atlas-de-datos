crearTema("B05-T05", {
proposito: "Medir lo que el marketing <i>provoca</i>, no solo lo que acompaña.",
resultado: "Analizar un experimento, informar la incertidumbre y decidir a quién dirigir una campaña por su efecto.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio-avanzado", herramientas: "Editor Python integrado",
previos: "Pruebas A/B (B03-T02), confusión de variables (B04-T04).",
reto: { cita: "«Quienes hicieron clic compraron mucho más. El anuncio es un éxito.»", quien: "Informe de agencia (escenario ficticio)",
  html: `<p><b>experimento_campana.csv</b> es <b>sintético</b>: usuarios asignados al azar a anuncio o control.</p>`,
  pregunta: "¿Quiénes tienden a hacer clic? ¿Habrían comprado de todas formas?" },
ejemplos: [
  { titulo: "Básico: clic frente a asignación al azar", html: `
    <p><b>Método:</b> comparar clic contra no clic (engañoso) y anuncio contra control (causal por el diseño).</p>`,
    codigo: `import pandas as pd

d = pd.read_csv("experimento_campana.csv")
print("por clic (no aleatorio):"); print(d.groupby("clic").compro.agg(["count", "mean"]).round(3))
print("\\npor grupo asignado (aleatorio):"); print(d.groupby("grupo").compro.agg(["count", "mean"]).round(3))
` },
  { titulo: "Técnico: incertidumbre del efecto", html: `
    <p><b>Método:</b> diferencia de proporciones con intervalo del 95 %. Un intervalo dice qué efectos son compatibles con los datos.</p>`,
    codigo: `import numpy as np
import pandas as pd

d = pd.read_csv("experimento_campana.csv")
g = d.groupby("grupo").compro.agg(["sum", "count"])
pa, na = g.loc["anuncio", "sum"] / g.loc["anuncio", "count"], g.loc["anuncio", "count"]
pc, nc = g.loc["control", "sum"] / g.loc["control", "count"], g.loc["control", "count"]
dif = pa - pc
se = np.sqrt(pa*(1-pa)/na + pc*(1-pc)/nc)
print(f"efecto: {dif*100:.2f} puntos  IC95%: [{(dif-1.96*se)*100:.2f}, {(dif+1.96*se)*100:.2f}]")
valor = d.groupby("grupo").valor.mean()
print(f"ventas adicionales por usuario: {valor['anuncio'] - valor['control']:,.0f} COP")
` },
  { titulo: "Profesional multisectorial: efecto por segmento", html: `
    <p><b>Aplica a:</b> retención, cobranza, salud pública. <b>Método:</b> el efecto se mide dentro de cada segmento; el mejor objetivo no es quien más compra, sino quien más <i>cambia</i>.</p>
    <p><b>Límite:</b> segmentos decididos antes de mirar; muchos cortes producen hallazgos falsos.</p>`,
    codigo: `import numpy as np
import pandas as pd

d = pd.read_csv("experimento_campana.csv")
for seg, g in d.groupby("segmento"):
    a, c = g[g.grupo == "anuncio"].compro, g[g.grupo == "control"].compro
    dif = a.mean() - c.mean()
    se = np.sqrt(a.mean()*(1-a.mean())/len(a) + c.mean()*(1-c.mean())/len(c))
    print(f"{seg:10} control={c.mean():.3f}  efecto={dif*100:5.2f} pts  IC95%=[{(dif-1.96*se)*100:5.2f}, {(dif+1.96*se)*100:5.2f}]")
` }
],
fundamentos: `
<p>Usos: segmentación, pruebas, atribución, valor del cliente, retención y asignación de presupuesto.</p>
<div data-info="c5_mkt"></div>
<p><b>Embudo:</b> impresión, clic, visita, compra. Las métricas de arriba no garantizan las de abajo.</p>
<p><b>Atribución</b> reparte crédito según una regla (último clic, lineal…). <b>Incrementalidad</b> pregunta qué no habría pasado sin la acción.</p>
<p>Fija antes la métrica, el tamaño de muestra y la duración. Respeta consentimiento y preferencias de contacto.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: publicidad de búsqueda en eBay (2015)</h4><p>Con experimentos a gran escala, Blake, Nosko y Tadelis hallaron que el retorno de los anuncios de búsqueda era una fracción del que sugerían los análisis sin experimento; para las búsquedas de la propia marca, el tráfico pagado se sustituía casi por completo por el gratuito. Sus resultados son de una empresa muy conocida y no se trasladan sin más. <b>Lección:</b> medir incrementalidad.</p></div>
<p class="nota">Fuente: Blake, Nosko y Tadelis (2015), Econometrica 83:155–174, <a href="https://www.nber.org/papers/w20171" target="_blank" rel="noopener">versión de trabajo en NBER</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Decidir a qué segmentos enviar la campaña según ganancia incremental"], ["Dificultad y tiempo", "Media-alta · 75 min"], ["Dataset", "experimento_campana.csv: segmento, grupo, clic, compro, valor. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "El segmento que más compra no es el que más conviene"], ["Errores frecuentes", "Elegir por tasa de compra o por clics"]],
  html: `<p><b>Experimentos:</b> cambia costo y margen; repite con bootstrap y observa cuánto varía.</p>`,
  codigo: `import numpy as np
import pandas as pd

d = pd.read_csv("experimento_campana.csv")
margen, costo = 0.35, 500            # supuestos: margen sobre ventas y COP por usuario impactado
rng = np.random.default_rng(3)
for seg, g in d.groupby("segmento"):
    a, c = g[g.grupo == "anuncio"].valor.to_numpy(), g[g.grupo == "control"].valor.to_numpy()
    neto = margen * (a.mean() - c.mean()) - costo
    boot = [margen * (rng.choice(a, len(a)).mean() - rng.choice(c, len(c)).mean()) - costo for _ in range(1000)]
    lo, hi = np.percentile(boot, [2.5, 97.5])
    clics = g[g.grupo == "anuncio"].clic.mean()
    print(f"{seg:10} clics={clics:.2f}  ganancia neta por usuario={neto:7,.0f}  IC95%=[{lo:7,.0f}, {hi:7,.0f}]")
`, pregunta: "¿A quién enviarías la campaña? ¿Qué segmento queda incierto y cómo lo resolverías?" },
ejercicios: [
["Métricas del embudo", "conceptual", "baja", 10, "Marketing", "Ordenar", "Define tasa de clic, conversión y costo por adquisición, y di qué puede engañar en cada una.", "Las tres", "Papel", "Con fórmula", "Tabla", "Denominadores correctos", "¿Sobre quiénes se calcula?", "Comparar tasas con bases distintas"],
["Atribución o experimento", "comparativo", "media", 15, "Comercio electrónico", "Comparar", "Compara último clic con un experimento de retención de anuncios.", "El caso", "Papel", "Qué responde cada uno", "Comparación", "Distingue reparto de causalidad", "¿Qué pasaría sin el anuncio?", "Tomar atribución como efecto"],
["Más variables", "práctico guiado", "media", 20, "Marketing", "Verificar el azar", "Comprueba que los segmentos se repartieron parecido entre anuncio y control.", "experimento_campana.csv", "Editor", "Proporciones", "Tabla", "Interpreta el balance", "crosstab normalizado", "Omitir la verificación"],
["Tamaño de muestra", "práctico autónomo", "media-alta", 40, "Marketing", "Planificar", "Estima cuántos usuarios se necesitan para detectar 1 punto sobre una base de 8 %.", "Fórmula que documentes", "Python", "Potencia 80 %, alfa 5 %", "Código", "Muestra supuestos", "Aproximación normal", "Parar cuando salga significativo"],
["Presupuesto", "caso empresarial", "alta", 55, "Telecomunicaciones", "Asignar", "Con presupuesto para 3.000 contactos, decide segmentos y deja un grupo de control.", "Resultados del laboratorio", "Python", "Mantener control", "Plan", "Ganancia esperada con incertidumbre", "Ordena por neto por usuario", "Gastar todo sin medir"],
["Informe honesto", "desafío integrador", "alta", 75, "Marketing", "Comunicar", "Redacta el informe a dirección: efecto, intervalo, costo, límites y próxima prueba.", "Archivos del tema", "Libre", "Una página", "Informe", "No oculta la incertidumbre", "Empieza por la decisión", "Destacar solo el mejor corte"]
],
mc: [
["Comparar clic contra no clic…", ["Mide el efecto causal", "Mezcla el efecto con quién decide hacer clic", "Es siempre exacto", "Requiere control"]],
["La asignación al azar busca…", ["Grupos comparables en promedio", "Vender más", "Eliminar la incertidumbre", "Más clics"]],
["Un intervalo que incluye cero indica…", ["Efecto nulo demostrado", "Error de código", "Los datos son compatibles con no haber efecto", "Efecto máximo"]],
["La incrementalidad pregunta…", ["Quién hizo el último clic", "Cuánto costó la imagen", "Cuántas impresiones hubo", "Qué no habría ocurrido sin la acción"]],
["Mirar resultados a diario y parar al primer éxito…", ["Infla los falsos positivos", "Es lo recomendado", "No cambia nada", "Reduce el sesgo"]]
],
abiertas: ["Explica incrementalidad con volantes en la calle.", "¿Cuándo no sería ético dejar un grupo sin la acción?", "¿Qué datos pedirías consentimiento para usar?"],
criticas: ["«El retorno fue de 8 a 1 según la plataforma». Analiza la afirmación.", "Una campaña dirige ofertas de crédito a quienes muestran estrés financiero. ¿Qué opinas?"],
infografias: {
  c5_mkt: () => Graficos.fig("Cuatro tipos de personas", "La campaña solo cambia a las persuadibles", `<div class="flujo"><span>Compraría igual</span><span>Persuadible</span><span>No compraría igual</span><span>Se molesta y se va</span></div>`)
}
});
