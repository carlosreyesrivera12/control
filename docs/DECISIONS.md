# Decisiones de CR
- 2026-10-27 · MIBA: módulo de logística de empresa en archivo aparte (`MIBA.html`), abierto desde el panel izquierdo; datos en `cu1/miba`, separado de `cu1/controlunificado`.
- 2026-10-31 · CCIB: pestaña dentro del monolito (no otro repo); el cliente marca zonas en los planos reales y el personal sale de la tabla de reglas; datos en `cu1/ccib`.
- 2026-10-31 · CCIB: sin perfiles L/A; un solo número de personas por zona y fase.
- 2026-10-31 · CCIB: cada zona muestra CCIB (cliente pide) a la izquierda y Logística (proveedor aporta) a la derecha.
- 2026-10-31 · CCIB: un turno por persona y día (nunca doble); turnos iguales = h/día ÷ jornada máx.; parámetros laborales editables (ET por defecto).
- 2026-10-31 · CCIB: coordinador del proveedor por turno como único interlocutor de CCIB; reemplazos registrados; zonas activables y plantillas de zonas por tipo de evento.
- 2026-10-31 · CCIB: descanso semanal flexible (≥36 h seguidas, 72 h cada 14 días, acumulable); los días libres los asigna la app, no CR.
- 2026-10-31 · CCIB: prioridad = cada empleado con el máximo de días de trabajo seguidos (sin días parados), con el mínimo de personas.
- 2026-11-27 · CLOT: sistema para consultorio odontológico (Clínica Dental Clot) como pestaña encima de CCIB, en `CLOT.html`; acceso para todos los usuarios; datos en `cu1/clot`; si sirve al cliente se pasa a un repo propio.
