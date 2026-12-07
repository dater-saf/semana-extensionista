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

  // Supabase (Project Settings → API). Deixe em branco para usar o MODO DEMONSTRAÇÃO,
  // que guarda tudo só no navegador e serve apenas para testar.
  SUPABASE_URL: "https://bgiwhiullevpqffwgzhv.supabase.co",       // ex.: "https://abcdefgh.supabase.co"
  SUPABASE_KEY: "sb_publishable_k44QipP1U85tjOqurVtMtQ_R7l_cVJj",       // chave pública: "anon" (legada) ou "publishable" (sb_publishable_...)

  // Usado APENAS no modo demonstração. Com Supabase, os GTs vêm do banco (supabase.sql).
  demo: {
    pin: "1234",
    oficinas: [
      { id: "gt1", nome: "GT1 — Concepção político-pedagógica, metodologias e percursos formativos", descricao: "", vagas: 20 },
      { id: "gt2", nome: "GT2 — Diversidade, inclusão e territorialização da formação em Ater", descricao: "", vagas: 20 },
      { id: "gt3", nome: "GT3 — Governança, articulação institucional, financiamento e sustentabilidade", descricao: "", vagas: 20 },
    ],
  },
};
