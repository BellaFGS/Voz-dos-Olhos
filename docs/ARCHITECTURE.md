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

Futura entrada ocular
 └── GazeProvider
      └── Coordenadas + confiança
           └── Seleção por permanência
```

## Contratos principais

- `GazeProvider`: inicia e interrompe a fonte de coordenadas do olhar.
- `SpeechService`: converte texto em fala.
- `loadSettings` / `saveSettings`: isolam o acesso ao armazenamento.
- `AppSettings`: centraliza as preferências do aplicativo.

## Evolução do rastreamento ocular

A implementação concreta deverá respeitar o contrato `GazeProvider`. Componentes visuais não devem acessar diretamente câmera, MediaPipe ou APIs de visão computacional. Isso permitirá trocar a implementação sem alterar as telas.
