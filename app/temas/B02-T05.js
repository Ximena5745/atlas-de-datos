crearTema("B02-T05", {
proposito: "Elegir y leer correctamente CSV, JSON y Parquet, y evitar las corrupciones silenciosas al intercambiar archivos.",
resultado: "Leer un archivo con formato local, convertir entre formatos y comparar tamaño y lectura por columnas.",
tiempo: "3–4 h en varias sesiones", nivel: "Inicial–intermedio", herramientas: "Editor Python integrado",
previos: "datos estructurados y semiestructurados (B02-T01).",
reto: { cita: "«El proveedor me mandó un archivo y los códigos perdieron los ceros. Además, los precios salen mil veces menores.»", quien: "Analista de compras",
  html: `<p>Datos <b>sintéticos</b>: <b>proveedores_latin.txt</b> usa punto y coma, decimales con coma y fechas día/mes/año.</p>`,
  pregunta: "¿Por qué crees que pasa cada cosa?" },
ejemplos: [
  { titulo: "Básico: leer mal y leer bien", html: `
    <p><b>Problema:</b> importar sin corromper. <b>Método:</b> declarar separador, decimales, miles, tipos y formato de fecha.</p>
    <p><b>Validación:</b> revisar tipos y un par de filas contra el archivo original. <b>Limitación:</b> las reglas cambian por proveedor. <b>Alternativa:</b> acordar un contrato de datos.</p>`,
    codigo: `import pandas as pd

mal = pd.read_csv("proveedores_latin.txt", sep=";")
print(mal, "\\n", mal.dtypes, sep="")

bien = pd.read_csv("proveedores_latin.txt", sep=";", decimal=",", thousands=".",
                   dtype={"codigo": "string"})
bien["fecha"] = pd.to_datetime(bien.fecha, format="%d/%m/%Y")
print("\\n", bien, "\\n", bien.dtypes, sep="")
` },
  { titulo: "Técnico: ida y vuelta entre CSV y JSON", html: `
    <p><b>Problema:</b> saber qué se conserva. <b>Método:</b> escribir en cada formato, volver a leer y comparar tipos.</p>
    <p><b>Resultado esperado:</b> CSV no guarda tipos: los ceros iniciales y las fechas dependen de quien lee. JSON distingue texto, número y booleano, pero no tiene tipo fecha.</p>`,
    codigo: `import io, json
import pandas as pd

d = pd.DataFrame({"codigo": ["00123", "00456"], "activo": [True, False],
                  "fecha": pd.to_datetime(["2025-04-03", "2025-11-12"])})

csv_texto = d.to_csv(index=False)
json_texto = d.to_json(orient="records", date_format="iso")
print(csv_texto)
print(json_texto)
print(pd.read_csv(io.StringIO(csv_texto)).dtypes)
print(pd.DataFrame(json.loads(json_texto)).dtypes)
` },
  { titulo: "Profesional multisectorial: por qué existe el formato por columnas", html: `
    <p><b>Problema:</b> sumar una sola columna de una tabla ancha. <b>Sector:</b> telecomunicaciones (transferible a cualquier registro masivo). <b>Datos:</b> 50 000 registros <b>simulados</b>.</p>
    <p><b>Método:</b> comparar un archivo por filas con uno por columnas comprimidas, construido aquí para mostrar la idea que usa Parquet. <b>Límite:</b> no es Parquet real, que añade esquema, grupos de filas y estadísticas.</p>`,
    codigo: `import csv, io, json, random, zlib

random.seed(1)
filas = [(i, random.choice(["4G", "5G"]), random.choice(["Cali", "Pasto", "Neiva"]),
          random.randint(1, 600)) for i in range(50_000)]

b = io.StringIO(); csv.writer(b).writerows(filas)
por_filas = b.getvalue().encode()
columnas = [zlib.compress(json.dumps(c).encode()) for c in zip(*filas)]

print("CSV completo          :", len(por_filas) // 1024, "KB")
print("Columnar comprimido   :", sum(map(len, columnas)) // 1024, "KB")
print("Para sumar la duración:", len(columnas[3]) // 1024, "KB leídos en columnar")
print("CSV comprimido        :", len(zlib.compress(por_filas)) // 1024, "KB (pero hay que leerlo entero)")
` }
],
fundamentos: `
<p><b>CSV</b> es texto con filas y separadores: universal y legible, pero sin tipos, con ambigüedad de separador, codificación y comillas. <b>JSON</b> representa objetos y listas anidadas; ideal para intercambiar entre aplicaciones. <b>Parquet</b> es binario y columnar, guarda esquema y comprime bien; ideal para analítica.</p>
<div data-info="formatos"></div>
<p>La <b>codificación</b> traduce bytes en caracteres. UTF-8 es la recomendada; leer UTF-8 como Latin-1 produce «CafÃ©».</p>
<p><b>Criterio:</b> ¿lo leerá una persona? CSV. ¿Es un documento anidado o una API? JSON. ¿Se consultará muchas veces por columnas y es grande? Parquet.</p>
<p><b>Seguridad:</b> un CSV abierto en una hoja de cálculo puede ejecutar fórmulas si una celda empieza por <code>=</code>. No abras ni exportes sin sanear contenido de terceros.</p>`,
historia: `<div data-info="lineaFmt"></div>
<div class="tarjeta"><h4>Caso documentado: nombres de genes convertidos en fechas</h4><p>Ziemann y colegas (2016) revisaron archivos suplementarios y hallaron conversiones erróneas en cerca de una quinta parte de los artículos con listas de genes en Excel. <b>Lección:</b> la conversión automática de tipos puede corromper datos sin avisar.</p></div>
<p class="nota">Fuentes: Ziemann, M., Eren, Y. y El-Osta, A. (2016). <i>Genome Biology</i> (<a href="https://genomebiology.biomedcentral.com/track/pdf/10.1186/s13059-016-1044-7" target="_blank" rel="noopener">texto</a>). De consulta, sin verificar en esta sesión: <a href="https://www.rfc-editor.org/rfc/rfc4180" target="_blank" rel="noopener">RFC 4180</a>, <a href="https://www.rfc-editor.org/rfc/rfc8259" target="_blank" rel="noopener">RFC 8259</a> y <a href="https://parquet.apache.org/docs/" target="_blank" rel="noopener">documentación de Parquet</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Aplanar JSON, exportar a CSV y comprobar que no se perdió nada"], ["Dificultad y tiempo", "Media · 45 min"], ["Dataset", "pedido.json: pedidos con cliente e ítems anidados. Sintético"], ["Instalación", "Ninguna. Para Parquet real en Colab: df.to_parquet('x.parquet') con pyarrow"], ["Resultado esperado", "Los totales coinciden antes y después"], ["Errores frecuentes", "Duplicar totales del pedido al repetir filas por ítem"]],
  html: `<p><b>Experimentos:</b> añade un pedido sin ítems; agrega un campo nuevo a un solo ítem. <b>Transferencia:</b> respuesta de una API del sector público.</p>`,
  codigo: `import json
import pandas as pd

doc = json.load(open("pedido.json", encoding="utf-8"))
items = pd.json_normalize(doc["pedidos"], record_path="items",
                          meta=["id", ["cliente", "nombre"], ["cliente", "ciudad"]])
items.to_csv("items.csv", index=False)
vuelta = pd.read_csv("items.csv")

antes = sum(i["cant"] * i["precio"] for p in doc["pedidos"] for i in p["items"])
despues = int((vuelta.cant * vuelta.precio).sum())
print(vuelta.to_string(index=False))
print("antes:", antes, " después:", despues)
assert antes == despues and len(vuelta) == sum(len(p["items"]) for p in doc["pedidos"])
print("Sin pérdidas")
`, pregunta: "Añade un pedido sin ítems: ¿qué pasa en la tabla? ¿Cómo lo detectarías?" },
ejercicios: [
["Elige formato", "conceptual", "baja", 10, "Turismo", "Aplicar criterios", "Elige formato para: enviar 20 filas a un colega, respuesta de una API, 3 años de registros para analítica.", "Los tres casos", "Papel", "Justifica", "Tabla", "Cada elección con un criterio", "¿Quién lo leerá y cómo?", "Elegir Parquet para todo"],
["Filas frente a columnas", "comparativo", "media", 15, "Finanzas", "Comparar organizaciones", "Compara escritura de un registro y suma de una columna en ambos.", "Ejemplo 3", "Papel", "Incluye legibilidad", "Comparación", "Identifica el caso favorable a filas", "Piensa en transacciones", "Decir que columnar siempre es mejor"],
["Arregla la codificación", "práctico guiado", "baja", 20, "Sector público", "Reproducir y corregir", "Codifica «Nariño, educación» en UTF-8, léelo como latin-1 y corrígelo.", "La cadena", "Editor", "Explica los bytes", "Código", "Se ve el texto dañado y el corregido", ".encode('utf-8').decode('latin-1')", "Reemplazar caracteres a mano"],
["Lector robusto", "práctico autónomo", "media", 35, "Agricultura", "Detectar formato", "Escribe una función que detecte el separador y valide las columnas esperadas.", "Archivos que crees", "csv.Sniffer", "Error claro si falta una columna", "Función y pruebas", "Funciona con coma, punto y coma y tabulador", "Prueba casos malos", "Suponer siempre coma"],
["Contrato de datos", "caso empresarial", "media-alta", 45, "Retail", "Especificar intercambio", "Define con un proveedor formato, codificación, tipos, frecuencia, validaciones y qué hacer ante errores.", "Supuestos declarados", "Libre", "Con ejemplo válido e inválido", "Contrato de una o dos páginas", "Cada campo definido", "Versiona el contrato", "Dejar implícita la fecha"],
["Conversor verificado", "desafío integrador", "alta", 60, "Investigación", "Integrar y comprobar", "Convierte un dataset público CSV a Parquet en Colab, verifica filas, tipos y sumas, y compara tamaño y lectura.", "Fuente documentada", "pandas y pyarrow", "Medir más de una vez", "Notebook e informe", "Verificaciones automáticas", "Compara hash o sumas por columna", "Comparar solo el tamaño"]
],
mc: [
["¿Qué formato guarda el tipo de cada columna?", ["CSV", "Texto plano", "Parquet", "Ninguno"]],
["Un CSV con decimales con coma suele usar como separador…", ["Punto y coma", "Coma", "Espacio doble", "Punto"]],
["JSON es adecuado para…", ["Imágenes pesadas", "Datos anidados entre aplicaciones", "Sustituir toda base de datos", "Guardar fórmulas"]],
["La ventaja columnar es…", ["Ser legible a simple vista", "Editar una fila rápido", "No necesitar software", "Leer solo las columnas necesarias"]],
["«CafÃ©» indica…", ["Un problema de codificación", "Un dato faltante", "Un separador mal puesto", "Un archivo cifrado"]]
],
abiertas: ["¿Por qué un código con ceros iniciales debe leerse como texto?", "Explica qué gana y qué pierde CSV frente a Parquet.", "¿Qué incluirías en la validación al recibir un archivo cada día?"],
criticas: ["«Es solo un CSV, no puede haber problema». Analízalo.", "Alguien «limpia» archivos a mano en Excel antes de cargarlos. ¿Qué riesgos ves?"],
infografias: {
  formatos: () => Graficos.fig("Tres formatos, tres usos", "Elegir según lectura, anidamiento y volumen", `<div class="scroll"><table><tr><th></th><th>CSV</th><th>JSON</th><th>Parquet</th></tr><tr><td>Legible</td><td>Sí</td><td>Sí</td><td>No</td></tr><tr><td>Tipos</td><td>No</td><td>Básicos</td><td>Esquema completo</td></tr><tr><td>Anidado</td><td>No</td><td>Sí</td><td>Sí</td></tr><tr><td>Analítica grande</td><td>Lento</td><td>Lento</td><td>Eficiente</td></tr></table></div>`),
  lineaFmt: () => Graficos.linea("Formatos de intercambio", "Hitos de referencia", [["2005", "RFC 4180", "Describe el formato CSV, usado desde mucho antes."], ["2013", "Parquet", "Formato columnar del ecosistema Hadoop."], ["2016", "Genes en Excel", "Se documenta la corrupción por conversión automática."], ["2017", "RFC 8259", "Especificación vigente de JSON."]])
}
});
