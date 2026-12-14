// =====================================================================
//  CONFIGURAÇÃO DO EVENTO — edite este arquivo
// =====================================================================
window.EVENTO_CONFIG = {
  // Textos exibidos no topo do formulário
  nome:   "Semana do Extensionista Rural & Oficina da Escola Nacional de Formação de Ater 2026",
  tema:   "Extensão Rural em Movimento: valorização de extensionistas, formação e construção coletiva de conhecimentos",
  data:   "8 a 10 de dezembro de 2026",
  local:  "Palácio do Desenvolvimento – INCRA, Asa Norte, Brasília/DF",
  sobre:  "Faça sua inscrição e escolha um dos Grupos de Trabalho (GTs) da Oficina da Escola Nacional de Formação de Ater. Ao final, você receberá um QR code para retirar seu material no credenciamento.",

  // Link da programação, exibido depois que o QR code é gerado (abre em outra aba). Vazio = não mostra.
  programacaoUrl: "programacao.html",

  // Período sem QR de presença: quem fez o credenciamento (retirou o material) neste dia
  // conta como presente neste período no relatório. Use null para desligar.
  presencaCredenciamento: { dia: "2026-12-08", rotulo: "08/12 (ter) — Manhã · credenciamento", curto: "08/12 M" },

  // Datas do evento (sugestão no formulário de novo período de presença)
  diasEvento: ["2026-12-08", "2026-12-09", "2026-12-10"],

  // Certificados (certificado.html). Campos vazios aparecem destacados como [a preencher].
  certificado: {
    // Atividades da programação para os certificados de mesa (aba Certificados do credenciamento).
    // "atividade" entra no texto: "participou como palestrante da mesa “…”".
    atividades: [
      { atividade: "da mesa", titulo: "Mesa de autoridades – Abertura institucional e celebração do Dia do(a) Extensionista", data: "8 de dezembro de 2026" },
      { atividade: "da atividade", titulo: "Apresentação do SIATER 2.0", data: "8 de dezembro de 2026" },
      { atividade: "da conferência de abertura", titulo: "A política de ATER no Brasil: trajetória, conjuntura e desafios para o futuro", data: "8 de dezembro de 2026" },
      { atividade: "da mesa de diálogo institucional", titulo: "Os desafios para o fortalecimento da ATER pública no Brasil: institucionalidade, cooperação e formação", data: "8 de dezembro de 2026" },
      { atividade: "da mesa", titulo: "Formação em ATER no Brasil: concepções, experiências e desafios contemporâneos", data: "9 de dezembro de 2026" },
      { atividade: "da mesa", titulo: "Da trajetória de construção aos próximos passos: a Escola Nacional de Formação em ATER", data: "9 de dezembro de 2026" },
      { atividade: "do grupo de trabalho", titulo: "GT1 – Concepção político-pedagógica, metodologias e percursos formativos", data: "9 de dezembro de 2026" },
      { atividade: "do grupo de trabalho", titulo: "GT2 – Diversidade, inclusão e territorialização da formação em Ater", data: "9 de dezembro de 2026" },
      { atividade: "do grupo de trabalho", titulo: "GT3 – Governança, articulação institucional, financiamento e sustentabilidade", data: "9 de dezembro de 2026" },
      { atividade: "da atividade", titulo: "Avaliação, pactuação e encerramento", data: "10 de dezembro de 2026" },
    ],
    periodo: "de 8 a 10 de dezembro de 2026",
    local: "no Palácio do Desenvolvimento – INCRA, em Brasília/DF",
    cidadeData: "Brasília/DF, 10 de dezembro de 2026.",
    assinaturas: [
      // cada "\n" no cargo vira uma quebra de linha; "descer" baixa a assinatura (em mm)
      { nome: "Cecília Tayse Muniz Teixeira", imagem: "img/assinatura-cecilia.png", descer: 1.4, cargo: "Coordenadora-Geral de Formação, Construção do Conhecimento e Fomento à Ater\nCGATER/DATER/SAF/MDA" },
      { nome: "Marenilson Batista da Silva", imagem: "img/assinatura-marenilson.png", cargo: "Diretor de Assistência Técnica e Extensão Rural\nDATER/SAF/MDA" },
    ],
  },

  // Supabase (Project Settings → API). Deixe em branco para usar o MODO DEMONSTRAÇÃO,
  // que guarda tudo só no navegador e serve apenas para testar.
  SUPABASE_URL: "https://bgiwhiullevpqffwgzhv.supabase.co",       // ex.: "https://abcdefgh.supabase.co"
  SUPABASE_KEY: "sb_publishable_k44QipP1U85tjOqurVtMtQ_R7l_cVJj",       // chave pública: "anon" (legada) ou "publishable" (sb_publishable_...)

  // Usado APENAS no modo demonstração. Com Supabase, os GTs vêm do banco (supabase.sql).
  demo: {
    pin: "1234",
    sessoes: [
      { id: "d1t", rotulo: "08/12 (ter) — Tarde", dia: "2026-12-08", periodo: "tarde" },
      { id: "d2m", rotulo: "09/12 (qua) — Manhã", dia: "2026-12-09", periodo: "manha" },
      { id: "d2t", rotulo: "09/12 (qua) — Tarde", dia: "2026-12-09", periodo: "tarde" },
      { id: "d3m", rotulo: "10/12 (qui) — Manhã", dia: "2026-12-10", periodo: "manha" },
      { id: "d3t", rotulo: "10/12 (qui) — Tarde", dia: "2026-12-10", periodo: "tarde" },
    ],
    oficinas: [
      { id: "gt1", nome: "GT1 — Concepção político-pedagógica, metodologias e percursos formativos", descricao: "", vagas: 20 },
      { id: "gt2", nome: "GT2 — Diversidade, inclusão e territorialização da formação em Ater", descricao: "", vagas: 20 },
      { id: "gt3", nome: "GT3 — Governança, articulação institucional, financiamento e sustentabilidade", descricao: "", vagas: 20 },
    ],
  },
};
