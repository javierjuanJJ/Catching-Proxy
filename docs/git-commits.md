# Simulación de Git — Registro de Commits por Feature

Flujo propuesto para registrar cada feature en el historial del repositorio, siguiendo Loop Engineering (un commit por feature cuando su `spec.md`, `plan.md`, `tasks.md` y pruebas están en verde).

## Feature 001 — proxy-forward-cache

```bash
git add spec/features/001-proxy-forward-cache/ docs/001-proxy-forward-cache.md
git commit -m "docs(spec): feature 001 proxy forward + cache (spec/plan/tasks)"

git add src/const/config.js src/lib/cli.js src/lib/cache.js src/lib/proxy.js app.js
git commit -m "feat(proxy): servidor de reenvío con caché y cabecera X-Cache HIT/MISS"
```

Nota: si no se desea duplicar commits, se puede hacer un único commit atómico:

```bash
git add --all
git commit -m "feat(proxy): reenvío a origen y caché en disco con X-Cache HIT/MISS"
```

## Feature 002 — clear-cache

```bash
git add src/lib/cache.js app.js
git commit -m "feat(cache): comando --clear-cache para purgar la caché en disco"

git add spec/features/002-clear-cache/ docs/002-clear-cache.md
git commit -m "docs(spec): feature 002 clear cache (spec/plan/tasks)"
```

## Tests y tooling (opcional, al inicio del proyecto)

```bash
git add package.json .gitignore
git commit -m "chore(tooling): scaffolding npm y vitest"

git add test/
git commit -m "test(proxy): suites unitarias e integración (cli, cache, proxy)"
```

## Historial resultante (ejemplo)

```text
abc1234 chore(tooling): scaffolding npm y vitest
def2345 test(proxy): suites unitarias e integración (cli, cache, proxy)
aaa1111 feat(proxy): servidor de reenvío con caché y cabecera X-Cache HIT/MISS
bbb2222 docs(spec): feature 001 proxy forward + cache (spec/plan/tasks)
ccc3333 feat(cache): comando --clear-cache para purgar la caché en disco
ddd4444 docs(spec): feature 002 clear cache (spec/plan/tasks)
```

## Reglas de Registro

- Cada feature se mueve a `[x]` en `spec/constitution/roadmap.md` **antes** de su commit.
- No mezclar cambios de la feature 001 y 002 en el mismo commit.
- Revertir una feature = `git revert <hash del commit de la feature>` (ver planes de rollback en `docs/`).