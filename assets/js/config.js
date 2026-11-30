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
    name: "Cauã Moura",
    // Frases que alternam no topo da página
    roles: [
      "Desenvolvedor de Software",
      "Full Stack Developer",
      "Construindo produtos com código limpo",
    ],
    headline:
      "Transformo ideias em software que resolve problemas reais — do back-end à interface.", // TODO
    location: "Brasil", // TODO: cidade/estado
    available: true, // mostra o selo "Disponível para oportunidades"
    // Deixe vazio para usar o avatar do GitHub
    avatar: "",
  },

  about: [
    // TODO: escreva 1–3 parágrafos sobre você
    "Sou desenvolvedor apaixonado por tecnologia, aprendizado contínuo e por construir soluções que fazem diferença no dia a dia das pessoas.",
    "Gosto de trabalhar em todo o ciclo do produto: entender o problema, modelar os dados, escrever código testável e entregar uma experiência agradável para quem usa.",
  ],

  contact: {
    email: "", // TODO: seu e-mail profissional
    linkedin: "", // TODO: https://www.linkedin.com/in/seu-perfil
    github: "https://github.com/CauaMouraDev",
    whatsapp: "", // opcional: https://wa.me/55XXXXXXXXXXX
  },

  // Coloque seu PDF em assets/curriculo.pdf (ou ajuste o caminho).
  // Se não existir, o botão gera um PDF a partir da seção Currículo (imprimir).
  resumePdf: "assets/curriculo.pdf",

  resume: {
    // TODO: substitua pelas suas experiências reais
    experience: [
      {
        role: "Desenvolvedor de Software",
        company: "Nome da Empresa",
        period: "2024 — Atual",
        location: "Remoto",
        bullets: [
          "Descreva uma conquista com impacto mensurável (ex.: reduzi o tempo de resposta da API em 40%).",
          "Tecnologias, responsabilidades e resultados principais.",
        ],
        tags: ["JavaScript", "Node.js", "SQL"],
      },
      {
        role: "Projetos Pessoais & Freelance",
        company: "Autônomo",
        period: "2022 — 2024",
        location: "Brasil",
        bullets: [
          "Desenvolvimento de aplicações web completas publicadas no GitHub.",
          "Contato direto com clientes, levantamento de requisitos e entrega contínua.",
        ],
        tags: ["React", "Python", "Git"],
      },
    ],
    education: [
      {
        course: "Curso / Graduação", // TODO
        school: "Instituição de Ensino",
        period: "2022 — 2026",
      },
    ],
    certifications: [
      // TODO: { name: "Nome do certificado", issuer: "Emissor", year: "2025", url: "" }
    ],
    skills: {
      // Agrupamentos livres — edite à vontade
      "Linguagens": ["JavaScript", "TypeScript", "Python", "Java", "SQL"],
      "Front-end": ["React", "HTML", "CSS", "Tailwind"],
      "Back-end": ["Node.js", "Express", "APIs REST"],
      "Ferramentas": ["Git", "GitHub Actions", "Docker", "Linux"],
    },
    languages: [
      { name: "Português", level: "Nativo" },
      { name: "Inglês", level: "Intermediário" }, // TODO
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
