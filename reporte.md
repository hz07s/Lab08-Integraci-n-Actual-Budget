# Pruebas de Integración - Análisis de Errores (Ejercicio 02)

## Integrantes


## Fecha

3 de julio de 2026

## 1. Introducción

El objetivo de este laboratorio es evaluar el comportamiento de integración del servidor real de Actual Budget ante condiciones de error. A diferencia del laboratorio simulado, esta suite llama funciones reales de `loot-core`, especialmente los handlers registrados para cuentas y funciones del módulo de sincronización.

Se implementaron 6 pruebas de integración: 2 sintácticas, 2 semánticas y 2 de resiliencia. Las pruebas usan SQLite en memoria para evitar modificar información real del proyecto y para mantener cada caso aislado.

## 2. Mapeo de la Frontera

El Subsistema A es el cliente de pruebas implementado con Vitest, que invoca funciones reales del servidor. El Subsistema B es el servidor real de Actual Budget ubicado en `packages/loot-core/src/server`, específicamente los handlers de cuentas y las funciones del módulo de sincronización.

El punto de entrega principal son las llamadas internas a handlers como `account-create`, `account-close` y `account-balance`, además de las funciones `applyMessages` y `batchMessages`. El protocolo de integración no es HTTP en este laboratorio, sino llamadas directas TypeScript contra el contrato interno de funciones del servidor.

## 3. Casos de Prueba de Error

### Sintácticos

**Caso 1: Crear cuenta sin `name`**

Entrada representativa:

```ts
createAccount({ balance: 0 })
```

Resultado esperado: la función debe lanzar un error porque el nombre de la cuenta es requerido por el modelo de datos.

**Caso 2: Crear cuenta con `balance` como string**

Entrada representativa:

```ts
createAccount({ name: 'Cuenta inválida', balance: 'abc' })
```

Resultado esperado: la función debe lanzar un error porque el balance no puede convertirse en un monto válido.

### Semánticos

**Caso 3: Cerrar cuenta con saldo pendiente**

Entrada representativa:

```ts
const accountId = await createAccount({ name: 'Cuenta con saldo' });
insertPostedTransaction(accountId, 500);
await closeAccount({ id: accountId });
```

Resultado esperado: la operación debe fallar con `balance is non-zero: transferAccountId is required` y el balance debe permanecer en 500.

**Caso 4: Cerrar cuenta inexistente**

Entrada representativa:

```ts
closeAccount({ id: 'account-inexistente' })
```

Resultado esperado: la operación debe fallar porque la cuenta no existe.

### Resiliencia

**Caso 5: Aplicar mensaje de sincronización con esquema inválido**

Entrada representativa:

```ts
applyMessages([
  {
    dataset: 'tabla_inexistente',
    row: 'row-1',
    column: 'name',
    value: 'Dato inválido',
    timestamp: Timestamp.send()
  }
])
```

Resultado esperado: la función debe propagar un error de tipo `invalid-schema`.

**Caso 6: Fallo durante `batchMessages` y recuperación posterior**

Entrada representativa:

```ts
await batchMessages(async () => {
  throw new Error('fallo simulado durante sincronización');
});
await createAccount({ name: 'Cuenta posterior al fallo' });
```

Resultado esperado: `batchMessages` debe propagar el error simulado, limpiar su estado interno y permitir una operación posterior exitosa.

## 4. Reporte de Incidentes

| ID | Tipo | Descripción | Resultado Esperado | Resultado Real | ¿Coincide? | Gravedad | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| INC-01 | Sintáctico | Creación de cuenta sin `name`. | La operación falla por datos incompletos. | Error lanzado por validación/modelo de datos. | Sí | Media | Corregido |
| INC-02 | Sintáctico | Creación de cuenta con `balance` como string. | La operación falla por tipo de dato inválido. | Error lanzado al procesar el monto inválido. | Sí | Media | Corregido |
| INC-03 | Semántico | Cierre de cuenta con saldo pendiente. | La operación falla y el balance se conserva. | `balance is non-zero: transferAccountId is required`; balance final 500. | Sí | Alta | Corregido |
| INC-04 | Semántico | Cierre de cuenta inexistente. | La operación falla porque la cuenta no existe. | `Account with ID account-inexistente not found.` | Sí | Alta | Corregido |
| INC-05 | Resiliencia | Aplicación de mensaje con dataset inexistente. | La sincronización rechaza el mensaje inválido. | Error `invalid-schema`. | Sí | Crítica | Corregido |
| INC-06 | Resiliencia | Fallo dentro de `batchMessages` y operación posterior. | Se propaga el error y el sistema permite seguir operando. | `fallo simulado durante sincronización`; creación posterior exitosa. | Sí | Alta | Corregido |

## 5. Evidencias

Agregar capturas de pantalla de:

- Ejecución del comando `npm test` desde `packages/lab08`.
- Resumen de Vitest mostrando `src/errors.integration.test.ts`.
- Resultado final con todas las pruebas aprobadas.

Espacio para evidencias:


## 6. Conclusiones

La suite implementada valida errores de integración contra funciones reales del servidor de Actual Budget. Las pruebas demuestran que las validaciones del modelo, las reglas de negocio de cuentas y el sistema de sincronización responden ante entradas inválidas o fallos internos.

Las 6 pruebas cubren los tres tipos solicitados por el ejercicio: sintácticos, semánticos y resiliencia. El uso de SQLite en memoria permitió ejecutar los casos sin afectar datos reales y con aislamiento entre pruebas.

Los resultados obtenidos muestran que el contrato interno de los handlers y funciones de sincronización permite detectar errores relevantes y propagarlos al cliente de pruebas de forma verificable.
