/**
 * ============================================================
 *  CONFIGURAÇÃO DO PORTFÓLIO
 *  Edite este arquivo para personalizar tudo: dados pessoais,
 *  currículo, projetos em destaque e links.
 *  Campos marcados com TODO são exemplos — troque pelos seus.
 * ============================================================
 */
window.PORTFOLIO_CONFIG = {
  // Usuário do GitHub de onde vêm projetos, linguagens e atividade
  githubUser: "CauaMouraDev",
  // Endereço público do site (usado em links absolutos, ex.: assistente de IA)
  siteUrl: "https://caua-portifolio.vercel.app",

  profile: {
    name: "Cauã Almeida Moura",
    shortName: "Cauã Moura",
    // Frases que alternam no topo da página
    roles: [
      "Estudante de Engenharia de Software · FIAP",
      "Aprendiz na Bayer · Contencioso Tributário",
      "Automação de processos com IA",
      "Técnico em Informática · IFSP",
      "Python · JavaScript · Power BI",
    ],
    headline:
      "Técnico em Informática pelo IFSP, estudante de Engenharia de Software na FIAP e aprendiz na Bayer, criando automações com IA para o contencioso tributário.",
    location: "Barra Funda, São Paulo – SP",
    available: true, // mostra o selo de status no topo
    statusText: "Disponível para oportunidades",
    // Deixe vazio para usar o avatar do GitHub
    avatar: "",
  },

  about: [
    "Sou o Cauã, técnico em Informática formado pelo Instituto Federal de São Paulo e estudante de Engenharia de Software na FIAP. Hoje sou aprendiz na Bayer S.A., no setor de contencioso tributário, onde crio e automatizo processos com soluções de inteligência artificial.",
    "Gosto de programar em Python, HTML, CSS e JavaScript e de transformar dados em decisões com Power BI e Excel. Tenho interesse em inteligência artificial, blockchain e finanças. Fui medalhista de prata na Olimpíada do Tesouro Direto de Educação Financeira (OLITEF 2025).",
    "Meu objetivo é seguir na Bayer como estagiário, continuando a aprender, contribuir e crescer com tecnologia aplicada ao negócio.",
  ],

  contact: {
    email: "cauaalmeidamoura@gmail.com",
    linkedin: "https://www.linkedin.com/in/cau%C3%A3-almeida-moura-08a48b368",
    github: "https://github.com/CauaMouraDev",
    whatsapp: "", // opcional: https://wa.me/55XXXXXXXXXXX
  },

  // Caminho de um PDF para download. Deixe vazio para o botão gerar um PDF
  // limpo a partir da seção Currículo (sem telefone/endereço completo).
  resumePdf: "",

  resume: {
    objective:
      "Seguir na Bayer S.A. como estagiário, dando continuidade à criação e automação de processos com inteligência artificial no contencioso tributário.",
    experience: [
      {
        role: "Aprendiz — Contencioso Tributário",
        company: "Bayer S.A.",
        period: "nov. 2026 — atual",
        location: "",
        current: true,
        bullets: [
          "Criação e automação de processos do setor de contencioso tributário com soluções de inteligência artificial.",
        ],
        tags: ["Inteligência Artificial", "Automação de processos", "Contencioso tributário"],
      },
      {
        role: "Jovem Aprendiz — Assistente de Análise de Processos Médicos",
        company: "SulAmérica",
        period: "jul. — out. 2026",
        location: "São Paulo – SP",
        bullets: [
          "Atuação como assistente na análise de processos médicos.",
        ],
        tags: [],
      },
      {
        role: "Coleta seletiva de resíduos",
        company: "Condomínio residencial",
        period: "",
        location: "São Paulo – SP",
        bullets: [
          "Trabalho de coleta seletiva de resíduos domésticos em condomínio residencial.",
        ],
        tags: [],
      },
    ],
    education: [
      {
        course: "Engenharia de Software",
        school: "FIAP",
        period: "Previsão de conclusão: dez. 2030",
        status: "Cursando",
      },
      {
        course: "Ensino Médio Integrado ao Técnico em Informática",
        school: "Instituto Federal de São Paulo (IFSP)",
        period: "Concluído em dez. 2025",
        status: "Concluído",
      },
    ],
    courses: [
      { name: "Inglês Avançado", school: "Howzit", period: "Previsão: dez. 2026", status: "Cursando" },
      { name: "Excel Avançado", school: "SENAI", period: "abr. 2025", status: "Concluído", pdf: "assets/certificados/senai-excel-avancado.pdf" },
    ],
    // pdf: arquivo do certificado hospedado no site (assets/certificados/).
    // Os PDFs do SENAI estão com o número do RG coberto por tarja.
    achievements: [
      { title: "Medalha de Prata", event: "OLITEF — Olimpíada do Tesouro Direto de Educação Financeira", year: "2025", medal: "silver", pdf: "assets/certificados/olitef-2025-medalha-prata.pdf" },
      { title: "Menção Honrosa", event: "OBLI 2024.2 — Olimpíada Brasileira de Língua Inglesa", year: "2024", medal: "merit", pdf: "assets/certificados/obli-2024-2-honra-ao-merito.pdf" },
      { title: "Menção Honrosa", event: "OBLI 2024.1 — Olimpíada Brasileira de Língua Inglesa", year: "2024", medal: "merit", pdf: "assets/certificados/obli-2024-1-honra-ao-merito.pdf" },
      { title: "Medalha de Bronze", event: "Olimpíada Canguru de Matemática", year: "2017", medal: "bronze" },
    ],
    certifications: [
      { name: "Jornada Full Stack", issuer: "Hashtag Treinamentos", year: "2025", pdf: "assets/certificados/hashtag-jornada-full-stack.pdf" },
      { name: "Jornada Inteligência Artificial", issuer: "Hashtag Treinamentos", year: "2025", pdf: "assets/certificados/hashtag-jornada-ia.pdf" },
      { name: "Intensivão de Power BI", issuer: "Hashtag Treinamentos", year: "2025", pdf: "assets/certificados/hashtag-intensivao-power-bi.pdf" },
      { name: "Inglês Proficiency (140 h)", issuer: "Wizard by Pearson", year: "2025", pdf: "assets/certificados/wizard-ingles-proficiency.pdf" },
      { name: "Inglês Linguistic (140 h)", issuer: "Wizard by Pearson", year: "2025", pdf: "assets/certificados/wizard-ingles-linguistic.pdf" },
      { name: "Excel Avançado (40 h)", issuer: "SENAI", year: "2025", pdf: "assets/certificados/senai-excel-avancado.pdf" },
      { name: "Desvendando a Blockchain (20 h)", issuer: "SENAI", year: "2025", pdf: "assets/certificados/senai-desvendando-blockchain.pdf" },
      { name: "Excel Básico (20 h)", issuer: "SENAI", year: "2024", pdf: "assets/certificados/senai-excel-basico.pdf" },
    ],
    skills: {
      "Programação": ["Python", "JavaScript", "HTML", "CSS", "Lógica de programação"],
      "Dados & produtividade": ["Automação com IA", "Power BI", "Excel Avançado", "Pacote Office", "Canva"],
      "Áreas de interesse": ["Inteligência Artificial", "Blockchain", "Finanças e Investimentos", "Mecânica e Manutenção de Aeronaves"],
    },
    // score de 1 a 4 (exibido como barrinhas)
    languages: [
      { name: "Português", level: "Nativo", score: 4 },
      { name: "Inglês", level: "Avançado", score: 3 },
      { name: "Espanhol", level: "Básico", score: 1 },
    ],
    // Objetivos de médio e longo prazo (aparecem em "Sobre" e no currículo)
    futureGoals: [
      {
        icon: "globe",
        title: "Estágio e pós-graduação no exterior",
        text: "Viver uma experiência internacional, com estágio e pós-graduação fora do Brasil, para aprofundar a formação em tecnologia.",
      },
      {
        icon: "fintech",
        title: "Criar uma fintech",
        text: "Unir tecnologia, inteligência artificial e finanças em uma empresa que torne serviços financeiros mais simples e acessíveis.",
      },
      {
        icon: "rocket",
        title: "Empreender",
        text: "Transformar ideias em negócios próprios, liderando projetos do produto à execução.",
      },
    ],
    preferences: [
      "Preferência pela região de São Paulo – SP",
      "Aceito trabalhar em cidades próximas",
      "Disponibilidade para viagens de trabalho",
    ],
  },

  projects: {
    // Nomes de repositórios para destacar no topo (na ordem desejada).
    // Se vazio, os destaques são escolhidos automaticamente (estrelas, forks, atividade).
    featured: [],
    // Repositórios que nunca devem aparecer
    hidden: ["Caua-s-Portifolio", "Front"],
    // Quantos destaques mostrar
    featuredCount: 3,
    // Título e descrição exibidos no portfólio para cada repositório.
    // A descrição só é usada quando o repositório não tem descrição no GitHub;
    // o título substitui o nome técnico do repositório nos cards.
    details: {
      "GS---Front-End": {
        title: "ChuvAlerta — Global Solution",
        description: "Landing page do ChuvAlerta, protótipo que mede a altura da água em ruas sujeitas a alagamento e alerta a população no local, mesmo sem internet. Inclui um simulador dos níveis de alerta. Global Solution 2026 da FIAP.",
        topics: ["html", "css", "javascript", "arduino"],
      },
      "CP3---VinhariaAgnello": {
        title: "Vinheria Agnello — Checkpoint 3",
        description: "Página de uma vinheria online feita com HTML e CSS, explorando layout com Flexbox, pseudo-classes (:hover e :focus) e transformações CSS. Checkpoint da FIAP.",
        topics: ["html", "css", "flexbox"],
      },
      "vinheria-agnello-checkpoint02": {
        title: "Vinheria Agnello — Checkpoint 2",
        description: "Cadastro de vinhos em JavaScript puro, com validação dos dados, alerta de estoque baixo, classificação por safra (jovem, amadurecido ou antigo) e resumo da sessão. Checkpoint da FIAP.",
        topics: ["javascript", "html", "css"],
      },
      "FIAP--WEB-": {
        title: "Aulas de Web e Front-End — FIAP",
        description: "Exercícios das aulas de Front-End e Web na FIAP: HTML, CSS (pseudo-classes, transições, transformações e carrossel 3D) e JavaScript (funções, laços, listas e manipulação do DOM).",
        topics: ["html", "css", "javascript", "dom"],
      },
      "FIAP---PythonClasses": {
        title: "Aulas de Python — FIAP",
        description: "Exercícios das aulas de Python na FIAP: lógica de programação, estruturas condicionais (incluindo match-case), laços de repetição e atividades dos checkpoints.",
        topics: ["python", "logica-de-programacao"],
      },
      "FIAP---EdgeComputingAndComputerSystems": {
        title: "Edge Computing com Arduino — FIAP",
        description: "Projetos de Arduino em C++ das aulas de Edge Computing & Computer Systems: acionamento de LEDs por botão e sensor ultrassônico que mede distância e sinaliza com LEDs.",
        topics: ["arduino", "cpp", "iot"],
      },
      "WebProject": {
        title: "Mercado Online",
        description: "Site de compras de produtos frescos com páginas de apresentação, login e compra. Feito com HTML, CSS, JavaScript e Bootstrap, com layout responsivo.",
        topics: ["html", "css", "javascript", "bootstrap"],
      },
      "flutter_aval": {
        title: "Flutter Quiz App",
        description: "App de quiz em Flutter com splash screen, tela de login visual e perguntas de múltipla escolha com contador de acertos e erros. Usa rotas nomeadas e Firebase.",
        topics: ["flutter", "dart", "firebase"],
      },
      "BiologyWorkPresentation": {
        title: "Sustentabilidade, ODS e COP30",
        description: "Apresentação em slides feita como página web para um trabalho de Biologia sobre sustentabilidade, os Objetivos de Desenvolvimento Sustentável (ODS) e a COP30.",
        topics: ["html", "css", "javascript"],
      },
      "PythonMathClasses": {
        title: "Estatística com Python",
        description: "Exercícios de estatística com pandas e matplotlib: tabelas de frequência e gráficos de barras a partir de listas, de um CSV de cidades brasileiras e de uma planilha de vendas de pizza.",
        topics: ["python", "pandas", "matplotlib"],
      },
    },
  },
};
