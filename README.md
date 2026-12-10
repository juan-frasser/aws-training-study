# DVA-C03 Study Lab

Web de estudio, gratuita y de código abierto, para el examen **AWS Certified Developer – Associate (DVA-C03)**. Está organizada según la [guía oficial del examen](https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/developer-associate-03.html): 4 dominios y 12 tareas.

| Dominio | Peso |
|---|---|
| 1. Desarrollo con servicios de AWS | 30 % |
| 2. Seguridad | 26 % |
| 3. Pruebas e implementación | 22 % |
| 4. Solución de problemas y optimización | 22 % |

## Qué incluye

- **Estudiar:** una ficha por tarea con puntos clave, tablas comparativas y «trampas de examen».
- **Practicar:** preguntas con explicación inmediata (única y múltiple) y repaso inteligente (repetición espaciada).
- **Escenarios:** historias con decisiones encadenadas para aprender *por qué* se elige cada servicio.
- **Examen simulado:** 50 preguntas con el reparto oficial por dominio, temporizador y nota estimada.
- **Mis errores:** lo que has fallado, para volver a practicarlo.

No hay servidor, cuentas ni telemetría. El progreso se guarda solo en el `localStorage` de tu navegador.

## Uso

No necesita instalación ni build. Abre `index.html` en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 8080   # y abre http://localhost:8080
```

## Estructura

```
index.html · style.css · app.js     # la aplicación (JS plano, sin dependencias)
data/lessons.js                     # dominios, tareas y fichas de estudio
data/questions.js                   # banco de preguntas
data/scenarios.js                   # escenarios
scripts/validate.js                 # validador del contenido (Node, sin dependencias)
docs/CONTENT-GUIDE.md               # formato de datos y criterios de calidad
```

## Contribuir

¡Las contribuciones son bienvenidas! Lo más valioso es **contenido**: preguntas, escenarios, correcciones de errores y mejoras de explicaciones. Lee [CONTRIBUTING.md](CONTRIBUTING.md) y la [guía de contenido](docs/CONTENT-GUIDE.md).

```bash
node scripts/validate.js   # debe terminar con "✔ Datos válidos" antes de abrir tu PR
```

**Importante:** no se aceptan preguntas copiadas del examen real ni de *dumps* (viola el acuerdo de confidencialidad de AWS y los derechos de terceros). Escribe preguntas originales a partir de la documentación oficial.

## Aviso legal

Proyecto comunitario, no afiliado a Amazon Web Services. «AWS» y los nombres de servicios son marcas de sus propietarios. El contenido es orientativo: verifica siempre contra la [documentación oficial de AWS](https://docs.aws.amazon.com/). La nota escalada del simulador es solo una estimación.

## Licencia

[MIT](LICENSE). Al contribuir aceptas que tu aportación se publique bajo esta licencia.
