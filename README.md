# Portfólio — Cauã Moura

Um portfólio pessoal moderno, feito com HTML, CSS e JavaScript puro, sem nenhuma etapa de build. Ele reúne:

- **Currículo**: experiência, formação, certificações, competências e idiomas. Você pode baixar um PDF ou imprimir a seção como um currículo limpo.
- **Projetos do GitHub**: os destaques são escolhidos automaticamente por estrelas, forks, atividade e demo, ou definidos por você. Abaixo deles há uma lista completa com busca, filtro por linguagem e ordenação.
- **Linguagens mais usadas**: calculadas pelo volume de código (bytes) ou pelo número de projetos.
- **Assiduidade**: mapa de calor de contribuições, sequência atual e maior sequência, dias ativos, média por dia da semana e contribuições por mês.
- **Extras**: tema claro e escuro, paleta de comandos (`Ctrl/⌘ + K`), animações ao rolar, layout responsivo e acessível.

## Como personalizar

Todo o conteúdo fica em **`assets/js/config.js`**. Troque os campos marcados com `TODO`: e-mail, LinkedIn, textos, experiências e formação.

- Coloque seu currículo em PDF em `assets/curriculo.pdf`. Sem esse arquivo, o botão abre a opção de imprimir/salvar a seção Currículo como PDF.
- Para escolher os projetos em destaque, preencha `projects.featured` com os nomes dos repositórios.
- Adicione *topics* e uma *homepage* nos seus repositórios do GitHub: eles aparecem nos cards.

## Deploy na Vercel

1. Acesse https://vercel.com/new e importe o repositório `CauaMouraDev/Caua-s-Portifolio`.
2. Framework Preset: **Other**. Deixe Build Command e Output Directory vazios.
3. Em **Environment Variables**, adicione:
   - `GITHUB_TOKEN`: token pessoal do GitHub (*classic*, escopo `read:user`), criado em https://github.com/settings/tokens. Ele também permite contar as contribuições privadas.
   - `GH_USER` (opcional): `CauaMouraDev`.
4. Clique em **Deploy**. A cada push na branch principal, a Vercel publica de novo automaticamente.

Os dados do GitHub vêm da função serverless `api/github.js` (`/api/github`), com cache de 6 horas na CDN da Vercel. Assim, o site fica sempre atualizado sem estourar o limite da API.

Sem o token, o site continua funcionando: ele busca os dados ao vivo pela API pública do GitHub, com cache de 1 hora no navegador.

## Rodar localmente

```bash
npx vercel dev
```

Ou, só a parte estática:

```bash
python3 -m http.server 8000
```

Para gerar `data/github.json` localmente:

```bash
GITHUB_TOKEN=seu_token node scripts/fetch-github-data.mjs
```

## Estrutura

```
index.html              página
assets/css/style.css    estilos (tema claro/escuro, impressão)
assets/js/config.js     ← seu conteúdo (currículo, contatos, destaques)
assets/js/github.js     carregamento de dados e métricas
assets/js/main.js       renderização e interações
api/github.js           função serverless da Vercel
lib/github-data.js      consulta GraphQL ao GitHub
vercel.json             configuração da Vercel
```
