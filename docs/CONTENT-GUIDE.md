# Guía de contenido

Todo el contenido vive en `data/*.js` como objetos JavaScript. No hay build: guarda y recarga el navegador.

## Preguntas — `data/questions.js`

```js
{ id:"q101", t:"1.2",
  q:"Enunciado, preferiblemente un escenario breve y una pregunta concreta.",
  o:["Opción correcta","Distractor plausible","Distractor plausible","Distractor plausible"],
  a:[0],
  e:"Por qué la correcta lo es y por qué el distractor tentador no." }
```

| Campo | Regla |
|---|---|
| `id` | `q` + número, único. Usa el siguiente libre. |
| `t` | Tarea oficial (`"1.1"` … `"4.3"`, ver `data/lessons.js`). El dominio se deduce del primer dígito. |
| `q` | Texto plano. |
| `o` | 4–6 opciones, sin duplicados. **El orden se baraja en pantalla**, así que puedes poner la correcta en cualquier posición. |
| `a` | Índices correctos en `o`. Un índice = respuesta única; varios = múltiple (indícalo en `q`, «Elige DOS»). |
| `e` | Explicación, mínimo 20 caracteres. |

## Escenarios — `data/scenarios.js`

```js
{ id:"s9", title:"Título corto", d:[1,4], tasks:["1.1","4.3"], level:"Fácil|Medio|Difícil",
  story:"Situación inicial en 2–3 frases.",
  steps:[
    { ctx:"Qué ha pasado ahora (síntoma, métrica o requisito nuevo).",
      q:"Decisión a tomar", o:[…], a:[0], e:"…" },
    // mínimo 3 pasos, cada uno parte del resultado del anterior
  ],
  takeaway:"La lección en una frase." }
```

Un buen escenario introduce **un problema nuevo en cada paso** como consecuencia del anterior, y evita pasos que se puedan contestar sin leer el contexto.

## Fichas de estudio — `data/lessons.js`

Cada tarea de `TASKS` tiene:

- `points`: viñetas con HTML (`<b>`, `<code>`, `<i>`). Una idea por viñeta.
- `traps`: errores típicos de examen.
- `compare` (opcional): tabla `{ head:[…], rows:[[…]] }`.
- `skills`: etiquetas con las habilidades oficiales de la tarea.

El contenido de fichas se inserta como HTML; **no pegues HTML de fuentes externas** y no uses `<script>` ni atributos `on*`.

## Checklist de calidad de una pregunta

- ¿Se puede verificar con un enlace a la documentación de AWS?
- ¿Tiene una sola respuesta defendible (o exactamente las indicadas)?
- ¿Los distractores son errores que alguien cometería de verdad?
- ¿Evita pistas por longitud, «siempre/nunca» o gramática?
- ¿Sigue vigente? (Los límites cambian: indica la fecha de verificación en el PR.)

## Validación

```bash
node scripts/validate.js
```

Comprueba IDs únicos, tareas existentes, índices de respuesta, opciones duplicadas, explicaciones presentes y estructura de escenarios. También se ejecuta en GitHub Actions en cada PR.
