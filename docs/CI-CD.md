# CI/CD

## Integração contínua

Workflow: `.github/workflows/ci.yml`

Disparadores:
- Pull Request direcionado a `main`.
- Push para `main`.

Etapas:
- Checkout do código.
- Configuração do Node.js 20.
- Instalação de dependências via `npm install`.
- Lint.
- Testes.
- Build.

## Entrega contínua

Workflow: `.github/workflows/deploy.yml`

Disparadores:
- Push para `main`.
- Execução manual (`workflow_dispatch`).

O build é enviado como artefato do GitHub Pages e publicado com as actions oficiais de Pages.

## Configuração necessária

No repositório GitHub, acesse **Settings → Pages → Build and deployment** e escolha **GitHub Actions**.

O projeto pressupõe um repositório chamado `voz-dos-olhos`. Se o nome for diferente, ajuste `base` em `vite.config.ts`.

## Observação

Os workflows usam `npm ci`, portanto o repositório precisa conter `package-lock.json`. Gere-o localmente com `npm install` e envie-o junto com o projeto antes do primeiro push.
