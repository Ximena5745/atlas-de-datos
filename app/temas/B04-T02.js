crearTema("B04-T02", {
proposito: "Obtener los datos que responden el problema, sabiendo de dónde vienen, qué falta y a quién no representan.",
resultado: "Unir tres fuentes con control de cobertura y declarar los sesgos de recolección.",
tiempo: "4 h en varias sesiones", nivel: "Intermedio", herramientas: "Editores Python y SQL integrados",
previos: "Ficha del problema (B04-T01), uniones SQL (B02-T06).",
reto: { cita: "«La encuesta dice que casi todos viven cerca. La distancia no influye.»", quien: "Coordinación de agenda (escenario ficticio)",
  html: `<p>Fuentes <b>sintéticas</b>: <b>agenda.csv</b>, <b>recordatorios.csv</b> y <b>encuesta_transporte.csv</b>. La encuesta se entrega en la sala de la clínica.</p>`,
  pregunta: "¿Quiénes pueden faltar en una encuesta que se entrega en la sala?" },
ejemplos: [
  { titulo: "Básico: inventario de fuentes", html: `
    <p><b>Problema:</b> saber qué hay antes de unir. <b>Método:</b> para cada fuente, filas, llave, duplicados y columnas.</p>`,
    codigo: `import pandas as pd

for archivo, llave in [("agenda.csv", "cita_id"), ("recordatorios.csv", "cita_id"), ("encuesta_transporte.csv", "paciente_id")]:
    d = pd.read_csv(archivo)
    print(f"{archivo:26} filas={len(d):4}  llaves únicas={d[llave].nunique():4}  repetidas={d[llave].duplicated().sum():3}  columnas={list(d.columns)}")
` },
  { titulo: "Técnico: medir la cobertura con SQL", lenguaje: "sql", html: `
    <p><b>Método:</b> <code>LEFT JOIN</code> desde la agenda, eliminando antes los repetidos. Si no hay registro de recordatorio, es <b>desconocido</b>, no «no enviado».</p>
    <p><b>Validación:</b> la suma de citas por sede debe igualar la agenda.</p>`,
    codigo: `WITH rec AS (SELECT DISTINCT cita_id, enviado FROM recordatorios)
SELECT a.sede,
       COUNT(*) AS citas,
       COUNT(r.cita_id) AS con_registro,
       ROUND(1.0 * COUNT(r.cita_id) / COUNT(*), 2) AS cobertura
FROM agenda a
LEFT JOIN rec r ON r.cita_id = a.cita_id
GROUP BY a.sede
ORDER BY cobertura;
` },
  { titulo: "Profesional multisectorial: leer una API por páginas", html: `
    <p><b>Sector:</b> comercio electrónico. <b>Método:</b> pedir por páginas, reintentar fallos pasajeros con un límite y conciliar el total. La API está <b>simulada</b>; no hay llamadas de red.</p>
    <p><b>Límite:</b> una API real exige autenticación, respetar cuotas y términos de uso.</p>`,
    codigo: `datos = [{"pedido": i} for i in range(1, 24)]
fallos = {2: 1}                         # la página 2 falla una vez

def pedir(pagina, tam=10):
    if fallos.get(pagina, 0) > 0:
        fallos[pagina] -= 1
        raise TimeoutError("sin respuesta")
    ini = (pagina - 1) * tam
    return {"total": len(datos), "items": datos[ini:ini + tam]}

recibidos, pagina, total = [], 1, None
while total is None or len(recibidos) < total:
    for intento in range(1, 4):
        try:
            r = pedir(pagina); break
        except TimeoutError as e:
            print(f"página {pagina}, intento {intento}: {e}")
    else:
        raise SystemExit("se agotaron los reintentos")
    if not r["items"]:
        break
    recibidos += r["items"]; total = r["total"]; pagina += 1

print(len(recibidos), "de", total, "- únicos:", len({x["pedido"] for x in recibidos}))
` }
],
fundamentos: `
<p>Las fuentes pueden ser <b>primarias</b> (las generas tú) o <b>secundarias</b>; sistemas, archivos, API, sensores, encuestas o datos abiertos.</p>
<div data-info="c4_fuentes"></div>
<p>Antes de recoger pregunta: finalidad, permiso o base legal, datos personales mínimos, licencia, frecuencia, llave de unión y <b>momento en que se conoce cada dato</b>.</p>
<p><b>Sesgos:</b> de cobertura (una sede no registra), de selección o no respuesta (quien falta no contesta) y de medición (cada quien anota distinto). Más filas no corrigen un sesgo.</p>
<p>Registra la <b>procedencia</b>: fuente, fecha de extracción, consulta usada y responsable.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: Literary Digest (1936)</h4><p>La revista recogió más de dos millones de respuestas y anunció el triunfo de Landon; ganó Roosevelt por amplio margen. Análisis posteriores señalan sesgo en la lista de contactados y, sobre todo, en quiénes respondieron. <b>Lección:</b> el tamaño no compensa una recolección sesgada.</p></div>
<p class="nota">Fuente: Squire, P. (1988), «Why the 1936 Literary Digest poll failed», Public Opinion Quarterly 52(1); ver también Lusinchi (2012), <a href="https://www.cambridge.org/core/journals/social-science-history/article/president-landon-and-the-1936-literary-digest-poll/E360C38884D77AA8D71555E7AB6B822C" target="_blank" rel="noopener">Social Science History</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Unir las tres fuentes y medir a quién representa la encuesta"], ["Dificultad y tiempo", "Media · 60 min"], ["Dataset", "agenda.csv, recordatorios.csv, encuesta_transporte.csv. Sintéticos"], ["Instalación", "Ninguna"], ["Resultado esperado", "Una fila por cita y tasas de respuesta muy distintas entre quienes asistieron y quienes no"], ["Errores frecuentes", "Duplicar citas al unir; rellenar con cero lo desconocido"]],
  html: `<p><b>Experimentos:</b> quita <code>validate</code> y el <code>drop_duplicates</code>; rellena el recordatorio con 0 y compara. <b>Transferencia:</b> encuesta de satisfacción.</p>`,
  codigo: `import pandas as pd

a = pd.read_csv("agenda.csv")
r = pd.read_csv("recordatorios.csv").drop_duplicates()
e = pd.read_csv("encuesta_transporte.csv")

t = a.merge(r, on="cita_id", how="left", validate="one_to_one").merge(e, on="paciente_id", how="left", validate="many_to_one")
assert len(t) == len(a)

print("recordatorio desconocido:", t.enviado.isna().sum(), "de", len(t))
resp = t.distancia_km.notna()
print("\\nproporción con encuesta según asistencia:")
print(resp.groupby(t.no_asistio).mean().round(3).rename({0: "asistió", 1: "no asistió"}))
`, pregunta: "¿Puedes usar la distancia de la encuesta para predecir inasistencia? Propón otra forma de obtenerla." },
ejercicios: [
["Tipos de sesgo", "conceptual", "baja", 10, "Turismo", "Reconocer sesgos", "Identifica el sesgo: reseñas solo de clientes molestos; sensor que solo registra de día; dos agentes que anotan distinto.", "Los tres casos", "Papel", "Un sesgo principal por caso", "Tabla", "Incluye cómo mitigarlo", "¿Quién queda fuera?", "Creer que se arregla con más datos"],
["Primaria o secundaria", "comparativo", "media", 15, "Agricultura", "Elegir fuente", "Compara instalar sensores con usar datos meteorológicos abiertos.", "El caso", "Papel", "Costo, cobertura y licencia", "Comparación", "Menciona la resolución geográfica", "¿Mide tu finca o la región?", "Asumir que lo abierto es gratis de usar sin condiciones"],
["Cobertura por especialidad", "práctico guiado", "media", 20, "Salud", "Medir faltantes", "Modifica la consulta SQL para agrupar por especialidad.", "agenda y recordatorios", "Editor SQL", "Sin duplicar citas", "Consulta", "La suma es igual a la agenda", "Cambia la columna agrupada", "Usar INNER JOIN"],
["Bitácora de extracción", "práctico autónomo", "media-alta", 35, "Finanzas", "Documentar procedencia", "Genera por fuente: nombre, filas, fecha de lectura y huella del contenido.", "Los tres archivos", "Python (hashlib)", "Automática", "Tabla", "Cambia la huella si cambia el archivo", "sha256 del contenido", "Anotar a mano"],
["Plan de recolección", "caso empresarial", "alta", 60, "Logística", "Diseñar", "Se quiere explicar entregas tardías y no se registra la hora real. Diseña qué recoger, cómo y con qué permisos.", "Supuestos declarados", "Libre", "Mínimos datos personales", "Plan", "Define llave, frecuencia y control de calidad", "¿Quién escribe el dato y cuándo?", "Pedir todo «por si acaso»"],
["Dataset público con ficha", "desafío integrador", "alta", 90, "Sector público", "Recoger y documentar", "Toma un dataset de un portal oficial, documenta licencia, diccionario, cobertura, sesgos y fecha, y cárgalo.", "Fuente real citada", "Python", "Verificar licencia", "Ficha y código", "Otra persona puede repetir la descarga", "Lee la metadata del portal", "No citar la versión"]
],
mc: [
["La falta de registro de un recordatorio significa…", ["Que no se envió", "Que no se sabe", "Que el paciente asistió", "Un error de tipo"]],
["El sesgo de no respuesta ocurre cuando…", ["Hay pocas columnas", "La API es lenta", "Quienes responden difieren de quienes no", "Hay duplicados"]],
["Al paginar una API conviene…", ["Reintentar sin límite", "Ignorar el total", "Descargar a mano", "Limitar reintentos y conciliar el total"]],
["La procedencia registra…", ["De dónde y cuándo salió el dato", "El color del gráfico", "La métrica del modelo", "El número de usuarios"]],
["Sobre datos personales, lo recomendable es…", ["Recoger todo", "Recoger solo lo necesario para la finalidad", "Publicarlos anonimizando solo el nombre", "Guardarlos sin plazo"]]
],
abiertas: ["¿Por qué importa saber en qué momento se conoce cada dato?", "Explica una diferencia entre sesgo de cobertura y de no respuesta.", "¿Qué harías con una fuente sin llave común?"],
criticas: ["«Tenemos un millón de registros, así que la muestra es representativa». Analízalo.", "Se propone extraer datos de redes sociales de los pacientes. ¿Qué objeciones hay?"],
infografias: {
  c4_fuentes: () => Graficos.fig("Antes de recoger", "Cuatro controles por fuente", `<div class="flujo"><span>¿Para qué?</span><span>¿Con qué permiso?</span><span>¿Quién queda fuera?</span><span>¿Cómo se une?</span></div>`)
}
});
