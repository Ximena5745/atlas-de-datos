crearTema("B01-T03", {
proposito: "Comprender cómo se pasó de los archivos a las bases de datos y al procesamiento distribuido, y cuándo un volumen de datos exige otra arquitectura.",
resultado: "Consultar y unir tablas con SQL, simular MapReduce y justificar una elección de almacenamiento.",
tiempo: "4–5 h en varias sesiones", nivel: "Inicial", herramientas: "Editores SQL y Python integrados",
previos: "tablas con filas y columnas, sumar y agrupar.",
reto: {
  cita: "«Tenemos los pedidos en un archivo y los clientes en otro. ¿Cuánto vendemos por ciudad? ¿Y si mañana son cien millones de pedidos?»", quien: "Gerente comercial",
  html: `<p>Datos <b>sintéticos</b>: <b>clientes.csv</b> (6 clientes) y <b>pedidos.csv</b> (40 pedidos), relacionados por <code>cliente_id</code>.</p>`,
  pregunta: "¿Cómo lo resolverías a mano? ¿Qué se rompería con cien millones de filas?" },
ejemplos: [
  { titulo: "Básico: ventas por ciudad con JOIN", html: `
    <p><b>Problema:</b> total por ciudad. <b>Sector:</b> comercio. <b>Variables:</b> ciudad (cualitativa), valor_miles (cuantitativa). <b>Supuesto:</b> cada pedido pertenece a un cliente existente.</p>
    <p><b>Método:</b> unir por la clave y agrupar. <b>Justificación:</b> la ciudad se guarda una sola vez, en clientes. <b>Validación:</b> la suma por ciudad debe igualar el total de pedidos. <b>Limitación:</b> un JOIN interno descarta pedidos sin cliente. <b>Alternativa:</b> LEFT JOIN para detectarlos.</p>`,
    lenguaje: "sql", codigo: `SELECT c.ciudad,
       COUNT(*)           AS pedidos,
       SUM(p.valor_miles) AS total_miles
FROM pedidos p
JOIN clientes c ON c.cliente_id = p.cliente_id
GROUP BY c.ciudad
ORDER BY total_miles DESC;
` },
  { titulo: "Técnico: MapReduce en miniatura", html: `
    <p><b>Problema:</b> sumar ventas por cliente repartiendo el trabajo. <b>Datos:</b> pedidos.csv partido en 4 bloques que simulan 4 máquinas. <b>Método:</b> <i>map</i> emite pares (clave, valor), <i>shuffle</i> agrupa por clave y <i>reduce</i> suma.</p>
    <p><b>Validación:</b> el resultado distribuido debe coincidir con la suma directa. <b>Limitación:</b> aquí todo corre en una máquina; no hay red ni fallos, que son justo lo difícil. <b>Alternativa:</b> para 40 filas, un GROUP BY.</p>`,
    codigo: `import csv
from collections import defaultdict

pedidos = list(csv.DictReader(open("pedidos.csv", encoding="utf-8")))
bloques = [pedidos[i::4] for i in range(4)]          # 4 "máquinas"

def mapear(bloque):
    return [(p["cliente_id"], int(p["valor_miles"])) for p in bloque]

grupos = defaultdict(list)                           # shuffle
for bloque in bloques:
    for clave, valor in mapear(bloque):
        grupos[clave].append(valor)

totales = {clave: sum(v) for clave, v in grupos.items()}   # reduce
for clave in sorted(totales):
    print("cliente", clave, "->", totales[clave])

assert sum(totales.values()) == sum(int(p["valor_miles"]) for p in pedidos)
print("Coincide con la suma directa")
` },
  { titulo: "Profesional multisectorial: ¿cabe en mi computador?", html: `
    <p><b>Problema:</b> estimar el volumen anual de sensores. <b>Sector:</b> manufactura (transferible a telecomunicaciones o salud). <b>Supuestos:</b> 200 sensores, 1 lectura por segundo, 20 bytes por lectura, sin compresión ni índices.</p>
    <div class="formula">bytes = sensores × lecturas/s × segundos/año × bytes/lectura</div>
    <p><b>A mano:</b> 200 × 1 × 31 536 000 × 20 = 126 144 000 000 bytes ≈ <b>126 GB</b>. <b>Interpretación:</b> cabe en un disco, pero no cómodamente en memoria. <b>Límite:</b> el tamaño real depende del formato; no es una decisión de arquitectura por sí solo. <b>Alternativas:</b> agregar por minuto, Parquet, particionar por fecha.</p>`,
    codigo: `def gigabytes(sensores, por_segundo, bytes_lectura, dias=365):
    return sensores * por_segundo * 86400 * dias * bytes_lectura / 1e9

print("crudo      :", round(gigabytes(200, 1, 20), 1), "GB/año")
print("por minuto :", round(gigabytes(200, 1/60, 20), 2), "GB/año")
# Experimenta: 2000 sensores a 10 lecturas por segundo
` }
],
fundamentos: `
<p>Con <b>archivos</b> sueltos cada programa debe saber cómo están organizados los datos, se duplica información y aparecen contradicciones. Una <b>base de datos</b> es una colección organizada y un <b>sistema gestor</b> controla acceso, integridad y concurrencia.</p>
<p>En el <b>modelo relacional</b> (Codd, 1970) los datos son relaciones (tablas). La <b>clave primaria</b> identifica una fila y la <b>clave foránea</b> la referencia desde otra tabla. <b>Normalizar</b> es guardar cada hecho una vez. <b>SQL</b> declara qué quieres, no cómo recorrer los datos.</p>
<div data-info="relacional"></div>
<p>Las <b>transacciones ACID</b> garantizan atomicidad, consistencia, aislamiento y durabilidad: una transferencia se hace completa o no se hace. Al repartir datos entre máquinas, ante un corte de red hay que elegir entre responder siempre o responder solo con datos consistentes (teorema <b>CAP</b>). Las bases <b>NoSQL</b> (clave-valor, documentos, columnas, grafos) exploran otros equilibrios; se comparan a fondo en B02-T06.</p>
<div data-info="tresv"></div>
<p><b>Big Data</b> no es un número fijo de gigabytes: es cuando volumen, velocidad o variedad superan lo que tus herramientas manejan bien. <b>Cuándo evitarlo:</b> si los datos caben en una máquina, un sistema distribuido añade costo y fallos. <b>Riesgos:</b> privacidad, datos sin gobierno, sesgo que no desaparece por tener más filas.</p>`,
historia: `<div data-info="lineaBD"></div>
<div class="tarjeta"><h4>Caso real: MapReduce en Google</h4><p><b>Problema:</b> procesar grandes volúmenes en clústeres de equipos comunes. <b>Método:</b> el programador escribe <i>map</i> y <i>reduce</i>; el sistema reparte y recupera fallos. <b>Resultado documentado:</b> los autores reportan cerca de mil trabajos diarios en sus clústeres al publicar. <b>Límite:</b> pensado para procesos por lotes, no para respuestas interactivas.</p></div>
<div class="aviso"><b>Caso de fallo: Google Flu Trends.</b> Estimaba gripe a partir de búsquedas y terminó sobreestimando. Lazer et al. (2014) señalan la «arrogancia del big data» (usarlo como sustituto de la medición tradicional) y los cambios del propio buscador. Más datos no corrigen una medición mala.</div>
<p class="nota">Fuentes: Codd, E. F. (1970). <i>Communications of the ACM, 13</i>(6), 377–387 (<a href="https://web.eecs.umich.edu/~michjc/eecs584/Papers/codd_1970.pdf" target="_blank" rel="noopener">texto</a>). Dean y Ghemawat (2004), OSDI (<a href="https://research.google/pubs/pub62/" target="_blank" rel="noopener">Google Research</a>). Lazer, D. et al. (2014). <i>Science, 343</i>, 1203–1205 (<a href="https://gking.harvard.edu/publication/the-parable-of-google-flu-traps-in-big-data-analysis/" target="_blank" rel="noopener">ficha</a>). La atribución de las «3 V» a Laney (2001) es habitual, pero no la verifiqué en su fuente.</p>`,
lab: {
  ficha: [["Objetivo", "Construir consultas y medir el efecto de un índice"], ["Dificultad y tiempo", "Media · 45 min"], ["Datasets", "clientes(cliente_id, ciudad, sector) · pedidos(pedido_id, cliente_id, mes, valor_miles en miles COP)"], ["Instalación", "Ninguna"], ["Resultado esperado", "Con índice la búsqueda por clave es mucho más rápida; el tiempo exacto depende de tu equipo"], ["Errores frecuentes", "Medir una sola vez y generalizar"]],
  html: `<p>Se generan 200 000 filas sintéticas en SQLite y se busca antes y después de crear un índice.</p>
    <p><b>Experimentos:</b> cambia N; busca por una columna sin índice; repite 3 veces. <b>Transferencia:</b> búsqueda de historias clínicas o de transacciones.</p>`,
  codigo: `import sqlite3, random, time

N = 200_000
random.seed(1)
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE eventos (usuario INTEGER, valor INTEGER)")
db.executemany("INSERT INTO eventos VALUES (?, ?)",
               ((random.randrange(50_000), random.randrange(100)) for _ in range(N)))

def medir():
    inicio = time.perf_counter()
    for u in range(200):
        db.execute("SELECT SUM(valor) FROM eventos WHERE usuario = ?", (u,)).fetchone()
    return time.perf_counter() - inicio

sin_indice = medir()
db.execute("CREATE INDEX ix_usuario ON eventos(usuario)")
con_indice = medir()
print(f"sin índice: {sin_indice:.3f} s")
print(f"con índice: {con_indice:.4f} s")
print(db.execute("EXPLAIN QUERY PLAN SELECT * FROM eventos WHERE usuario = 7").fetchall())
`,
  pregunta: "¿Qué mediste, qué cambió con el índice y qué costo crees que tiene?" },
ejercicios: [
["Claves y repetición", "conceptual", "baja", 10, "Educación", "Identificar claves", "Una hoja repite nombre y correo del estudiante en cada materia matriculada. Propón tablas y claves.", "Columnas: estudiante, correo, materia, nota", "Papel", "Cada hecho guardado una vez", "Esquema de tablas", "Claves primarias y foráneas marcadas", "Hay tres entidades o relaciones", "Usar el nombre como clave"],
["Archivo frente a base", "comparativo", "baja", 15, "Turismo", "Comparar alternativas", "Un hotel con dos recepcionistas registra reservas. Compara hoja de cálculo, base relacional y base de documentos.", "El caso descrito", "Papel", "Incluye concurrencia y costo", "Tabla comparativa", "Menciona la doble reserva", "¿Qué pasa si dos escriben a la vez?", "Elegir por moda"],
["Tu primera consulta", "práctico guiado", "media", 20, "Retail", "Filtrar, agrupar y ordenar", "Modifica el ejemplo 1 para mostrar ventas por sector solo de los meses 4 a 6.", "clientes y pedidos", "Editor SQL", "Usa WHERE antes de GROUP BY", "Consulta y resultado", "El total coincide con un SUM filtrado aparte", "BETWEEN 4 AND 6", "Filtrar con HAVING por una columna no agrupada"],
["Clientes sin compras", "práctico autónomo", "media", 25, "Seguros", "Detectar ausencias", "Lista todos los clientes con su número de pedidos en el mes 1, incluidos los de cero.", "clientes y pedidos", "Laboratorio SQL", "Deben aparecer los 6 clientes", "Consulta y explicación", "Seis filas y suma correcta", "La condición del mes puede ir en dos sitios y no dan lo mismo", "Convertir un LEFT JOIN en interno sin querer"],
["Arquitectura para una flota", "caso empresarial", "media-alta", 45, "Logística", "Estimar y decidir", "300 camiones envían posición cada 10 segundos. Estima el volumen anual y propone almacenamiento y retención.", "Supuestos que declares", "Python y papel", "Muestra los cálculos y las unidades", "Informe de una página", "Volumen, consultas esperadas, costo y privacidad", "Empieza por las preguntas que debe responder", "Elegir un clúster sin calcular"],
["Carga con control de calidad", "desafío integrador", "alta", 60, "Sector público", "Integrar Python y SQL", "Carga pedidos a SQLite con validaciones (cliente existente, valor positivo, sin duplicados) y reporta los rechazados. Inyecta 3 errores para probarlo.", "pedidos.csv alterado por ti", "Editor de Laboratorio", "No borrar filas en silencio", "Script, pruebas y reporte", "Los 3 errores aparecen en el reporte", "Usa una tabla de rechazos", "Validar después de agregar"]
],
mc: [
["¿Qué aportó principalmente el modelo relacional?", ["Separar la organización lógica de los datos de su almacenamiento físico", "Eliminar la necesidad de claves", "Entrenar modelos", "Comprimir video"]],
["Una clave foránea…", ["Cifra la tabla", "Referencia una fila de otra tabla", "Ordena las filas", "Siempre es única"]],
["En MapReduce, shuffle…", ["Borra duplicados", "Agrupa los pares por clave", "Entrena el modelo", "Crea índices"]],
["La «A» de ACID significa…", ["Análisis", "Atomicidad", "Acceso", "Automatización"]],
["Un conjunto de datos es «Big Data» cuando…", ["Supera 1 GB", "Tiene muchas columnas", "Sus características exceden lo que las herramientas actuales manejan bien", "Está en la nube"]]
],
abiertas: ["Explica con un ejemplo qué problema evita la normalización.", "¿Qué diferencia hay entre volumen, velocidad y variedad?", "¿Cuándo NO usarías un sistema distribuido?"],
criticas: ["«Tenemos millones de registros, así que la muestra es representativa». Analízalo.", "Una empresa guarda toda la ubicación de sus usuarios «por si sirve». ¿Qué riesgos ves y qué cambiarías?"],
infografias: {
  relacional: () => Graficos.fig("Dos tablas y una relación", "Un cliente puede tener muchos pedidos", `<div class="rejilla dos"><div class="tarjeta"><h4>clientes</h4>🔑 cliente_id<br>ciudad<br>sector</div><div class="tarjeta"><h4>pedidos</h4>🔑 pedido_id<br>🔗 cliente_id<br>mes · valor_miles</div></div><div class="flujo"><span>1 cliente</span><span>N pedidos</span></div>`),
  tresv: () => Graficos.fig("Las tres V", "Cuándo la herramienta habitual deja de alcanzar", `<div class="rejilla"><div class="tarjeta"><h4>Volumen</h4>Cuánto hay que guardar y recorrer</div><div class="tarjeta"><h4>Velocidad</h4>Con qué rapidez llega y debe responderse</div><div class="tarjeta"><h4>Variedad</h4>Tablas, texto, imágenes, sensores</div></div>`),
  lineaBD: () => Graficos.linea("De las tablas al clúster", "Hitos seleccionados", [
    ["1970", "Modelo relacional", "Codd propone organizar datos como relaciones.", "https://web.eecs.umich.edu/~michjc/eecs584/Papers/codd_1970.pdf", "Artículo"],
    ["2004", "MapReduce", "Dean y Ghemawat describen procesamiento distribuido en clústeres.", "https://research.google/pubs/pub62/", "Google Research"],
    ["2014", "Lección de Flu Trends", "Se documentan los límites de predecir con grandes volúmenes sin buena medición.", "https://gking.harvard.edu/publication/the-parable-of-google-flu-traps-in-big-data-analysis/", "Artículo"]])
}
});
