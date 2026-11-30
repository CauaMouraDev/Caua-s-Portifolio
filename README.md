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

## Publicar no GitHub Pages

1. Envie para a branch `main`.
2. No repositório, abra **Settings → Pages → Build and deployment → Source** e escolha **GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` gera `data/github.json` e publica o site. Ele roda a cada push, todo dia de madrugada e também manualmente.

**Opcional:** para contar também as contribuições em repositórios privados, crie um token pessoal (classic, escopo `read:user`). Salve-o como secret `GH_STATS_TOKEN` em **Settings → Secrets and variables → Actions**.

Se `data/github.json` não existir, o site busca os dados ao vivo pela API pública do GitHub, com cache de 1 hora no navegador.

## Rodar localmente

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000. Para gerar os dados localmente:

```bash
GITHUB_TOKEN=seu_token GH_USER=CauaMouraDev node scripts/fetch-github-data.mjs
```
