# Arquitetura

## Princípios

1. **Separação por funcionalidade:** cada domínio possui sua própria pasta em `features`.
2. **Componentes reutilizáveis:** elementos compartilhados ficam em `components`.
3. **Serviços desacoplados:** voz, armazenamento e rastreamento não devem depender das telas.
4. **Tipagem explícita:** modelos compartilhados ficam em `types`.
5. **Acessibilidade primeiro:** interações grandes, previsíveis e com alternativas.

## Fluxo de comunicação

```text
Tela
 ├── Escrita
 │    ├── Teclado
 │    ├── Sugestões
 │    └── Serviço de voz
 └── Palavras-chave
      └── Serviço de voz

Configurações
 └── Hook de configurações
      └── Serviço de armazenamento local

Entrada ocular experimental
 └── MediaPipeGazeProvider
      └── Coordenadas + confiança
           └── Seleção por permanência
```

## Contratos principais

- `GazeProvider`: inicia e interrompe a fonte de coordenadas do olhar.
- `SpeechService`: converte texto em fala.
- `loadSettings` / `saveSettings`: isolam o acesso ao armazenamento.
- `AppSettings`: centraliza as preferências do aplicativo.

## Evolução do rastreamento ocular

A implementação `MediaPipeGazeProvider` respeita o contrato `GazeProvider`. A tela `EyeTrackingScreen` gerencia a calibração e apresenta a estimativa; o serviço mantém o acesso à câmera e ao Face Landmarker. Componentes de escrita e frases ainda não consomem as coordenadas do olhar. A estimativa por webcam é experimental e depende de validação individual.


### Fluxo de seleção ocular no teclado

`MediaPipeGazeProvider` produz características normalizadas dos olhos. `projectGaze` aplica a calibração persistida por `saveGazeCalibration` / `loadGazeCalibration`. A tela de escrita projeta o ponto estimado sobre a área do teclado, identifica o botão sob esse ponto com `elementFromPoint` e executa a seleção por permanência usando `AppSettings.dwellTimeMs`. O serviço de câmera permanece independente dos componentes visuais.
