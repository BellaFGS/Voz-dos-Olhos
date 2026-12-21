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

## Rastreamento ocular (experimental)

A aplicação utiliza a webcam e o MediaPipe Face Landmarker para estimar a posição do olhar. A estimativa é experimental e depende de iluminação, enquadramento, postura e características individuais.

- Solicita permissão explícita para a câmera.
- Extrai características relativas à posição das íris.
- Executa calibração de nove pontos.
- Cada alvo é registrado a partir da mediana de até 24 leituras recentes, reduzindo o impacto de picos isolados.
- A calibração é ajustada por regressão afim e salva localmente no navegador.
- O teclado aplica filtro de mediana e suavização adaptativa às coordenadas.
- Uma margem espacial de tolerância reduz trocas involuntárias entre teclas vizinhas.
- A seleção por permanência utiliza o tempo configurado.
- A câmera é encerrada e suas tracks são liberadas ao sair da tela.

A câmera não grava nem transmite imagens por padrão. A solução não substitui um rastreador ocular dedicado nem deve ser o único meio de comunicação sem validação individual.


## Teste de olhar (experimental)

- Acesso à webcam por `getUserMedia` após ação explícita da pessoa.
- Detecção de landmarks com MediaPipe Face Landmarker.
- Extração da posição relativa das íris.
- Calibração de nove pontos com ajuste afim, captura robusta por mediana e cursor estimado.
- Encerramento da câmera e liberação das tracks ao sair da tela.

A funcionalidade serve para experimentação técnica. A estimativa é conectada à seleção por permanência do teclado, mas não deve ser usada como único meio de comunicação sem validação individual.


## Controle ocular do teclado

Após a calibração na tela **Testar detecção ocular**, o usuário pode ativar a câmera diretamente na tela **Escrever**. A posição estimada do olhar é suavizada e projetada sobre a região do teclado virtual. Uma margem de tolerância reduz a troca de tecla causada por tremores nas bordas. O botão sob o olhar recebe destaque visual e uma barra indica o progresso do tempo de permanência. Ao atingir o tempo definido nas configurações, a tecla é acionada uma única vez; é necessário afastar o olhar antes de selecionar outra tecla.

A calibração é armazenada no `localStorage` do navegador. Se os dados forem apagados, se o dispositivo/câmera mudar ou se a posição do notebook mudar significativamente, faça a calibração novamente.
