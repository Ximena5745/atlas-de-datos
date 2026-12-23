crearTema("B03-T06", {
proposito: "Entender las capas del stack moderno de datos y elegir herramientas por necesidades, no por moda.",
resultado: "Mapear un proceso en capas, escribir pruebas de datos y comparar alternativas con criterios ponderados.",
tiempo: "3–4 h en varias sesiones", nivel: "Intermedio", herramientas: "Editores Python y SQL integrados",
previos: "los roles de B03-T01 a T05.",
reto: { cita: "«Un proveedor nos propone doce herramientas. Somos tres personas.»", quien: "Jefa de planeación",
  html: `<p>No hay respuesta única. Primero hay que saber qué problema resuelve cada capa.</p>`,
  pregunta: "¿Qué preguntas harías antes de comprar algo?" },
ejemplos: [
  { titulo: "Básico: el stack mínimo completo", html: `
    <p><b>Problema:</b> de un archivo a un indicador. <b>Capas:</b> ingesta, almacenamiento, transformación y consumo, todas con pandas y SQLite.</p>
    <p><b>Lección:</b> las capas existen aunque sea un solo script.</p>`,
    codigo: `import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
pd.read_csv("ventas_bi.csv").to_sql("crudo_ventas", db, index=False)          # ingesta
db.execute("""CREATE VIEW ventas_mes AS                                        -- transformación
              SELECT substr(fecha,1,7) AS mes, SUM(ingreso) AS ingreso, SUM(ingreso-costo) AS margen
              FROM crudo_ventas GROUP BY mes""")
print(pd.read_sql_query("SELECT * FROM ventas_mes", db).to_string(index=False))  # consumo
` },
  { titulo: "Técnico: pruebas de datos como código", html: `
    <p><b>Problema:</b> saber si el dato sigue cumpliendo lo prometido. <b>Método:</b> consultas que deben devolver cero filas: únicos, no nulos, relaciones y rangos. Es el estilo de herramientas como dbt.</p>`,
    codigo: `import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
for n in ("ventas_bi", "tiendas"):
    pd.read_csv(n + ".csv").to_sql(n, db, index=False)

PRUEBAS = {
    "venta_id único": "SELECT venta_id FROM ventas_bi GROUP BY venta_id HAVING COUNT(*) > 1",
    "tienda existe": "SELECT 1 FROM ventas_bi v LEFT JOIN tiendas t USING (tienda_id) WHERE t.tienda_id IS NULL",
    "ingreso positivo": "SELECT 1 FROM ventas_bi WHERE ingreso <= 0",
    "costo menor que ingreso": "SELECT 1 FROM ventas_bi WHERE costo >= ingreso",
}
for nombre, sql in PRUEBAS.items():
    n = len(db.execute(sql).fetchall())
    print("OK " if n == 0 else "FALLA", nombre, f"({n} filas)")
` },
  { titulo: "Profesional multisectorial: matriz de decisión", html: `
    <p><b>Problema:</b> comparar alternativas sin dejarse llevar. <b>Sector:</b> cualquiera. <b>Método:</b> criterios con pesos y revisión de sensibilidad. Las puntuaciones son <b>inventadas</b> para el ejercicio.</p>
    <p><b>Límite:</b> la matriz ordena opiniones, no las vuelve evidencia.</p>`,
    codigo: `import numpy as np
import pandas as pd

pesos = pd.Series({"costo": 0.3, "facilidad": 0.3, "escala": 0.2, "seguridad": 0.2})
notas = pd.DataFrame({"hojas de cálculo": [5, 5, 1, 2], "base de datos + BI": [4, 3, 3, 4],
                      "plataforma completa": [1, 2, 5, 5]}, index=pesos.index)
print(notas.T.dot(pesos).sort_values(ascending=False).round(2))

rng = np.random.default_rng(0)
gana = pd.Series([notas.T.dot(rng.dirichlet(pesos * 20)).idxmax() for _ in range(2000)])
print("\\ncon pesos variados, gana:")
print((gana.value_counts() / 2000).round(2))
` }
],
fundamentos: `
<p>El <b>stack de datos</b> es el conjunto de herramientas que cubre el recorrido del dato. Las marcas cambian; las capas permanecen.</p>
<div data-info="stack"></div>
<p><b>Transversales:</b> orquestación, calidad, catálogo, seguridad, control de versiones y observabilidad.</p>
<p><b>Criterios de elección:</b> problema real, habilidades del equipo, costo total (licencia, operación, salida), integración, seguridad, residencia de datos y dependencia del proveedor.</p>
<p><b>Regla práctica:</b> empieza simple y añade una herramienta cuando puedas nombrar el dolor que quita.</p>
<p>Este tema no publica precios ni comparativas de mercado: cambian rápido y deben consultarse en la fuente oficial al decidir.</p>`,
historia: `<div data-info="lineaST2"></div>
<div class="tarjeta"><h4>Caso: la incidencia de los casos de COVID-19 en Inglaterra (2020)</h4><p>Miles de resultados positivos quedaron fuera del conteo diario; los reportes atribuyeron la causa al límite de filas de un formato antiguo de hoja de cálculo usado en el proceso de carga. <b>Lección:</b> una herramienta fuera de su alcance falla en silencio.</p></div>
<p class="nota">Caso de consulta; no lo verifiqué en esta sesión.</p>`,
lab: {
  ficha: [["Objetivo", "Construir un mini proceso con capas, pruebas y bloqueo de publicación"], ["Dificultad y tiempo", "Media · 45 min"], ["Datasets", "ventas_bi.csv. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "Con un dato malo, no se publica"], ["Errores frecuentes", "Probar después de publicar"]],
  html: `<p><b>Experimentos:</b> cambia a <code>sembrar_error = True</code>; añade una prueba de volumen mínimo. <b>Transferencia:</b> reporte de calificaciones.</p>`,
  codigo: `import pandas as pd

sembrar_error = False

def ingerir():
    d = pd.read_csv("ventas_bi.csv")
    if sembrar_error:
        d.loc[0, "ingreso"] = -1
    return d

def probar(d):
    return [n for n, ok in {"id único": d.venta_id.is_unique, "ingreso > 0": (d.ingreso > 0).all(),
                            "sin nulos": d.notna().all().all()}.items() if not ok]

def transformar(d):
    return d.assign(mes=d.fecha.str[:7]).groupby("mes")[["ingreso", "costo"]].sum()

datos = ingerir()
fallas = probar(datos)
if fallas:
    print("NO se publica. Fallaron:", fallas)
else:
    print(transformar(datos))
`, pregunta: "¿Qué pasaría si las pruebas fueran después de publicar? ¿A quién avisarías?" },
ejercicios: [
["Ubica las herramientas", "conceptual", "baja", 15, "Tecnología", "Reconocer capas", "Ubica por capa: PostgreSQL, Airflow, Power BI, dbt, Git, Kafka.", "La lista", "Documentación oficial", "Cita dónde lo confirmaste", "Tabla", "Capas correctas con fuente", "¿Qué hace, no cómo se anuncia?", "Creer en una sola capa por herramienta"],
["Gestionado o propio", "comparativo", "media", 20, "Salud", "Comparar operación", "Compara un servicio en la nube con uno instalado, para datos clínicos.", "El caso", "Libre", "Incluye normativa y salida", "Comparación", "Trade-offs en ambos sentidos", "¿Quién opera de noche?", "Comparar solo licencia"],
["Prueba de frescura", "práctico guiado", "media", 20, "Logística", "Extender pruebas", "Añade una prueba que falle si la venta más reciente tiene más de N días respecto a una fecha dada.", "ventas_bi", "Editor", "La fecha de referencia es parámetro", "Código", "Falla y pasa según N", "Compara fechas, no texto suelto", "Usar la fecha de hoy fija en la prueba"],
["Stack para un equipo pequeño", "práctico autónomo", "media-alta", 40, "Educación", "Diseñar mínimo", "Propón un stack para tres personas y justifica cada pieza.", "Supuestos declarados", "Libre", "Máximo cinco herramientas", "Diagrama", "Cada una con el dolor que quita", "Reutiliza lo que ya saben", "Copiar el stack de una gran empresa"],
["Matriz con evidencia", "caso empresarial", "alta", 60, "Finanzas", "Evaluar proveedores", "Evalúa dos opciones reales con una prueba pequeña y documentación oficial.", "Fuentes fechadas", "Libre", "Sin inventar precios", "Matriz e informe", "Cada nota con evidencia", "Haz una prueba de una tarde", "Puntuar por reputación"],
["Proyecto versionado", "desafío integrador", "alta", 75, "Investigación", "Aplicar prácticas", "Pon el laboratorio en un repositorio con README, dependencias y pruebas que corran en un paso.", "El laboratorio", "Git y Python", "Sin secretos en el repositorio", "Repositorio", "Otra persona lo reproduce", "Prueba clonando en otra carpeta", "Subir credenciales"]
],
mc: [
["La capa de transformación…", ["Visualiza", "Convierte datos crudos en modelos utilizables", "Captura sensores", "Gestiona usuarios"]],
["Una prueba de datos típica es que la clave sea…", ["Larga", "Aleatoria", "Única y no nula", "Numérica siempre"]],
["Antes de adoptar una herramienta conviene…", ["Nombrar el problema que resuelve", "Ver cuál es más popular", "Comprar la más completa", "Cambiar todo a la vez"]],
["El control de versiones sirve para…", ["Comprimir datos", "Ejecutar consultas", "Cifrar discos", "Rastrear cambios y volver atrás"]],
["El costo total incluye…", ["Solo la licencia", "Operación, aprendizaje y salida", "Solo el hardware", "Nada si es abierto"]]
],
abiertas: ["¿Por qué conviene pensar en capas antes que en marcas?", "Da un ejemplo de dependencia de proveedor y cómo limitarla.", "¿Qué prueba añadirías primero a un reporte que ya existe en tu trabajo?"],
criticas: ["«Las hojas de cálculo no son herramientas serias». Analízalo.", "Se quiere subir datos personales a un servicio gratuito de IA para ahorrar. ¿Qué revisarías?"],
infografias: {
  stack: () => Graficos.fig("Capas del stack de datos", "Con ejemplos, no recomendaciones", `<div class="scroll"><table><tr><th>Capa</th><th>Hace</th><th>Ejemplos</th></tr><tr><td>Ingesta</td><td>Traer datos</td><td>Scripts, conectores, Kafka</td></tr><tr><td>Almacenamiento</td><td>Guardar</td><td>PostgreSQL, almacén en la nube, Parquet</td></tr><tr><td>Transformación</td><td>Modelar y probar</td><td>SQL, dbt, pandas, Spark</td></tr><tr><td>Consumo</td><td>Decidir</td><td>Power BI, notebooks, API</td></tr><tr><td>Transversal</td><td>Coordinar y cuidar</td><td>Git, orquestador, catálogo</td></tr></table></div>`),
  lineaST2: () => Graficos.linea("Evolución del stack", "Hitos de referencia", [["2005", "Git", "Control de versiones distribuido."], ["2010s", "Almacenes en la nube", "Separan cómputo y almacenamiento."], ["2014", "Airflow", "Orquestación como código."], ["2016+", "Transformación versionada", "SQL con pruebas, estilo dbt."]])
}
});
