# Funcionalidades

## Escrever

A pessoa seleciona letras em um teclado visual e acompanha o texto em uma área de pré-visualização. A ação **Finalizar** encerra a composição e inicia a reprodução por voz.

### Regras
- Mensagem vazia não deve ser reproduzida.
- A pessoa pode apagar caracteres e limpar o texto.
- Sugestões são auxiliares, nunca obrigatórias.
- A mensagem deve ser reproduzida em `pt-BR`.

## Palavras-chave

Frases cadastradas pelo cuidador aparecem como botões agrupados por categoria. A seleção reproduz a mensagem associada.

## Configurações

A área de configurações é destinada ao cuidador e contém dados básicos, preferências de voz e seleção, tamanho de texto e cadastro de frases.

## Rastreamento ocular (planejado)

A aplicação deverá:
1. Solicitar permissão para a câmera.
2. Orientar uma calibração simples.
3. Estimar coordenadas do olhar.
4. Indicar visualmente a região observada.
5. Confirmar a seleção após permanência configurada.
6. Permitir cancelar ou interromper a seleção.
7. Oferecer alternativa quando a confiança do rastreamento estiver baixa.

A câmera não deve gravar ou transmitir imagens por padrão.


## Teste de olhar (experimental)

- Acesso à webcam por `getUserMedia` após ação explícita da pessoa.
- Detecção de landmarks com MediaPipe Face Landmarker.
- Extração da posição relativa das íris.
- Calibração de cinco pontos com ajuste afim e cursor estimado.
- Encerramento da câmera e liberação das tracks ao sair da tela.

A funcionalidade serve para experimentação técnica. Não seleciona elementos da interface e não deve ser usada como único meio de comunicação.


## Controle ocular do teclado

Após a calibração na tela **Testar detecção ocular**, o usuário pode ativar a câmera diretamente na tela **Escrever**. A posição estimada do olhar é projetada sobre a região do teclado virtual. O botão sob o olhar recebe destaque visual e uma barra indica o progresso do tempo de permanência. Ao atingir o tempo definido nas configurações, a tecla é acionada uma única vez; é necessário afastar o olhar antes de selecionar outra tecla.

A calibração é armazenada no `localStorage` do navegador. Se os dados forem apagados, se o dispositivo/câmera mudar ou se a posição do notebook mudar significativamente, faça a calibração novamente.
