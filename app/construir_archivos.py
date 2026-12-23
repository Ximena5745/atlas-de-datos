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
    "resenas.csv": "Reseñas de clientes (sintéticas)",
    "encuesta.csv": "Encuesta con distintos tipos de variable (sintética, semilla 2026)",
    "demanda.csv": "Demanda mensual 2022-2025 (sintética: tendencia, estacionalidad y ruido)",
    "sedes.csv": "Sedes en coordenadas aproximadas de tres ciudades",
    "entregas.csv": "Entregas georreferenciadas (sintéticas)",
    "proveedores_latin.txt": "Archivo delimitado con formato local (sintético)",
    "pedido.json": "Pedidos anidados (sintéticos)",
    "ventas_crudas.csv": "Proyecto B02: pedidos con errores sembrados (sintéticos)",
    "catalogo.json": "Proyecto B02: catálogo de productos",
    "clientes_crm.txt": "Proyecto B02: clientes separados por barras",
    "conversiones.csv": "Visitas y compras por canal y dispositivo (construido para mostrar la paradoja de Simpson)",
    "abandono.csv": "Clientes con abandono simulado (semilla 11)",
    "abandono_nuevo.csv": "Clientes posteriores con comportamiento desplazado (semilla 12)",
    "eventos.csv": "Eventos por lotes con duplicados, errores y llegadas tardías (sintéticos)",
    "tiendas.csv": "Dimensión de tiendas y metas (sintética)",
    "ventas_bi.csv": "Hechos de ventas (sintéticos)",
    "suscriptores.csv": "Proyecto B03: suscriptores y cancelación (sintéticos)",
    "tickets.csv": "Proyecto B03: tickets de soporte (sintéticos)",
    "citas_base.csv": "Citas y costo para la línea base (sintéticas)",
    "agenda.csv": "Agenda de citas (sintética)",
    "recordatorios.csv": "Registro incompleto de recordatorios (sintético)",
    "encuesta_transporte.csv": "Encuesta con sesgo de respuesta (sintética)",
    "citas_sucias.csv": "Citas con errores sembrados (sintéticas)",
    "citas_eda.csv": "Citas para exploración (sintéticas)",
    "citas_modelo.csv": "Citas para modelado, con una columna posterior (sintéticas)",
    "citas_entrenamiento.csv": "Citas de entrenamiento (sintéticas)",
    "citas_produccion.csv": "12 semanas de operación con un cambio desde la 8 (sintéticas)",
    "pedidos_hist.csv": "Proyecto B04: pedidos históricos (sintéticos)",
    "pedidos_operacion.csv": "Proyecto B04: 8 semanas de operación (sintéticos)",
    "creditos.csv": "Créditos e incumplimiento (sintéticos)",
    "transacciones.csv": "Transacciones con fraude sembrado (sintéticas)",
    "tamizaje.csv": "Tamizaje en hospital y comunidad (sintético)",
    "cesta.csv": "Líneas de venta por tiquete (sintéticas)",
    "demanda_tienda.csv": "Unidades diarias de una tienda (sintéticas)",
    "sensores.csv": "Sensores y fallas de 8 máquinas (sintéticos)",
    "piezas.csv": "Diámetros por muestra, con un cambio desde la 31 (sintéticos)",
    "experimento_campana.csv": "Experimento de campaña (sintético)",
    "solicitudes.csv": "Tiempos de respuesta de trámites (sintéticos)",
    "estudiantes.csv": "Seguimiento y deserción (sintéticos)",
    "creditos_proyecto.csv": "Proyecto B05: créditos (sintéticos)",
    "estudiantes_proyecto.csv": "Proyecto B05: estudiantes (sintéticos)",
    "pf_ventas.csv": "Proyecto final: ventas diarias con quiebres (sintéticas)",
    "pf_productos.csv": "Proyecto final: costos y volumen por producto (supuestos)",
    "pf_urgencias.csv": "Proyecto final: llegadas por turno (sintéticas)",
    "demo_ventas.py": "Demostración de media y mediana, para ejecutar en tu equipo",
    "practica_urgencias.py": "Plantilla de la práctica guiada",
    "ventas_media_mediana.png": "Gráfico generado por la demostración",
}

archivos = []
for ruta in sorted(RAIZ.glob("0*/*/*")):
    if ruta.suffix not in {".csv", ".py", ".sql", ".json", ".txt", ".md", ".png"}:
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
