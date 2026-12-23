crearTema("B02-T01", {
proposito: "Reconocer datos estructurados, semiestructurados y no estructurados, y convertir texto o documentos en tablas que se puedan analizar.",
resultado: "Extraer campos de texto, aplanar un JSON y medir cuánto se pierde al estructurar.",
tiempo: "3–4 h en varias sesiones", nivel: "Inicial", herramientas: "Editor Python integrado",
previos: "tablas, filas y columnas (B01-T03).",
reto: { cita: "«Recibimos cientos de reseñas escritas. ¿Cómo sé de qué se quejan los clientes sin leerlas todas?»", quien: "Jefa de servicio al cliente",
  html: `<p>Datos <b>sintéticos</b>: <b>resenas.csv</b> tiene columnas ordenadas y una columna de texto libre.</p>`,
  pregunta: "¿Qué columnas nuevas crearías a partir del texto? ¿Qué se perdería?" },
ejemplos: [
  { titulo: "Básico: sacar campos de un texto", html: `
    <p><b>Problema:</b> obtener número de pedido y motivo. <b>Sector:</b> comercio. <b>Datos:</b> reseñas. <b>Método:</b> expresión regular para el número y palabras clave para el motivo. <b>Supuesto:</b> el pedido siempre se escribe «Pedido N».</p>
    <p><b>Validación:</b> contar reseñas sin número o sin motivo. <b>Limitación:</b> las palabras clave no entienden negaciones ni ironía. <b>Alternativa:</b> un clasificador entrenado con ejemplos etiquetados.</p>`,
    codigo: `import pandas as pd

d = pd.read_csv("resenas.csv")
d["pedido"] = d.texto.str.extract(r"Pedido (\\d+)").astype(int)
motivos = {"demora": ["tarde", "demora"], "daño": ["rota", "no funciona"], "soporte": ["soporte"]}
for nombre, claves in motivos.items():
    d[nombre] = d.texto.str.lower().str.contains("|".join(claves))
print(d[["pedido", "estrellas", *motivos]].to_string(index=False))
print("sin motivo detectado:", int((~d[list(motivos)].any(axis=1)).sum()))
` },
  { titulo: "Técnico: aplanar un documento JSON", html: `
    <p><b>Problema:</b> analizar pedidos con listas dentro. <b>Datos:</b> pedido.json (semiestructurado). <b>Método:</b> una fila por ítem, repitiendo los datos del pedido.</p>
    <p><b>Validación:</b> el total calculado sobre la tabla debe coincidir con el calculado sobre el documento. <b>Limitación:</b> repetir datos del cliente exige cuidado al sumar. <b>Alternativa:</b> dos tablas, pedidos e ítems.</p>`,
    codigo: `import json
import pandas as pd

doc = json.load(open("pedido.json", encoding="utf-8"))
items = pd.json_normalize(doc["pedidos"], record_path="items",
                          meta=["id", ["cliente", "ciudad"]])
items["total"] = items.cant * items.precio
print(items.to_string(index=False))

directo = sum(i["cant"] * i["precio"] for p in doc["pedidos"] for i in p["items"])
assert items.total.sum() == directo
print("total:", directo)
` },
  { titulo: "Profesional multisectorial: una imagen también es un dato", html: `
    <p><b>Problema:</b> detectar una zona oscura en una pieza. <b>Sector:</b> manufactura (transferible a salud o agricultura). <b>Datos:</b> imagen <b>sintética</b> de 40×40. <b>Variables:</b> intensidad de cada píxel.</p>
    <p><b>Método:</b> la imagen es una matriz; se resume en rasgos tabulares (media, proporción de píxeles oscuros). <b>Interpretación:</b> estructurar es elegir qué conservar. <b>Límite:</b> esos rasgos no dicen dónde está el defecto.</p>`,
    codigo: `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(5)
img = rng.normal(0.8, 0.05, (40, 40))
img[12:18, 20:31] -= 0.5              # defecto sembrado

oscuros = img < 0.5
filas, cols = np.where(oscuros)
print("píxeles:", img.size, " media:", round(img.mean(), 3))
print("oscuros:", oscuros.sum(), f"({oscuros.mean():.1%})")
print("caja del defecto: filas", filas.min(), "-", filas.max(), " columnas", cols.min(), "-", cols.max())
plt.imshow(img, cmap="gray", vmin=0, vmax=1); plt.title("pieza simulada"); plt.show()
` }
],
fundamentos: `
<p>Un dato es <b>estructurado</b> cuando sigue un esquema fijo de campos y tipos; <b>semiestructurado</b> cuando trae etiquetas que describen su forma pero esta puede variar (JSON, XML); <b>no estructurado</b> cuando su significado no está separado en campos (texto libre, imagen, audio, video).</p>
<div data-info="estructura"></div>
<p>«No estructurado» no significa sin orden: un texto tiene gramática y una imagen tiene píxeles vecinos. Significa que las preguntas de negocio no se responden con un filtro directo.</p>
<p>Un <b>esquema</b> puede imponerse al escribir (base relacional) o al leer (lago de datos). Lo primero detiene errores temprano; lo segundo da flexibilidad y traslada el control al análisis.</p>
<p><b>Metadatos:</b> datos sobre los datos (autor, fecha, unidad, origen). Sin ellos un archivo pierde sentido.</p>
<p><b>Riesgos:</b> el texto libre suele contener datos personales que nadie pidió. Minimiza, anonimiza y controla el acceso.</p>`,
historia: `<div data-info="lineaTipos"></div>
<div class="tarjeta"><h4>Caso: el corpus de correos de Enron</h4><p>Los correos hechos públicos durante la investigación de la empresa se usan desde hace años para estudiar texto real: clasificación, redes de comunicación y búsqueda. <b>Lección ética:</b> que un dato sea público no elimina la privacidad de quienes aparecen en él.</p></div>
<p class="nota">Fuentes: Bray, T. (2017). RFC 8259, JSON (<a href="https://www.rfc-editor.org/rfc/rfc8259" target="_blank" rel="noopener">texto</a>). Codd (1970), modelo relacional. El caso Enron y las fechas no los verifiqué en esta sesión.</p>`,
lab: {
  ficha: [["Objetivo", "Comparar un sentimiento por palabras con las estrellas dadas"], ["Dificultad y tiempo", "Media · 45 min"], ["Dataset", "resenas.csv: id, canal, texto, estrellas (1 a 5). Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "Algunas reseñas quedan mal clasificadas"], ["Errores frecuentes", "Ajustar las listas hasta que acierten las diez y creer que generaliza"]],
  html: `<p><b>Experimentos:</b> añade palabras; escribe una reseña con «no es bueno»; quita una lista. <b>Transferencia:</b> clasificar peticiones ciudadanas.</p>`,
  codigo: `import pandas as pd

d = pd.read_csv("resenas.csv")
buenas = {"excelente", "buena", "buen", "rapida", "bien", "volveria"}
malas = {"tarde", "rota", "no", "mal", "demora", "reembolso"}

def puntaje(t):
    palabras = t.lower().replace(",", " ").replace(".", " ").split()
    return sum(p in buenas for p in palabras) - sum(p in malas for p in palabras)

d["puntaje"] = d.texto.apply(puntaje)
d["coincide"] = (d.puntaje > 0) == (d.estrellas >= 4)
print(d[["id", "estrellas", "puntaje", "coincide"]].to_string(index=False))
print("acuerdo:", f"{d.coincide.mean():.0%}")
`, pregunta: "¿Qué reseñas fallan y por qué? ¿Qué harías antes de usarlo?" },
ejercicios: [
["Clasifica las fuentes", "conceptual", "baja", 10, "Salud", "Reconocer estructura", "Clasifica: historia clínica escrita a mano, tabla de citas, mensaje HL7 o JSON de laboratorio, radiografía.", "Los cuatro ejemplos", "Papel", "Justifica cada uno", "Tabla", "Menciona el esquema", "¿Puedes filtrar un campo directamente?", "Creer que digital es estructurado"],
["Esquema al escribir o al leer", "comparativo", "media", 15, "Telecomunicaciones", "Comparar estrategias", "Para registros de red que cambian de formato cada mes, compara ambas estrategias.", "El caso", "Papel", "Incluye calidad y costo", "Comparación", "Dice dónde se detectan errores", "¿Quién sufre cuando cambia el formato?", "Ignorar el control de calidad"],
["Extrae el canal y el motivo", "práctico guiado", "media", 20, "Comercio", "Resumir texto estructurado", "Sobre el ejemplo básico, cuenta motivos por canal (web y app).", "resenas.csv", "Editor", "Usa groupby", "Tabla y lectura", "Las sumas coinciden con el total", "d.groupby('canal')[lista].sum()", "Concluir con diez reseñas"],
["Facturas en texto", "práctico autónomo", "media", 30, "Construcción", "Extraer con reglas", "Escribe 6 líneas de factura en formatos distintos y extrae fecha y valor.", "Creados por ti", "Laboratorio, re", "Reporta las que fallen", "Código y tasa de éxito", "Las fallidas se listan, no se descartan", "Prueba cada patrón por separado", "Un patrón demasiado amplio"],
["Lago de datos hotelero", "caso empresarial", "media-alta", 45, "Turismo", "Diseñar captura", "Un hotel tiene reservas, comentarios y fotos de daños. Define qué estructurar, metadatos, accesos y retención.", "Supuestos declarados", "Libre", "Trata los datos personales", "Diseño de una página", "Cada fuente con esquema y responsable", "Empieza por las preguntas", "Guardar todo sin propósito"],
["Pipeline de texto a tabla", "desafío integrador", "alta", 60, "Sector público", "Integrar y evaluar", "Crea 30 peticiones ficticias etiquetadas, extrae categoría y barrio, y mide aciertos en un grupo de prueba.", "Sintéticos tuyos", "Python", "Separa ajuste y prueba", "Código, métricas y errores", "Matriz de confusión o tabla de fallos", "Etiqueta antes de programar", "Ajustar mirando la prueba"]
],
mc: [
["Un archivo JSON es típicamente…", ["No estructurado", "Semiestructurado", "Siempre relacional", "Una imagen"]],
["Los metadatos son…", ["Datos duplicados", "Datos cifrados", "Datos que describen otros datos", "Errores"]],
["Para analizar texto libre primero suele hacerse…", ["Extraer o representar características", "Borrarlo", "Convertirlo en imagen", "Ordenarlo alfabéticamente"]],
["«Esquema al leer» significa…", ["Sin ningún esquema", "La estructura se aplica al consultar", "Solo lectura", "El esquema nunca cambia"]],
["Una imagen en escala de grises puede representarse como…", ["Un texto", "Una clave foránea", "Un índice", "Una matriz de intensidades"]]
],
abiertas: ["Explica la diferencia entre semiestructurado y no estructurado con ejemplos propios.", "¿Qué se pierde al convertir un texto en columnas sí/no?", "Diseña los metadatos mínimos de una foto de inspección."],
criticas: ["«El 80 % de los datos es no estructurado, así que necesitamos IA». Analízalo.", "Se quieren analizar chats de empleados para medir el clima laboral. ¿Qué objeciones plantearías?"],
infografias: {
  estructura: () => Graficos.fig("Tres grados de estructura", "Cuánto trabajo falta para poder preguntar", `<div class="rejilla"><div class="tarjeta" style="border-top:4px solid var(--b3)"><h4>Estructurado</h4>Tablas con tipos<br><code>id | ciudad | valor</code></div><div class="tarjeta" style="border-top:4px solid var(--b4)"><h4>Semiestructurado</h4>JSON, XML<br><code>{"cliente": {"ciudad": …}}</code></div><div class="tarjeta" style="border-top:4px solid var(--b5)"><h4>No estructurado</h4>Texto, imagen, audio<br><i>«Llegó tarde y rota»</i></div></div>`),
  lineaTipos: () => Graficos.linea("Formas de guardar información", "Hitos de referencia", [["1970", "Modelo relacional", "Datos estructurados en relaciones."], ["1998", "XML", "Documentos con etiquetas propias."], ["2000s", "JSON", "Formato ligero para intercambiar documentos."], ["2010s", "Lagos de datos", "Se guardan formatos diversos y se interpreta después."]])
}
});
