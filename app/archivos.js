// Generado por construir_archivos.py
window.ARCHIVOS = [
 {
  "nombre": "demo_ventas.py",
  "tema": "B01-T01",
  "ruta": "01_Historia_Data_Science/B01-T01/demo_ventas.py",
  "descripcion": "Demostración de media y mediana, para ejecutar en tu equipo",
  "texto": "\"\"\"B01-T01 · Demostración: ¿cuánto vende una tienda en un día típico?\n\nDatos SINTÉTICOS creados para el curso (ventas diarias en miles de COP).\nRequiere Python 3.8+ y, solo para el gráfico, matplotlib.\n\"\"\"\nimport csv\nimport statistics\nfrom pathlib import Path\n\nCARPETA = Path(__file__).parent\n\n\ndef leer_ventas(ruta):\n    with open(ruta, encoding=\"utf-8\", newline=\"\") as archivo:\n        return [float(fila[\"ventas_miles_cop\"]) for fila in csv.DictReader(archivo)]\n\n\ndef resumir(valores):\n    if not valores:\n        raise ValueError(\"No hay datos para resumir\")\n    return {\n        \"n\": len(valores),\n        \"suma\": sum(valores),\n        \"media\": sum(valores) / len(valores),\n        \"mediana\": statistics.median(valores),\n        \"rango\": max(valores) - min(valores),\n    }\n\n\ndef main():\n    ventas = leer_ventas(CARPETA / \"ventas_tienda.csv\")\n    todo = resumir(ventas)\n    sin_dia_9 = resumir(ventas[:-1])\n\n    # Comprobación: nuestro cálculo coincide con la librería estándar\n    assert abs(todo[\"media\"] - statistics.mean(ventas)) < 1e-9\n\n    for nombre, r in ((\"Los 9 dias\", todo), (\"Sin el dia 9\", sin_dia_9)):\n        print(f\"{nombre}: n={r['n']}  suma={r['suma']:.0f}  media={r['media']:.2f}  \"\n              f\"mediana={r['mediana']:.2f}  rango={r['rango']:.0f}\")\n\n    try:\n        import matplotlib\n        matplotlib.use(\"Agg\")\n        import matplotlib.pyplot as plt\n    except ImportError:\n        print(\"Sin matplotlib: se omite el grafico (pip install matplotlib)\")\n        return\n\n    plt.figure(figsize=(8, 4.5))\n    plt.bar(range(1, len(ventas) + 1), ventas, color=\"#4c78a8\")\n    plt.axhline(todo[\"media\"], color=\"#d62728\", label=f\"Media {todo['media']:.1f}\")\n    plt.axhline(todo[\"mediana\"], color=\"#2ca02c\", linestyle=\"--\",\n                label=f\"Mediana {todo['mediana']:.1f}\")\n    plt.xlabel(\"Día\")\n    plt.ylabel(\"Ventas (miles de COP)\")\n    plt.title(\"Ventas diarias (datos sintéticos)\")\n    plt.legend()\n    plt.tight_layout()\n    plt.savefig(CARPETA / \"ventas_media_mediana.png\", dpi=150)\n    print(\"Grafico guardado: ventas_media_mediana.png\")\n\n\nif __name__ == \"__main__\":\n    main()\n"
 },
 {
  "nombre": "espera_urgencias.csv",
  "tema": "B01-T01",
  "ruta": "01_Historia_Data_Science/B01-T01/espera_urgencias.csv",
  "descripcion": "Minutos de espera en urgencias (sintéticos)",
  "texto": "paciente,espera_min\n1,18\n2,25\n3,22\n4,31\n5,19\n6,27\n7,24\n8,95\n9,21\n10,28\n"
 },
 {
  "nombre": "practica_urgencias.py",
  "tema": "B01-T01",
  "ruta": "01_Historia_Data_Science/B01-T01/practica_urgencias.py",
  "descripcion": "Plantilla de la práctica guiada",
  "texto": "# B01-T01 · Practica guiada: tiempos de espera en urgencias (datos SINTETICOS)\n# Completa las lineas marcadas con ___ y ejecuta:  python practica_urgencias.py\n# Primero calcula a mano; despues usa este codigo para comprobarte.\nimport statistics\n\nespera_min = [18, 25, 22, 31, 19, 27, 24, 95, 21, 28]\n\nn = ___                     # cuantos pacientes hay\nmedia = ___                 # suma dividida entre n (usa sum y n)\nordenados = ___             # la lista de menor a mayor\nmediana = ___               # con n par: promedio de los dos valores centrales\n                            # ojo: en Python las posiciones empiezan en 0\n\nprint(\"n =\", n)\nprint(\"media =\", round(media, 2))\nprint(\"ordenados =\", ordenados)\nprint(\"mediana =\", mediana)\n\n# Comprobacion automatica contra la libreria estandar\nassert abs(media - statistics.mean(espera_min)) < 1e-9, \"Revisa la media\"\nassert mediana == statistics.median(espera_min), \"Revisa la mediana\"\nprint(\"Todo coincide\")\n\n# Experimento: cambia el 95 por 250, vuelve a ejecutar y anota que cambio.\n"
 },
 {
  "nombre": "ventas_media_mediana.png",
  "tema": "B01-T01",
  "ruta": "01_Historia_Data_Science/B01-T01/ventas_media_mediana.png",
  "descripcion": "Gráfico generado por la demostración",
  "texto": null
 },
 {
  "nombre": "ventas_tienda.csv",
  "tema": "B01-T01",
  "ruta": "01_Historia_Data_Science/B01-T01/ventas_tienda.csv",
  "descripcion": "Ventas diarias de una tienda (sintéticas)",
  "texto": "dia,ventas_miles_cop\n1,120\n2,135\n3,128\n4,142\n5,131\n6,138\n7,125\n8,133\n9,610\n"
 },
 {
  "nombre": "mensajes.csv",
  "tema": "B01-T02",
  "ruta": "01_Historia_Data_Science/B01-T02/mensajes.csv",
  "descripcion": "Mensajes etiquetados como spam o no (sintéticos)",
  "texto": "id,texto,es_spam\n1,Gana un premio gratis hoy,1\n2,Reunion de equipo a las 3,0\n3,Oferta gratis solo hoy,1\n4,Adjunto el informe mensual,0\n5,Premio exclusivo reclama ya,1\n6,Te envio el acta de la reunion,0\n7,Curso gratis de datos para el equipo,0\n8,Reclama tu bono ahora,1\n9,Factura del proveedor adjunta,0\n10,Ultima oportunidad de ganar dinero,1\n11,Almuerzo el viernes,0\n12,Dinero facil desde casa,1\n"
 },
 {
  "nombre": "clientes.csv",
  "tema": "B01-T03",
  "ruta": "01_Historia_Data_Science/B01-T03/clientes.csv",
  "descripcion": "Clientes: ciudad y sector (sintéticos, semilla 42)",
  "texto": "cliente_id,ciudad,sector\n1,Bogota,Retail\n2,Medellin,Salud\n3,Cali,Retail\n4,Bogota,Educacion\n5,Barranquilla,Logistica\n6,Medellin,Retail\n"
 },
 {
  "nombre": "pedidos.csv",
  "tema": "B01-T03",
  "ruta": "01_Historia_Data_Science/B01-T03/pedidos.csv",
  "descripcion": "Pedidos por cliente y mes (sintéticos, semilla 42)",
  "texto": "pedido_id,cliente_id,mes,valor_miles\n1,6,1,65\n2,6,3,290\n3,2,2,794\n4,1,6,798\n5,5,1,644\n6,4,1,70\n7,1,2,278\n8,5,5,67\n9,5,2,773\n10,6,6,598\n11,4,2,499\n12,5,3,868\n13,1,2,754\n14,4,3,324\n15,2,2,821\n16,3,1,134\n17,4,1,407\n18,3,5,310\n19,1,6,510\n20,5,1,427\n21,1,5,340\n22,6,5,410\n23,5,2,761\n24,1,1,717\n25,2,3,121\n26,2,1,429\n27,3,4,690\n28,3,2,419\n29,3,2,726\n30,3,6,739\n31,6,1,663\n32,6,2,586\n33,6,2,207\n34,4,4,316\n35,6,6,610\n36,2,6,372\n37,1,2,881\n38,1,3,450\n39,3,1,256\n40,5,6,362\n"
 },
 {
  "nombre": "campanas.csv",
  "tema": "B01-T04",
  "ruta": "01_Historia_Data_Science/B01-T04/campanas.csv",
  "descripcion": "Inversión y ventas semanales (sintéticos: 50 + 6,2·inversión + ruido, semilla 42)",
  "texto": "semana,inversion_miles,ventas_miles\n1,8,92\n2,22,175\n3,16,154\n4,25,211\n5,19,145\n6,15,137\n7,30,225\n8,6,81\n9,18,138\n10,29,231\n11,5,86\n12,23,199\n13,15,132\n14,21,172\n15,16,113\n16,29,223\n17,2,59\n18,30,230\n19,19,168\n20,12,100\n21,5,79\n22,2,70\n23,25,213\n24,18,154\n"
 },
 {
  "nombre": "politicas.csv",
  "tema": "B01-T06",
  "ruta": "01_Historia_Data_Science/B01-T06/politicas.csv",
  "descripcion": "Políticas internas ficticias",
  "texto": "id,texto\nP1,\"Vacaciones: cada persona dispone de quince dias habiles de vacaciones por cada año trabajado.\"\nP2,\"Trabajo remoto: se permite trabajar remoto hasta dos dias por semana con acuerdo del lider.\"\nP3,\"Viaticos: los gastos de viaje se reembolsan presentando factura dentro de diez dias.\"\nP4,\"Capacitacion: la empresa apoya cursos relacionados con el cargo previa aprobacion.\"\n"
 },
 {
  "nombre": "evolucion_metodos.py",
  "tema": "B01",
  "ruta": "06_Proyectos_Integradores/B01/evolucion_metodos.py",
  "descripcion": "Experimento del proyecto integrador B01",
  "texto": "# Proyecto integrador B01. Requiere: pip install scikit-learn matplotlib\nimport time\nimport numpy as np\nfrom sklearn.datasets import load_digits\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.neighbors import NearestCentroid, KNeighborsClassifier\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.neural_network import MLPClassifier\n\nd = load_digits()\nXe, Xp, ye, yp = train_test_split(d.data / 16, d.target, test_size=0.3,\n                                  stratify=d.target, random_state=42)\n\nclass ReglaTinta:\n    \"\"\"Regla escrita a mano: decide solo por la cantidad de tinta.\"\"\"\n    def fit(self, X, y):\n        self.tinta = np.array([X[y == c].sum(1).mean() for c in range(10)])\n        return self\n    def predict(self, X):\n        return np.abs(X.sum(1)[:, None] - self.tinta).argmin(1)\n\nmodelos = {\n    \"1 Regla a mano\": ReglaTinta(),\n    \"2 Centroides (estadística)\": NearestCentroid(),\n    \"3 Regresión logística\": LogisticRegression(max_iter=2000),\n    \"4 Vecinos cercanos\": KNeighborsClassifier(3),\n    \"5 Red neuronal\": MLPClassifier((64,), max_iter=600, random_state=0),\n}\nfor nombre, m in modelos.items():\n    t = time.perf_counter()\n    m.fit(Xe, ye)\n    seg = time.perf_counter() - t\n    acierto = (m.predict(Xp) == yp).mean()\n    print(f\"{nombre:28s} exactitud {acierto:.3f}   entrenamiento {seg:.2f} s\")\n"
 },
 {
  "nombre": "README.md",
  "tema": "B01",
  "ruta": "06_Proyectos_Integradores/B01/README.md",
  "descripcion": "Cómo reproducir el proyecto",
  "texto": "# Proyecto B01: evolución de métodos\n\nDatos: load_digits de scikit-learn (UCI, https://doi.org/10.24432/C50P49, CC BY 4.0).\n\nReproducir: `pip install scikit-learn matplotlib` y `python evolucion_metodos.py`.\nLa investigación completa y la entrega están en la aplicación (Proyectos).\n"
 }
];
