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
      { name: "Excel Avançado", school: "SENAI", period: "abr. 2025", status: "Concluído" },
    ],
    achievements: [
      { title: "Medalha de Prata", event: "OLITEF — Olimpíada do Tesouro Direto de Educação Financeira", year: "2025", medal: "silver" },
      { title: "Medalha de Bronze", event: "Olimpíada Canguru de Matemática", year: "2017", medal: "bronze" },
    ],
    certifications: [
      { name: "Jornada Full Stack", issuer: "Hashtag Treinamentos" },
      { name: "Jornada Inteligência Artificial", issuer: "Hashtag Treinamentos" },
      { name: "Intensivo em Power BI", issuer: "Hashtag Treinamentos" },
      { name: "Excel Avançado", issuer: "SENAI", year: "2025" },
      { name: "Desvendando Blockchain", issuer: "SENAI" },
      { name: "Proficiency English & Linguistic", issuer: "Certificados de proficiência" },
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
    hidden: ["Caua-s-Portifolio"],
    // Quantos destaques mostrar
    featuredCount: 3,
  },
};
