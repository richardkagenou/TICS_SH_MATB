# Git en simple

Aprende lo esencial de GitHub, Gitflow y GitHub Actions en pocos minutos y ponte a prueba con un juego de 12 preguntas.

## GitHub

**Git** es la herramienta que guarda el historial de tu código. **GitHub** es una plataforma web donde alojas esos repositorios y trabajas en equipo.

- **Repositorio:** la carpeta del proyecto con todo su historial.
- **Commit:** una foto de tus cambios con un mensaje que explica qué hiciste.
- **Fork:** tu propia copia de un repositorio ajeno.
- **Pull Request (PR):** una propuesta para unir tus cambios a otra rama, con revisión de otras personas.
- **Issue:** una tarea, error o idea que se discute y se sigue.

```
git clone https://github.com/usuario/proyecto.git
git add .
git commit -m "Agrega pantalla de login"
git push origin mi-rama
```

## Gitflow

Es una forma de organizar las ramas para que el equipo trabaje sin pisarse. Cada tipo de rama tiene un trabajo claro:

**main:** el código estable que está en producción.

**develop:** donde se junta el trabajo nuevo antes de publicar.

**feature/\*:** una rama por funcionalidad; nace de `develop` y vuelve a `develop`.

**release/\*:** prepara una versión (últimos ajustes y pruebas) antes de pasar a `main`.

**hotfix/\*:** arreglo urgente; nace de `main` y se une a `main` y `develop`.

## GitHub Actions

Automatiza tareas cuando pasa algo en tu repositorio, por ejemplo ejecutar las pruebas en cada *push*. Eso se llama **CI/CD**: integración continua y entrega/despliegue continuo.

- **Workflow:** un archivo YAML dentro de `.github/workflows/`.
- **Evento (`on`):** lo que lo dispara, como `push` o `pull_request`.
- **Job:** un conjunto de pasos que corre en una máquina virtual (`runs-on`).
- **Step:** cada comando o acción reutilizable dentro de un job.

```
name: Pruebas
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm test
```

Pregunta 2 de 13 Puntos: 1

Gitflow

### ¿Cuál es el propósito principal de develop?

**Casi.** develop es el punto de encuentro donde se juntan las funcionalidades terminadas.