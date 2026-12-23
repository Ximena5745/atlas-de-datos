crearTema("B04-T01", {
proposito: "Convertir una queja difusa en un problema que se pueda decidir, medir y, si conviene, modelar.",
resultado: "Redactar una ficha de problema con decisión, línea base, métrica de éxito, restricciones y criterio para no seguir.",
tiempo: "4 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python integrado",
previos: "Roles y su relevo (Bloque 3), porcentajes y promedios.",
reto: { cita: "«Los pacientes no llegan a sus citas. Necesitamos inteligencia artificial.»", quien: "Dirección de una red de clínicas (escenario ficticio)",
  html: `<p>Este caso te acompaña en los seis temas del bloque. Los datos son <b>sintéticos</b>.</p>`,
  pregunta: "Antes de hablar de modelos, ¿qué tres preguntas harías a la dirección?" },
ejemplos: [
  { titulo: "Básico: medir la línea base", html: `
    <p><b>Problema:</b> nadie sabe cuánto pesa la inasistencia. <b>Método:</b> calcular la tasa y el costo de los espacios perdidos antes de proponer nada.</p>
    <p><b>Límite:</b> el costo de la cita es un supuesto contable; no todo espacio vacío es dinero perdido.</p>`,
    codigo: `import pandas as pd

c = pd.read_csv("citas_base.csv", parse_dates=["fecha_cita"])
print("citas:", len(c), " inasistencia:", round(c.no_asistio.mean(), 3))
perdido = c[c.no_asistio == 1].costo_cita.sum()
meses = c.fecha_cita.dt.to_period("M").nunique()
print(f"costo de espacios perdidos: {perdido:,.0f} COP en {meses} meses")
print(c.groupby("especialidad").agg(citas=("cita_id", "count"), tasa=("no_asistio", "mean"),
      perdido=("costo_cita", lambda s: s[c.loc[s.index, "no_asistio"] == 1].sum())).round(3))
` },
  { titulo: "Técnico: traducir a decisión y valor", html: `
    <p><b>Método:</b> escribir la decisión («a quién llamar cada semana») y estimar el valor con supuestos visibles. Si ni el escenario optimista paga el costo, el proyecto no se hace.</p>
    <p><b>Validación:</b> los supuestos se confirman con un piloto, no con el cálculo.</p>`,
    codigo: `capacidad_semana = 60        # llamadas posibles (supuesto)
costo_llamada = 2500          # COP (supuesto)
valor_espacio = 70000         # COP recuperados si el espacio se usa (supuesto)

print("tasa en llamados | efecto de la llamada | beneficio neto semanal")
for tasa in (0.20, 0.35, 0.50):          # 0.20 ~ llamar al azar
    for efecto in (0.10, 0.25):           # fracción de inasistencias evitadas
        neto = capacidad_semana * (tasa * efecto * valor_espacio - costo_llamada)
        print(f"{tasa:>16.0%} | {efecto:>20.0%} | {neto:>12,.0f}")
` },
  { titulo: "Profesional multisectorial: revisar una ficha de problema", html: `
    <p><b>Sector:</b> banca (cartera en mora). <b>Método:</b> comprobar que la ficha responde lo mínimo antes de pedir datos. La regla detecta vacíos, no juzga si las respuestas son buenas.</p>`,
    codigo: `ficha = {
    "decision": "A qué clientes ofrecer un acuerdo de pago cada lunes",
    "responsable": "Jefe de cobranza",
    "linea_base": "Se llama por antigüedad de la mora",
    "metrica_negocio": "Pesos recuperados por hora de gestión",
    "horizonte": "",
    "restricciones": "Máximo 200 contactos semanales; respetar horarios legales",
    "criterio_de_parada": "",
}
vacios = [k for k, v in ficha.items() if not v.strip()]
print("completa" if not vacios else f"faltan: {vacios}")
` }
],
fundamentos: `
<p>Definir el problema es acordar <b>qué decisión cambiará</b>, quién la toma, cuándo y con qué información disponible en ese momento.</p>
<div data-info="c4_ciclo"></div>
<p>Distingue cuatro cosas: <b>objetivo de negocio</b> (usar mejor la agenda), <b>decisión</b> (a quién llamar), <b>tarea analítica</b> (ordenar citas por riesgo) y <b>métricas</b> (espacios recuperados; precisión en los llamados).</p>
<p>La <b>variable objetivo</b> es una elección, no un dato natural: ¿cancelar con una hora de aviso cuenta como inasistencia?</p>
<p>Pregunta siempre por la solución sin modelo, el costo de cada error, las personas afectadas y el <b>criterio de parada</b>.</p>`,
historia: `<div data-info="c4_hist"></div>
<div class="tarjeta"><h4>Caso documentado: el objetivo equivocado (2019)</h4><p>Obermeyer y colegas estudiaron un algoritmo comercial usado para asignar atención adicional. Predecía <b>costo</b> como sustituto de <b>necesidad de salud</b>; como se gastaba menos en pacientes negros, a igual puntaje estaban más enfermos que los pacientes blancos. <b>Lección:</b> una métrica precisa sobre el objetivo equivocado produce decisiones injustas.</p></div>
<p class="nota">Fuente: Obermeyer, Powers, Vogeli y Mullainathan (2019), Science 366:447–453, <a href="https://pubmed.ncbi.nlm.nih.gov/31649194/" target="_blank" rel="noopener">registro en PubMed</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Construir la línea base por segmento y decidir dónde empezar"], ["Dificultad y tiempo", "Media · 45 min"], ["Dataset", "citas_base.csv: cita_id, fecha_cita, sede, especialidad, no_asistio, costo_cita. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "Una tabla por sede y especialidad con tamaño, tasa y costo"], ["Errores frecuentes", "Elegir el segmento con mayor tasa sin mirar cuántas citas tiene"]],
  html: `<p><b>Experimentos:</b> ordena por tasa y luego por costo perdido; cambia el mínimo de citas. <b>Transferencia:</b> reservas de un restaurante.</p>`,
  codigo: `import pandas as pd

c = pd.read_csv("citas_base.csv")
c["perdido"] = c.costo_cita * c.no_asistio
t = c.groupby(["sede", "especialidad"]).agg(citas=("cita_id", "count"), tasa=("no_asistio", "mean"),
                                            perdido=("perdido", "sum"))
minimo = 30
print(t[t.citas >= minimo].sort_values("perdido", ascending=False).round(3).to_string())
`, pregunta: "¿Por dónde empezarías un piloto y por qué? ¿Qué segmento descartaste por tener pocos datos?" },
ejercicios: [
["Objetivo, decisión y tarea", "conceptual", "baja", 10, "Retail", "Separar niveles", "Clasifica: «vender más», «decidir cuánto pedir cada jueves», «pronosticar unidades por tienda», «error absoluto medio».", "Las cuatro frases", "Papel", "Una etiqueta por frase", "Tabla", "Los cuatro niveles bien asignados", "Empieza por quién actúa", "Llamar objetivo de negocio a una métrica del modelo"],
["Dos definiciones de abandono", "comparativo", "media", 15, "Telecomunicaciones", "Comparar variables objetivo", "Compara «canceló el contrato» con «no usó el servicio en 30 días».", "El caso", "Papel", "Incluye cuándo se conoce cada una", "Comparación", "Menciona falsos positivos y demora de la etiqueta", "¿Se puede actuar a tiempo?", "Elegir la más fácil de calcular"],
["Valor con tu supuesto", "práctico guiado", "media", 20, "Salud", "Analizar sensibilidad", "En el ejemplo 2, halla la efectividad mínima para no perder dinero con cada tasa.", "Supuestos del ejemplo", "Editor", "Declara los supuestos", "Código y frase", "El punto de equilibrio es correcto", "Iguala el beneficio a cero", "Presentar solo el escenario favorable"],
["Ficha completa", "práctico autónomo", "media-alta", 35, "Manufactura", "Definir un problema", "Redacta la ficha de «las máquinas se paran mucho», con línea base y criterio de parada.", "Supuestos declarados", "Libre", "Una página", "Ficha de problema", "Decisión, responsable y momento explícitos", "¿Qué se haría distinto el lunes?", "Proponer el algoritmo"],
["Cuándo no modelar", "caso empresarial", "alta", 45, "Sector público", "Argumentar alternativas", "Una entidad quiere predecir qué trámites se atrasan. Propón dos soluciones sin modelo y di cuándo valdría la pena uno.", "Supuestos declarados", "Papel", "Incluye costo y afectados", "Recomendación", "Criterio verificable para escalar", "Mira el proceso antes que los datos", "Automatizar un proceso roto"],
["Acuerdo de proyecto", "desafío integrador", "alta", 75, "Educación", "Negociar alcance", "Para la deserción estudiantil: ficha, riesgos éticos, métrica de negocio, métrica técnica y plan de piloto con grupo de comparación.", "Supuestos declarados", "Libre", "No usar variables sensibles sin justificar", "Documento", "La intervención ayuda al estudiante, no lo sanciona", "Define primero la ayuda disponible", "Etiquetar personas sin ofrecer acción"]
],
mc: [
["La línea base es…", ["El modelo más complejo", "Cómo se resuelve hoy o la referencia más simple", "La primera tabla", "La meta anual"]],
["La variable objetivo…", ["Viene dada por los datos", "Es una decisión de diseño con consecuencias", "Siempre es numérica", "No afecta la equidad"]],
["Un criterio de parada sirve para…", ["Detener el servidor", "Cerrar la reunión", "Saber cuándo no continuar", "Limitar las filas"]],
["«Precisión de 0,90» sin contexto…", ["Demuestra valor", "No dice si mejora la decisión", "Implica causalidad", "Reemplaza el piloto"]],
["Primero se define…", ["El algoritmo", "La nube", "El tablero", "La decisión que cambiará"]]
],
abiertas: ["Explica con un ejemplo propio la diferencia entre métrica de negocio y métrica del modelo.", "¿Qué costo tiene un falso positivo y un falso negativo al llamar pacientes?", "¿Cómo comprobarías que la mejora se debe a las llamadas?"],
criticas: ["«Ya tenemos los datos, veamos qué sale». Analiza el riesgo.", "Un equipo cambia la métrica de éxito después de ver los resultados. ¿Qué problema crea?"],
infografias: {
  c4_ciclo: () => Graficos.fig("Ciclo de vida de un proyecto", "No es una línea: lo aprendido devuelve a pasos anteriores", `<div class="flujo"><span>Problema</span><span>Recolección</span><span>Preparación</span><span>Exploración</span><span>Modelado</span><span>Despliegue</span><span>Monitoreo ↺</span></div>`),
  c4_hist: () => Graficos.linea("Métodos de trabajo", "Cómo se ordenó el proceso", [["1977", "Análisis exploratorio", "Tukey publica Exploratory Data Analysis."], ["1996", "Proceso KDD", "Fayyad y colegas describen el descubrimiento de conocimiento en bases de datos."], ["2000", "CRISP-DM 1.0", "Guía de proceso que empieza en la comprensión del negocio."]])
}
});
