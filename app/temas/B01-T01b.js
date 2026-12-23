/* Segunda parte de B01-T01: se agrega a la sesión 1 sin cambiar sus respuestas guardadas. */
(function () {
crearTema("_t01", {
proposito: "", resultado: "", tiempo: "", nivel: "", herramientas: "", previos: "",
reto: { cita: "", quien: "", html: "", pregunta: "" }, historia: "", fundamentos: "",
ejemplos: [
  { titulo: "Básico", html: "" },
  { titulo: "Técnico: misma media, distinta dispersión", html: `
    <p><b>Problema:</b> elegir ruta de reparto. <b>Sector:</b> logística. <b>Datos sintéticos:</b> minutos de la ruta A = 28, 30, 32; ruta B = 10, 30, 50. <b>Variable:</b> duración (cuantitativa continua).</p>
    <p><b>A mano:</b> ambas tienen media 30. Desviaciones al cuadrado: A = 4 + 0 + 4 = 8; B = 400 + 0 + 400 = 800. Varianza muestral (n − 1 = 2): A = 4, B = 400. Desviación estándar: <b>2</b> y <b>20</b> minutos.</p>
    <p><b>Interpretación:</b> si prometes una hora de entrega, A es mucho más confiable. <b>Supuesto:</b> las condiciones se repiten. <b>Límite:</b> tres viajes no bastan. <b>Alternativa:</b> percentil 90, que responde «casi siempre llega antes de…».</p>`,
    codigo: `import statistics as st

for nombre, t in (("A", [28, 30, 32]), ("B", [10, 30, 50])):
    print(nombre, "media", st.mean(t), " varianza", st.variance(t),
          " desviación", round(st.stdev(t), 1))
# Compara con st.pstdev (divide entre n). ¿Cuándo usarías cada una?
` },
  { titulo: "Profesional multisectorial: una alerta de fraude y el teorema de Bayes", html: `
    <p><b>Problema:</b> una transacción dispara la alerta; ¿qué probabilidad hay de que sea fraude? <b>Sector:</b> banca (el mismo razonamiento sirve en pruebas médicas o control de calidad). <b>Supuestos inventados:</b> 1 % de fraude; la alerta detecta el 90 % y se activa en el 5 % de las legítimas.</p>
    <div class="formula">P(F | alerta) = P(alerta | F)·P(F) / P(alerta)</div>
    <p><b>Con 10 000 transacciones:</b> 100 son fraude → 90 alertas; 9900 son legítimas → 495 alertas. P = 90 / 585 = <b>15,4 %</b>.</p>
    <p><b>Interpretación:</b> la mayoría de las alertas son falsas aunque la alerta «acierte 90 %». <b>Límite:</b> las tasas cambian con el tiempo. <b>Alternativa:</b> una segunda verificación antes de bloquear.</p>`,
    codigo: `def vpp(prevalencia, sensibilidad, falsas_alarmas):
    verdaderas = prevalencia * sensibilidad
    falsas = (1 - prevalencia) * falsas_alarmas
    return verdaderas / (verdaderas + falsas)

for prevalencia in (0.001, 0.01, 0.10, 0.50):
    print(f"prevalencia {prevalencia:>5.1%} -> P(fraude | alerta) = {vpp(prevalencia, 0.90, 0.05):.1%}")
` }
],
lab: {
  ficha: [["Objetivo", "Comprobar por simulación la solución de Pascal y Fermat y la ley de los grandes números"], ["Dificultad y tiempo", "Media · 45 min"], ["Datos", "Lanzamientos simulados de una moneda justa (generados por el programa)"], ["Instalación", "Ninguna"], ["Resultado esperado", "La proporción del jugador que va ganando 2 a 1 se acerca a 0,75 al aumentar las partidas"], ["Errores frecuentes", "Repartir según lo ya ganado (2/3) en lugar de lo que puede ocurrir"]],
  html: `<p>Gana quien primero llegue a 3 puntos. El juego se interrumpe 2 a 1. A mano: el que va detrás necesita ganar dos veces seguidas, 1/2 × 1/2 = 1/4; al otro le corresponden 3/4.</p>
    <p><b>Experimentos:</b> cambia el marcador a 2–0; usa una moneda cargada (0.6); cambia la semilla. <b>Transferencia:</b> probabilidad de cumplir una meta de ventas faltando dos semanas.</p>`,
  codigo: `import random
import matplotlib.pyplot as plt

def gana_primero(a, b, meta=3, p=0.5):
    while a < meta and b < meta:
        if random.random() < p: a += 1
        else: b += 1
    return a == meta

random.seed(1654)
ganadas, historia = 0, []
for i in range(1, 20001):
    ganadas += gana_primero(2, 1)
    historia.append(ganadas / i)

for n in (10, 100, 1000, 20000):
    print(f"{n:6d} partidas: {historia[n - 1]:.3f}")

plt.figure(figsize=(7, 3.5))
plt.plot(historia, color="#2a78d6")
plt.axhline(0.75, color="#eb6834", linestyle="--")
plt.xscale("log"); plt.xlabel("partidas simuladas"); plt.ylabel("proporción ganada"); plt.show()
`,
  pregunta: "¿Qué observas con pocas y con muchas partidas? ¿Por qué el reparto justo no es 2/3?" },
ejercicios: [
["Cada cosa en su nombre", "conceptual", "baja", 10, "Educación", "Distinguir conceptos básicos", "Un colegio encuesta a 80 de sus 900 estudiantes sobre horas de sueño. Identifica población, muestra, unidad de análisis, variable y escala.", "El enunciado", "Papel", "Justifica la escala", "Cinco respuestas", "Cada concepto bien ubicado", "¿Sobre quién quieres concluir?", "Confundir muestra con población"],
["Dos medidas, dos historias", "comparativo", "baja", 15, "Bienes raíces", "Comparar media y mediana", "Precios de arriendo en millones: 1,2 · 1,3 · 1,4 · 1,5 · 6,0. Compara media y mediana y di cuál publicarías en cada contexto.", "Los cinco valores (sintéticos)", "Papel", "Da dos contextos", "Cálculos y comparación", "Ambas medidas bien calculadas y una razón por contexto", "Piensa en quién lee el dato", "No ordenar antes de la mediana"],
["Cuartiles y atípicos", "práctico guiado", "media", 25, "Salud", "Medir dispersión", "Con los tiempos de urgencias calcula Q1, mediana, Q3 y el rango intercuartílico; marca valores fuera de Q1 − 1,5·RIC y Q3 + 1,5·RIC.", "espera_urgencias.csv", "Laboratorio (statistics.quantiles)", "Indica el método de cuartiles usado", "Código y conclusión", "Identificas el valor señalado sin borrarlo", "statistics.quantiles(x, n=4)", "Creer que hay una sola definición de cuartil"],
["Tu propia simulación", "práctico autónomo", "media", 30, "Manufactura", "Simular una probabilidad", "2 % de piezas sale defectuosa. Estima por simulación la probabilidad de al menos un defecto en una caja de 50 y compárala con 1 − 0,98⁵⁰.", "Generados por ti", "Laboratorio", "Usa semilla", "Código y comparación", "Diferencia pequeña con 100 000 cajas", "random.random() < 0.02", "Contar defectos en lugar de cajas"],
["Meta de entregas", "caso empresarial", "media-alta", 45, "Logística", "Elegir indicadores", "Una mensajería promete «entregamos en 48 horas» y reporta el promedio (41 h). Propón un mejor indicador, datos necesarios y decisión asociada.", "Supuestos declarados", "Libre", "Incluye variabilidad", "Informe de una página", "El indicador responde a la promesa", "¿Qué fracción llega tarde?", "Defender el promedio sin ver la distribución"],
["Informe descriptivo completo", "desafío integrador", "alta", 90, "Energía o sector a elegir", "Integrar descripción y probabilidad", "Con un dataset público verificable, describe una variable: centro, dispersión, gráfico, atípicos y una probabilidad condicional. Documenta fuente y límites.", "Fuente oficial con enlace, fecha y licencia", "Python", "Sin datos personales", "Notebook e informe", "Reproducible por otra persona", "Elige una pregunta antes que un gráfico", "Generalizar más allá de la muestra"]
],
mc: [
["La mediana de 4, 9, 2, 7 es…", ["5,5", "7", "4", "22"]],
["La desviación estándar se expresa en…", ["Unidades al cuadrado", "Porcentaje", "Las mismas unidades que los datos", "No tiene unidades"]],
["Si dos sucesos son independientes, P(A y B) es…", ["P(A) + P(B)", "P(A) · P(B)", "P(A) / P(B)", "Siempre cero"]],
["La ley de los grandes números dice que, al repetir muchas veces, la frecuencia relativa…", ["Se alterna", "Se vuelve exactamente igual", "Compensa los resultados anteriores", "Tiende a acercarse a la probabilidad"]],
["Un valor atípico debe…", ["Investigarse antes de decidir qué hacer", "Borrarse siempre", "Ignorarse siempre", "Reemplazarse por la media"]]
],
abiertas: ["Explica la diferencia entre describir e inferir con un ejemplo propio.", "¿Por qué la varianza muestral divide entre n − 1? Responde con intuición.", "Tras cinco caras seguidas, ¿es más probable que salga sello? Justifica."],
criticas: ["«El salario promedio subió, así que la mayoría ganó más». Analízalo.", "Una prueba «99 % precisa» sale positiva para una condición rara. ¿Qué preguntarías antes de alarmar a alguien?"]
});

const extra = window.TEMAS._t01, t = window.TEMAS["B01-T01"];
delete window.TEMAS._t01;
const paso = id => extra.pasos.find(p => p.id === id);
const dispersion = { id: "dispersion", titulo: "Dispersión y probabilidad", html: `
  <p>El centro no basta: dos conjuntos con la misma media pueden comportarse de forma muy distinta.</p>
  <div class="formula">s² = Σ(xᵢ − x̄)² / (n − 1) &nbsp;·&nbsp; s = √s²</div>
  <p><b>s²</b> es la varianza muestral (unidades al cuadrado) y <b>s</b> la desviación estándar (unidades originales). Con la población completa se divide entre n. Los <b>cuartiles</b> parten los datos ordenados en cuatro; el rango intercuartílico Q3 − Q1 resiste los extremos.</p>
  <div class="rejilla dos">
    <div class="tarjeta"><h4>Probabilidad</h4><p><b>Marginal</b> P(A). <b>Conjunta</b> P(A y B). <b>Condicional</b> P(A | B) = P(A y B) / P(B).</p><p><b>Independencia:</b> saber B no cambia la probabilidad de A.</p></div>
    <div class="tarjeta"><h4>Asociación</h4><p>La <b>covarianza</b> indica si dos variables se mueven juntas; la <b>correlación</b> la escala entre −1 y 1. Mide relación lineal y no prueba causa.</p></div>
  </div>
  <p><b>Muestreo y sesgo:</b> una muestra elegida por comodidad puede no representar a la población, por grande que sea. Los intervalos de confianza y las pruebas de hipótesis se trabajan cuando haya esta base.</p>` };

const i = t.pasos.findIndex(p => p.id === "experimenta");
t.pasos.splice(i, 0, dispersion);
const j = t.pasos.findIndex(p => p.id === "historia");
t.pasos.splice(j, 0, paso("ejemplos"), paso("laboratorio"));
const guiados = paso("practica"); guiados.id = "ejercicios";
const k = t.pasos.findIndex(p => p.id === "entrega");
t.pasos.splice(k, 0, guiados, paso("retos"), paso("evaluacion"));
const entrega = t.pasos.find(p => p.id === "entrega");
entrega.html = entrega.html.replace(/<div class="aviso">[\s\S]*?<\/div>/, "");
Object.assign(t.editores, extra.editores);
extra.entrega.slice(1).forEach((id, n) => { t.entrega.push(id); t.nombres.push(extra.nombres[n + 1]); });
delete t.editorEntrega;
t.sesion = "Tema completo";
t.tiempo = "5–6 h en varias sesiones";
})();
