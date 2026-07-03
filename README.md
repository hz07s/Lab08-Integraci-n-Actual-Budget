# Lab 08 - Pruebas de Integración con Funciones Reales

Este laboratorio contiene pruebas de error contra funciones reales del servidor de Actual Budget. Las pruebas usan SQLite en memoria para no modificar bases de datos reales.

## Ejecución

Desde la raíz del repositorio:

```bash
cd packages/lab08
npm install
npm test
```

También puedes ejecutarlas desde `packages/lab08` con:

```bash
npm test
```

## Contenido

- `src/errors.integration.test.ts`: suite principal con casos sintácticos, semánticos y de resiliencia.
- `vitest.config.ts`: configuración de Vitest para resolver alias internos de `loot-core`.
- `tsconfig.json`: configuración TypeScript mínima para el laboratorio.
- `reporte.md`: informe del Ejercicio 02.
