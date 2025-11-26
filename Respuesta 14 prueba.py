import pandas as pd
import numpy as np

# 1 VALOR MATRÍCULA (PESOS)
valores_mat = df['VALOR MATRICULA (PESOS)'].dropna()

varianza_mat = valores_mat.var()
desv_est_mat = valores_mat.std()
cv_mat = (desv_est_mat / valores_mat.mean()) * 100

print("\n--- VALOR MATRÍCULA (PESOS) ---")
print(f"Varianza: {varianza_mat:,.2f}")
print(f"Desviación Estándar (σ): {desv_est_mat:,.2f}")
print(f"Coeficiente de Variación (CV): {cv_mat:.2f}%")

# 2 AÑO DE INGRESO
valores_ingreso = df['AÑO INGRESO'].dropna()

varianza_ing = valores_ingreso.var()
desv_est_ing = valores_ingreso.std()
cv_ing = (desv_est_ing / valores_ingreso.mean()) * 100

print("\n--- AÑO DE INGRESO ---")
print(f"Varianza: {varianza_ing:,.2f}")
print(f"Desviación Estándar (σ): {desv_est_ing:.2f}")
print(f"Coeficiente de Variación (CV): {cv_ing:.2f}%")