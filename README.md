# Proyecto Esco Para Todos Móvil
---
# Guía de Configuración y Desarrollo

Este repositorio contiene el código fuente de la aplicación móvil, desarrollada con **React (JSX)** para el frontend y **Capacitor** para empaquetar la aplicación como aplicación nativa en Android.

---

## Flujo de Trabajo de Desarrollo

### 1. Configuración Inicial

Si es la primera vez que configuras el proyecto:

1. **Clona el repositorio:**
    ```bash
    git clone https://github.com/MasterDASW/2024-2025-dsa-movil-dsa_grupo_c.git
    cd 2024-2025-dsa-movil-dsa_grupo_c
    ```

2. **Instala las dependencias necesarias:**  
    ```bash
    npm install
    ```  
    Esto incluye React, Ionic, Capacitor y TypeScript (que Capacitor usa internamente).

3. **Añade la plataforma Android:**  
    ```bash
    npx cap add android
    ```  
    **Nota:** La carpeta `android` se genera automáticamente y **no debe subirse a Git**. Está incluida en `.gitignore`.

---

### 2. Desarrollo y Pruebas en el Navegador

Para trabajar de forma rápida y ver cambios al instante:  
```bash
npm run dev
```
Esto iniciará un servidor local con Vite y recargará la aplicación automáticamente al guardar cambios.

---

### 3. Compilación y Pruebas en Android

Cuando quieras probar la app en un emulador o dispositivo físico:

1. **Compila la aplicación:**  
    ```bash
    npm run build
    ```  
    Esto genera la versión optimizada dentro de `dist/`.

2. **Sincroniza los archivos con el proyecto Android:**  
    ```bash
    npx cap sync android
    ```  
    Esto copia la web compilada al proyecto nativo y configura los plugins de Capacitor.

3. **Abre el proyecto en Android Studio:**  
    ```bash
    npx cap open android
    ```  
    Desde ahí puedes ejecutar la app en un dispositivo o emulador.

---

### 4. Flujo de Trabajo Diario

Después de la configuración inicial, el ciclo de desarrollo típico es:

1. **Editar código** en `src/`
2. **Compilar:** `npm run build`
3. **Sincronizar:** `npx cap sync android`
4. **Ejecutar en Android Studio:** `npx cap open android`

---
