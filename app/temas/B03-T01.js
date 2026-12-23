crearTema("B03-T01", {
proposito: "Vivir el trabajo de Data Analyst: convertir una pregunta vaga en métricas definidas, desagregar y recomendar con los límites a la vista.",
resultado: "Definir una métrica, detectar cuándo un total engaña y escribir una conclusión accionable.",
tiempo: "3–4 h en varias sesiones", nivel: "Inicial", herramientas: "Editores SQL y Python integrados",
previos: "proporciones y agrupaciones (B02-T02 y B02-T06).",
reto: { cita: "«Redes convierte mejor que correo. Pasemos todo el presupuesto a redes.»", quien: "Gerente comercial",
  html: `<p>Datos <b>sintéticos</b> y construidos a propósito: <b>conversiones.csv</b> con visitas y compras por semana, canal y dispositivo.</p>`,
  pregunta: "Antes de calcular: ¿qué preguntarías sobre cómo se comparan los dos canales?" },
ejemplos: [
  { titulo: "Básico: la métrica total", lenguaje: "sql", html: `
    <p><b>Problema:</b> comparar canales. <b>Métrica:</b> conversión = compras / visitas. <b>Método:</b> sumar primero y dividir después; promediar porcentajes daría otro resultado.</p>`,
    codigo: `SELECT canal, SUM(visitas) AS visitas, SUM(compras) AS compras,
       ROUND(100.0 * SUM(compras) / SUM(visitas), 1) AS conversion_pct
FROM conversiones
GROUP BY canal;
` },
  { titulo: "Técnico: desagregar y descubrir la paradoja de Simpson", html: `
    <p><b>Método:</b> la misma métrica por canal y dispositivo, y la mezcla de visitas. <b>Resultado:</b> un canal gana en cada dispositivo y pierde en el total porque recibe mucha más visita móvil.</p>
    <p><b>Límite:</b> desagregar no prueba causalidad; para eso se necesita un experimento. <b>Alternativa:</b> estandarizar ambos canales a la misma mezcla.</p>`,
    codigo: `import pandas as pd

d = pd.read_csv("conversiones.csv")
g = d.groupby(["canal", "dispositivo"])[["visitas", "compras"]].sum()
g["conversion"] = (g.compras / g.visitas).round(3)
print(g, "\\n")

mezcla = d.groupby("dispositivo").visitas.sum() / d.visitas.sum()
for canal in ("correo", "redes"):
    estandar = sum(g.loc[(canal, disp), "conversion"] * peso for disp, peso in mezcla.items())
    print(canal, "con la misma mezcla:", round(estandar, 3))
` },
  { titulo: "Profesional multisectorial: la tabla de una página", html: `
    <p><b>Problema:</b> entregar un estado que se lea en un minuto. <b>Sector:</b> comercio (transferible a citas médicas o matrículas). <b>Método:</b> métrica, variación y una frase de lectura.</p>
    <p><b>Criterio:</b> cada número lleva definición, periodo y comparación. <b>Límite:</b> cuatro semanas no permiten hablar de tendencia.</p>`,
    codigo: `import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("conversiones.csv")
s = d.groupby("semana")[["visitas", "compras"]].sum()
s["conversion_pct"] = (100 * s.compras / s.visitas).round(1)
s["cambio_pp"] = s.conversion_pct.diff().round(1)
print(s)
s.conversion_pct.plot.bar(color="#2a78d6", figsize=(6, 3))
plt.ylim(0, 100); plt.ylabel("conversión (%)"); plt.show()
` }
],
fundamentos: `
<p>El <b>Data Analyst</b> responde preguntas de negocio con datos existentes: define métricas, consulta, explora, visualiza y comunica. No suele construir modelos en producción.</p>
<div data-info="analista"></div>
<div class="formula">conversión = compras / visitas · variación relativa = (actual − anterior) / anterior</div>
<p><b>Ejemplo:</b> pasar de 20 % a 25 % son <b>5 puntos porcentuales</b> y un <b>25 %</b> de aumento relativo. Di siempre cuál de los dos.</p>
<p><b>Métrica bien definida:</b> numerador, denominador, periodo, fuente, exclusiones y responsable.</p>
<p><b>Trampas:</b> promediar porcentajes, ignorar la mezcla, comparar periodos desiguales y elegir el corte que confirma lo que se quería.</p>`,
historia: `<div data-info="lineaDA"></div>
<div class="tarjeta"><h4>Caso documentado: admisiones en Berkeley (1973)</h4><p>El total mostraba una tasa de admisión menor para las mujeres; al separar por departamento el patrón cambiaba, porque ellas solicitaban más a departamentos con menor admisión (Bickel et al., 1975). <b>Lección:</b> un total puede ocultar la composición.</p></div>
<p class="nota">Fuente: Bickel, P. J., Hammel, E. A. y O'Connell, J. W. (1975). <i>Science, 187</i>, 398–404 (<a href="https://homepage.stat.uiowa.edu/~mbognar/1030/Bickel-Berkeley.pdf" target="_blank" rel="noopener">copia</a>); la consulté por resúmenes, no la leí completa.</p>`,
lab: {
  ficha: [["Objetivo", "Construir una función de métrica que siempre reporte el denominador"], ["Dificultad y tiempo", "Media · 45 min"], ["Dataset", "conversiones.csv: semana, canal, dispositivo, visitas, compras. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "La recomendación cambia según el corte"], ["Errores frecuentes", "Reportar porcentajes sin tamaños"]],
  html: `<p><b>Experimentos:</b> cambia el corte a semana; filtra solo móvil; calcula el promedio de porcentajes y compáralo. <b>Transferencia:</b> aprobación por sede y jornada.</p>`,
  codigo: `import pandas as pd

d = pd.read_csv("conversiones.csv")

def conversion(datos, por):
    g = datos.groupby(por)[["visitas", "compras"]].sum()
    g["pct"] = (100 * g.compras / g.visitas).round(1)
    return g

print(conversion(d, "canal"))
print(conversion(d, "dispositivo"))
print(conversion(d, ["dispositivo", "canal"]))
`, pregunta: "Escribe tu recomendación en tres frases: qué pasa, qué harías y qué no sabes." },
ejercicios: [
["Define la métrica", "conceptual", "baja", 10, "Salud", "Especificar indicadores", "Define «inasistencia a citas» sin ambigüedad.", "Ninguno", "Papel", "Numerador, denominador, periodo y exclusiones", "Ficha", "Otra persona calcularía lo mismo", "¿Las citas reprogramadas cuentan?", "Olvidar las exclusiones"],
["Puntos o porcentaje", "comparativo", "baja", 10, "Finanzas", "Comunicar variaciones", "La mora pasa de 4 % a 5 %. Exprésalo de dos formas y di cuál usarías ante un comité.", "El caso", "Papel", "Sin inducir a error", "Dos frases", "Ambas correctas", "1 punto es 25 % relativo", "Decir que subió 1 %"],
["Consulta por dispositivo", "práctico guiado", "baja", 20, "Comercio", "Agregar correctamente", "Modifica la consulta del ejemplo 1 para agrupar por dispositivo y semana.", "conversiones", "Editor SQL", "Dividir sumas", "Consulta", "Ocho filas", "GROUP BY con dos columnas", "AVG de porcentajes"],
["Reto de mezcla", "práctico autónomo", "media", 30, "Educación", "Construir un caso", "Inventa datos de aprobación donde una sede gane en cada jornada y pierda en el total.", "Creados por ti", "Python o papel", "Verificable", "Tabla y explicación", "La inversión se cumple", "Cambia los pesos, no las tasas", "Tasas que no invierten el total"],
["Informe para dirección", "caso empresarial", "media-alta", 45, "Turismo", "Recomendar con datos", "Un hotel ve caer la ocupación. Define preguntas, métricas, cortes y una página de informe.", "Supuestos declarados", "Libre", "Máximo una página", "Informe", "Cada número definido", "Empieza por la decisión", "Llenar de gráficos sin pregunta"],
["Tablero reproducible", "desafío integrador", "alta", 75, "Sector público", "Integrar análisis", "Con un dataset público de atenciones o trámites, define 3 métricas, desagrega y publica un análisis reproducible.", "Fuente oficial documentada", "SQL o Python", "Sin datos personales", "Cuaderno e informe", "Definiciones, cortes y límites", "Revisa la mezcla", "Causalidad desde datos observacionales"]
],
mc: [
["La conversión total de varios grupos se calcula…", ["Sumando compras y visitas y dividiendo", "Promediando los porcentajes", "Tomando el mayor", "Sumando porcentajes"]],
["Pasar de 10 % a 12 % es…", ["2 % relativo", "12 % relativo", "2 puntos porcentuales y 20 % relativo", "20 puntos"]],
["La paradoja de Simpson aparece cuando…", ["Faltan datos", "La composición de los grupos invierte la relación en el total", "Hay un error de SQL", "La muestra es enorme"]],
["El entregable típico de un Data Analyst es…", ["Un servidor", "Un modelo en producción", "Un sistema operativo", "Un análisis que apoya una decisión"]],
["Una métrica sin denominador declarado…", ["Puede interpretarse de varias formas", "Es siempre correcta", "Es un KPI", "No necesita periodo"]]
],
abiertas: ["¿Por qué un total puede contradecir a sus partes?", "Describe cómo convertirías «vamos mal en ventas» en una pregunta analizable.", "¿Qué incluirías bajo cada gráfico para que no se malinterprete?"],
criticas: ["«Los datos hablan por sí solos». Analízalo.", "Te piden cambiar la definición de una métrica para que el mes se vea mejor. ¿Qué haces?"],
infografias: {
  analista: () => Graficos.fig("El ciclo del análisis", "De la pregunta a la decisión", `<div class="flujo"><span>Pregunta</span><span>Métrica</span><span>Consulta</span><span>Desagregación</span><span>Visual</span><span>Recomendación</span></div>`),
  lineaDA: () => Graficos.linea("Analizar para decidir", "Hitos de referencia", [["1970s", "SQL", "Consultar sin programar el recorrido."], ["1975", "Berkeley", "Ejemplo clásico de la paradoja de Simpson."], ["1977", "Análisis exploratorio", "Tukey impulsa mirar los datos antes de modelar."]])
}
});
