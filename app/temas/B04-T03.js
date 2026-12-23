crearTema("B04-T03", {
proposito: "Preparar datos con reglas explícitas, repetibles y que no filtren información del futuro.",
resultado: "Construir una función de limpieza con bitácora, verificaciones y una imputación ajustada solo con entrenamiento.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python integrado (pandas, scikit-learn)",
previos: "Procedencia y sesgos (B04-T02), calidad de datos (Bloque 2).",
reto: { cita: "«Borré las filas con problemas y ahora la inasistencia parece menor.»", quien: "Practicante (escenario ficticio)",
  html: `<p><b>citas_sucias.csv</b> (sintético) tiene repetidos, fechas en dos formatos, textos inconsistentes, edades imposibles y distancias vacías.</p>`,
  pregunta: "¿Qué puede salir mal al borrar toda fila con un dato faltante?" },
ejemplos: [
  { titulo: "Básico: perfilar antes de tocar", html: `
    <p><b>Método:</b> contar faltantes, repetidos, categorías y rangos. No se corrige nada todavía.</p>`,
    codigo: `import pandas as pd

d = pd.read_csv("citas_sucias.csv")
print("filas:", len(d), " repetidas por cita_id:", d.cita_id.duplicated().sum())
print("\\nfaltantes:"); print(d.isna().sum()[lambda s: s > 0])
print("\\nsedes:", sorted(d.sede.unique()))
print("edad min/max:", d.edad.min(), d.edad.max())
print("fechas con '/':", d.fecha_cita.str.contains("/").sum())
` },
  { titulo: "Técnico: limpieza como función con bitácora", html: `
    <p><b>Método:</b> una función pura que no altera el original, registra cuántas filas afecta cada regla y termina con verificaciones.</p>
    <p><b>Decisión:</b> una edad imposible se vuelve faltante; la fila se conserva.</p>`,
    codigo: `import pandas as pd

def limpiar(crudo):
    log = {}
    d = crudo.drop_duplicates("cita_id").copy()
    log["repetidas"] = len(crudo) - len(d)
    iso = pd.to_datetime(d.fecha_cita, format="%Y-%m-%d", errors="coerce")
    dmy = pd.to_datetime(d.fecha_cita, format="%d/%m/%Y", errors="coerce")
    d["fecha_cita"] = iso.fillna(dmy)
    log["fechas_dd/mm/aaaa"] = int(dmy.notna().sum())
    sede = d.sede.str.strip().str.title()
    log["sedes_normalizadas"] = int((sede != d.sede).sum()); d["sede"] = sede
    malas = ~d.edad.between(18, 100)
    log["edades_imposibles"] = int(malas.sum()); d["edad"] = d.edad.mask(malas)
    d["sin_distancia"] = d.distancia_km.isna().astype(int)
    assert d.cita_id.is_unique and d.fecha_cita.notna().all()
    assert set(d.sede) == {"Norte", "Centro", "Sur"}
    return d, log

crudo = pd.read_csv("citas_sucias.csv")
limpio, log = limpiar(crudo)
print(log)
print("filas:", len(crudo), "->", len(limpio))
` },
  { titulo: "Profesional multisectorial: imputar sin mirar la prueba", html: `
    <p><b>Sector:</b> cualquiera con datos incompletos (aquí, salud). <b>Método:</b> la mediana se aprende <b>solo</b> con entrenamiento, dentro de un <i>pipeline</i>, y se añade un indicador de faltante.</p>
    <p><b>Límite:</b> imputar no recupera el valor; si faltan sobre todo los lejanos, la mediana subestima.</p>`,
    codigo: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer

d = pd.read_csv("citas_sucias.csv").drop_duplicates("cita_id")
X = d[["distancia_km", "dias_anticipacion"]]
Xe, Xp = train_test_split(X, test_size=0.3, random_state=7)

imp = SimpleImputer(strategy="median", add_indicator=True).fit(Xe)
print("mediana aprendida con entrenamiento:", imp.statistics_[0])
print("mediana usando todo (no hacer):     ", X.distancia_km.median())
print("faltantes en prueba:", Xp.distancia_km.isna().sum())
print(imp.transform(Xp)[:5])
` }
],
fundamentos: `
<p>Preparar datos es transformar lo recibido en una tabla adecuada para la pregunta, <b>sin modificar el original</b>.</p>
<div data-info="c4_limpieza"></div>
<p><b>Faltantes:</b> pueden ser al azar o depender de algo (MCAR, MAR, MNAR). Opciones: conservar el vacío, imputar, crear indicador o excluir, justificando.</p>
<p><b>Valores extremos:</b> no son errores por ser raros. Error es lo imposible según el dominio.</p>
<p><b>Fuga de información:</b> todo lo que se <i>aprende</i> de los datos (medianas, escalas, categorías) se ajusta con entrenamiento y se aplica a la prueba.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: la hoja de Reinhart y Rogoff (2013)</h4><p>Al intentar reproducir un estudio influyente sobre deuda y crecimiento, Herndon, Ash y Pollin hallaron que una fórmula de la hoja de cálculo dejaba fuera cinco países, además de objetar exclusiones y ponderaciones. Los autores originales reconocieron el error de fórmula y discutieron el resto de la crítica. <b>Lección:</b> las transformaciones deben poder revisarse.</p></div>
<p class="nota">Fuente: Herndon, Ash y Pollin (2013), <a href="https://peri.umass.edu/publication/does-high-public-debt-consistently-stifle-economic-growth-a-critique-of-reinhart-and-rogoff/" target="_blank" rel="noopener">PERI, University of Massachusetts</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Comparar borrar filas contra conservarlas con indicador"], ["Dificultad y tiempo", "Media · 60 min"], ["Dataset", "citas_sucias.csv. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "Al borrar se pierden casos y baja la inasistencia observada"], ["Errores frecuentes", "Limpiar sobre el original sin dejar registro"]],
  html: `<p><b>Experimentos:</b> agrega la regla de edades; imputa la mediana por sede. <b>Transferencia:</b> formularios con campos opcionales.</p>`,
  codigo: `import pandas as pd

d = pd.read_csv("citas_sucias.csv").drop_duplicates("cita_id")
borrado = d.dropna(subset=["distancia_km"])

for nombre, t in [("conservando", d), ("borrando", borrado)]:
    print(f"{nombre:12} filas={len(t)}  inasistencia={t.no_asistio.mean():.3f}")

print("\\ninasistencia según tenga o no distancia:")
print(d.groupby(d.distancia_km.isna().map({True: "sin distancia", False: "con distancia"})).no_asistio.mean().round(3))
`, pregunta: "¿A quiénes elimina el borrado? ¿Qué estrategia usarías y qué declararías?" },
ejercicios: [
["Error o extremo", "conceptual", "baja", 10, "Banca", "Distinguir", "Clasifica: edad 250, ingreso muy alto, fecha de pago anterior al préstamo, compra de 40 unidades.", "Los cuatro casos", "Papel", "Justifica con reglas del dominio", "Tabla", "Separa imposible de inusual", "¿Puede pasar en la realidad?", "Borrar todo lo lejano del promedio"],
["Tres estrategias", "comparativo", "media", 15, "Seguros", "Comparar imputaciones", "Compara borrar, imputar mediana y usar indicador.", "El caso", "Papel", "Relaciónalo con el mecanismo de faltantes", "Comparación", "Da una condición para cada una", "¿Por qué falta el dato?", "Elegir por costumbre"],
["Regla nueva", "práctico guiado", "media", 20, "Salud", "Extender la función", "Añade a limpiar() el control de distancia negativa y su conteo en la bitácora.", "citas_sucias.csv", "Editor", "Conservar la fila", "Código", "La bitácora informa el conteo", "Usa mask", "Modificar el DataFrame original"],
["Pruebas de la limpieza", "práctico autónomo", "media-alta", 35, "Manufactura", "Probar", "Escribe tres casos pequeños con resultado conocido y verifica limpiar().", "Datos inventados en el código", "Python (assert)", "Incluye un caso límite", "Código", "Una regla rota hace fallar la prueba", "Crea un DataFrame de 3 filas", "Probar solo con el archivo completo"],
["Acuerdo de calidad", "caso empresarial", "alta", 50, "Retail", "Corregir en la fuente", "Las sedes escriben los nombres a su modo. Propón controles de captura, responsables e indicador de calidad.", "Supuestos declarados", "Libre", "No depender solo de limpiar después", "Plan", "Indicador medible", "Lista desplegable en lugar de texto libre", "Culpar a quien digita"],
["Pipeline sin fuga", "desafío integrador", "alta", 75, "Energía", "Integrar", "Construye un Pipeline con ColumnTransformer para numéricas y categóricas y demuestra que ajusta solo con entrenamiento.", "Dataset público citado", "scikit-learn", "Semilla fija", "Código y explicación", "Transforma filas nuevas con categorías desconocidas", "handle_unknown='ignore'", "fit_transform sobre todo"]
],
mc: [
["La fuga de información en la preparación ocurre cuando…", ["Se borran duplicados", "Se aprende algo usando la prueba", "Se usan fechas", "Se guarda una bitácora"]],
["Una edad de 250 debe…", ["Promediarse", "Dejarse igual", "Tratarse como inválida y registrarse", "Borrar todo el archivo"]],
["Si faltan sobre todo los pacientes lejanos, borrar filas…", ["No cambia nada", "Sesga la muestra", "Mejora la calidad", "Elimina la fuga"]],
["La limpieza debe…", ["Sobrescribir el original", "Hacerse a mano cada vez", "Ser una transformación repetible desde lo crudo", "Ocultar rechazos"]],
["Un indicador de faltante sirve para…", ["Conservar la señal de que faltaba", "Recuperar el valor real", "Eliminar columnas", "Ordenar filas"]]
],
abiertas: ["Explica MNAR con un ejemplo propio.", "¿Por qué la limpieza debe estar en código y no en cambios manuales?", "¿Cuándo sería correcto eliminar filas?"],
criticas: ["«Imputamos con el promedio y ya no hay faltantes: problema resuelto». Analízalo.", "Se eliminan extremos para que el modelo mida mejor. ¿Qué riesgo hay?"],
infografias: {
  c4_limpieza: () => Graficos.fig("Secuencia de preparación", "El original nunca se toca", `<div class="flujo"><span>Perfilar</span><span>Definir reglas</span><span>Aplicar en código</span><span>Verificar</span><span>Registrar</span></div>`)
}
});
