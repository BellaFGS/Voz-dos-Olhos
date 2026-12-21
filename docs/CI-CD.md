# CI/CD

## CI

O workflow `ci.yml` é executado em Pull Requests e pushes para `main`:

1. Configura pnpm 12.4.2 e Node.js 22.
2. Instala dependências com `pnpm install --frozen-lockfile`.
3. Executa ESLint, testes Vitest e build TypeScript/Vite.

## CD

O workflow `deploy.yml` executa em pushes para `main` ou manualmente. Ele instala as dependências com pnpm, gera `dist` e publica no GitHub Pages.

## Atualizar dependências

Após adicionar ou remover dependências, execute `pnpm install` localmente e envie o `pnpm-lock.yaml` atualizado ao repositório. O CI usa `--frozen-lockfile` para garantir que o lockfile versionado corresponde ao `package.json`.

## GitHub Pages

Em **Settings → Pages**, selecione **GitHub Actions** como fonte de publicação. O `base` do Vite considera o repositório `voz-dos-olhos`; ajuste `vite.config.ts` se o nome for diferente.
