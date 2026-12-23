crearTema("B03-T03", {
proposito: "Vivir el trabajo de Data Engineer: mover datos de forma confiable, repetible y observable.",
resultado: "Construir una carga idempotente con validación, cuarentena y reconciliación.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editores Python y SQL integrados",
previos: "SQL y transacciones (B02-T06), reglas de calidad (B02-P).",
reto: { cita: "«El reporte de hoy duplicó las ventas. Alguien volvió a correr el proceso.»", quien: "Analista, 8 de la mañana",
  html: `<p>Datos <b>sintéticos</b>: <b>eventos.csv</b> llega en lotes, con repetidos, errores y un evento atrasado.</p>`,
  pregunta: "¿Qué debe cumplir un proceso para poder repetirse sin daño?" },
ejemplos: [
  { titulo: "Básico: carga que se puede repetir", html: `
    <p><b>Problema:</b> evitar duplicados. <b>Método:</b> clave primaria en el destino y <i>upsert</i>. Se llama <b>idempotencia</b>: ejecutar una o tres veces deja el mismo estado.</p>
    <p><b>Límite:</b> requiere un identificador estable del evento. <b>Alternativa:</b> reemplazar la partición completa.</p>`,
    codigo: `import sqlite3
import pandas as pd

lote = pd.read_csv("eventos.csv").query("lote == 1").dropna()
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE ingenua (evento_id TEXT, monto INT)")
db.execute("CREATE TABLE segura (evento_id TEXT PRIMARY KEY, monto INT)")

for corrida in (1, 2, 3):
    filas = [(e.evento_id, int(e.monto)) for e in lote.itertuples()]
    db.executemany("INSERT INTO ingenua VALUES (?, ?)", filas)
    db.executemany("INSERT INTO segura VALUES (?, ?) ON CONFLICT(evento_id) DO UPDATE SET monto = excluded.monto", filas)
    print("corrida", corrida,
          " ingenua:", db.execute("SELECT COUNT(*) FROM ingenua").fetchone()[0],
          " segura:", db.execute("SELECT COUNT(*) FROM segura").fetchone()[0])
` },
  { titulo: "Técnico: capas crudo, limpio y agregado", html: `
    <p><b>Método:</b> guardar lo recibido sin tocar, validar hacia una capa limpia, enviar lo inválido a cuarentena y reconciliar conteos.</p>
    <p><b>Validación:</b> recibidas = limpias + rechazadas + repetidas. <b>Ventaja:</b> si una regla estaba mal, se reprocesa desde lo crudo.</p>`,
    codigo: `import pandas as pd

crudo = pd.read_csv("eventos.csv", dtype="string")
ts = pd.to_datetime(crudo.ocurrido, errors="coerce", format="ISO8601")
monto = pd.to_numeric(crudo.monto, errors="coerce")
malo = ts.isna() | crudo.cliente_id.isna() | ~(monto > 0).fillna(False)

cuarentena = crudo[malo]
validas = crudo[~malo].assign(ocurrido=ts[~malo], monto=monto[~malo].astype(int))
limpio = validas.drop_duplicates(subset="evento_id", keep="last")
repetidas = len(validas) - len(limpio)

print(cuarentena.to_string(index=False))
print(f"\\nrecibidas {len(crudo)} = limpias {len(limpio)} + rechazadas {malo.sum()} + repetidas {repetidas}")
assert len(crudo) == len(limpio) + malo.sum() + repetidas
print(limpio.assign(dia=limpio.ocurrido.dt.date).groupby(["dia", "tipo"]).monto.sum())
` },
  { titulo: "Profesional multisectorial: orquestar con dependencias", html: `
    <p><b>Problema:</b> ejecutar tareas en orden y reintentar fallos pasajeros. <b>Sector:</b> logística (transferible a cualquier proceso nocturno). <b>Método:</b> un grafo acíclico de tareas.</p>
    <p><b>Límite:</b> una herramienta real (Airflow, Dagster, Prefect) añade programación, historial y alertas. Reintentar solo es seguro si la tarea es idempotente.</p>`,
    codigo: `from graphlib import TopologicalSorter

dag = {"limpiar": {"extraer_pedidos", "extraer_gps"}, "cruzar": {"limpiar"},
       "indicadores": {"cruzar"}, "publicar": {"indicadores"}}
fallos = {"extraer_gps": 2}          # falla dos veces y luego funciona

for tarea in TopologicalSorter(dag).static_order():
    for intento in range(1, 4):
        if fallos.get(tarea, 0) >= intento:
            print(f"{tarea}: intento {intento} falló")
            continue
        print(f"{tarea}: ok (intento {intento})")
        break
    else:
        print(tarea, "agotó reintentos: se detiene"); break
` }
],
fundamentos: `
<p>El <b>Data Engineer</b> construye y opera los flujos que llevan datos desde las fuentes hasta quien los usa, con calidad, seguridad y costo controlados.</p>
<div data-info="capas"></div>
<p><b>ETL</b> transforma antes de cargar; <b>ELT</b> carga y transforma en el destino. <b>Lotes</b> procesan cada cierto tiempo; <b>streaming</b>, al llegar.</p>
<p>Distingue <b>cuándo ocurrió</b> el evento de <b>cuándo llegó</b>: los atrasados obligan a recalcular días ya publicados.</p>
<p><b>Propiedades buscadas:</b> idempotencia, reproducibilidad, trazabilidad (linaje), observabilidad y mínimo privilegio. Las credenciales nunca van en el código.</p>`,
historia: `<div data-info="lineaDE"></div>
<div class="tarjeta"><h4>Caso documentado: Knight Capital (2012)</h4><p>Un error ligado al despliegue de software envió millones de órdenes al mercado en unos 45 minutos y causó pérdidas de más de 460 millones de dólares, según la orden de la SEC; la entidad señaló controles insuficientes de despliegue y pruebas, y avisos automáticos que no se atendieron. <b>Lección:</b> operar es parte de construir.</p></div>
<p class="nota">Fuente: U.S. Securities and Exchange Commission (2013), <a href="https://www.sec.gov/news/press-release/2013-222" target="_blank" rel="noopener">comunicado 2013-222</a>. Es un caso de software financiero, usado aquí por sus lecciones de operación.</p>`,
lab: {
  ficha: [["Objetivo", "Cargar lote a lote, con estado persistente, y manejar el evento atrasado"], ["Dificultad y tiempo", "Media-alta · 60 min"], ["Dataset", "eventos.csv: evento_id, cliente_id, tipo, ocurrido, monto, lote. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "Repetir un lote no cambia los totales; el atrasado cambia un día ya calculado"], ["Errores frecuentes", "Sumar de nuevo en vez de recalcular"]],
  html: `<p><b>Experimentos:</b> ejecuta dos veces el mismo lote; quita la clave primaria; registra los rechazados en una tabla. <b>Transferencia:</b> lecturas de sensores.</p>`,
  codigo: `import sqlite3
import pandas as pd

crudo = pd.read_csv("eventos.csv").dropna(subset=["cliente_id"])
crudo = crudo[pd.to_datetime(crudo.ocurrido, errors="coerce", format="ISO8601").notna() & (crudo.monto > 0)]

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE hechos (evento_id TEXT PRIMARY KEY, dia TEXT, monto INT)")

def cargar(lote):
    with db:
        for e in crudo[crudo.lote == lote].itertuples():
            db.execute("INSERT OR REPLACE INTO hechos VALUES (?,?,?)", (e.evento_id, e.ocurrido[:10], int(e.monto)))
    return dict(db.execute("SELECT dia, SUM(monto) FROM hechos GROUP BY dia").fetchall())

antes = {}
for lote in (1, 1, 2):
    ahora = cargar(lote)
    cambios = {d: v for d, v in ahora.items() if antes.get(d) != v}
    print("lote", lote, "-> días que cambiaron:", cambios)
    antes = ahora
`, pregunta: "¿Qué pasó al repetir el lote 1? ¿Qué día se corrigió con el lote 2 y cómo avisarías a quien ya lo leyó?" },
ejercicios: [
["Lotes o streaming", "conceptual", "baja", 10, "Banca", "Elegir procesamiento", "Elige para: detectar fraude al pagar, reporte mensual de cartera, tablero de tráfico cada 15 minutos.", "Los tres", "Papel", "Justifica por la latencia necesaria", "Tabla", "Costo y complejidad mencionados", "¿Cuándo pierde valor la respuesta?", "Streaming para todo"],
["ETL o ELT", "comparativo", "media", 15, "Retail", "Comparar enfoques", "Compara para una empresa con datos personales que no deben llegar al destino sin proteger.", "El caso", "Papel", "Incluye seguridad", "Comparación", "Decide dónde enmascarar", "¿Qué no puede salir de la fuente?", "Ignorar privacidad"],
["Regla nueva", "práctico guiado", "media", 20, "Salud", "Extender validación", "Añade al ejemplo 2 el rechazo de montos mayores a un límite y verifica la reconciliación.", "eventos.csv", "Editor", "La igualdad debe mantenerse", "Código", "Conteos cuadran", "Suma la condición a malo", "Filtrar sin guardar los rechazos"],
["Registro de ejecuciones", "práctico autónomo", "media-alta", 40, "Manufactura", "Hacer observable", "Guarda por corrida: hora, filas leídas, cargadas, rechazadas y estado.", "eventos.csv", "Python y SQL", "También si falla", "Tabla de control", "Una corrida fallida queda registrada", "try / except / finally", "Registrar solo los éxitos"],
["Diseño de plataforma mínima", "caso empresarial", "alta", 60, "Transporte", "Diseñar con criterios", "Diseña la ingesta de GPS y ventas: frecuencia, capas, calidad, costo, permisos y recuperación.", "Supuestos declarados", "Libre", "La opción más simple que sirva", "Diagrama y texto", "Plan de fallo incluido", "Empieza por lotes", "Arquitectura para un volumen imaginado"],
["Pipeline probado", "desafío integrador", "alta", 90, "Energía", "Integrar y probar", "Construye extracción, validación, carga y pruebas automáticas con un dataset público; repite y compara.", "Fuente documentada", "Python y SQL", "Idempotente", "Repositorio y README", "Dos corridas, mismo resultado", "Compara conteos y sumas", "Probar solo el caso feliz"]
],
mc: [
["Un proceso idempotente…", ["Nunca falla", "Deja el mismo resultado al repetirse", "Corre una sola vez", "No usa claves"]],
["La cuarentena sirve para…", ["Borrar errores", "Acelerar la carga", "Guardar lo rechazado con su motivo", "Cifrar datos"]],
["En un DAG de tareas no puede haber…", ["Ciclos", "Dependencias", "Reintentos", "Más de dos tareas"]],
["Un dato atrasado es el que…", ["Es antiguo y ya se borró", "Tiene error de formato", "Está duplicado", "Ocurrió antes pero llega después"]],
["Las contraseñas de una fuente deben estar…", ["En el código", "En un gestor de secretos", "En el nombre del archivo", "En el README"]]
],
abiertas: ["Explica idempotencia con un ejemplo de la vida diaria.", "¿Qué medirías para saber que un pipeline está sano?", "¿Cómo recuperarías datos tras descubrir una regla mal escrita hace una semana?"],
criticas: ["«Si el proceso no dio error, los datos están bien». Analízalo.", "Para ahorrar tiempo se desactivan las validaciones antes de un cierre. ¿Qué riesgos hay?"],
infografias: {
  capas: () => Graficos.fig("Capas de una plataforma de datos", "De lo recibido a lo que se usa", `<div class="flujo"><span>Fuentes</span><span>Crudo (bronce)</span><span>Limpio (plata)</span><span>Agregado (oro)</span><span>Consumo</span></div>`),
  lineaDE: () => Graficos.linea("Mover datos", "Hitos de referencia", [["1990s", "Almacenes de datos", "ETL hacia el data warehouse."], ["2000s", "Procesamiento distribuido", "MapReduce y Hadoop."], ["2010s", "Nube y ELT", "Cómputo elástico y transformación en el destino."], ["2012", "Knight Capital", "El costo de un despliegue sin control."]])
}
});
