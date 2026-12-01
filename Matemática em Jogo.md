# Matemática em Jogo

Site estático, responsivo e sem dependências para praticar adição, subtração e multiplicação.

## Recursos

- Modos de adição, subtração, multiplicação e treino misto.
- 10 desafios aleatórios por rodada.
- Feedback imediato com a resposta correta após um erro.
- Pontuação, acertos, erros, sequência atual e melhor sequência.
- Barra de progresso e resumo ao concluir a rodada.
- Teclado e layout responsivo para celular, tablet e desktop.
- Melhor sequência salva localmente no navegador.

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

O projeto usa apenas caminhos relativos e não precisa de build ou backend.
