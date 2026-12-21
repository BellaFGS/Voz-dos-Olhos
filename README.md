# Voz dos Olhos

Aplicação web de comunicação assistiva pensada para pessoas com limitações motoras e de fala. A proposta é permitir a composição e reprodução de mensagens por meio de uma interface simples, com letras grandes, frases rápidas e futura seleção pelo olhar.

> **Estado do projeto:** MVP de interface. A seleção por clique/mouse está implementada para validar a experiência. O rastreamento ocular real ainda não está integrado e não deve ser considerado disponível nesta versão.

## Objetivos

- Oferecer uma interface minimalista e previsível.
- Permitir escrever mensagens em um teclado de teclas grandes.
- Apresentar sugestões simples de palavras.
- Reproduzir mensagens usando síntese de voz em português brasileiro.
- Disponibilizar frases rápidas cadastradas pelo cuidador.
- Permitir configurar preferências sem expor controles complexos à pessoa usuária.
- Preparar uma arquitetura desacoplada para integração futura de rastreamento ocular.

## Funcionalidades do MVP

### Tela inicial
- Acesso direto a **Escrever** e **Palavras-chave**.
- Acesso separado às configurações.

### Escrever
- Teclado alfabético com teclas grandes.
- Pré-visualização da mensagem.
- Sugestões de palavras por prefixo.
- Apagar caractere, inserir espaço e limpar mensagem.
- Ação **Finalizar**, que reproduz automaticamente o texto com a voz disponível no navegador.

### Palavras-chave
- Frases agrupadas por categoria.
- Seleção de uma frase reproduz sua mensagem imediatamente.
- Frases podem ser adicionadas e removidas nas configurações.

### Configurações
- Nome e data de nascimento.
- Tempo de permanência pretendido para seleção.
- Velocidade e volume da voz.
- Tamanho das letras.
- Cadastro de rótulo, mensagem e categoria das frases.
- Persistência local no navegador.

## Tecnologias

- React 18
- TypeScript
- Vite
- CSS
- Web Speech API
- LocalStorage
- Vitest
- ESLint
- GitHub Actions

## Requisitos

- Node.js 20 ou superior.
- npm 10 ou compatível.
- Navegador moderno. A disponibilidade de vozes e da Web Speech API varia conforme navegador e sistema operacional.

## Executar localmente

```bash
npm install
npm run dev
```

A aplicação será disponibilizada no endereço indicado pelo Vite, normalmente `http://localhost:5173`.

## Verificações

```bash
npm run lint
npm run test
npm run build
```

## Estrutura de pastas

```text
src/
├── components/          # Componentes compartilhados
├── features/
│   ├── home/            # Tela inicial
│   ├── write/           # Escrita e teclado
│   ├── phrases/         # Comunicação por frases rápidas
│   └── settings/        # Preferências e cadastro de frases
├── hooks/               # Hooks reutilizáveis
├── services/
│   ├── gaze/            # Contrato do rastreamento ocular
│   ├── speech/          # Síntese de voz
│   └── storage/         # Persistência local
├── styles/              # Estilos globais
├── types/               # Tipos e modelos compartilhados
└── utils/               # Funções auxiliares
```

## CI/CD

Os workflows ficam em `.github/workflows`.

### CI (`ci.yml`)
Executado em Pull Requests e pushes para `main`:
1. Instala dependências com `npm install`.
2. Executa ESLint.
3. Executa testes.
4. Gera build de produção.

### CD (`deploy.yml`)
Executado em pushes para `main` ou manualmente:
1. Instala dependências.
2. Gera o build.
3. Publica o diretório `dist` no GitHub Pages.

### Configurar GitHub Pages
1. Crie um repositório chamado `voz-dos-olhos` no GitHub.
2. Envie o conteúdo deste projeto para a branch `main`.
3. Acesse **Settings → Pages**.
4. Em **Build and deployment**, selecione **GitHub Actions** como fonte.
5. Aguarde a execução do workflow `Deploy to GitHub Pages`.

O `base` do Vite já considera o nome de repositório `voz-dos-olhos`. Se o repositório tiver outro nome, atualize `vite.config.ts`.

## Arquitetura e decisões

### Rastreamento ocular
A camada `services/gaze` define um contrato (`GazeProvider`) para que uma implementação concreta possa ser integrada sem acoplar a câmera aos componentes React.

A versão atual inclui `UnavailableGazeProvider`, que deixa explícito que o recurso ainda não está disponível. O hook `useDwellSelection` contém uma base de seleção por permanência, mas ainda não recebe coordenadas de um rastreador real.

A futura integração deverá contemplar:
- Permissão explícita para uso da câmera.
- Calibração individual.
- Estimativa de posição e confiança do olhar.
- Filtragem de ruído e movimentos involuntários.
- Tempo de permanência configurável.
- Indicação visual de foco e progresso.
- Pausa e alternativa de seleção quando o rastreamento falhar.
- Processamento local, evitando armazenar ou transmitir imagens.

**Limitação importante:** rastreamento ocular por câmera frontal comum não garante precisão suficiente em todos os dispositivos ou condições. A viabilidade precisa ser validada com a pessoa que utilizará o sistema, considerando postura, iluminação, visão, fadiga e movimentos oculares.

### Voz
A camada `services/speech` utiliza `SpeechSynthesisUtterance`. A voz efetiva depende das vozes instaladas no dispositivo e do suporte do navegador. Para uso cotidiano, testar a qualidade e a inteligibilidade da voz em português brasileiro no equipamento escolhido.

### Persistência
As preferências e frases são salvas no `LocalStorage` do navegador. Nesta versão, os dados ficam vinculados ao navegador e dispositivo, sem sincronização ou backup automático. Não inserir dados pessoais sensíveis além do estritamente necessário.

## Acessibilidade e segurança de uso

- Botões e teclas grandes, com foco visível.
- Contraste e hierarquia visual simples.
- Layout adaptável a telas menores.
- Respeito à preferência por movimento reduzido.
- Não depender exclusivamente do rastreamento ocular.
- Manter frases rápidas disponíveis como alternativa de menor esforço.
- As configurações devem ser feitas pelo cuidador.
- Validar o uso com profissional de comunicação alternativa e equipe assistencial.

## Roadmap

- [x] Estrutura inicial React + TypeScript + Vite.
- [x] Tela inicial minimalista.
- [x] Teclado e composição de mensagem.
- [x] Sugestões simples de palavras.
- [x] Frases rápidas por categoria.
- [x] Configurações e persistência local.
- [x] Síntese de voz.
- [x] Pipeline CI e publicação GitHub Pages.
- [ ] Proteção/entrada dedicada para modo cuidador.
- [ ] Calibração e integração real de rastreamento ocular.
- [ ] Seleção por permanência conectada às coordenadas do olhar.
- [ ] Testes de usabilidade e ajustes com a pessoa usuária.
- [ ] Estratégia de backup e recuperação das frases.

## Licença

Defina a licença do projeto antes de distribuir ou aceitar contribuições externas.
