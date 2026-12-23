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
  "nombre": "resenas.csv",
  "tema": "B02-T01",
  "ruta": "02_Tipos_Datos_Formatos/B02-T01/resenas.csv",
  "descripcion": "Reseñas de clientes (sintéticas)",
  "texto": "id,canal,texto,estrellas\n1,web,Entrega rapida y producto excelente. Pedido 1001,5\n2,app,Llego tarde y la caja estaba rota. Pedido 1002,1\n3,web,Buen precio pero el soporte no responde. Pedido 1003,3\n4,web,\"Excelente atencion, volveria a comprar. Pedido 1004\",5\n5,app,\"El producto no funciona, quiero reembolso. Pedido 1005\",1\n6,app,Todo bien. Pedido 1006,4\n7,app,\"Demora de una semana, muy mal. Pedido 1007\",2\n8,web,Muy buena calidad. Pedido 1008,5\n9,web,\"No tuve ningun problema, todo perfecto. Pedido 1009\",5\n10,app,Que buena forma de perder el dinero. Pedido 1010,1\n"
 },
 {
  "nombre": "encuesta.csv",
  "tema": "B02-T02",
  "ruta": "02_Tipos_Datos_Formatos/B02-T02/encuesta.csv",
  "descripcion": "Encuesta con distintos tipos de variable (sintética, semilla 2026)",
  "texto": "persona,ciudad,nivel_estudios,satisfaccion,edad,temperatura_c,ingreso_millones\n1,Bogota,bachiller,1,37,27.9,2.15\n2,Medellin,posgrado,3,32,20.8,2.23\n3,Medellin,bachiller,3,24,23.5,1.96\n4,Medellin,profesional,1,42,20.2,2.43\n5,Medellin,posgrado,1,46,22.6,4.65\n6,Cali,posgrado,5,35,28.4,2.88\n7,Medellin,tecnico,2,22,30.4,2.89\n8,Medellin,posgrado,4,28,22.2,3.32\n9,Cali,profesional,5,44,25.4,1.19\n10,Medellin,posgrado,4,46,17.4,4.82\n11,Bogota,profesional,4,48,22.7,4.64\n12,Cali,profesional,4,25,21.5,1.69\n13,Medellin,posgrado,1,60,18.5,2.71\n14,Medellin,posgrado,2,47,29.6,1.44\n15,Medellin,bachiller,5,31,18.2,4.13\n16,Cali,profesional,2,19,19.3,3.7\n17,Cali,tecnico,5,33,22.0,1.24\n18,Medellin,profesional,1,45,25.4,4.54\n19,Cali,posgrado,2,52,27.7,2.45\n20,Cali,profesional,1,20,22.7,2.2\n21,Cali,bachiller,4,48,23.7,3.7\n22,Medellin,tecnico,4,58,19.7,3.53\n23,Bogota,posgrado,1,31,25.0,1.23\n24,Bogota,posgrado,2,49,26.1,3.06\n25,Medellin,tecnico,2,61,28.4,2.31\n26,Cali,bachiller,4,38,17.2,1.62\n27,Cali,profesional,4,30,19.5,2.67\n28,Medellin,profesional,1,32,17.9,3.36\n29,Medellin,tecnico,1,41,28.4,1.81\n30,Medellin,tecnico,1,58,26.2,3.04\n31,Bogota,profesional,5,36,25.4,1.47\n32,Bogota,bachiller,3,30,25.0,1.66\n33,Medellin,bachiller,3,39,16.7,1.65\n34,Cali,bachiller,1,62,23.5,2.03\n35,Medellin,bachiller,4,39,24.3,3.13\n36,Medellin,bachiller,3,51,25.6,4.93\n37,Cali,bachiller,4,20,18.8,1.6\n38,Bogota,profesional,4,39,24.0,2.85\n39,Medellin,profesional,1,46,23.8,2.22\n40,Bogota,posgrado,2,27,17.1,2.94\n"
 },
 {
  "nombre": "demanda.csv",
  "tema": "B02-T03",
  "ruta": "02_Tipos_Datos_Formatos/B02-T03/demanda.csv",
  "descripcion": "Demanda mensual 2022-2025 (sintética: tendencia, estacionalidad y ruido)",
  "texto": "mes,unidades\n2022-01,181\n2022-02,173\n2022-03,205\n2022-04,209\n2022-05,202\n2022-06,225\n2022-07,219\n2022-08,216\n2022-09,218\n2022-10,220\n2022-11,251\n2022-12,290\n2023-01,210\n2023-02,201\n2023-03,238\n2023-04,231\n2023-05,227\n2023-06,256\n2023-07,259\n2023-08,253\n2023-09,246\n2023-10,248\n2023-11,285\n2023-12,320\n2024-01,225\n2024-02,242\n2024-03,265\n2024-04,251\n2024-05,268\n2024-06,280\n2024-07,278\n2024-08,268\n2024-09,277\n2024-10,298\n2024-11,304\n2024-12,354\n2025-01,246\n2025-02,276\n2025-03,305\n2025-04,290\n2025-05,298\n2025-06,322\n2025-07,297\n2025-08,312\n2025-09,317\n2025-10,313\n2025-11,349\n2025-12,375\n"
 },
 {
  "nombre": "entregas.csv",
  "tema": "B02-T04",
  "ruta": "02_Tipos_Datos_Formatos/B02-T04/entregas.csv",
  "descripcion": "Entregas georreferenciadas (sintéticas)",
  "texto": "entrega,ciudad,lat,lon,valor_miles\n1,Medellin,6.26407,-75.64951,63\n2,Medellin,6.1875,-75.52292,90\n3,Cali,3.43993,-76.71511,29\n4,Cali,3.47193,-76.43689,318\n5,Medellin,6.132,-75.63598,214\n6,Cali,3.51068,-76.54584,349\n7,Cali,3.48456,-76.48206,63\n8,Bogota,4.70608,-74.11678,153\n9,Medellin,6.30874,-75.56369,117\n10,Bogota,4.74467,-74.09682,166\n11,Medellin,6.27703,-75.544,342\n12,Bogota,4.75246,-74.13115,236\n13,Medellin,6.28502,-75.68069,295\n14,Bogota,4.70886,-74.08405,181\n15,Cali,3.45937,-76.52253,79\n16,Cali,3.41341,-76.59986,21\n17,Medellin,6.28311,-75.56448,292\n18,Bogota,4.68038,-74.0941,74\n19,Medellin,6.14271,-75.57115,392\n20,Bogota,4.66015,-74.02496,351\n21,Bogota,4.64781,-73.98245,81\n22,Cali,3.35875,-76.54315,369\n23,Medellin,6.28399,-75.60375,55\n24,Bogota,4.74213,-74.15297,155\n25,Cali,3.45865,-76.48817,279\n26,Cali,3.39846,-76.43705,390\n27,Cali,3.4837,-76.57169,110\n28,Bogota,4.72323,-74.10507,372\n29,Medellin,6.24657,-75.62735,322\n30,Medellin,6.25648,-75.52848,310\n31,Cali,3.44737,-76.58492,188\n32,Bogota,4.67014,-73.98522,247\n33,Medellin,6.2869,-75.52543,139\n34,Medellin,6.30721,-75.59213,83\n35,Medellin,6.22907,-75.52771,225\n36,Medellin,6.32265,-75.5702,365\n37,Medellin,6.20487,-75.51655,273\n38,Cali,3.52294,-76.63313,361\n39,Cali,3.39973,-76.5375,351\n40,Medellin,6.29097,-75.56239,108\n41,Bogota,4.70268,-73.99468,86\n42,Medellin,6.18351,-75.61373,263\n43,Medellin,6.23669,-75.56927,132\n44,Cali,3.52288,-76.46473,157\n45,Medellin,6.27805,-75.57718,254\n46,Cali,3.44013,-76.46248,60\n47,Cali,3.42998,-76.59019,25\n48,Bogota,4.7857,-73.96085,257\n49,Bogota,4.68695,-74.09092,178\n50,Bogota,4.63914,-74.10451,368\n51,Cali,3.42972,-76.54068,158\n52,Medellin,6.30475,-75.56356,282\n53,Bogota,4.82055,-74.08,356\n54,Cali,3.42694,-76.49319,330\n55,Medellin,6.24052,-75.47743,148\n56,Bogota,4.69443,-74.09298,266\n57,Medellin,6.24197,-75.49717,121\n58,Medellin,6.22978,-75.48597,224\n59,Medellin,6.2473,-75.56464,230\n60,Bogota,4.70013,-74.14318,280\n"
 },
 {
  "nombre": "sedes.csv",
  "tema": "B02-T04",
  "ruta": "02_Tipos_Datos_Formatos/B02-T04/sedes.csv",
  "descripcion": "Sedes en coordenadas aproximadas de tres ciudades",
  "texto": "sede,ciudad,lat,lon\nS1,Bogota,4.711,-74.072\nS2,Medellin,6.244,-75.581\nS3,Cali,3.452,-76.532\n"
 },
 {
  "nombre": "pedido.json",
  "tema": "B02-T05",
  "ruta": "02_Tipos_Datos_Formatos/B02-T05/pedido.json",
  "descripcion": "Pedidos anidados (sintéticos)",
  "texto": "{\n  \"pedidos\": [\n    {\n      \"id\": 1,\n      \"cliente\": {\n        \"nombre\": \"Cliente A\",\n        \"ciudad\": \"Cali\"\n      },\n      \"items\": [\n        {\n          \"sku\": \"X1\",\n          \"cant\": 2,\n          \"precio\": 15000\n        },\n        {\n          \"sku\": \"Y2\",\n          \"cant\": 1,\n          \"precio\": 42000\n        }\n      ]\n    },\n    {\n      \"id\": 2,\n      \"cliente\": {\n        \"nombre\": \"Cliente B\",\n        \"ciudad\": \"Pasto\"\n      },\n      \"items\": [\n        {\n          \"sku\": \"X1\",\n          \"cant\": 5,\n          \"precio\": 15000\n        }\n      ]\n    }\n  ]\n}"
 },
 {
  "nombre": "proveedores_latin.txt",
  "tema": "B02-T05",
  "ruta": "02_Tipos_Datos_Formatos/B02-T05/proveedores_latin.txt",
  "descripcion": "Archivo delimitado con formato local (sintético)",
  "texto": "codigo;nombre;precio;fecha\n00123;Café Andino;1.250,50;03/04/2025\n00456;Ñame del Sur;980,00;12/11/2025\n00789;Panela \"La Ceiba\";2.100,75;01/02/2025\n"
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
 },
 {
  "nombre": "catalogo.json",
  "tema": "B02",
  "ruta": "06_Proyectos_Integradores/B02/catalogo.json",
  "descripcion": "Proyecto B02: catálogo de productos",
  "texto": "{\n \"productos\": [\n  {\n   \"id\": \"P1\",\n   \"nombre\": \"Cuaderno\",\n   \"precio\": {\n    \"valor\": 6000,\n    \"moneda\": \"COP\"\n   },\n   \"categoria\": \"papeleria\"\n  },\n  {\n   \"id\": \"P2\",\n   \"nombre\": \"Morral\",\n   \"precio\": {\n    \"valor\": 85000,\n    \"moneda\": \"COP\"\n   },\n   \"categoria\": \"accesorios\"\n  },\n  {\n   \"id\": \"P3\",\n   \"nombre\": \"Lampara\",\n   \"precio\": {\n    \"valor\": 42000,\n    \"moneda\": \"COP\"\n   },\n   \"categoria\": \"hogar\"\n  },\n  {\n   \"id\": \"P4\",\n   \"nombre\": \"Termo\",\n   \"precio\": {\n    \"valor\": 38000,\n    \"moneda\": \"COP\"\n   },\n   \"categoria\": \"hogar\"\n  },\n  {\n   \"id\": \"P5\",\n   \"nombre\": \"Audifonos\",\n   \"precio\": {\n    \"valor\": 120000,\n    \"moneda\": \"COP\"\n   },\n   \"categoria\": \"tecnologia\"\n  },\n  {\n   \"id\": \"P6\",\n   \"nombre\": \"Agenda\",\n   \"precio\": {\n    \"valor\": 18000,\n    \"moneda\": \"COP\"\n   },\n   \"categoria\": \"papeleria\"\n  }\n ]\n}"
 },
 {
  "nombre": "clientes_crm.txt",
  "tema": "B02",
  "ruta": "06_Proyectos_Integradores/B02/clientes_crm.txt",
  "descripcion": "Proyecto B02: clientes separados por barras",
  "texto": "cliente_id|ciudad|segmento\nC01|bogota |persona\nC02|bogota |empresa\nC03|bogota |empresa\nC04|Medellín|empresa\nC05|bogota |empresa\nC06|Medellin|empresa\nC07|Medellín|empresa\nC08|BOGOTÁ|empresa\nC09|bogota |persona\nC10|Medellin|empresa\nC11|Bogota|persona\nC12|BOGOTÁ|persona\n"
 },
 {
  "nombre": "ventas_crudas.csv",
  "tema": "B02",
  "ruta": "06_Proyectos_Integradores/B02/ventas_crudas.csv",
  "descripcion": "Proyecto B02: pedidos con errores sembrados (sintéticos)",
  "texto": "pedido_id,cliente_id,producto_id,cantidad,fecha\n1,C09,P3,8,2025-06-24\n2,C02,P5,9,2025-06-07\n3,C06,P4,6,2025-06-02\n4,C06,P3,3,2025-06-19\n5,C09,P2,5,2025-01-20\n6,C09,P4,2,2025-05-16\n7,C04,P1,8,2025-06-05\n8,C04,P4,-2,2025-03-03\n9,C03,P5,4,2025-05-15\n10,C12,P4,3,2025-03-11\n11,C11,P3,6,2025-05-24\n12,C07,P5,9,2025-06-16\n13,C03,P5,9,2025-02-18\n14,C12,P2,3,2025-02-09\n15,C10,P1,1,2025-06-18\n16,C05,P2,3,2025-03-13\n17,C09,P6,6,2025-03-10\n18,C08,P2,3,2025-02-02\n19,C01,P2,3,2025-06-27\n20,C11,P5,8,31/02/2025\n21,C01,P3,4,2025-05-20\n22,C06,P5,2,2025-05-12\n23,C11,P6,7,2025-04-30\n24,C06,P2,9,2025-02-09\n25,C08,P1,1,2025-01-11\n26,C06,P5,5,2025-01-25\n27,C01,P2,9,2025-03-26\n28,C02,P4,7,2025-02-18\n29,C03,P2,4,2025-02-21\n30,C08,P2,6,2025-06-19\n31,C09,P4,7,2025-02-10\n32,C06,P6,4,2025-04-28\n33,C11,P6,8,2025-03-21\n34,C99,P4,2,2025-05-24\n35,C12,P2,2,2025-02-24\n36,C06,P6,3,2025-01-21\n37,C03,P2,7,2025-01-30\n38,C07,P1,9,2025-02-18\n39,C11,P6,5,2025-02-07\n40,C12,P3,7,2025-03-15\n41,C08,P5,8,2025-01-03\n42,C06,P9,3,2025-03-11\n43,C03,P5,4,2025-01-28\n44,C08,P4,1,2025-04-02\n45,C11,P5,6,2025-06-28\n46,C11,P1,8,2025-03-07\n47,C06,P5,9,2025-04-30\n48,C02,P3,5,2025-05-16\n49,C02,P5,1,2025-01-10\n50,C09,P4,2,2025-01-18\n51,C11,P5,8,2025-04-09\n52,C08,P5,1,2025-06-07\n53,C06,P2,1,2025-02-09\n54,C07,P1,3,2025-01-27\n55,C05,P1,1,2025-05-17\n56,C10,P5,,2025-01-19\n57,C12,P2,5,2025-03-27\n58,C04,P3,8,2025-05-01\n59,C04,P4,4,2025-06-26\n60,C06,P4,1,2025-05-12\n61,C04,P5,3,2025-05-06\n62,C04,P1,8,2025-04-23\n63,C07,P4,9,2025-06-01\n64,C08,P2,7,2025-01-05\n65,C09,P4,3,2025-01-09\n66,C04,P5,6,2025-03-17\n67,C07,P6,1,2025-03-10\n68,C10,P5,3,2025-04-01\n69,C02,P5,6,2025-05-16\n70,C10,P1,9,2025-02-25\n71,C08,P4,2,2025-02-13\n72,C07,P4,1,2025-01-28\n73,C04,P1,5,2025-03-04\n74,C09,P3,6,2025-02-13\n75,C05,P2,1,2025-01-22\n76,C12,P6,9,2025-02-25\n77,C08,P5,1,2025-01-30\n78,C12,P4,9,2025-04-02\n79,C01,P2,8,2025-06-11\n80,C05,P1,3,2025-01-13\n81,C02,P3,4,2025-06-16\n82,C05,P5,1,2025-01-02\n83,C05,P1,9,2025-05-01\n84,C09,P6,9,2025-02-12\n85,C09,P2,8,2025-05-30\n86,C09,P3,4,2025-01-14\n87,C07,P4,2,2025-05-18\n88,C01,P1,7,2025-03-04\n89,C09,P1,8,2025-04-09\n90,C10,P2,3,2025-06-22\n91,C03,P5,4,2025-03-02\n92,C06,P4,5,2025-05-10\n93,C11,P2,8,2025-06-15\n94,C01,P3,2,2025-01-24\n95,C10,P5,4,2025-02-03\n96,C12,P2,6,2025-05-02\n97,C08,P5,2,2025-02-14\n98,C01,P4,2,2025-02-05\n99,C08,P6,7,2025-06-28\n100,C10,P3,9,2025-06-21\n101,C02,P6,1,2025-04-02\n102,C05,P2,2,2025-06-16\n103,C04,P3,3,2025-04-07\n104,C12,P5,1,2025-03-20\n105,C06,P6,3,2025-01-08\n106,C10,P1,4,2025-04-28\n107,C08,P2,9,2025-06-20\n108,C08,P1,2,2025-06-19\n109,C01,P5,9,2025-02-02\n110,C03,P4,5,2025-03-21\n111,C08,P5,5,2025-01-06\n112,C07,P6,1,2025-02-08\n113,C10,P1,2,2025-04-24\n114,C06,P4,2,2025-02-28\n115,C05,P4,8,2025-04-09\n116,C05,P4,7,2025-03-18\n117,C05,P3,3,2025-05-01\n118,C10,P5,1,2025-01-27\n119,C04,P6,5,2025-02-22\n120,C04,P6,6,2025-04-14\n4,C06,P3,3,2025-06-19\n61,C04,P5,3,2025-05-06\n"
 }
];
