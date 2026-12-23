crearTema("B01-T02", {
proposito: "Entender qué es un algoritmo, qué demostró Turing, qué pregunta su «juego de imitación» y cómo nace el campo llamado inteligencia artificial.",
resultado: "Programar una máquina de estados, distinguir reglas escritas de reglas aprendidas y evaluar un clasificador sencillo.",
tiempo: "3–4 h en varias sesiones", nivel: "Inicial", herramientas: "Editor Python integrado, papel",
previos: "condiciones (si… entonces) y contar. Todo lo demás se explica aquí.",
reto: {
  cita: "«Queremos filtrar el correo basura. ¿Basta con escribir reglas, o la máquina tiene que aprender?»", quien: "Jefa de una pequeña empresa",
  html: `<p>Tienes 12 mensajes etiquetados (archivo <b>mensajes.csv</b>, datos sintéticos): «Gana un premio gratis hoy» (spam), «Curso gratis de datos para el equipo» (no spam), «Reunion de equipo a las 3» (no spam).</p>`,
  pregunta: "Escribe una regla en lenguaje natural para detectar spam. ¿Qué mensaje crees que la engañaría?" },
ejemplos: [
  { titulo: "Básico: una máquina de Turing que suma uno", html: `
    <p><b>Problema:</b> sumar 1 a un número binario. <b>Sector:</b> computación. <b>Datos:</b> la cinta «1011» (11 en decimal). <b>Variables:</b> símbolo leído, estado, posición. <b>Supuestos:</b> cinta solo con 0, 1 y blanco.</p>
    <p><b>Método y justificación:</b> una tabla de reglas (estado, símbolo) → (escribir, mover, nuevo estado) basta para expresar el procedimiento sin ambigüedad. A mano: 1011 + 1 → los dos 1 finales pasan a 0 con acarreo, el 0 pasa a 1 → <b>1100</b> (12).</p>
    <p><b>Validación:</b> el programa compara con la suma de Python. <b>Limitación:</b> es un modelo teórico, no una forma eficiente de calcular. <b>Alternativa:</b> la suma nativa.</p>`,
    codigo: `def sumar_uno(cinta):
    cinta = list(cinta)
    pos, estado, pasos = len(cinta) - 1, "acarreo", 0
    reglas = {  # (estado, símbolo): (escribe, mueve, nuevo estado)
        ("acarreo", "1"): ("0", -1, "acarreo"),
        ("acarreo", "0"): ("1", 0, "fin"),
        ("acarreo", " "): ("1", 0, "fin"),
    }
    while estado != "fin":
        if pos < 0:
            cinta.insert(0, " ")
            pos = 0
        escribe, mueve, nuevo = reglas[(estado, cinta[pos])]
        print(f"paso {pasos}: cinta={''.join(cinta)!r} pos={pos} estado={estado}")
        cinta[pos] = escribe
        pos, estado, pasos = pos + mueve, nuevo, pasos + 1
    return "".join(cinta)

r = sumar_uno("1011")
print("resultado:", r)
assert int(r, 2) == int("1011", 2) + 1
# Modifica: prueba con "111". ¿Qué regla hace crecer la cinta?
` },
  { titulo: "Técnico: filtro de spam por reglas y su matriz de errores", html: `
    <p><b>Problema:</b> clasificar mensajes. <b>Variables:</b> palabras del texto (entrada), es_spam (etiqueta). <b>Supuesto:</b> ciertas palabras delatan el spam. <b>Método:</b> regla escrita por una persona y conteo de aciertos, falsas alarmas y spam no detectado.</p>
    <p><b>Resultado esperado:</b> con la palabra «gratis» el filtro atrapa 2 de 6 spam y marca por error 1 mensaje legítimo. Acierta 7 de 12 (58 %).</p>
    <p><b>Interpretación:</b> los dos errores no cuestan lo mismo. Perder una factura real suele ser peor que ver un anuncio. <b>Limitaciones:</b> 12 mensajes y la regla se probó con los mismos datos que la inspiraron. <b>Alternativa:</b> aprender las palabras a partir de datos (laboratorio).</p>`,
    codigo: `import csv

mensajes = list(csv.DictReader(open("mensajes.csv", encoding="utf-8")))
palabras_spam = {"gratis"}          # modifica esta regla

vp = fp = fn = vn = 0
for m in mensajes:
    predice = bool(palabras_spam & set(m["texto"].lower().split()))
    real = m["es_spam"] == "1"
    if predice and real: vp += 1
    elif predice: fp += 1; print("Falsa alarma:", m["texto"])
    elif real: fn += 1
    else: vn += 1

print(f"spam detectado={vp}  falsas alarmas={fp}  spam perdido={fn}  legítimos correctos={vn}")
print("exactitud =", round((vp + vn) / len(mensajes), 2))
` },
  { titulo: "Profesional multisectorial: triaje por reglas en urgencias", html: `
    <p><b>Problema:</b> priorizar pacientes. <b>Sector:</b> salud (transferible a mesa de ayuda, fraude o mantenimiento). <b>Datos:</b> cuatro casos <b>inventados</b>. <b>Variables:</b> temperatura, saturación de oxígeno, dolor de pecho.</p>
    <p><b>Método:</b> sistema de reglas, como los primeros enfoques de IA simbólica. <b>Justificación:</b> cada decisión se puede explicar. <b>Supuestos y límite:</b> los umbrales son ilustrativos y <b>no sirven para uso clínico</b>; un sistema real exige validación médica.</p>
    <p><b>Validación:</b> revisar un caso en el borde (39,0 °C exactos). <b>Alternativa:</b> un modelo aprendido con datos históricos, con el riesgo de heredar sus sesgos.</p>`,
    codigo: `casos = [("P1", 36.8, 98, False), ("P2", 39.0, 95, False), ("P3", 37.1, 89, False), ("P4", 36.5, 97, True)]

def prioridad(temp, saturacion, dolor_pecho):
    if saturacion < 92 or dolor_pecho:
        return "ALTA", "saturación baja o dolor de pecho"
    if temp >= 39:
        return "MEDIA", "fiebre alta"
    return "BAJA", "sin señales de la lista"

for nombre, *datos in casos:
    nivel, motivo = prioridad(*datos)
    print(nombre, nivel, "-", motivo)
` }
],
fundamentos: `
<p>Un <b>algoritmo</b> es una secuencia finita y sin ambigüedad de pasos que transforma una entrada en una salida. Antes de Turing la idea era intuitiva; en 1936 la formalizó con una máquina imaginaria: una cinta, una cabeza que lee y escribe, un conjunto de estados y una tabla de reglas.</p>
<div data-info="turing"></div>
<p>Dos resultados importan. Una <b>máquina universal</b> puede imitar cualquier otra si recibe su tabla de reglas como dato: es la idea de un computador programable. Y existen problemas que ningún algoritmo resuelve para todos los casos, como decidir si un programa cualquiera terminará (<i>problema de la parada</i>).</p>
<p>En 1950 Turing propuso cambiar la pregunta «¿pueden pensar las máquinas?» por un <b>juego de imitación</b>: un interrogador conversa por escrito y debe distinguir quién es quién. Evalúa conducta observable, no conciencia. <b>Objeciones:</b> engañar no equivale a comprender, y el resultado depende del interrogador, el tiempo y el tema.</p>
<div data-info="paradigmas"></div>
<div class="formula">exactitud = (spam detectado + legítimos correctos) / total</div>
<p><b>Símbolos:</b> todos son conteos de mensajes; el resultado va de 0 a 1. <b>Ejemplo manual:</b> (2 + 5) / 12 = 0,58. <b>Límite:</b> si solo 1 de 100 mensajes es spam, decir siempre «no spam» logra 99 % y no sirve. Por eso se miran también los tipos de error.</p>
<p><b>Ética y riesgos:</b> una regla o un modelo decide sobre personas. Hay que poder explicar la decisión, revisarla y corregirla.</p>`,
historia: `<div data-info="lineaIA"></div>
<div class="tarjeta"><h4>Caso real: la propuesta de Dartmouth</h4><p><b>Organizadores:</b> McCarthy, Minsky, Rochester y Shannon. <b>Problema:</b> la conjetura de que todo aspecto del aprendizaje puede describirse con tanta precisión que una máquina lo simule. <b>Resultado documentado:</b> la propuesta, fechada el 31 de agosto de 1955, dio nombre al campo y originó el encuentro de 1956. <b>Lección:</b> las expectativas de plazo fueron mucho más optimistas que los avances. Distingue promesa de resultado.</p></div>
<p class="nota">Fuentes: Turing, A. M. (1950). Computing machinery and intelligence. <i>Mind, 59</i>(236), 433–460 (<a href="https://www.cs.ox.ac.uk/activities/ieg/e-library/sources/t_article.pdf" target="_blank" rel="noopener">texto</a>). McCarthy et al. (1955), propuesta de Dartmouth (<a href="https://home.dartmouth.edu/about/artificial-intelligence-ai-coined-dartmouth" target="_blank" rel="noopener">Dartmouth College</a>). Turing, A. M. (1936), On computable numbers. Contrastadas por búsqueda, sin lectura completa.</p>`,
lab: {
  ficha: [["Objetivo", "Comparar una regla escrita con una regla aprendida de datos"], ["Dificultad y tiempo", "Media · 45 min"], ["Dataset", "mensajes.csv: id, texto, es_spam (1 sí, 0 no). Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "La regla aprendida acierta menos con mensajes nuevos que con los de entrenamiento, o lo parece por azar con tan pocos datos"], ["Errores frecuentes", "Evaluar con los mismos datos de entrenamiento y celebrarlo"]],
  html: `<p>El programa «aprende» qué palabras aparecen más en spam usando los primeros 8 mensajes y se prueba con los 4 restantes.</p>
    <p><b>Experimentos:</b> cambia el corte 8 por 6 y por 10; cambia <code>&gt; 0</code> por <code>&gt; 1</code>; añade un mensaje propio. <b>Transferencia:</b> clasificar reclamos de clientes como urgentes o no.</p>`,
  codigo: `import csv

datos = list(csv.DictReader(open("mensajes.csv", encoding="utf-8")))
entrena, prueba = datos[:8], datos[8:]

puntos = {}
for m in entrena:
    signo = 1 if m["es_spam"] == "1" else -1
    for palabra in set(m["texto"].lower().split()):
        puntos[palabra] = puntos.get(palabra, 0) + signo

def es_spam(texto):
    return sum(puntos.get(p, 0) for p in set(texto.lower().split())) > 0

for nombre, grupo in (("entrenamiento", entrena), ("prueba", prueba)):
    aciertos = sum(es_spam(m["texto"]) == (m["es_spam"] == "1") for m in grupo)
    print(f"{nombre}: {aciertos}/{len(grupo)}")

print("palabras más sospechosas:", sorted(puntos, key=puntos.get, reverse=True)[:5])
`,
  pregunta: "¿Qué cambió entre entrenamiento y prueba? ¿Por qué evaluar aparte?" },
ejercicios: [
["Algoritmo o no", "conceptual", "baja", 10, "Vida cotidiana", "Reconocer las propiedades de un algoritmo", "Decide cuáles son algoritmos: (a) «añade sal al gusto»; (b) buscar un nombre en una lista revisando uno por uno; (c) «repite hasta que quede bien».", "Los tres enunciados", "Papel", "Justifica con finitud y ausencia de ambigüedad", "Tres respuestas justificadas", "Menciona la propiedad que falla", "¿Dos personas harían exactamente lo mismo?", "Creer que toda receta es un algoritmo"],
["Reglas contra aprendizaje", "comparativo", "media", 15, "Banca", "Comparar enfoques", "Para detectar transacciones sospechosas, compara reglas escritas y reglas aprendidas en datos, explicabilidad, mantenimiento y riesgo.", "Tu conocimiento y esta lección", "Papel", "Cuatro criterios, sin declarar un ganador universal", "Tabla de 2 × 4", "Cada celda con un ejemplo", "Piensa qué pasa cuando cambia la forma de estafar", "Suponer que aprender siempre es mejor"],
["Completa la máquina", "práctico guiado", "media", 20, "Computación", "Escribir una tabla de reglas", "Modifica el ejemplo 1 (paso Demostración) para que INVIERTA todos los bits de la cinta: 1011 → 0100.", "Cinta «1011»", "Editor Python", "Solo cambiar la tabla de reglas y la condición de parada", "Reglas nuevas y salida", "0100 para 1011 y 111 → 000", "Si lees un espacio, terminaste", "Olvidar mover la cabeza en la regla del 0"],
["Semáforo", "práctico autónomo", "media", 30, "Transporte", "Diseñar una máquina de estados", "Programa un semáforo con botón peatonal: estados, transiciones y 10 eventos simulados.", "Secuencia de eventos que tú inventes", "Editor de Laboratorio", "Nunca puede haber verde para carros y peatones a la vez", "Código, diagrama y prueba", "La restricción se comprueba con assert", "Empieza por dibujar los estados", "Permitir pasar de verde a rojo sin amarillo"],
["Mesa de ayuda", "caso empresarial", "media-alta", 45, "Telecomunicaciones", "Elegir y justificar un enfoque", "Una empresa recibe 500 reclamos diarios y quiere priorizarlos. Propón reglas, datos necesarios, métrica y supervisión humana.", "Supuestos que declares", "Libre", "Explica el costo de cada tipo de error", "Informe de una página", "Problema, datos, método, métrica, riesgo y plan de revisión", "¿Qué pasa con el reclamo que nadie clasificó?", "Optimizar exactitud ignorando los casos críticos"],
["Juego de imitación propio", "desafío integrador", "alta", 60, "Investigación", "Diseñar un experimento reproducible", "Diseña una versión del juego de imitación para un chat de atención: participantes, preguntas, duración, criterio de éxito y sesgos.", "Ninguno; si recoges respuestas, sin datos personales", "Libre", "Debe poder repetirlo otra persona", "Protocolo y análisis de amenazas a la validez", "Hipótesis, variables y criterio fijado antes", "Incluye un grupo de comparación", "Decidir el criterio después de ver los resultados"]
],
mc: [
["¿Qué formalizó Turing en 1936?", ["La noción de cómputo mecánico", "La primera red neuronal", "La base de datos relacional", "El término Data Science"]],
["Una máquina universal puede…", ["Resolver cualquier problema", "Simular otra máquina a partir de su descripción", "Aprender sin datos", "Evitar todo error"]],
["El juego de imitación evalúa…", ["Conciencia", "Velocidad", "Conducta conversacional distinguible o no", "Consumo de memoria"]],
["El término «inteligencia artificial» se asocia con…", ["La propuesta de Dartmouth de 1955", "El ensayo de Bayes", "MapReduce", "CRISP-DM"]],
["Con 1 % de spam, un filtro que nunca marca spam tiene exactitud de…", ["1 %", "50 %", "99 %", "0 %"]]
],
abiertas: ["Explica con tus palabras qué es el problema de la parada y por qué importa.", "¿Cuándo preferirías reglas escritas a un modelo aprendido?", "Calcula la exactitud si hay 40 spam detectados, 50 legítimos correctos y 100 mensajes en total. ¿Qué no te dice?"],
criticas: ["«El sistema pasó la prueba de Turing, por lo tanto comprende». Analiza la conclusión.", "Un filtro de hojas de vida aprende de contrataciones pasadas. ¿Qué riesgos tiene y cómo los revisarías?"],
infografias: {
  turing: () => Graficos.fig("Anatomía de una máquina de Turing", "Cinta, cabeza, estado y reglas", `<div class="fichas"><i>…</i><i>1</i><i>0</i><i class="centro">1 ← cabeza</i><i>1</i><i>…</i></div><br><div class="flujo"><span>Leer símbolo</span><span>Consultar regla</span><span>Escribir</span><span>Mover</span><span>Cambiar estado</span></div>`),
  paradigmas: () => Graficos.fig("Dos maneras de construir conducta inteligente", "Simbólica frente a basada en datos", `<div class="rejilla dos"><div class="tarjeta" style="border-top:4px solid var(--ac)"><h4>Reglas escritas</h4><div class="flujo"><span>Datos + reglas</span><span>Respuestas</span></div><p class="nota">Explicable; difícil de mantener cuando los casos cambian.</p></div><div class="tarjeta" style="border-top:4px solid var(--s2)"><h4>Aprendizaje</h4><div class="flujo"><span>Datos + respuestas</span><span>Reglas</span></div><p class="nota">Se adapta; depende de la calidad y sesgos de los datos.</p></div></div>`),
  lineaIA: () => Graficos.linea("De la computabilidad a la IA", "Tres hitos, 1936–1955", [
    ["1936", "Máquina de Turing", "«On computable numbers»: qué significa calcular mecánicamente."],
    ["1950", "Juego de imitación", "Una prueba de conducta en lugar de definir «pensar».", "https://www.cs.ox.ac.uk/activities/ieg/e-library/sources/t_article.pdf", "Texto del artículo"],
    ["1955", "Propuesta de Dartmouth", "Aparece el nombre «inteligencia artificial»; el encuentro fue en 1956.", "https://home.dartmouth.edu/about/artificial-intelligence-ai-coined-dartmouth", "Dartmouth College"]])
}
});
