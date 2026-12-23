crearTema("B05-T04", {
proposito: "Vigilar procesos y equipos para distinguir la variación normal de una señal que exige actuar.",
resultado: "Calcular OEE, construir una carta de control y evaluar una alerta de mantenimiento separando máquinas.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio-avanzado", herramientas: "Editor Python integrado",
previos: "Dispersión (Bloque 1), evaluación (B04-T05).",
reto: { cita: "«La pieza de hoy salió un poco más grande. Ajusta la máquina.»", quien: "Supervisor de turno (escenario ficticio)",
  html: `<p><b>sensores.csv</b> (8 máquinas, 120 días) y <b>piezas.csv</b> (40 muestras de 5 piezas) son <b>sintéticos</b>.</p>`,
  pregunta: "¿Qué puede pasar si se ajusta la máquina ante cada pequeña variación?" },
ejemplos: [
  { titulo: "Básico: eficiencia global del equipo (OEE)", html: `
    <p><b>Método:</b> OEE = disponibilidad × rendimiento × calidad. Las cifras del turno son de ejemplo.</p>`,
    codigo: `planeado_min, paradas_min = 480, 60
ciclo_ideal_seg = 30
producidas, defectuosas = 700, 28

disponibilidad = (planeado_min - paradas_min) / planeado_min
rendimiento = producidas * ciclo_ideal_seg / ((planeado_min - paradas_min) * 60)
calidad = (producidas - defectuosas) / producidas
for n, v in [("disponibilidad", disponibilidad), ("rendimiento", rendimiento), ("calidad", calidad),
             ("OEE", disponibilidad * rendimiento * calidad)]:
    print(f"{n:15} {v:.1%}")
` },
  { titulo: "Técnico: carta de control de promedios", html: `
    <p><b>Método:</b> límites calculados con las primeras 25 muestras estables; un punto fuera es señal de causa especial.</p>
    <p><b>Límite:</b> control no es lo mismo que cumplir la especificación del cliente.</p>`,
    codigo: `import pandas as pd
import matplotlib.pyplot as plt

p = pd.read_csv("piezas.csv")
g = p.groupby("subgrupo").diametro_mm
media, rango = g.mean(), g.max() - g.min()
centro, R = media[:25].mean(), rango[:25].mean()
A2 = 0.577                                  # constante para muestras de 5
lci, lcs = centro - A2 * R, centro + A2 * R
fuera = media[(media > lcs) | (media < lci)]
print(f"centro={centro:.4f}  límites=({lci:.4f}, {lcs:.4f})")
print("muestras fuera de control:", list(fuera.index))
plt.plot(media.index, media, "o-", color="#2a78d6")
for y in (lci, centro, lcs): plt.axhline(y, color="gray", ls="--")
plt.xlabel("muestra"); plt.ylabel("diámetro medio (mm)"); plt.show()
` },
  { titulo: "Profesional multisectorial: alerta de falla", html: `
    <p><b>Aplica a:</b> flotas, ascensores, redes eléctricas. <b>Método:</b> entrenar con unas máquinas y probar con otras, para no mezclar registros de la misma.</p>`,
    codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score

d = pd.read_csv("sensores.csv")
prueba = d.maquina.isin(["M07", "M08"])
V = ["temperatura", "vibracion"]
m = LogisticRegression(max_iter=3000).fit(d[~prueba][V], d[~prueba].falla_48h)
p = d[prueba].assign(riesgo=m.predict_proba(d[prueba][V])[:, 1])
print("fallas en prueba:", int(p.falla_48h.sum()), "de", len(p), " tasa:", round(p.falla_48h.mean(), 3))
print("precisión media:", round(average_precision_score(p.falla_48h, p.riesgo), 3))
top = p.nlargest(20, "riesgo")
print("fallas entre las 20 alertas más altas:", int(top.falla_48h.sum()))
` }
],
fundamentos: `
<p>Usos: control estadístico, mantenimiento, inspección visual, programación y consumo de energía.</p>
<div data-info="c5_manu"></div>
<p><b>Causas comunes:</b> variación propia del proceso. <b>Causas especiales:</b> algo cambió. Ajustar ante variación común suele empeorar el proceso.</p>
<p><b>Mantenimiento:</b> correctivo (tras la falla), preventivo (por calendario) y predictivo (por condición). El último solo compensa si la señal llega con tiempo para actuar.</p>
<p>Antes de modelar: relojes sincronizados, calibración de sensores y registro fiable de las fallas.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: la carta de control de Shewhart (1924)</h4><p>El 16 de mayo de 1924, Walter Shewhart, en Western Electric, propuso en un memorando un gráfico para separar la variación aleatoria de la debida a causas asignables. Pasó la calidad de inspeccionar al final a vigilar el proceso. <b>Lección:</b> decidir cuándo <i>no</i> intervenir también es analítica.</p></div>
<p class="nota">Fuente: <a href="https://mathshistory.st-andrews.ac.uk/Biographies/Shewhart/" target="_blank" rel="noopener">MacTutor, biografía de Walter A. Shewhart</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Elegir un umbral de alerta comparando costos de falla y de inspección"], ["Dificultad y tiempo", "Media-alta · 75 min"], ["Dataset", "sensores.csv: maquina, dia, temperatura, vibracion, falla_48h. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "El mejor umbral depende de la razón de costos"], ["Errores frecuentes", "Reportar exactitud; mezclar la misma máquina en entrenamiento y prueba"]],
  html: `<p><b>Experimentos:</b> cambia los costos; prueba otras dos máquinas; añade la media móvil de 3 días.</p>`,
  codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("sensores.csv")
V = ["temperatura", "vibracion"]
prueba = d.maquina.isin(["M07", "M08"])
m = LogisticRegression(max_iter=3000).fit(d[~prueba][V], d[~prueba].falla_48h)
p = d[prueba].assign(riesgo=m.predict_proba(d[prueba][V])[:, 1])

inspeccion, falla = 1, 12          # costos relativos (supuesto); se asume que inspeccionar evita la falla
print("sin alertas, costo:", int(p.falla_48h.sum() * falla))
for u in (0.02, 0.05, 0.10, 0.20, 0.35, 0.50):
    a = p.riesgo >= u
    costo = a.sum() * inspeccion + ((~a) & (p.falla_48h == 1)).sum() * falla
    print(f"umbral {u:.2f}: alertas={a.sum():3}  costo={costo:4}")
`, pregunta: "¿Qué umbral elegirías y cuánto depende del supuesto de que la inspección evita la falla?" },
ejercicios: [
["Común o especial", "conceptual", "baja", 10, "Manufactura", "Distinguir", "Clasifica: cambio de proveedor, temperatura que oscila poco, herramienta rota, operario nuevo sin capacitación.", "Los cuatro", "Papel", "Justifica", "Tabla", "Reconoce la ambigüedad donde la hay", "¿Es parte habitual del proceso?", "Toda variación es problema"],
["Preventivo o predictivo", "comparativo", "media", 15, "Transporte", "Comparar", "Compara para una flota de buses.", "El caso", "Papel", "Costos y datos requeridos", "Comparación", "Condiciones para cada uno", "¿Hay aviso previo de la falla?", "Predictivo siempre"],
["Reglas adicionales", "práctico guiado", "media", 25, "Manufactura", "Detectar tendencia", "Añade al ejemplo 2 la señal de 7 puntos seguidos a un lado del centro.", "piezas.csv", "Editor", "Mismos límites", "Código", "Detecta el cambio tardío", "Cuenta rachas del signo", "Recalcular límites con los datos malos"],
["Variables con memoria", "práctico autónomo", "media-alta", 40, "Manufactura", "Crear variables", "Agrega media móvil por máquina sin usar datos futuros y compara.", "sensores.csv", "Python", "shift y rolling por máquina", "Código", "No mira adelante", "groupby y luego rolling", "Mezclar máquinas"],
["Plan de mantenimiento", "caso empresarial", "alta", 60, "Energía", "Priorizar", "Solo hay dos técnicos. Define reglas de atención, respaldo y cómo registrar el resultado de cada alerta.", "Supuestos declarados", "Libre", "Seguridad primero", "Plan", "Cierra el ciclo de retroalimentación", "¿Qué pasa con las falsas alarmas?", "No registrar lo hallado"],
["Tablero de planta", "desafío integrador", "alta", 90, "Manufactura", "Integrar", "Une OEE, carta de control y alertas en un reporte de turno con acciones.", "Archivos del tema", "Python", "Una página", "Script y guía", "Cada indicador tiene responsable", "Empieza por las decisiones", "Mostrar todo lo medible"]
],
mc: [
["OEE multiplica…", ["Costo, precio y volumen", "Disponibilidad, rendimiento y calidad", "Media, mediana y moda", "Temperatura y vibración"]],
["Un punto fuera de límites de control indica…", ["Que incumple al cliente", "Variación normal", "Posible causa especial", "Error del gráfico"]],
["Los límites de control se calculan con…", ["La especificación del cliente", "Cualquier dato", "Los datos a juzgar", "Datos de un periodo estable"]],
["Probar con máquinas no vistas evalúa…", ["Si el modelo generaliza a otros equipos", "La velocidad", "El OEE", "La calibración de sensores"]],
["El mantenimiento predictivo exige…", ["Ninguna acción", "Aviso con tiempo para intervenir", "Falla previa obligatoria", "Solo calendario"]]
],
abiertas: ["Explica la diferencia entre límite de control y de especificación.", "¿Cómo sabrías que las alertas evitaron fallas?", "¿Qué problema crea un sensor descalibrado?"],
criticas: ["«Subimos el OEE produciendo lotes más grandes». ¿Qué puede ocultar?", "Se usan los sensores para medir a cada operario. ¿Qué objeciones hay?"],
infografias: {
  c5_manu: () => Graficos.fig("Del sensor a la orden de trabajo", "Sin acción no hay valor", `<div class="flujo"><span>Sensor</span><span>Señal</span><span>Alerta</span><span>Inspección</span><span>Registro del hallazgo ↺</span></div>`)
}
});
