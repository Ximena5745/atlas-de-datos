crearTema("B04-T04", {
proposito: "Explorar para entender los datos, detectar problemas y formular hipótesis, sin venderlas como conclusiones.",
resultado: "Entregar un análisis exploratorio con distribuciones, relaciones, segmentos y una lista de hipótesis por comprobar.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python integrado (pandas, matplotlib)",
previos: "Preparación de datos (B04-T03), medidas de centro y dispersión (Bloque 1).",
reto: { cita: "«El recordatorio funciona: quienes lo reciben faltan menos. Caso cerrado.»", quien: "Coordinación (escenario ficticio)",
  html: `<p><b>citas_eda.csv</b> es <b>sintético</b>: 1.500 citas con características conocidas antes de la cita y el resultado.</p>`,
  pregunta: "¿Qué otra explicación podría tener esa diferencia en datos reales?" },
ejemplos: [
  { titulo: "Básico: una variable a la vez y contra el resultado", html: `
    <p><b>Método:</b> resumir distribuciones y comparar la tasa por tramos, mostrando también cuántos casos hay en cada uno.</p>`,
    codigo: `import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("citas_eda.csv")
print(d[["edad", "distancia_km", "dias_anticipacion", "inasistencias_previas"]].describe().round(1))
tramo = pd.cut(d.dias_anticipacion, [-1, 7, 15, 30, 45], labels=["0-7", "8-15", "16-30", "31-45"])
t = d.groupby(tramo, observed=True).no_asistio.agg(["count", "mean"])
print(t.round(3))
barras = plt.bar(t.index.astype(str), t["mean"], color="#2a78d6")
plt.bar_label(barras, labels=[f"{m:.0%} (n={n})" for n, m in zip(t["count"], t["mean"])])
plt.title("Inasistencia según días de anticipación"); plt.ylim(0, t["mean"].max() * 1.25); plt.show()
` },
  { titulo: "Técnico: mirar dentro de los segmentos", html: `
    <p><b>Método:</b> cruzar dos variables para ver si la diferencia se mantiene. <b>Límite:</b> estratificar solo controla lo que observas; la causalidad requiere un experimento o supuestos explícitos.</p>`,
    codigo: `import pandas as pd

d = pd.read_csv("citas_eda.csv")
d["anticipacion"] = pd.cut(d.dias_anticipacion, [-1, 15, 45], labels=["corta", "larga"])
t = d.pivot_table(index="anticipacion", columns="recordatorio", values="no_asistio", aggfunc=["mean", "count"], observed=True)
print(t.round(3))
` },
  { titulo: "Profesional multisectorial: graficar antes de resumir", html: `
    <p><b>Aplica a:</b> cualquier sector. <b>Método:</b> el cuarteto de Anscombe: cuatro conjuntos con casi el mismo promedio y correlación, y formas muy distintas.</p>`,
    codigo: `import numpy as np
import matplotlib.pyplot as plt

x = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5]
x4 = [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8]
datos = [
  (x, [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]),
  (x, [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74]),
  (x, [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]),
  (x4, [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89])]
fig, ejes = plt.subplots(2, 2, figsize=(7, 5), sharex=True, sharey=True)
for i, (ax, (a, b)) in enumerate(zip(ejes.flat, datos), 1):
    ax.scatter(a, b, color="#2a78d6"); ax.set_title(f"Conjunto {i}")
    print(f"{i}: media y={np.mean(b):.2f}  correlación={np.corrcoef(a, b)[0, 1]:.3f}")
plt.tight_layout(); plt.show()
` }
],
fundamentos: `
<p>El <b>análisis exploratorio</b> pregunta qué forma tienen los datos antes de imponerles un modelo.</p>
<div data-info="c4_eda"></div>
<p>Recorre: estructura, cada variable, relaciones de dos, segmentos, faltantes, extremos y tiempo.</p>
<p><b>Correlación no es causalidad.</b> Un <i>factor de confusión</i> influye en ambas variables. Cuantos más cruces haces, más probable es hallar algo por azar.</p>
<p>Explora con <b>entrenamiento</b> y reserva la prueba sin mirar. Cada hallazgo se escribe como hipótesis con su forma de comprobarla.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: Challenger (1986)</h4><p>En la discusión previa al lanzamiento se miraron sobre todo los vuelos con daño en los anillos selladores; los vuelos sin incidentes quedaron fuera del gráfico. Al incluirlos se aprecia la relación entre baja temperatura y daño, como señaló la comisión Rogers y analizaron Dalal, Fowlkes y Hoadley. <b>Lección:</b> explorar solo los casos con problema oculta el patrón.</p></div>
<p class="nota">Fuente: Dalal, Fowlkes y Hoadley (1989), «Risk analysis of the space shuttle», JASA 84(408):945–957. Explicación didáctica: <a href="https://bookdown.org/egarpor/PM-UC3M/glm-challenger.html" target="_blank" rel="noopener">García-Portugués, caso Challenger</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Hallar qué variables se relacionan con la inasistencia y con qué tamaño"], ["Dificultad y tiempo", "Media · 75 min"], ["Dataset", "citas_eda.csv. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "Una comparación por variable y un gráfico"], ["Errores frecuentes", "Comparar tasas de grupos diminutos; concluir causa"]],
  html: `<p><b>Experimentos:</b> cambia los tramos; repite por sede; agrega intervalos. <b>Transferencia:</b> devoluciones en una tienda.</p>`,
  codigo: `import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("citas_eda.csv")
base = d.no_asistio.mean()
grupos = {
  "anticipación > 15 días": d.dias_anticipacion > 15,
  "distancia > 9 km": d.distancia_km > 9,
  "sin recordatorio": d.recordatorio == 0,
  "faltó antes": d.inasistencias_previas > 0,
  "menor de 30 años": d.edad < 30,
  "sede Sur": d.sede == "Sur",
}
r = pd.DataFrame([(k, m.sum(), d[m].no_asistio.mean() - d[~m].no_asistio.mean()) for k, m in grupos.items()],
                 columns=["condición", "n", "diferencia"]).sort_values("diferencia")
print("tasa general:", round(base, 3)); print(r.round(3).to_string(index=False))
plt.barh(r["condición"], r["diferencia"] * 100, color="#2a78d6"); plt.axvline(0, color="gray")
plt.xlabel("puntos porcentuales frente al resto"); plt.tight_layout(); plt.show()
`, pregunta: "Escribe tres hipótesis ordenadas por relevancia y di cómo comprobarías una con un experimento." },
ejercicios: [
["Qué gráfico usar", "conceptual", "baja", 10, "Marketing", "Elegir visualización", "Elige para: distribución del gasto, ventas por mes, relación precio–demanda, comparación entre canales.", "Los cuatro", "Papel", "Justifica", "Tabla", "Gráfico acorde a la pregunta", "¿Comparar, distribuir o relacionar?", "Gráfico circular para todo"],
["Media o mediana", "comparativo", "media", 15, "Bienes raíces", "Comparar resúmenes", "Explica con un ejemplo de precios cuándo difieren y cuál informar.", "Ejemplo propio", "Papel", "Incluye la forma de la distribución", "Comparación", "Menciona la asimetría", "Mira la cola", "Informar solo la media"],
["Cruce por sede", "práctico guiado", "media", 20, "Salud", "Segmentar", "Modifica el ejemplo 2 para cruzar recordatorio por sede.", "citas_eda.csv", "Editor", "Incluye conteos", "Tabla y lectura", "No concluye causa", "Cambia el índice", "Omitir n"],
["Informe de extremos", "práctico autónomo", "media-alta", 35, "Energía", "Revisar extremos", "Lista las distancias más altas y decide si son válidas, con criterio.", "citas_eda.csv", "Python", "No borrar", "Lista y decisión", "Criterio de dominio explícito", "Usa percentiles para mirar, no para eliminar", "Recortar automáticamente"],
["De hallazgo a experimento", "caso empresarial", "alta", 55, "Comercio electrónico", "Diseñar comprobación", "Quienes usan la app compran más. Diseña cómo saber si la app causa la compra.", "Supuestos declarados", "Libre", "Grupo de comparación", "Diseño", "Asignación aleatoria o límite declarado", "¿Quién instala la app?", "Comparar usuarios con no usuarios y concluir"],
["EDA reproducible", "desafío integrador", "alta", 90, "Medio ambiente", "Comunicar", "Explora un dataset público y entrega cinco hallazgos, sus límites y dos preguntas abiertas.", "Fuente citada", "Python", "Máximo seis gráficos", "Informe", "Cada afirmación tiene evidencia", "Escribe la pregunta antes del gráfico", "Volcar todos los gráficos"]
],
mc: [
["El cuarteto de Anscombe muestra que…", ["La correlación basta", "Resúmenes iguales pueden esconder formas distintas", "Los gráficos engañan", "La media no existe"]],
["Un factor de confusión…", ["Es un error de escritura", "Solo afecta al resultado", "Se elimina con más columnas", "Influye en la condición y en el resultado"]],
["Al comparar tasas entre grupos conviene mostrar…", ["El tamaño de cada grupo", "Solo el porcentaje", "El color", "El nombre del analista"]],
["El EDA sirve para…", ["Probar causalidad", "Reemplazar el modelo", "Entender datos y generar hipótesis", "Desplegar"]],
["Mirar la prueba durante la exploración…", ["Es obligatorio", "Puede sesgar decisiones posteriores", "Mejora el modelo real", "No tiene efecto nunca"]]
],
abiertas: ["Explica factor de confusión con un ejemplo cotidiano.", "¿Cómo distingues un patrón interesante de uno debido al azar?", "¿Qué harías si el EDA contradice la opinión de la dirección?"],
criticas: ["«Probamos 50 cruces y encontramos uno sorprendente». ¿Cuánto confías?", "Un gráfico empieza el eje de barras en 40 %. ¿Qué efecto tiene?"],
infografias: {
  c4_eda: () => Graficos.fig("Ruta de exploración", "De lo simple a lo cruzado", `<div class="flujo"><span>Estructura</span><span>Una variable</span><span>Dos variables</span><span>Segmentos</span><span>Hipótesis</span></div>`)
}
});
