# Cómo contribuir

Gracias por ayudar. Cualquier aporte cuenta: corregir una errata, mejorar una explicación, añadir preguntas o escenarios, o mejorar la interfaz.

## Reglas de oro

1. **Contenido original.** Nada copiado del examen real, de *dumps* ni de cursos de pago. Escribe a partir de la [documentación oficial](https://docs.aws.amazon.com/).
2. **Exactitud primero.** Si afirmas un límite o comportamiento (p. ej. «Encrypt de KMS admite 4 KB»), debe ser verificable. Incluye el enlace en la descripción del PR.
3. **Enseña, no solo evalúa.** Toda pregunta lleva una explicación que diga por qué la correcta lo es y por qué falla el distractor más tentador.
4. **Alcance DVA-C03.** Usa las [tareas y servicios en alcance](https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/developer-associate-03.html). Evita servicios fuera de alcance (SageMaker AI, Rekognition, Polly, etc.).

## Flujo de trabajo

1. Haz un *fork* y crea una rama: `git checkout -b pregunta/lambda-concurrencia`.
2. Edita los archivos de `data/` (ver [guía de contenido](docs/CONTENT-GUIDE.md)).
3. Valida: `node scripts/validate.js` (requiere Node 18+; sin dependencias).
4. Pruébalo en el navegador: abre `index.html`, o `python3 -m http.server`.
5. Abre un *Pull Request* con la plantilla. Un PR = un tema (p. ej. «5 preguntas de la tarea 3.2»).

Para cambios grandes (nuevas secciones, cambios de interfaz o de formato de datos), abre antes un *issue* para acordarlo.

## Qué se necesita más

Mira el recuento por tarea que imprime `node scripts/validate.js`. Las tareas con menos preguntas (ahora mismo **3.1, 3.2, 2.3 y 4.2**) son prioridad. También se agradecen escenarios nuevos, sobre todo de contenedores (ECS/EKS), AppConfig, Step Functions y servicios de IA.

## Estilo

- Español neutro. Los nombres de servicios y parámetros en su forma oficial (`ReportBatchItemFailures`, `ConditionExpression`).
- Código y parámetros dentro de `<code>…</code>` en las fichas; en preguntas y opciones va texto plano (se escapa el HTML).
- Preguntas de escenario («¿qué haces?») mejor que de memorización pura.
- Distractores plausibles, de longitud similar a la correcta. Nada de «Todas las anteriores».
- En respuesta múltiple, indica cuántas elegir en el enunciado: «(Elige DOS)».
- JavaScript plano, sin frameworks ni dependencias nuevas, salvo acuerdo previo en un issue.

## Checklist del PR

- [ ] `node scripts/validate.js` pasa
- [ ] Contenido original y verificado con documentación oficial (enlaces en el PR)
- [ ] Cada pregunta tiene explicación útil
- [ ] Probado en el navegador (sin errores en consola)

## Conducta

Sé respetuoso y constructivo. Las críticas se dirigen al contenido, no a las personas.
