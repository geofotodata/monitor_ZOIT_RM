# Monitor ZOIT RM

## Nuestro propósito

**Acercar a la comunidad la información sobre el desarrollo turístico de su territorio.** Monitor ZOIT RM reúne los planes de acción de San José de Maipo, Pirque e Isla de Maipo para que sus habitantes, organizaciones e instituciones puedan conocer los compromisos, quiénes participan y qué antecedentes respaldan su seguimiento.

La plataforma busca contribuir a la transparencia, la coordinación público-privada y una participación mejor informada. No es un ranking de destinos ni una certificación de cumplimiento: es una herramienta de consulta y seguimiento de la información disponible.

## Tres territorios, una mirada compartida

- [Portal regional](https://geofotodata.github.io/monitor_ZOIT_RM/): panorama interactivo de las tres ZOIT.
- [San José de Maipo](https://geofotodata.github.io/monitor_ZOIT_RM/san-jose-de-maipo/): su plan, comunidad de actores y territorio cordillerano.
- [Pirque](https://geofotodata.github.io/monitor_ZOIT_RM/pirque/): su plan y su identidad turística y vitivinícola.
- [Isla de Maipo](https://geofotodata.github.io/monitor_ZOIT_RM/isla-de-maipo/): su plan y su identidad rural, patrimonial y vitivinícola.

Los tres portales comparten una estructura de consulta, pero mantienen contenidos, actores y antecedentes propios.

## ¿Qué puedes conocer?

- **El rumbo de cada plan:** misión, visión y horizonte de planificación, con acceso a sus fuentes.
- **Los compromisos:** acciones, estados informados, responsables, indicadores, metas y medios de verificación.
- **La gobernanza:** entidades identificadas y sus coincidencias con responsables de acciones.
- **El territorio:** delimitación geográfica ZOIT y procedencia de la cobertura.
- **Los antecedentes:** planes, actas, verificadores y otros documentos aprobados para consulta pública.
- **La declaratoria:** decreto, fecha de dictación, publicación oficial y término calculado del período inicial, distinguiéndolo del horizonte del plan.

El panorama regional permite comparar cantidades y proporciones de acciones por estado, filtrar un territorio y abrir los registros que explican cada cifra.

## ¿A quién está dirigida?

A habitantes de las tres comunas, organizaciones comunitarias, emprendedores, prestadores turísticos, integrantes de las mesas público-privadas e instituciones que participan en el desarrollo turístico local.

## Información pública con responsabilidad

La administración está separada del acceso ciudadano. Los cambios se preparan como borradores privados y solo se muestran cuando el moderador publica una versión aprobada del territorio correspondiente. Los documentos privados de Google Drive no se exponen por el solo hecho de adjuntarlos.

Los portales consultan esa publicación al abrirse. Si no está disponible, pueden utilizar una copia de respaldo identificada como tal. La fecha de publicación no certifica por sí sola la actualización o validación de todos los registros.

Para interpretar la información:

- Un recuento de acciones terminadas **no equivale a un avance global del plan** ni mide su impacto económico, social o ambiental.
- La falta de seguimiento o de un dato no se interpreta como incumplimiento ni como cero avance.
- La posición de los actores en la red no representa influencia ni relaciones institucionales no documentadas.
- Misión y visión se presentan como síntesis de lectura, con enlaces a la formulación original.
- El término inicial de la declaratoria se calcula según el artículo 18 del Decreto N.º 30/2016. Puede variar por prórrogas u otros actos posteriores; la plataforma no reemplaza una certificación de vigencia.

## ¿Qué es una ZOIT?

Una Zona de Interés Turístico es un instrumento de planificación integrada para territorios con condiciones especiales de atracción turística que requieren conservación y coordinación de inversiones. Su plan de acción organiza compromisos para el desarrollo sustentable del turismo.

Consulta el [marco oficial de las ZOIT en la Subsecretaría de Turismo](https://www.subturismo.gob.cl/desarrollo-de-destinos-y-gestion-territorial/zonas-de-interes-turistico/) y el [Reglamento, Decreto N.º 30/2016](https://www.bcn.cl/leychile/navegar?idNorma=1097480).

**Nuestro compromiso es hacer la información comprensible, trazable y útil para el territorio, sin sustituir las fuentes ni la responsabilidad de las instituciones que la generan.**

## Borrador de revisión: monitor 2027 (29-12-2026)

Esta rama es una propuesta de revisión, no una actualización del portal publicado.
- Conserva los portales públicos por territorio y la portada regional. Las 146 fichas de referencia contienen datos oficiales y **sin seguimiento validado**; esto no equivale a cero ejecución.
- Se retiran de las copias públicas los campos privados de evidencia, enlaces de Drive/planillas, notas de gestión y registros de ejecución sin validación. Se corrigen tres metas contrastadas con los PDF oficiales; se señalan dos inconsistencias de fuente para resolver con gobernanza.
- La API pública anterior y el administrador están fuera del repositorio, en Workers de Cloudflare. La consulta de esta rama utiliza exclusivamente JSON estático revisable, no llama a esa API. No se modifica el Worker ni el enlace al administrador existente. Antes de integrar o publicar en producción hay que revisar sus rutas, autorización y almacenamiento, y sustituir el JSON por resúmenes explícitamente aprobados.
- El nuevo administrador requiere identidad verificada por el servidor, permiso por territorio y almacenamiento privado. Roles: propietario (todas las ZOIT, administra accesos), moderador municipal (solo sus ZOIT), lector privado (solo evidencia de los territorios autorizados), público (solo resumen aprobado). Las ACL de Drive se administran por separado; nunca se comparten evidencias mediante enlaces públicos. No se almacenan correos, IDs de carpetas, secretos ni archivos de evidencia en este repositorio público.
- El monitor privado debe mantener los años 1–4 y el acumulado. No convertir valores desconocidos en cero ni sumar metas no aditivas. Separa documento oficial y ejecución, y exige evidencia revisada para publicar una conclusión.
- Verificación local: `python tests/check-public-data.py`, y `node --input-type=module --check < assets/portal.js` y `node --input-type=module --check < assets/regional-dashboard.js`.
- Reversión: mantener `main` y los Workers vigentes; no fusionar esta rama hasta confirmar la migración de datos y la publicación autorizada. Los históricos públicos previos no se reescriben.
