crearTema("B01-T06", {
proposito: "Comprender cómo un modelo genera texto, qué aportó la atención, por qué puede inventar y cómo usarlo con verificación.",
resultado: "Programar un generador de texto mínimo, calcular atención y construir una búsqueda de fuentes que respalde respuestas.",
tiempo: "4–5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python integrado",
previos: "probabilidad como proporción (B01-T01), redes y pérdida (B01-T05).",
reto: {
  cita: "«Queremos un asistente que responda preguntas sobre nuestras políticas internas. ¿Cómo evitamos que se las invente?»", quien: "Directora de talento humano",
  html: `<p>Tienes un archivo de políticas <b>ficticias</b> (<b>politicas.csv</b>).</p>`,
  pregunta: "¿Cómo comprobarías que una respuesta es correcta antes de confiar en ella?" },
ejemplos: [
  { titulo: "Básico: predecir la siguiente palabra", html: `
    <p><b>Problema:</b> generar texto. <b>Datos:</b> un corpus de cuatro frases escrito para el ejemplo. <b>Variable:</b> la palabra siguiente, condicionada a la anterior.</p>
    <div class="formula">P(b | a) = veces que aparece «a b» / veces que aparece «a»</div>
    <p><b>Ejemplo manual:</b> tras «el» aparecen «modelo» 3 veces y «dato» 2 veces, así que P = 3/5 = 0,6 y 2/5 = 0,4. <b>Límite:</b> solo mira una palabra atrás y puede producir frases falsas pero fluidas. <b>Alternativa:</b> redes que usan mucho más contexto.</p>`,
    codigo: `import random
from collections import Counter, defaultdict

corpus = ("el modelo aprende patrones . el dato guia el modelo . "
          "el dato puede tener sesgo . el modelo puede inventar datos .").split()
sig = defaultdict(Counter)
for a, b in zip(corpus, corpus[1:]):
    sig[a][b] += 1

total = sum(sig["el"].values())
print({p: round(c / total, 2) for p, c in sig["el"].items()})

random.seed(4)                       # cambia la semilla
palabra, frase = "el", ["el"]
while palabra != "." and len(frase) < 15:
    palabra = random.choices(list(sig[palabra]), weights=sig[palabra].values())[0]
    frase.append(palabra)
print(" ".join(frase))
` },
  { titulo: "Técnico: atención calculada paso a paso", html: `
    <p><b>Problema:</b> decidir a qué palabras mirar. <b>Método:</b> puntuar la similitud entre una consulta y varias claves, convertir en pesos con softmax y promediar los valores.</p>
    <div class="formula">Atención(Q, K, V) = softmax(Q·Kᵀ / √d) · V</div>
    <p><b>Ejemplo manual:</b> puntuaciones 2, 1 y 0 → pesos 0,67 · 0,24 · 0,09. <b>Validación:</b> los pesos suman 1. <b>Límite:</b> un peso alto no es una explicación completa de la salida. <b>Los vectores son inventados</b> para que el cálculo sea visible.</p>`,
    codigo: `import numpy as np

palabras = ["banco", "dinero", "parque"]
K = np.array([[1.0, 0.2], [0.9, 0.1], [0.1, 1.0]])   # claves (inventadas)
V = K.copy()
consulta = np.array([1.0, 0.1])                       # modifica: [0.1, 1.0]

puntos = K @ consulta / np.sqrt(K.shape[1])
pesos = np.exp(puntos) / np.exp(puntos).sum()
for p, w in zip(palabras, pesos):
    print(f"{p:8s} {w:.2f}")
print("suma:", round(pesos.sum(), 2), " contexto:", (pesos @ V).round(2))
` },
  { titulo: "Profesional multisectorial: recuperar la fuente antes de responder", html: `
    <p><b>Problema:</b> responder sobre políticas. <b>Sector:</b> talento humano (transferible a soporte, sector público o seguros). <b>Datos:</b> políticas ficticias. <b>Método:</b> buscar el texto más parecido a la pregunta y citarlo; si el parecido es bajo, abstenerse. Es la idea de recuperación que usa <b>RAG</b>, sin el modelo generador.</p>
    <p><b>Validación:</b> preguntas con y sin respuesta. <b>Límite:</b> compara palabras, no significado («descanso» no encuentra «vacaciones»). <b>Alternativa:</b> representaciones vectoriales (embeddings).</p>`,
    codigo: `import csv, math, re, unicodedata
from collections import Counter

def palabras(t):
    t = unicodedata.normalize("NFD", t.lower()).encode("ascii", "ignore").decode()
    return [p for p in re.findall(r"[a-z]+", t) if len(p) > 3]

docs = list(csv.DictReader(open("politicas.csv", encoding="utf-8")))
df = Counter(p for d in docs for p in set(palabras(d["texto"])))

def vector(t):
    return {p: c * math.log((len(docs) + 1) / (df[p] + 1) + 1) for p, c in Counter(palabras(t)).items()}

def parecido(a, b):
    punto = sum(v * b.get(k, 0) for k, v in a.items())
    norma = math.sqrt(sum(v * v for v in a.values())) * math.sqrt(sum(v * v for v in b.values()))
    return punto / norma if norma else 0

for pregunta in ["¿Cuántos días de vacaciones tengo?", "¿Puedo trabajar remoto?", "¿Cuál es el menú del casino?"]:
    q = vector(pregunta)
    puntaje, mejor = max((parecido(q, vector(d["texto"])), d["id"]) for d in docs)
    doc = next(d for d in docs if d["id"] == mejor)
    print(pregunta)
    print("  ->", f"[{doc['id']}] {doc['texto']}" if puntaje > 0.15 else "No encuentro una fuente; consulta a una persona.", f"(parecido {puntaje:.2f})")
` }
],
fundamentos: `
<p>La <b>IA generativa</b> produce contenido nuevo (texto, imagen, audio, código) a partir de patrones aprendidos. Un <b>modelo de lenguaje</b> estima la probabilidad del siguiente fragmento (<b>token</b>) dado el contexto, y repite.</p>
<div data-info="generacion"></div>
<p>El <b>Transformer</b> (2017) usa <b>atención</b> para relacionar todos los tokens del contexto entre sí. Un modelo grande se <b>preentrena</b> prediciendo texto y luego se ajusta con instrucciones y preferencias humanas.</p>
<div class="formula">pᵢ = e^(sᵢ/T) / Σ e^(sⱼ/T)</div>
<p><b>sᵢ</b> es la puntuación de cada opción y <b>T</b> la temperatura: baja concentra la elección, alta la diversifica. No vuelve más veraz al modelo.</p>
<p>Una <b>alucinación</b> es contenido fluido sin respaldo. Se reduce, no se elimina, con recuperación de fuentes (<b>RAG</b>), citas verificables, abstención y revisión humana.</p>
<div data-info="rag"></div>
<p><b>Cuándo evitarla:</b> si se necesita exactitud garantizada, si una regla o una consulta SQL basta, o si habría que enviar datos sensibles a un tercero. <b>Riesgos:</b> privacidad, propiedad intelectual, sesgo, inyección de instrucciones y dependencia. NIST publicó un perfil específico para IA generativa (AI 600-1, 2024), que no verifiqué en esta sesión.</p>`,
historia: `<div data-info="lineaGen"></div>
<div class="aviso"><b>Caso de fallo documentado: Mata v. Avianca (2023).</b> Abogados presentaron a un tribunal sentencias inventadas por ChatGPT. El juez impuso una sanción de 5000 USD. El problema no fue usar la herramienta sino no verificar, y sostener las citas después.</div>
<p class="nota">Fuentes: Vaswani, A. et al. (2017). Attention is all you need (<a href="https://arxiv.org/abs/1706.03762" target="_blank" rel="noopener">arXiv</a>). Lewis, P. et al. (2020). Retrieval-augmented generation, NeurIPS (<a href="https://arxiv.org/abs/2005.11401" target="_blank" rel="noopener">arXiv</a>). <i>Mata v. Avianca</i>, S.D.N.Y., 22 de junio de 2023 (<a href="https://law.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/54" target="_blank" rel="noopener">documento</a>). Las fechas de GAN y ChatGPT no las verifiqué en su fuente en esta sesión.</p>`,
lab: {
  ficha: [["Objetivo", "Medir cómo la temperatura cambia la diversidad y el respaldo de lo generado"], ["Dificultad y tiempo", "Media · 45 min"], ["Dataset", "Corpus de frases escrito para el ejercicio"], ["Instalación", "Ninguna"], ["Resultado esperado", "Con T alta suelen aparecer más frases distintas y más que no estaban en el corpus"], ["Errores frecuentes", "Confundir fluidez con veracidad"]],
  html: `<p>Genera 200 frases por temperatura y cuenta cuántas son distintas y cuántas no existían en el corpus.</p><p><b>Experimentos:</b> añade frases; usa contexto de dos palabras. <b>Transferencia:</b> respuestas automáticas en atención al cliente.</p>`,
  codigo: `import random
from collections import Counter, defaultdict

frases = ["el cliente pide un reembolso", "el cliente pide una factura",
          "el equipo revisa la factura", "el equipo aprueba el reembolso",
          "la factura llega al cliente", "el reembolso llega al banco"]
sig = defaultdict(Counter)
for f in frases:
    t = ["<i>"] + f.split() + ["<f>"]
    for a, b in zip(t, t[1:]):
        sig[a][b] += 1

def generar(T, r):
    palabra, out = "<i>", []
    while len(out) < 12:
        ops = sig[palabra]
        palabra = r.choices(list(ops), weights=[c ** (1 / T) for c in ops.values()])[0]
        if palabra == "<f>":
            break
        out.append(palabra)
    return " ".join(out)

for T in (0.3, 1.0, 2.0):
    r = random.Random(0)
    g = [generar(T, r) for _ in range(200)]
    nuevas = [x for x in g if x not in frases]
    print(f"T={T}: distintas={len(set(g)):3d}  no estaban en el corpus={len(nuevas)/len(g):.0%}")
    if nuevas:
        print("   ejemplo:", nuevas[0])
`,
  pregunta: "¿Alguna frase nueva es falsa o absurda? ¿Cómo la detectaría un sistema real?" },
ejercicios: [
["Generar o clasificar", "conceptual", "baja", 10, "Marketing", "Distinguir tareas", "Clasifica como discriminativa o generativa: detectar spam, redactar un anuncio, predecir abandono, resumir un acta.", "Los cuatro casos", "Papel", "Justifica cada uno", "Cuatro respuestas", "Explica qué produce cada una", "¿Devuelve una etiqueta o contenido?", "Llamar generativa a toda IA"],
["SQL, búsqueda o LLM", "comparativo", "media", 15, "Sector público", "Elegir herramienta", "Para «¿cuántas solicitudes hubo en marzo?» y «resume las quejas», compara SQL, búsqueda y modelo de lenguaje.", "Los dos casos", "Papel", "Incluye exactitud, costo y privacidad", "Tabla comparativa", "Elige lo más simple que sirva", "Un conteo exacto no se adivina", "Usar un LLM para sumar"],
["Ajusta el umbral", "práctico guiado", "media", 25, "Talento humano", "Evaluar recuperación", "En el ejemplo 3, añade 3 preguntas con respuesta y 3 sin respuesta y prueba umbrales 0,05, 0,15 y 0,30.", "politicas.csv", "Editor", "Anota antes la respuesta correcta", "Tabla de aciertos y abstenciones", "Cuenta respuestas erróneas y abstenciones", "Subir el umbral cambia un error por otro", "Elegir el umbral con una sola pregunta"],
["Contexto de dos palabras", "práctico autónomo", "media-alta", 35, "Turismo", "Extender el modelo", "Convierte el generador en uno que use las dos palabras anteriores y compara lo que inventa.", "Frases de reservas que escribas", "Python", "Sin librerías de modelos", "Código y comparación", "Misma métrica que el laboratorio", "La clave puede ser una tupla", "No marcar el inicio de frase"],
["Asistente para pólizas", "caso empresarial", "media-alta", 45, "Seguros", "Diseñar con controles", "Diseña un asistente sobre condiciones de pólizas: fuentes, abstención, revisión, métricas, privacidad y responsable.", "Supuestos declarados", "Libre", "Toda respuesta debe citar la cláusula", "Diseño de una o dos páginas", "Incluye qué pasa cuando falla", "Piensa en la pregunta ambigua", "Confiar en «no inventes» como único control"],
["Banco de evaluación", "desafío integrador", "alta", 60, "Educación", "Medir calidad de forma reproducible", "Crea 20 preguntas con respuesta esperada y fuente, evalúa el recuperador del ejemplo 3, clasifica los errores y mejora una cosa.", "politicas.csv ampliado por ti", "Python", "Separa preguntas de ajuste y de prueba", "Código, tabla y conclusiones", "Antes y después sobre las de prueba", "Los errores de sinónimos son una categoría", "Mejorar mirando las preguntas de prueba"]
],
mc: [
["Un modelo de lenguaje genera texto principalmente…", ["Buscando la verdad en internet", "Copiando documentos completos", "Estimando el siguiente token según el contexto", "Aplicando SQL"]],
["El Transformer se basa en…", ["Árboles de decisión", "Mecanismos de atención", "Reglas escritas", "MapReduce"]],
["Subir la temperatura tiende a…", ["Garantizar veracidad", "Reducir el vocabulario", "Entrenar el modelo", "Dar respuestas más variadas"]],
["RAG consiste en…", ["Recuperar fuentes y dárselas al modelo como contexto", "Reentrenar desde cero en cada pregunta", "Cifrar las respuestas", "Eliminar toda alucinación"]],
["La lección de Mata v. Avianca es…", ["Prohibir toda IA", "Verificar las fuentes antes de usarlas", "Usar temperatura baja basta", "El modelo es responsable legal"]]
],
abiertas: ["Explica qué es una alucinación y por qué ocurre.", "¿Qué aporta la atención frente a mirar solo la palabra anterior?", "Describe cómo verificarías una respuesta de un asistente antes de enviarla a un cliente."],
criticas: ["«Con RAG el sistema ya no puede equivocarse». Analízalo.", "Un equipo quiere pegar datos de empleados en un servicio externo para resumirlos. ¿Qué preguntas harías antes?"],
infografias: {
  generacion: () => Graficos.fig("Cómo se genera una respuesta", "El ciclo se repite token a token", `<div class="flujo"><span>Contexto</span><span>Tokens</span><span>Atención</span><span>Probabilidades</span><span>Elegir token</span><span>Repetir</span></div>`),
  rag: () => Graficos.fig("Recuperar antes de generar", "La respuesta debe poder rastrearse a una fuente", `<div class="flujo"><span>Pregunta</span><span>Buscar fuentes</span><span>¿Hay respaldo?</span><span>Responder y citar</span><span>Revisión humana</span></div><p class="nota">Sin respaldo suficiente: abstenerse.</p>`),
  lineaGen: () => Graficos.linea("Camino reciente a la IA generativa", "Hitos seleccionados", [
    ["2014", "GAN", "Dos redes que compiten para generar muestras realistas."],
    ["2017", "Transformer", "La atención reemplaza la recurrencia.", "https://arxiv.org/abs/1706.03762", "arXiv"],
    ["2020", "RAG", "Se combina un generador con recuperación de documentos.", "https://arxiv.org/abs/2005.11401", "arXiv"],
    ["2022", "ChatGPT", "El uso conversacional llega al público general."]])
}
});
