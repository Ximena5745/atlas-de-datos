crearTema("B02-T06", {
proposito: "Comparar el modelo relacional con los modelos NoSQL y elegir según las consultas, la consistencia y la escala que se necesitan.",
resultado: "Escribir consultas SQL con agregación y ventanas, modelar lo mismo como documentos y justificar la elección.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editores SQL y Python integrados",
previos: "tablas, claves y JOIN (B01-T03).",
reto: { cita: "«Nos dicen que migremos todo a NoSQL porque es más moderno. ¿Qué hacemos?»", quien: "Director de tecnología",
  html: `<p>Usa los datos <b>sintéticos</b> de clientes y pedidos de B01-T03.</p>`,
  pregunta: "Antes de responder, ¿qué tres preguntas harías sobre cómo se usan los datos?" },
ejemplos: [
  { titulo: "Básico: ranking con funciones de ventana", html: `
    <p><b>Problema:</b> el pedido más grande de cada cliente. <b>Método:</b> numerar dentro de cada grupo sin perder las filas. <b>Sector:</b> comercio.</p>
    <p><b>Validación:</b> una fila por cliente con pedidos. <b>Alternativa:</b> una subconsulta con MAX, que no desempata.</p>`,
    lenguaje: "sql", codigo: `WITH ordenados AS (
  SELECT cliente_id, pedido_id, valor_miles,
         ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY valor_miles DESC) AS puesto
  FROM pedidos
)
SELECT c.ciudad, o.cliente_id, o.pedido_id, o.valor_miles
FROM ordenados o JOIN clientes c USING (cliente_id)
WHERE puesto = 1
ORDER BY o.valor_miles DESC;
` },
  { titulo: "Técnico: transacciones que no dejan el trabajo a medias", html: `
    <p><b>Problema:</b> transferir inventario entre bodegas. <b>Método:</b> dos actualizaciones dentro de una transacción con una restricción de no negativos.</p>
    <p><b>Resultado:</b> si la segunda operación viola la regla, la primera se revierte. <b>Límite:</b> esto es en una sola base; entre varios sistemas es mucho más difícil.</p>`,
    codigo: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE stock (bodega TEXT PRIMARY KEY, unidades INTEGER CHECK (unidades >= 0))")
db.executemany("INSERT INTO stock VALUES (?, ?)", [("A", 10), ("B", 5)])
db.commit()

def mover(origen, destino, n):
    try:
        with db:                      # confirma todo o revierte todo
            db.execute("UPDATE stock SET unidades = unidades + ? WHERE bodega = ?", (n, destino))
            db.execute("UPDATE stock SET unidades = unidades - ? WHERE bodega = ?", (n, origen))
        print("hecho")
    except sqlite3.IntegrityError as e:
        print("revertido:", e)

mover("A", "B", 4); mover("A", "B", 40)
print(db.execute("SELECT * FROM stock").fetchall())
` },
  { titulo: "Profesional multisectorial: la misma información en cuatro modelos", html: `
    <p><b>Problema:</b> una red social de pacientes, productos o equipos. <b>Sector:</b> salud, retail o industria. <b>Método:</b> representar datos como clave-valor, documento, columnas y grafo, con estructuras de Python.</p>
    <p><b>Interpretación:</b> cada modelo hace barata una consulta distinta. <b>Límite:</b> son simulaciones; no muestran distribución ni concurrencia.</p>`,
    codigo: `clave_valor = {"sesion:42": "usuario=7;carrito=3"}
documento = {"_id": 7, "nombre": "Cliente A", "pedidos": [{"id": 1, "total": 72000}, {"id": 2, "total": 15000}]}
columnas = {"sensor1": {"2025-01-01": 20.5, "2025-01-02": 21.0}}
grafo = {"ana": ["luis", "eva"], "luis": ["sara"], "eva": ["sara", "juan"], "sara": [], "juan": []}

print("sesión:", clave_valor["sesion:42"])
print("total del cliente:", sum(p["total"] for p in documento["pedidos"]))
print("lectura del sensor:", columnas["sensor1"]["2025-01-02"])

amigos = set(grafo["ana"])
sugeridos = {a for x in amigos for a in grafo[x]} - amigos - {"ana"}
print("sugerencias para ana:", sorted(sugeridos))
` }
],
fundamentos: `
<p>Una base <b>relacional</b> organiza tablas con esquema, claves y restricciones, y consulta con SQL. <b>NoSQL</b> agrupa familias distintas: clave-valor, documentos, columnas anchas y grafos. No son «sin esquema»: el esquema vive en la aplicación.</p>
<div data-info="nosql"></div>
<p><b>Normalizar</b> evita contradicciones; <b>desnormalizar</b> acelera lecturas a costa de duplicar.</p>
<p><b>CAP:</b> cuando hay una partición de red, un sistema distribuido debe priorizar consistencia o disponibilidad. Sin partición no obliga a renunciar a ninguna, y muchos sistemas permiten ajustar el equilibrio.</p>
<p><b>Cómo elegir:</b> empieza por las consultas, las reglas de integridad, el volumen y el equipo que lo mantendrá. Una relacional bien diseñada cubre la mayoría de los casos; varias bases añaden costo de operación.</p>`,
historia: `<div data-info="lineaDB"></div>
<div class="tarjeta"><h4>Caso real: Dynamo en Amazon</h4><p><b>Problema:</b> servicios que debían seguir aceptando escrituras aun con fallos. <b>Solución:</b> almacén clave-valor altamente disponible que, en ciertos escenarios de fallo, sacrifica consistencia y resuelve las versiones después (DeCandia et al., 2007). <b>Lección:</b> la elección respondió a un requisito concreto de negocio, no a una moda.</p></div>
<p class="nota">Fuentes: DeCandia, G. et al. (2007). Dynamo: Amazon's highly available key-value store. SOSP (<a href="https://doi.org/10.1145/1294261.1294281" target="_blank" rel="noopener">DOI</a>). Codd (1970). Las demás fechas son de consulta y no las verifiqué en esta sesión.</p>`,
lab: {
  ficha: [["Objetivo", "Comparar la misma información como tablas y como documentos"], ["Dificultad y tiempo", "Media-alta · 60 min"], ["Datasets", "clientes.csv y pedidos.csv (B01-T03), sintéticos"], ["Instalación", "Ninguna"], ["Resultado esperado", "Leer un cliente es directo en documentos; sumar por mes obliga a recorrer todo"], ["Errores frecuentes", "Duplicar datos del cliente en cada pedido y actualizar solo uno"]],
  html: `<p><b>Experimentos:</b> cambia la ciudad de un cliente en ambos modelos; busca el total del mes 3. <b>Transferencia:</b> historia de un equipo industrial.</p>`,
  codigo: `import csv, json
from collections import defaultdict

clientes = list(csv.DictReader(open("clientes.csv", encoding="utf-8")))
pedidos = list(csv.DictReader(open("pedidos.csv", encoding="utf-8")))

docs = {c["cliente_id"]: {**c, "pedidos": []} for c in clientes}
for p in pedidos:
    docs[p["cliente_id"]]["pedidos"].append({"id": int(p["pedido_id"]), "mes": int(p["mes"]), "valor": int(p["valor_miles"])})

print(json.dumps(docs["1"], ensure_ascii=False)[:250], "...")
print("total cliente 1 (un documento):", sum(p["valor"] for p in docs["1"]["pedidos"]))

por_mes = defaultdict(int)
for d in docs.values():                       # hay que abrir todos los documentos
    for p in d["pedidos"]:
        por_mes[p["mes"]] += p["valor"]
print("por mes:", dict(sorted(por_mes.items())))
print("documentos recorridos:", len(docs))
`, pregunta: "¿Para qué consulta conviene cada modelo? ¿Qué pasa al cambiar la ciudad?" },
ejercicios: [
["Cuatro familias", "conceptual", "baja", 10, "Tecnología", "Reconocer modelos", "Asigna modelo a: caché de sesiones, catálogo variable, red de fraude, lecturas de sensores.", "Los cuatro casos", "Papel", "Justifica por la consulta", "Tabla", "Cada uno con su consulta típica", "¿Cómo se busca?", "Elegir por popularidad"],
["Normalizado o embebido", "comparativo", "media", 20, "Educación", "Comparar diseños", "Para cursos y estudiantes, compara ambos diseños con actualización y lectura.", "El caso", "Papel", "Muestra un ejemplo de cada uno", "Comparación", "Señala anomalías de actualización", "¿Cuántas copias del nombre?", "Embeber relaciones muchos a muchos sin pensar"],
["Acumulado mensual", "práctico guiado", "media", 25, "Comercio", "Usar ventanas", "Calcula por mes las ventas y su acumulado.", "pedidos", "Editor SQL", "Usa SUM() OVER", "Consulta", "El último acumulado es el total", "Agrupa primero en una subconsulta", "Sumar sin ordenar la ventana"],
["Modela en grafo", "práctico autónomo", "media-alta", 40, "Banca", "Detectar relaciones", "Representa cuentas y transferencias y encuentra ciclos de tres pasos.", "Inventados por ti", "Python", "Sin librerías de grafos", "Código y prueba", "Detecta el ciclo sembrado", "Recorre vecinos de vecinos", "Contar el mismo ciclo tres veces"],
["Plan de arquitectura", "caso empresarial", "media-alta", 60, "Salud", "Decidir con criterios", "Una red de clínicas quiere guardar citas, historias y monitores. Propón almacenamiento con criterios y riesgos.", "Supuestos declarados", "Libre", "Justifica cada base adicional", "Documento de dos páginas", "Incluye consistencia, respaldo y privacidad", "Empieza con una y justifica más", "Proponer cinco bases sin equipo"],
["Migración verificada", "desafío integrador", "alta", 75, "Logística", "Migrar y reconciliar", "Migra las tablas a documentos y de vuelta, comprobando que no se pierde ni duplica nada.", "clientes y pedidos", "Python y SQL", "Verificaciones automáticas", "Código y reporte", "Conteos y sumas iguales", "Compara conjuntos de claves", "Comparar solo totales"]
],
mc: [
["En una base de documentos, los pedidos de un cliente suelen…", ["Ir siempre en otra base", "Poder ir dentro del documento", "Prohibirse", "Ser columnas fijas"]],
["ROW_NUMBER() OVER (PARTITION BY x …)…", ["Numera filas dentro de cada grupo de x", "Elimina duplicados", "Agrupa y colapsa filas", "Crea un índice"]],
["Para «amigos de mis amigos» el modelo natural es…", ["Clave-valor", "CSV", "Grafo", "Columnar"]],
["Ante una partición de red, CAP obliga a priorizar entre…", ["Costo y velocidad", "SQL y JSON", "Lectura y escritura", "Consistencia y disponibilidad"]],
["«NoSQL no tiene esquema» es…", ["Siempre cierto", "Impreciso: el esquema suele quedar en la aplicación", "La definición oficial", "Cierto para SQL"]]
],
abiertas: ["¿Qué garantiza una transacción y por qué importa al mover inventario?", "Da un caso donde desnormalizar sea razonable y di cómo controlarías las copias.", "¿Qué preguntas harías antes de elegir una base de datos?"],
criticas: ["«NoSQL escala y SQL no». Analízalo.", "Una empresa usa cuatro bases distintas con un equipo de dos personas. ¿Qué riesgos ves?"],
infografias: {
  nosql: () => Graficos.fig("Modelos de datos", "Cada uno abarata una forma de preguntar", `<div class="rejilla"><div class="tarjeta" style="border-top:4px solid var(--b1)"><h4>Relacional</h4>Cruces y reglas</div><div class="tarjeta" style="border-top:4px solid var(--b2)"><h4>Clave-valor</h4>Buscar por una clave</div><div class="tarjeta" style="border-top:4px solid var(--b3)"><h4>Documento</h4>Leer un objeto completo</div><div class="tarjeta" style="border-top:4px solid var(--b4)"><h4>Columnas anchas</h4>Muchísimas escrituras</div><div class="tarjeta" style="border-top:4px solid var(--b5)"><h4>Grafo</h4>Recorrer relaciones</div></div>`),
  lineaDB: () => Graficos.linea("De las tablas a varios modelos", "Hitos de referencia", [["1970", "Modelo relacional", "Codd."], ["1970s", "SQL", "Lenguaje nacido en IBM."], ["2007", "Dynamo", "Almacén clave-valor de alta disponibilidad.", "https://doi.org/10.1145/1294261.1294281", "Artículo"], ["2009", "Auge de NoSQL", "El término se populariza."]])
}
});
