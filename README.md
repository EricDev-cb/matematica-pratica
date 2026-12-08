# Matemática em Jogo

Site estático, responsivo e sem dependências para praticar operações, expressões e equações. O projeto usa apenas HTML, CSS e JavaScript, portanto pode ser hospedado diretamente no GitHub Pages.

## Recursos

A rodada tem 10 desafios e oferece adição, subtração, multiplicação, divisão exata, expressões com parênteses, expressões numéricas, fatorial, duplo fatorial, equações de primeiro grau, equações de segundo grau, cálculo mental com 20 segundos por questão, logaritmos, frações, potenciação, radiciação e um modo misto. As equações são geradas com respostas inteiras; nas de segundo grau, o exercício pede a maior raiz e mostra as raízes na orientação. Frações aceitam respostas no formato `a/b`.

O site também inclui tema escuro com preferência salva no navegador, feedback imediato, resposta correta após erro, pontuação, acertos, erros, sequência, melhor sequência, barra de progresso, cronômetro visual, botão para pular e resumo da rodada. O formulário é protegido contra duplo envio durante a transição entre exercícios.

## Privacidade e dependências

O projeto não possui autenticação, login, cadastro, banco de dados, APIs externas ou coleta de informações pessoais. A única persistência local é a preferência de tema e a melhor sequência, armazenadas no navegador do próprio usuário. A interface usa apenas HTML, CSS e JavaScript nativos, sem bibliotecas ou fontes externas.

## Executar localmente

Qualquer servidor HTTP estático funciona. Por exemplo:

```bash
python3 -m http.server 3000
```

Depois, abra `http://localhost:3000`.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie os arquivos deste diretório.
2. No repositório, acesse **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Escolha a branch principal e a pasta `/ (root)`.
5. Salve e aguarde a URL do GitHub Pages.

O projeto usa caminhos relativos, inclui `.nojekyll` e não precisa de build ou backend.
