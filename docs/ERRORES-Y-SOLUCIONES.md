# Errores y soluciones
- 2026-10-27 · Nodo nuevo en RTDB denegado por las reglas cerradas → cada nodo nuevo bajo `cu1/` necesita su regla; MIBA cae a localStorage y avisa si no tiene permiso.
- 2026-10-31 · RTDB convierte objetos con claves numéricas (salas 111…) en arrays → CCIB guarda reglas y pedidos como JSON en texto (`j`).
- 2026-10-31 · CCIB: ajuste a 0 personas se ignoraba (comprobación «truthy») → comparar con `!= null`.
- 2026-10-31 · CCIB: horario por defecto de desmontaje nocturno inventado → por defecto de día; los horarios los fija CR.
- Marriage: ventanas/opciones redondas en temas con --br:999px → limitar radios con min(var(--br),10px) en .card y .opt.
- Marriage web: probar siempre a 1830 px (pantalla de CR) además de 1280/1024/390 antes de entregar.
- 2026-12-10: Error: botón Ahorcado invisible en FUTURE → los módulos nuevos necesitan también botón en future/fx.js + panel buXxxOv, no solo la pestaña clásica.
