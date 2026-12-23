# Proyecto integrador B01. Requiere: pip install scikit-learn matplotlib
import time
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neighbors import NearestCentroid, KNeighborsClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier

d = load_digits()
Xe, Xp, ye, yp = train_test_split(d.data / 16, d.target, test_size=0.3,
                                  stratify=d.target, random_state=42)

class ReglaTinta:
    """Regla escrita a mano: decide solo por la cantidad de tinta."""
    def fit(self, X, y):
        self.tinta = np.array([X[y == c].sum(1).mean() for c in range(10)])
        return self
    def predict(self, X):
        return np.abs(X.sum(1)[:, None] - self.tinta).argmin(1)

modelos = {
    "1 Regla a mano": ReglaTinta(),
    "2 Centroides (estadística)": NearestCentroid(),
    "3 Regresión logística": LogisticRegression(max_iter=2000),
    "4 Vecinos cercanos": KNeighborsClassifier(3),
    "5 Red neuronal": MLPClassifier((64,), max_iter=600, random_state=0),
}
for nombre, m in modelos.items():
    t = time.perf_counter()
    m.fit(Xe, ye)
    seg = time.perf_counter() - t
    acierto = (m.predict(Xp) == yp).mean()
    print(f"{nombre:28s} exactitud {acierto:.3f}   entrenamiento {seg:.2f} s")
