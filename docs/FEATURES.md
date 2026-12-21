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
