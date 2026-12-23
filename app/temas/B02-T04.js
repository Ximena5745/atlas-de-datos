crearTema("B02-T04", {
proposito: "Trabajar con datos que tienen ubicación: coordenadas, distancias, zonas y mapas, sin confundir lo que el mapa muestra con lo que prueba.",
resultado: "Calcular distancias geográficas, asignar puntos a la sede más cercana y resumir por zona.",
tiempo: "4 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python integrado",
previos: "funciones, seno y coseno como «funciones de una calculadora».",
reto: { cita: "«Cada entrega debería salir de la sede más cercana. ¿Lo estamos haciendo? ¿Dónde abriríamos otra?»", quien: "Coordinadora de logística",
  html: `<p>Datos <b>sintéticos</b>: <b>sedes.csv</b> (3 sedes) y <b>entregas.csv</b> (60 puntos) alrededor de Bogotá, Medellín y Cali.</p>`,
  pregunta: "¿Qué significa «cercana»: en línea recta, por carretera o en tiempo?" },
ejemplos: [
  { titulo: "Básico: distancia entre dos ciudades", html: `
    <p><b>Problema:</b> distancia Bogotá–Medellín. <b>Variables:</b> latitud y longitud en grados. <b>Método:</b> fórmula de haversine sobre una Tierra esférica de radio 6371 km.</p>
    <div class="formula">a = sin²(Δφ/2) + cos φ₁ · cos φ₂ · sin²(Δλ/2) &nbsp;·&nbsp; d = 2R · asin(√a)</div>
    <p><b>Supuesto:</b> esfera. <b>Límite:</b> es distancia en línea recta, no por carretera. <b>Alternativa:</b> redes viales o geodésicas sobre un elipsoide.</p>`,
    codigo: `from math import radians, sin, cos, asin, sqrt

def distancia_km(lat1, lon1, lat2, lon2):
    f1, f2 = radians(lat1), radians(lat2)
    a = sin((f2 - f1) / 2) ** 2 + cos(f1) * cos(f2) * sin(radians(lon2 - lon1) / 2) ** 2
    return 2 * 6371 * asin(sqrt(a))

print("Bogotá - Medellín:", round(distancia_km(4.711, -74.072, 6.244, -75.581)), "km")
print("Bogotá - Cali    :", round(distancia_km(4.711, -74.072, 3.452, -76.532)), "km")
# ¿Qué pasa si intercambias latitud y longitud?
` },
  { titulo: "Técnico: sede más cercana y mapa de puntos", html: `
    <p><b>Problema:</b> asignar cada entrega. <b>Método:</b> calcular la distancia a las tres sedes y tomar la menor. <b>Validación:</b> la sede asignada debe ser la de la misma ciudad.</p>
    <p><b>Limitación:</b> el gráfico trata grados como si fueran plano; sirve para mirar, no para medir. <b>Alternativa:</b> proyectar a un sistema métrico.</p>`,
    codigo: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

s, e = pd.read_csv("sedes.csv"), pd.read_csv("entregas.csv")

def km(lat1, lon1, lat2, lon2):
    f1, f2 = np.radians(lat1), np.radians(lat2)
    a = np.sin((f2 - f1) / 2) ** 2 + np.cos(f1) * np.cos(f2) * np.sin(np.radians(lon2 - lon1) / 2) ** 2
    return 2 * 6371 * np.arcsin(np.sqrt(a))

dist = np.column_stack([km(e.lat, e.lon, r.lat, r.lon) for r in s.itertuples()])
e["sede"] = s.ciudad.values[dist.argmin(1)]
e["km"] = dist.min(1)
print("coinciden con su ciudad:", (e.sede == e.ciudad).mean())
print(e.groupby("sede").km.agg(["count", "median", "max"]).round(1))

plt.figure(figsize=(5, 5))
for color, (nombre, g) in zip(["#2a78d6", "#eb6834", "#1baf7a"], e.groupby("sede")):
    plt.scatter(g.lon, g.lat, s=18, color=color, label=nombre)
plt.scatter(s.lon, s.lat, marker="*", s=200, color="black")
plt.xlabel("longitud"); plt.ylabel("latitud"); plt.legend(); plt.axis("equal"); plt.show()
` },
  { titulo: "Profesional multisectorial: ¿este punto está dentro de la zona?", html: `
    <p><b>Problema:</b> saber si un reporte cae dentro de un área protegida. <b>Sector:</b> medio ambiente (transferible a seguros, catastro o telecomunicaciones). <b>Datos:</b> polígono <b>inventado</b>.</p>
    <p><b>Método:</b> trazar un rayo y contar cuántos lados cruza: impar, dentro. <b>Límite:</b> los puntos sobre el borde requieren una regla explícita. <b>Alternativa:</b> GeoPandas y sus operaciones espaciales.</p>`,
    codigo: `def dentro(x, y, poligono):
    n, adentro = len(poligono), False
    for i in range(n):
        (x1, y1), (x2, y2) = poligono[i], poligono[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            adentro = not adentro
    return adentro

reserva = [(-74.10, 4.60), (-74.02, 4.62), (-74.00, 4.70), (-74.06, 4.68), (-74.09, 4.66)]  # (lon, lat)
for nombre, lon, lat in (("A", -74.05, 4.65), ("B", -74.15, 4.65), ("C", -74.02, 4.64)):
    print(nombre, "dentro" if dentro(lon, lat, reserva) else "fuera")
` }
],
fundamentos: `
<p>Los datos <b>vectoriales</b> representan puntos, líneas y polígonos; los <b>ráster</b> son rejillas de celdas, como una imagen satelital. Cada dato necesita un <b>sistema de referencia</b> (CRS). El GPS usa WGS 84 (código EPSG:4326), con latitud y longitud en grados.</p>
<div data-info="geo"></div>
<p>Un grado de longitud no mide siempre lo mismo: unos 111 km en el ecuador y cada vez menos hacia los polos. Para áreas y distancias precisas se <b>proyecta</b> a un sistema métrico, y toda proyección deforma algo.</p>
<p><b>Cuidado con el orden:</b> GeoJSON escribe [longitud, latitud]; mucha gente habla en latitud, longitud.</p>
<p><b>Trampas:</b> los resultados cambian según cómo se delimiten las zonas (<i>problema de la unidad de área modificable</i>); un mapa de conteos suele mostrar dónde hay más gente, no más riesgo: usa tasas.</p>
<p><b>Privacidad:</b> unas pocas ubicaciones pueden identificar a una persona. Agrega y limita.</p>`,
historia: `<div data-info="lineaGeo"></div>
<div class="tarjeta"><h4>Caso: John Snow y el cólera (Londres, 1854)</h4><p>Snow ubicó las muertes en un mapa y observó su concentración alrededor de una bomba de agua de Broad Street. <b>Lección:</b> el mapa sugirió la hipótesis; el argumento se sostuvo con investigación adicional, no solo con la imagen.</p></div>
<p class="nota">Fuentes de consulta: Butler et al. (2016), RFC 7946 GeoJSON (<a href="https://www.rfc-editor.org/rfc/rfc7946" target="_blank" rel="noopener">texto</a>); <a href="https://epsg.io/4326" target="_blank" rel="noopener">EPSG:4326</a>. El caso histórico no lo verifiqué en esta sesión.</p>`,
lab: {
  ficha: [["Objetivo", "Elegir la ubicación de una sede adicional probando una rejilla de candidatos"], ["Dificultad y tiempo", "Media-alta · 60 min"], ["Dataset", "entregas.csv: entrega, ciudad, lat, lon, valor_miles (sintético) y sedes.csv"], ["Instalación", "Ninguna"], ["Resultado esperado", "La mejor ubicación cambia si ponderas por valor"], ["Errores frecuentes", "Ignorar costos, vías, suelo y demanda futura"]],
  html: `<p><b>Experimentos:</b> pondera por <code>valor_miles</code>; limita a Cali; minimiza la distancia máxima. <b>Transferencia:</b> ubicar un puesto de salud.</p>`,
  codigo: `import numpy as np
import pandas as pd

e = pd.read_csv("entregas.csv")
e = e[e.ciudad == "Bogota"]
base = (4.711, -74.072)

def km(lat, lon, lat2, lon2):     # aproximación plana, válida dentro de una ciudad
    return np.hypot((lat - lat2) * 111.0, (lon - lon2) * 111.0 * np.cos(np.radians(lat2)))

actual = km(e.lat, e.lon, *base)
peso = np.ones(len(e))            # prueba: peso = e.valor_miles.values
mejor = None
for la in np.linspace(e.lat.min(), e.lat.max(), 40):
    for lo in np.linspace(e.lon.min(), e.lon.max(), 40):
        total = (np.minimum(actual, km(e.lat, e.lon, la, lo)) * peso).sum()
        if mejor is None or total < mejor[0]:
            mejor = (total, la, lo)

print("km promedio actual  :", round((actual * peso).sum() / peso.sum(), 2))
print("km promedio con nueva:", round(mejor[0] / peso.sum(), 2))
print("candidata:", round(mejor[1], 4), round(mejor[2], 4))
`, pregunta: "¿Recomendarías abrirla? ¿Qué información falta para decidir?" },
ejercicios: [
["Punto, línea o polígono", "conceptual", "baja", 10, "Infraestructura", "Modelar elementos", "Clasifica: poste, carretera, barrio, temperatura satelital.", "Los cuatro", "Papel", "Incluye vector o ráster", "Tabla", "La temperatura es ráster", "¿Tiene área?", "Modelar todo como punto"],
["Recta frente a vial", "comparativo", "media", 15, "Logística", "Comparar distancias", "Describe cuándo la distancia en línea recta engaña y cómo lo comprobarías.", "Ejemplos de tu ciudad", "Libre", "Dos casos", "Análisis", "Menciona barreras", "Ríos y montañas", "Creer que el error es constante"],
["Cobertura", "práctico guiado", "media", 25, "Salud", "Medir cobertura", "Calcula qué proporción de entregas está a menos de 5 km de su sede.", "sedes y entregas", "Editor", "Usa haversine", "Código y tabla por ciudad", "Proporciones por ciudad", "(e.km < 5).groupby(e.sede).mean()", "Promediar proporciones sin ponderar"],
["Geocerca", "práctico autónomo", "media", 30, "Ciberseguridad", "Aplicar punto en polígono", "Define una zona y marca accesos fuera de ella, con casos en el borde.", "Coordenadas inventadas", "Python", "Regla explícita para el borde", "Código y pruebas", "Pruebas dentro, fuera y borde", "Usa la función del ejemplo", "Invertir latitud y longitud"],
["Mapa de riesgo", "caso empresarial", "media-alta", 45, "Seguros", "Evitar conclusiones erróneas", "Un mapa muestra más siniestros en el centro. ¿Qué denominador, zonas y controles pedirías antes de subir primas?", "Caso descrito", "Libre", "Incluye equidad", "Informe de una página", "Usa tasas y discute el efecto de las zonas", "Exposición", "Confundir conteo con riesgo"],
["Análisis territorial abierto", "desafío integrador", "alta", 90, "Sector público", "Integrar fuentes", "Con un GeoJSON y un indicador oficiales, calcula tasas por zona y mapea; documenta CRS y límites.", "Fuentes oficiales con licencia", "Python", "Sin datos personales", "Mapa, código y diccionario", "Reproducible y con tasas", "Verifica el orden de coordenadas", "Unir por nombres mal escritos"]
],
mc: [
["EPSG:4326 corresponde a…", ["Un formato de imagen", "Coordenadas geográficas WGS 84", "Una base NoSQL", "Un código postal"]],
["En GeoJSON un punto se escribe como…", ["[longitud, latitud]", "[latitud, longitud]", "[x, y, ciudad]", "Solo texto"]],
["Para comparar riesgo entre zonas conviene usar…", ["Conteos", "El área del mapa", "Tasas", "Colores más intensos"]],
["Una imagen satelital es un dato…", ["Vectorial", "Relacional", "Nominal", "Ráster"]],
["Haversine calcula…", ["El tiempo de viaje", "La distancia sobre una esfera", "La ruta más corta por calles", "El área de un barrio"]]
],
abiertas: ["¿Por qué un grado de longitud no mide siempre lo mismo?", "Explica el problema de la unidad de área modificable con un ejemplo.", "¿Qué riesgos de privacidad tiene publicar puntos de residencia?"],
criticas: ["«El mapa muestra la causa del problema». ¿Qué respondes?", "Una ruta optimizada evita ciertos barrios. ¿Qué consecuencias éticas revisarías?"],
infografias: {
  geo: () => Graficos.fig("Cómo se representa el territorio", "Vector y ráster", `<div class="rejilla"><div class="tarjeta"><h4>Punto</h4>● una sede, un sensor</div><div class="tarjeta"><h4>Línea</h4>╱ una vía, un río</div><div class="tarjeta"><h4>Polígono</h4>⬠ un barrio, una reserva</div><div class="tarjeta"><h4>Ráster</h4>▦ elevación, imagen satelital</div></div>`),
  lineaGeo: () => Graficos.linea("Datos con lugar", "Hitos de referencia", [["1854", "Mapa de Snow", "La ubicación ayuda a investigar un brote."], ["1960s", "Primeros SIG", "Sistemas de información geográfica."], ["1984", "WGS 84", "Sistema de referencia global que usa el GPS."], ["2016", "RFC 7946", "Especificación de GeoJSON."]])
}
});
