import type { ClassShift, ProjectRequirement } from '../types/uml';

export interface ClassTeamInfo {
  id: string;
  name: string;
  description: string;
  problemStatement: string;
  po: string;
  integrantes: string;
  preloadedRequirements?: ProjectRequirement[];
}

export const ACTIVE_SHIFT: ClassShift = 'NOITE';

export const TEAMS_BY_SHIFT: Record<ClassShift, ClassTeamInfo[]> = {
  MANHA: [
    {
      id: 'E1',
      name: 'ConectaPro',
      description:
        'Plataforma acessível para conectar pessoas em situação de vulnerabilidade e grupos desfavorecidos (PCDs, 1º emprego, baixa renda) a oportunidades de trabalho centralizadas.',
      problemStatement:
        'Dificuldade de pessoas em situação de vulnerabilidade e grupos desfavorecidos encontrarem oportunidades de trabalho centralizadas e acessíveis.',
      po: 'Alexander Gabriel da Silva Nascimento',
      integrantes:
        'Alexander Gabriel (PO), Erika Tainá (UX), Lorranny Keylla (UX), Lucas Medeiros (Requisitos), Marina Pereira (Qualidade e Doc), Zaqueu Dos Santos (Qualidade e Doc)',
    },
    {
      id: 'E2',
      name: 'Veil',
      description:
        'Plataforma de recrutamento às cegas focada em mitigar vieses inconscientes e promover oportunidades equitativas no mercado de tecnologia, avaliando puramente competências técnicas e comportamentais.',
      problemStatement:
        'Presença de vieses inconscientes em processos seletivos de tecnologia que prejudicam a avaliação justa por competências técnicas e comportamentais.',
      po: 'Jhulia Medeiros de Queiroz',
      integrantes:
        'Jhulia Medeiros (PO), Alessandro Viana (Requisitos e UX), Laryssa Albuquerque (Requisitos e UX), Bárbara Alves (Qualidade e Doc), Davi Argemiro (Qualidade e Doc), Rafaela Bezerra (Qualidade e Doc)',
    },
    {
      id: 'E3',
      name: 'ConnectLAB',
      description:
        'Conexão entre pessoas em início de carreira e empresas por meio de microexperiências profissionais orientadas (Labs práticos) com avaliação e feedback de competências.',
      problemStatement:
        'Barreira enfrentada por profissionais em início de carreira para comprovar experiência prática e receber feedback estruturado das empresas.',
      po: 'Luan Alves do Nascimento',
      integrantes:
        'Luan Alves (PO), Kayke Ryan (Requisitos e UX), Vilmar Gomes (Requisitos), Dinaldo do Nascimento (Qualidade e Doc), Luís Felipe Gonçalves (Qualidade e Doc)',
    },
    {
      id: 'E4',
      name: 'Conecta Estágio Patos',
      description:
        'Conexão entre estudantes universitários de Patos-PB e oportunidades de estágio locais compatíveis com seu curso, suas habilidades e a disponibilidade de horário.',
      problemStatement:
        'Falta de centralização e compatibilidade entre vagas de estágio locais em Patos-PB e os horários, cursos e habilidades dos universitários.',
      po: 'Abdon Werner',
      integrantes:
        'Abdon Werner (PO), Gustavo Barbosa (Requisitos e UX), Filipe Medeiros (Requisitos e UX), Júlio César (Qualidade e Doc), Tarcísio Fontes (Qualidade e Doc)',
    },
    {
      id: 'E5',
      name: 'ConectaCarreiras',
      description:
        'Tecnologia com situações simuladas do mercado de trabalho para autodescoberta de habilidades, identificação de pontos fortes e orientação vocacional de jovens.',
      problemStatement:
        'Falta de ferramentas práticas para jovens identificarem seus pontos fortes e receberem orientação vocacional baseada em situações reais de trabalho.',
      po: 'Marcos Gustavo de Andrade Ferreira',
      integrantes:
        'Marcos Gustavo (PO e Doc), Alef William (Requisitos e UX), Joel Feitosa (Requisitos e UX), Kayky Gomes (Qualidade e Doc)',
    },
  ],
  NOITE: [
    {
      id: 'E1',
      name: 'Sertão Ágil',
      description:
        'Plataforma marketplace de serviços domiciliares no sertão para conectar profissionais autônomos (encanadores, eletricistas, pedreiros, diaristas) a clientes da região.',
      problemStatement:
        'Dificuldade de clientes na região encontrarem profissionais autônomos confiáveis e de prestadores divulgarem seus serviços de forma organizada.',
      po: 'Amélia de Morais Queiroes',
      integrantes:
        'Amélia de Morais Queiroes (PO), Lorena dos Santos Tavares (Requisitos e UX), Luka Yuri Gomes Tavares (Requisitos e UX), Marcos Vinicios Alves Farias (Qualidade e Doc), Stephany Galvão de Oliveira (Qualidade e Doc)',
    },
    {
      id: 'E2',
      name: 'DuckTrampos',
      description:
        'Aplicativo de divulgação e acesso a vagas de emprego em Patos-PB para quem busca o primeiro emprego ou recolocação, com informações padronizadas e contato direto.',
      problemStatement:
        'Desorganização e falta de padronização na divulgação de vagas de emprego locais em Patos-PB, dificultando o primeiro emprego e a recolocação.',
      po: 'Isaque Batista Nobrega e Pedro Ferreira de Lima Neto',
      integrantes:
        'Isaque Batista Nobrega (PO), Pedro Ferreira de Lima Neto (PO), Mariana Alves de Souza (Requisitos e UX), Raimundo Nobrega De Sousa Segundo (Requisitos e UX), Alice Germano Monteiro (QA), Giovanni Miguel Vieira Lucas Costa (QA)',
    },
    {
      id: 'E3',
      name: 'VagaCerta',
      description:
        'Aplicação web para avaliar vagas de emprego de pequenas e médias empresas de Patos-PB antes da sua divulgação (público principal: donos, sócios e gerentes de PMEs).',
      problemStatement:
        'Vagas publicadas por PMEs locais com descrições incompletas ou desalinhadas ao mercado de Patos-PB, reduzindo a qualidade das candidaturas.',
      po: 'Thadeu Alves Lima',
      integrantes:
        'Thadeu Alves Lima (PO), Brendon Sobral Matias (Requisitos e UX), Fabio de Caldas Batista Filho (Requisitos e UX), Júlio César Morais de Carvalho (Qualidade e Doc), Gustavo Benjamin Carreiro (Qualidade e Doc)',
      preloadedRequirements: [
        { id: 'req_vc_rf01', code: 'RF01', title: 'Cadastro de vaga', kind: 'RF' },
        { id: 'req_vc_rf02', code: 'RF02', title: 'Avaliação antes de publicar', kind: 'RF' },
        { id: 'req_vc_rf03', code: 'RF03', title: 'Comparação de salário com o mercado', kind: 'RF' },
        { id: 'req_vc_rf04', code: 'RF04', title: 'Verificação da coerência dos requisitos', kind: 'RF' },
        { id: 'req_vc_rf05', code: 'RF05', title: 'Verificação de linguagem excludente', kind: 'RF' },
        { id: 'req_vc_rf06', code: 'RF06', title: 'Alerta de informações ausentes', kind: 'RF' },
        { id: 'req_vc_rf07', code: 'RF07', title: 'Sugestões de melhoria com justificativa', kind: 'RF' },
        { id: 'req_vc_rf08', code: 'RF08', title: 'Relatório de avaliação', kind: 'RF' },
        { id: 'req_vc_rf09', code: 'RF09', title: 'Reavaliação após edição', kind: 'RF' },
        { id: 'req_vc_rf10', code: 'RF10', title: 'Conta com histórico', kind: 'RF' },
        { id: 'req_vc_rnf01', code: 'RNF01', title: 'Usabilidade', kind: 'RNF' },
        { id: 'req_vc_rnf02', code: 'RNF02', title: 'Avaliação em até 10 segundos', kind: 'RNF' },
        { id: 'req_vc_rnf03', code: 'RNF03', title: 'Português do Brasil e linguagem simples', kind: 'RNF' },
        { id: 'req_vc_rnf04', code: 'RNF04', title: 'Compatibilidade e responsividade', kind: 'RNF' },
        { id: 'req_vc_rnf05', code: 'RNF05', title: 'Segurança e privacidade', kind: 'RNF' },
        { id: 'req_vc_rnf06', code: 'RNF06', title: 'Transparência e consistência da avaliação', kind: 'RNF' },
        { id: 'req_vc_rnf07', code: 'RNF07', title: 'Manutenibilidade dos dados de referência', kind: 'RNF' },
      ],
    },
    {
      id: 'E4',
      name: 'Primeira Oportunidade',
      description:
        'Plataforma que conecta candidatos sem experiência profissional a oportunidades de primeiro emprego por meio de cursos preparatórios (bootcamps) e avaliações práticas.',
      problemStatement:
        'Dificuldade de candidatos sem experiência prévia comprovarem preparo e conquistarem a primeira oportunidade no mercado de trabalho.',
      po: 'Deivid Mamede',
      integrantes:
        'Deivid Mamede (PO), Hudson Clementino (UX), Arthur Fernandes (Requisitos), Amanda do Nascimento (Documentação), Lewis Christian (Qualidade)',
    },
    {
      id: 'E5',
      name: 'StarTI',
      description:
        'Plataforma voltada para estudantes de Tecnologia da Informação que buscam vagas de estágio e oportunidades práticas no mercado de TI da Paraíba e Sertão.',
      problemStatement:
        'Pouca visibilidade de estágios e oportunidades práticas na área de TI voltadas especificamente para estudantes da Paraíba e do Sertão.',
      po: 'Pedro Henrique Oliveira Nascimento',
      integrantes:
        'Pedro Henrique Oliveira Nascimento (PO), Glaubert Emanuel Guedes Furtado (Requisitos e UX), Victor Thadeu Silva Barreto (Scrum Master), Claudio Henrique Almeida da Silva (Qualidade), Guilherme Ferreira Costa (Qualidade), Luis Eduardo Gomes Marculino (Documentação)',
    },
  ],
};

export function getTeamsForShift(shift: ClassShift): ClassTeamInfo[] {
  return TEAMS_BY_SHIFT[shift];
}
