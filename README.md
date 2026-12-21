# Voz dos Olhos

Aplicação web de comunicação assistiva pensada para pessoas com limitações motoras e de fala. A proposta é permitir a composição e reprodução de mensagens por meio de uma interface simples, com letras grandes, frases rápidas e uma camada experimental de estimativa do olhar pela webcam.

> **Estado do projeto:** MVP de interface com protótipo experimental de detecção facial/ocular via webcam e calibração experimental de nove pontos, filtragem de coordenadas e seleção por permanência no teclado. A estimativa não equivale a rastreamento ocular dedicado e precisa ser validada individualmente antes de qualquer uso assistivo.

## Objetivos

- Oferecer uma interface minimalista e previsível.
- Permitir escrever mensagens em um teclado de teclas grandes.
- Apresentar sugestões simples de palavras.
- Reproduzir mensagens usando síntese de voz em português brasileiro.
- Disponibilizar frases rápidas cadastradas pelo cuidador.
- Permitir configurar preferências sem expor controles complexos à pessoa usuária.
- Permitir testar a câmera, detectar landmarks faciais/íris e estimar uma posição aproximada do olhar após calibração.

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

### Teste de olhar (experimental)
- Solicita permissão para a webcam do notebook.
- Usa MediaPipe Face Landmarker para localizar landmarks faciais e da íris.
- Executa calibração com nove pontos e utiliza a mediana de até 24 leituras recentes por alvo.
- Exibe um cursor estimado na área de teste.
- No teclado, combina filtro de mediana e suavização adaptativa para reduzir tremores, além de uma margem espacial para evitar trocas involuntárias entre teclas vizinhas.
- A seleção é feita por permanência, respeitando o tempo configurado.
- O vídeo é processado no navegador e não é gravado nem enviado a um servidor; o modelo e o runtime são carregados de CDNs na primeira utilização.
- A webcam fornece apenas uma estimativa. Iluminação, posição da câmera, postura, fadiga e características individuais podem afetar muito a precisão.

### Configurações
- Nome e data de nascimento.
- Tempo de permanência pretendido para seleção.
- Velocidade e volume da voz.
- Tamanho das letras.
- Cadastro de rótulo, mensagem e categoria das frases.
- Persistência local no navegador.

## Tecnologias

- React 18
- MediaPipe Tasks Vision (Face Landmarker)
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
- pnpm 12.4.2 (gerenciador adotado pelo projeto).
- Navegador moderno. A disponibilidade de vozes e da Web Speech API varia conforme navegador e sistema operacional.

## Executar localmente

```bash
pnpm install
pnpm run dev
```

A aplicação será disponibilizada no endereço indicado pelo Vite, normalmente `http://localhost:5173`.

## Verificações

```bash
pnpm run lint
pnpm run test
pnpm run build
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
1. Instala dependências com `pnpm install --frozen-lockfile`.
2. Executa ESLint.
3. Executa testes.
4. Gera build de produção.

### CD (`deploy.yml`)
Executado em pushes para `main` ou manualmente:
1. Instala dependências com pnpm.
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
A camada `services/gaze` define o contrato `GazeProvider` e a implementação `MediaPipeGazeProvider`. A tela `features/eye-tracking` solicita acesso à webcam, executa o Face Landmarker e calibra uma transformação aproximada entre posição relativa da íris e coordenadas da área de teste. A interface React não acessa diretamente a câmera ou o MediaPipe.

A evolução deverá contemplar:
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
- [x] Protótipo de detecção facial/ocular e calibração experimental por webcam.
- [x] Primeira etapa de estabilização do cursor com filtro de mediana e suavização adaptativa.
- [x] Calibração de nove pontos com agregação robusta de amostras.
- [x] Seleção por permanência conectada às coordenadas do olhar.
- [ ] Medir erro de calibração por região e permitir ajuste fino individual dos alvos.
- [ ] Testes de usabilidade e ajustes com a pessoa usuária.
- [ ] Estratégia de backup e recuperação das frases.

## Licença

Defina a licença do projeto antes de distribuir ou aceitar contribuições externas.


## Controle do teclado pelo olhar

1. Abra **Testar detecção ocular** e conclua a calibração de nove pontos. A calibração é salva neste navegador.
2. Entre em **Escrever** e selecione **Ativar olhar**.
3. Posicione o olhar sobre uma tecla. Uma borda de foco e uma barra de progresso indicam o tempo de permanência.
4. Ao completar o tempo configurado, a tecla é acionada uma vez. Para acionar outra tecla, desvie o olhar da tecla atual e depois olhe para a próxima.
5. A tecla **Finalizar** reproduz a mensagem com a síntese de voz configurada.

O mapeamento usa a calibração salva e projeta a estimativa sobre a área do teclado. A seleção por permanência respeita o tempo configurado em Preferências de comunicação. A webcam continua sendo uma estimativa experimental, não um rastreador ocular clínico.


### Calibração da área de digitação

A calibração ocular usa nove alvos posicionados em uma região fixa alinhada à área ocupada pelo teclado na tela de escrita. As coordenadas estimadas são normalizadas em relação a essa região e projetadas sobre os limites reais do teclado. Isso reduz a diferença entre calibrar em uma área genérica da tela e selecionar teclas em outra região.


### Controle ocular direcional (experimental)

Na tela de escrita, o foco permanece em uma tecla. O sistema estima uma posição neutra nos primeiros instantes após ligar a câmera. Desvios do olhar para cima, baixo, esquerda ou direita movem o foco uma posição; é necessário retornar à região neutra antes de emitir outro comando. Dois piscamentos detectados dentro de uma janela curta selecionam a tecla. O limiar de direção e o limiar de fechamento das pálpebras são heurísticos e precisam ser avaliados com cada pessoa, câmera e iluminação. Piscamentos involuntários ou movimentos oculares limitados podem afetar o funcionamento. Este protótipo não substitui uma avaliação de tecnologia assistiva nem um dispositivo dedicado.
