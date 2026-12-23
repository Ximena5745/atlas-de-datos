# B01-T01 · Practica guiada: tiempos de espera en urgencias (datos SINTETICOS)
# Completa las lineas marcadas con ___ y ejecuta:  python practica_urgencias.py
# Primero calcula a mano; despues usa este codigo para comprobarte.
import statistics

espera_min = [18, 25, 22, 31, 19, 27, 24, 95, 21, 28]

n = ___                     # cuantos pacientes hay
media = ___                 # suma dividida entre n (usa sum y n)
ordenados = ___             # la lista de menor a mayor
mediana = ___               # con n par: promedio de los dos valores centrales
                            # ojo: en Python las posiciones empiezan en 0

print("n =", n)
print("media =", round(media, 2))
print("ordenados =", ordenados)
print("mediana =", mediana)

# Comprobacion automatica contra la libreria estandar
assert abs(media - statistics.mean(espera_min)) < 1e-9, "Revisa la media"
assert mediana == statistics.median(espera_min), "Revisa la mediana"
print("Todo coincide")

# Experimento: cambia el 95 por 250, vuelve a ejecutar y anota que cambio.
