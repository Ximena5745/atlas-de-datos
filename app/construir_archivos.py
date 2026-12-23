"""Regenera app/archivos.js con los archivos de las carpetas de temas.

Ejecutar desde cualquier lugar:  python app/construir_archivos.py
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DESCRIPCIONES = {
    "ventas_tienda.csv": "Ventas diarias de una tienda (sintéticas)",
    "espera_urgencias.csv": "Minutos de espera en urgencias (sintéticos)",
    "mensajes.csv": "Mensajes etiquetados como spam o no (sintéticos)",
    "clientes.csv": "Clientes: ciudad y sector (sintéticos, semilla 42)",
    "pedidos.csv": "Pedidos por cliente y mes (sintéticos, semilla 42)",
    "campanas.csv": "Inversión y ventas semanales (sintéticos: 50 + 6,2·inversión + ruido, semilla 42)",
    "politicas.csv": "Políticas internas ficticias",
    "evolucion_metodos.py": "Experimento del proyecto integrador B01",
    "README.md": "Cómo reproducir el proyecto",
    "demo_ventas.py": "Demostración de media y mediana, para ejecutar en tu equipo",
    "practica_urgencias.py": "Plantilla de la práctica guiada",
    "ventas_media_mediana.png": "Gráfico generado por la demostración",
}

archivos = []
for ruta in sorted(RAIZ.glob("0*/*/*")):
    if ruta.suffix not in {".csv", ".py", ".sql", ".json", ".md", ".png"}:
        continue
    archivos.append({
        "nombre": ruta.name,
        "tema": ruta.parent.name,
        "ruta": ruta.relative_to(RAIZ).as_posix(),
        "descripcion": DESCRIPCIONES.get(ruta.name, ""),
        "texto": None if ruta.suffix == ".png" else ruta.read_text(encoding="utf-8"),
    })

salida = RAIZ / "app" / "archivos.js"
salida.write_text("// Generado por construir_archivos.py\nwindow.ARCHIVOS = "
                  + json.dumps(archivos, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(len(archivos), "archivos integrados")
