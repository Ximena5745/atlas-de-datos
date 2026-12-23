crearTema("B02-T02", {
proposito: "Distinguir datos cuantitativos y cualitativos y sus escalas, porque de ellas depende qué operaciones y gráficos tienen sentido.",
resultado: "Clasificar variables, elegir resúmenes válidos y codificar categorías sin inventar un orden.",
tiempo: "3–4 h en varias sesiones", nivel: "Inicial", herramientas: "Editor Python y SQL integrados",
previos: "media, mediana y dispersión (B01-T01).",
reto: { cita: "«El promedio de la ciudad de nuestros clientes es 2,1. ¿Está bien?»", quien: "Practicante, después de numerar las ciudades",
  html: `<p>Datos <b>sintéticos</b>: <b>encuesta.csv</b> con ciudad, nivel de estudios, satisfacción (1 a 5), edad, temperatura e ingreso.</p>`,
  pregunta: "¿Qué le dirías? ¿En qué otra columna podría pasar algo parecido?" },
ejemplos: [
  { titulo: "Básico: un resumen para cada tipo", html: `
    <p><b>Problema:</b> resumir una encuesta. <b>Variables:</b> ciudad (nominal), estudios (ordinal), ingreso (razón). <b>Método:</b> moda y proporciones para categorías; mediana para orden; media y mediana para cantidades.</p>
    <p><b>Validación:</b> las proporciones suman 1. <b>Limitación:</b> 40 personas. <b>Alternativa:</b> reportar conteos en lugar de porcentajes con muestras pequeñas.</p>`,
    codigo: `import pandas as pd

d = pd.read_csv("encuesta.csv")
print(d.ciudad.value_counts(normalize=True).round(2))

orden = ["bachiller", "tecnico", "profesional", "posgrado"]
estudios = pd.Categorical(d.nivel_estudios, categories=orden, ordered=True)
print("estudios, mediana:", orden[int(pd.Series(estudios.codes).median())])
print("ingreso  media:", round(d.ingreso_millones.mean(), 2), " mediana:", round(d.ingreso_millones.median(), 2))
` },
  { titulo: "Técnico: codificar sin inventar información", html: `
    <p><b>Problema:</b> un modelo necesita números. <b>Método:</b> columnas indicadoras (one-hot) para nominales; enteros ordenados para ordinales. <b>Justificación:</b> numerar ciudades crearía distancias falsas.</p>
    <p><b>Supuesto:</b> codificar ordinales con 0, 1, 2, 3 supone pasos comparables; es una decisión que se debe declarar. <b>Alternativa:</b> indicadoras también para los niveles.</p>`,
    codigo: `import pandas as pd

d = pd.read_csv("encuesta.csv").head(6)
orden = {"bachiller": 0, "tecnico": 1, "profesional": 2, "posgrado": 3}
d["estudios_cod"] = d.nivel_estudios.map(orden)
codificado = pd.get_dummies(d[["ciudad", "estudios_cod"]], columns=["ciudad"], dtype=int)
print(codificado.to_string(index=False))
` },
  { titulo: "Profesional multisectorial: intervalo frente a razón", html: `
    <p><b>Problema:</b> ¿20 °C es el doble de calor que 10 °C? <b>Sector:</b> energía (transferible a salud o ambiente). <b>Método:</b> convertir a Fahrenheit y Kelvin.</p>
    <p><b>Resultado:</b> la razón cambia según la escala, porque el cero Celsius es arbitrario. En Kelvin el cero es absoluto y las razones tienen sentido. <b>Lección:</b> verifica unidades antes de operar.</p>`,
    codigo: `for nombre, convertir in (("Celsius", lambda c: c),
                         ("Fahrenheit", lambda c: c * 9 / 5 + 32),
                         ("Kelvin", lambda c: c + 273.15)):
    a, b = convertir(20), convertir(10)
    print(f"{nombre:11s} {a:7.2f} / {b:7.2f} = {a / b:.3f}   diferencia = {a - b:.1f}")
` }
],
fundamentos: `
<p>Los datos <b>cualitativos</b> describen categorías; los <b>cuantitativos</b> expresan cantidades. Las cuantitativas pueden ser <b>discretas</b> (conteos) o <b>continuas</b> (mediciones). Un número puede ser cualitativo: el código postal o el número de cédula.</p>
<div data-info="escalas"></div>
<p>Stevens (1946) propuso las cuatro escalas. Es una guía muy útil, pero no una ley: su restricción estricta sobre qué pruebas usar ha sido debatida.</p>
<div class="formula">proporción = casos de la categoría / total de casos</div>
<p><b>Ejemplo:</b> 14 de 40 personas en una ciudad → 14/40 = 0,35 = 35 %.</p>
<p><b>Escalas Likert</b> (1 a 5): son ordinales. Promediarlas es común, pero supone distancias iguales entre respuestas; muestra además la distribución.</p>
<p><b>Ética:</b> categorías como sexo, etnia o salud son sensibles; recógelas solo con propósito y consentimiento.</p>`,
historia: `<div data-info="lineaEsc"></div>
<div class="tarjeta"><h4>Caso de fallo: Mars Climate Orbiter (1999)</h4><p>La sonda se perdió, según la investigación de la NASA, porque un equipo entregaba datos en unidades inglesas y otro esperaba métricas. <b>Lección:</b> un número sin unidad no está completo.</p></div>
<p class="nota">Fuentes: Stevens, S. S. (1946). On the theory of scales of measurement. <i>Science, 103</i>(2684), 677–680 (<a href="https://faculty.ucmerced.edu/jvevea/classes/290_21/readings/week%208/Stevens%201946.pdf" target="_blank" rel="noopener">texto</a>). El caso de la sonda no lo verifiqué en esta sesión.</p>`,
lab: {
  ficha: [["Objetivo", "Cruzar dos variables cualitativas y resumir una ordinal por grupo"], ["Dificultad y tiempo", "Media · 45 min"], ["Dataset", "encuesta.csv. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "Diferencias entre ciudades que, con datos aleatorios, no significan nada"], ["Errores frecuentes", "Interpretar diferencias de una muestra pequeña y aleatoria como reales"]],
  html: `<p><b>Experimentos:</b> cambia a porcentajes por columna; usa otra variable. <b>Transferencia:</b> satisfacción de pacientes por servicio.</p>`,
  codigo: `import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("encuesta.csv")
print(pd.crosstab(d.ciudad, d.nivel_estudios))
tabla = pd.crosstab(d.ciudad, d.satisfaccion, normalize="index")
print(tabla.round(2))
tabla.plot.barh(stacked=True, figsize=(7, 3), colormap="Blues", edgecolor="white")
plt.xlabel("proporción"); plt.legend(title="satisfacción", bbox_to_anchor=(1, 1)); plt.show()
`, pregunta: "¿Puedes afirmar que una ciudad está más satisfecha? ¿Qué te faltaría?" },
ejercicios: [
["Cuatro escalas", "conceptual", "baja", 10, "Deporte", "Identificar escalas", "Clasifica: número de camiseta, puesto en una carrera, año calendario, tiempo en segundos.", "Las cuatro variables", "Papel", "Justifica con el cero y el orden", "Tabla", "Camiseta es nominal", "¿Tiene cero real?", "Creer que todo número es cuantitativo"],
["Media o distribución", "comparativo", "media", 15, "Educación", "Comparar resúmenes", "Dos cursos promedian 3,0 en una encuesta 1-5: uno responde todo 3 y otro mitad 1 y mitad 5. Compara.", "Los dos casos", "Papel o Python", "Propón qué reportar", "Gráfico y conclusión", "Muestra la distribución", "Mismo promedio, historias distintas", "Reportar solo la media"],
["Codifica con orden", "práctico guiado", "baja", 20, "Recursos humanos (agregado)", "Codificar ordinales", "Ordena el nivel de estudios como Categorical y filtra quienes tienen al menos profesional.", "encuesta.csv", "Editor", "No uses comparación de texto", "Código y conteo", "El filtro respeta el orden", "pd.Categorical(..., ordered=True)", "Comparar alfabéticamente"],
["Agrupa en rangos", "práctico autónomo", "media", 30, "Marketing", "Convertir cuantitativa en ordinal", "Crea rangos de edad e ingreso y discute qué información pierdes.", "encuesta.csv", "Laboratorio, pd.cut", "Declara los cortes", "Tabla y argumento", "Los rangos no se solapan", "pd.cut(serie, bins=...)", "Elegir cortes para forzar un resultado"],
["Ficha de variables", "caso empresarial", "media", 45, "Seguros", "Construir un diccionario", "Define un diccionario para una póliza: tipo, escala, unidad, valores válidos y sensibilidad.", "Supuestos declarados", "Libre", "Mínimo 10 variables", "Diccionario", "Cada variable completa", "Piensa en códigos", "Omitir unidades"],
["Validador de encuesta", "desafío integrador", "alta", 60, "Salud", "Validar por tipo", "Programa un validador que revise dominio, rango y unidad y genere un reporte de rechazos; pruébalo con errores sembrados.", "encuesta.csv alterada por ti", "Python", "No corregir en silencio", "Código y reporte", "Detecta todos los errores sembrados", "Define las reglas en un diccionario", "Reglas escondidas en el código"]
],
mc: [
["El código postal es una variable…", ["De razón", "De intervalo", "Nominal", "Continua"]],
["La satisfacción de 1 a 5 es estrictamente…", ["Ordinal", "De razón", "Nominal sin orden", "Continua"]],
["¿Qué escala tiene cero absoluto?", ["Intervalo", "Ordinal", "Nominal", "Razón"]],
["El número de hijos es…", ["Cualitativo", "Cuantitativo discreto", "Cuantitativo continuo", "Ordinal sin números"]],
["One-hot se usa sobre todo para…", ["Variables nominales", "Temperaturas", "Fechas exactas", "Borrar categorías"]]
],
abiertas: ["¿Por qué no tiene sentido promediar códigos de ciudad?", "Explica intervalo frente a razón con un ejemplo distinto a la temperatura.", "¿Cuándo convertirías una variable continua en categorías y qué pierdes?"],
criticas: ["«La satisfacción subió de 3,9 a 4,1, el plan funcionó». ¿Qué preguntarías?", "Un formulario ofrece solo dos opciones de género. ¿Qué implica para los datos y las personas?"],
infografias: {
  escalas: () => Graficos.fig("Las cuatro escalas de medición", "Cada una añade una propiedad", `<div class="scroll"><table><tr><th>Escala</th><th>Añade</th><th>Ejemplo</th><th>Resumen de centro</th></tr><tr><td><b>Nominal</b></td><td>Categorías</td><td>Ciudad</td><td>Moda</td></tr><tr><td><b>Ordinal</b></td><td>Orden</td><td>Nivel de estudios</td><td>+ Mediana</td></tr><tr><td><b>Intervalo</b></td><td>Distancias iguales</td><td>°C, año</td><td>+ Media</td></tr><tr><td><b>Razón</b></td><td>Cero absoluto</td><td>Ingreso, tiempo</td><td>+ Razones</td></tr></table></div>`),
  lineaEsc: () => Graficos.linea("Medir es decidir", "Dos hitos", [["1946", "Stevens", "Propone las escalas nominal, ordinal, de intervalo y de razón."], ["1999", "Mars Climate Orbiter", "Un error de unidades muestra el costo de no declararlas."]])
}
});
