"""B01-T01 · Demostración: ¿cuánto vende una tienda en un día típico?

Datos SINTÉTICOS creados para el curso (ventas diarias en miles de COP).
Requiere Python 3.8+ y, solo para el gráfico, matplotlib.
"""
import csv
import statistics
from pathlib import Path

CARPETA = Path(__file__).parent


def leer_ventas(ruta):
    with open(ruta, encoding="utf-8", newline="") as archivo:
        return [float(fila["ventas_miles_cop"]) for fila in csv.DictReader(archivo)]


def resumir(valores):
    if not valores:
        raise ValueError("No hay datos para resumir")
    return {
        "n": len(valores),
        "suma": sum(valores),
        "media": sum(valores) / len(valores),
        "mediana": statistics.median(valores),
        "rango": max(valores) - min(valores),
    }


def main():
    ventas = leer_ventas(CARPETA / "ventas_tienda.csv")
    todo = resumir(ventas)
    sin_dia_9 = resumir(ventas[:-1])

    # Comprobación: nuestro cálculo coincide con la librería estándar
    assert abs(todo["media"] - statistics.mean(ventas)) < 1e-9

    for nombre, r in (("Los 9 dias", todo), ("Sin el dia 9", sin_dia_9)):
        print(f"{nombre}: n={r['n']}  suma={r['suma']:.0f}  media={r['media']:.2f}  "
              f"mediana={r['mediana']:.2f}  rango={r['rango']:.0f}")

    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
    except ImportError:
        print("Sin matplotlib: se omite el grafico (pip install matplotlib)")
        return

    plt.figure(figsize=(8, 4.5))
    plt.bar(range(1, len(ventas) + 1), ventas, color="#4c78a8")
    plt.axhline(todo["media"], color="#d62728", label=f"Media {todo['media']:.1f}")
    plt.axhline(todo["mediana"], color="#2ca02c", linestyle="--",
                label=f"Mediana {todo['mediana']:.1f}")
    plt.xlabel("Día")
    plt.ylabel("Ventas (miles de COP)")
    plt.title("Ventas diarias (datos sintéticos)")
    plt.legend()
    plt.tight_layout()
    plt.savefig(CARPETA / "ventas_media_mediana.png", dpi=150)
    print("Grafico guardado: ventas_media_mediana.png")


if __name__ == "__main__":
    main()
