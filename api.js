// Camada de acesso aos dados: Supabase (produção) ou localStorage (demonstração).
window.API = (function () {
  const cfg = window.EVENTO_CONFIG;
  const DEMO = !cfg.SUPABASE_URL || !cfg.SUPABASE_KEY;

  const MENSAGENS = {
    NOME_INVALIDO: "Informe seu nome completo.",
    EMAIL_INVALIDO: "Informe um e-mail válido.",
    TELEFONE_INVALIDO: "Informe um telefone com DDD.",
    SEM_CONSENTIMENTO: "É preciso aceitar o uso dos dados para concluir a inscrição.",
    OFICINA_INVALIDA: "Escolha um GT.",
    OFICINA_ESGOTADA: "As vagas deste GT acabaram. Escolha outro.",
    EMAIL_JA_INSCRITO: "Este e-mail já tem inscrição. Use “Recuperar meu QR code”.",
    NAO_ENCONTRADO: "Não encontramos inscrição com esses dados.",
    PIN_INVALIDO: "PIN incorreto.",
    VAGAS_INVALIDAS: "Informe um número de vagas válido (0 ou mais).",
    SESSAO_INVALIDA: "Este QR de presença não é válido. Leia o QR exibido no evento.",
    SESSAO_FECHADA: "A lista de presença deste período não está aberta.",
    CERT_NAO_LIBERADO: "Os certificados ainda não foram liberados. Tente novamente mais tarde.",
    REGRA_INVALIDA: "Confira a frequência mínima (0 a 100%) e as horas.",
    SO_ONLINE: "Recurso disponível apenas com o Supabase configurado.",
    CERT_DADOS_INVALIDOS: "Preencha o nome completo e a atividade.",
    CERT_SEM_CARGA: "Informe a carga horária.",
    CERT_NAO_ENCONTRADO: "Cadastro não encontrado. Atualize a página.",
    SESSAO_DUPLICADA: "Já existe um período de presença nesse dia e turno.",
    SESSAO_DADOS_INVALIDOS: "Informe a data e o turno do período.",
  };
  function erro(codigo) {
    const e = new Error(MENSAGENS[codigo] || "Não foi possível concluir. Verifique a conexão e tente de novo.");
    e.codigo = codigo;
    return e;
  }

  // ---------------- Supabase (chamadas RPC via REST) ----------------
  async function rpc(fn, args) {
    let r;
    try {
      r = await fetch(cfg.SUPABASE_URL.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "") + "/rest/v1/rpc/" + fn, {
        method: "POST",
        headers: { apikey: cfg.SUPABASE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify(args || {}),
      });
    } catch (e) { throw erro("REDE"); }
    const data = await r.json().catch(() => null);
    if (!r.ok) {
      const msg = (data && data.message) || "";
      throw erro(Object.keys(MENSAGENS).find((k) => msg.includes(k)) || "REDE");
    }
    return data;
  }

  const remoto = {
    listarOficinas: () => rpc("listar_oficinas"),
    inscrever: (d) => rpc("inscrever", {
      p_nome: d.nome, p_email: d.email, p_telefone: d.telefone, p_instituicao: d.instituicao,
      p_municipio: d.municipio, p_uf: d.uf, p_oficina: d.oficina, p_consentimento: !!d.consentimento,
    }),
    recuperar: (email, final) => rpc("recuperar_inscricao", { p_email: email, p_final_telefone: final }),
    verificarPin: (pin) => rpc("verificar_pin", { p_pin: pin }),
    validar: (codigo, pin, operador) => rpc("validar_codigo", { p_codigo: codigo, p_pin: pin, p_operador: operador }),
    desfazer: (codigo, pin) => rpc("desfazer_credenciamento", { p_codigo: codigo, p_pin: pin }),
    painel: (pin) => rpc("painel", { p_pin: pin }),
    alterarVagas: (oficina, vagas, pin) => rpc("alterar_vagas", { p_oficina: oficina, p_vagas: vagas, p_pin: pin }),
    infoSessao: (token) => rpc("info_sessao", { p_token: token }),
    registrarPresenca: (token, email, final) => rpc("registrar_presenca", { p_token: token, p_email: email, p_final_telefone: final }),
    alternarSessao: (sessao, aberta, pin) => rpc("alternar_sessao", { p_sessao: sessao, p_aberta: aberta, p_pin: pin }),
    criarSessao: (dia, periodo, descricao, pin) => rpc("criar_sessao", { p_dia: dia, p_periodo: periodo, p_descricao: descricao || null, p_pin: pin }),
    excluirSessao: (sessao, pin) => rpc("excluir_sessao", { p_sessao: sessao, p_pin: pin }),
    regraCertificado: () => rpc("regra_certificado"),
    salvarRegraCertificado: (r, pin) => rpc("salvar_regra_certificado", { p_min: r.min, p_modo: r.modo, p_hp: r.hp, p_hf: r.hf, p_liberado: !!r.liberado, p_pin: pin }),
    meusCertificados: (email) => rpc("meus_certificados", { p_email: email }),
    validarCertificado: (codigo) => rpc("validar_certificado", { p_codigo: codigo }),
    registrarDownload: (codigo) => rpc("registrar_download", { p_codigo: codigo }),
    listarEmitidos: (pin) => rpc("listar_emitidos", { p_pin: pin }),
    emitirParticipantes: (codigos, pin) => rpc("emitir_participantes", { p_codigos: codigos, p_pin: pin }),
    emitirAvulsos: (ids, pin) => rpc("emitir_avulsos", { p_ids: ids.map(Number), p_pin: pin }),
    listarAvulsos: (pin) => rpc("listar_certificados_avulsos", { p_pin: pin }),
    salvarAvulso: (dados, pin) => rpc("salvar_certificado_avulso", { p_dados: dados, p_pin: pin }),
    excluirAvulso: (id, pin) => rpc("excluir_certificado_avulso", { p_id: id, p_pin: pin }),
  };

  // ---------------- Demonstração (localStorage) ----------------
  const KEY = "evento_demo_inscricoes";
  const ler = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const gravar = (l) => localStorage.setItem(KEY, JSON.stringify(l));
  const ofs = cfg.demo.oficinas;
  const nomeOf = (id) => (ofs.find((o) => o.id === id) || {}).nome;
  const digitos = (s) => String(s || "").replace(/\D/g, "");
  const limpaCod = (c) => String(c || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  function gerarCodigo() {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = crypto.getRandomValues(new Uint8Array(10));
    return Array.from(b, (x) => a[x % 32]).join("");
  }
  const espera = () => new Promise((r) => setTimeout(r, 250));
  function checaPin(pin) { if (pin !== cfg.demo.pin) throw erro("PIN_INVALIDO"); }
  const KEY_VAGAS = "evento_demo_vagas";
  const vagasDemo = () => { try { return JSON.parse(localStorage.getItem(KEY_VAGAS)) || {}; } catch { return {}; } };
  function listarDemo() {
    const l = ler(), extra = vagasDemo();
    return ofs.map((o) => {
      const n = l.filter((i) => i.oficina_id === o.id).length, vagas = extra[o.id] ?? o.vagas;
      return { ...o, vagas, inscritos: n, restantes: Math.max(vagas - n, 0) };
    });
  }

  // sessões de presença (demo): lista inicial em config.demo.sessoes; tudo guardado no localStorage
  const KEY_SES = "evento_demo_sessoes2", KEY_PRES = "evento_demo_presencas";
  const lerJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const gravaSes = (l) => localStorage.setItem(KEY_SES, JSON.stringify(l));
  function sessoesDemo() {
    let l = lerJ(KEY_SES, null);
    if (!l) { l = (cfg.demo.sessoes || []).map((d) => ({ ...d, token: gerarCodigo(), aberta: false })); gravaSes(l); }
    return l.slice().sort((a, b) => (a.dia + a.periodo).localeCompare(b.dia + b.periodo));
  }

  // cadastros de mesa e comissão (demo)
  const KEY_AV = "evento_demo_avulsos";

  const KEY_REGRA = "evento_demo_regra";
  const local = {
    async regraCertificado() { return lerJ(KEY_REGRA, { min: 75, modo: "prop", hp: 3.3, hf: 16, liberado: false }); },
    async salvarRegraCertificado(r, pin) { await espera(); checaPin(pin); localStorage.setItem(KEY_REGRA, JSON.stringify(r)); return r; },
    async meusCertificados() { throw erro("SO_ONLINE"); },
    async validarCertificado() { throw erro("SO_ONLINE"); },
    async registrarDownload() { return null; },
    async listarEmitidos() { return []; },
    async emitirParticipantes() { throw erro("SO_ONLINE"); },
    async emitirAvulsos() { throw erro("SO_ONLINE"); },
    async listarAvulsos(pin) { await espera(); checaPin(pin); return lerJ(KEY_AV, []); },
    async salvarAvulso(d, pin) {
      await espera(); checaPin(pin);
      const nome = String(d.nome || "").trim(), ch = Number(String(d.carga_horaria || "").replace(",", "."));
      if (!["mesa", "equipe"].includes(d.tipo) || nome.length < 3 || (d.tipo === "mesa" && !String(d.mesa || "").trim())) throw erro("CERT_DADOS_INVALIDOS");
      if (d.tipo === "equipe" && !(ch > 0)) throw erro("CERT_SEM_CARGA");
      const l = lerJ(KEY_AV, []), limpo = (v) => (String(v ?? "").trim() || null);
      const reg = { tipo: d.tipo, nome, funcao: limpo(d.funcao), atividade: limpo(d.atividade), mesa: limpo(d.mesa),
                    data_mesa: limpo(d.data_mesa), carga_horaria: d.tipo === "equipe" ? ch : null };
      if (d.id) {
        const i = l.findIndex((x) => String(x.id) === String(d.id) && x.tipo === d.tipo);
        if (i < 0) throw erro("CERT_NAO_ENCONTRADO");
        l[i] = { ...l[i], ...reg }; localStorage.setItem(KEY_AV, JSON.stringify(l)); return l[i];
      }
      const novo = { id: l.reduce((m, x) => Math.max(m, x.id), 0) + 1, ...reg, criado_em: new Date().toISOString() };
      l.push(novo); localStorage.setItem(KEY_AV, JSON.stringify(l)); return novo;
    },
    async excluirAvulso(id, pin) {
      await espera(); checaPin(pin);
      localStorage.setItem(KEY_AV, JSON.stringify(lerJ(KEY_AV, []).filter((x) => String(x.id) !== String(id)))); return true;
    },
    async listarOficinas() { await espera(); return listarDemo(); },
    async inscrever(d) {
      await espera();
      const email = String(d.email || "").trim().toLowerCase();
      if (String(d.nome || "").trim().length < 3) throw erro("NOME_INVALIDO");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw erro("EMAIL_INVALIDO");
      if (digitos(d.telefone).length < 10) throw erro("TELEFONE_INVALIDO");
      if (!d.consentimento) throw erro("SEM_CONSENTIMENTO");
      const of = listarDemo().find((o) => o.id === d.oficina);
      if (!of) throw erro("OFICINA_INVALIDA");
      const l = ler();
      if (l.some((i) => i.email === email)) throw erro("EMAIL_JA_INSCRITO");
      if (of.restantes <= 0) throw erro("OFICINA_ESGOTADA");
      let codigo; do { codigo = gerarCodigo(); } while (l.some((i) => i.codigo === codigo));
      l.push({ codigo, nome: d.nome.trim(), email, telefone: d.telefone.trim(), instituicao: d.instituicao || null,
               municipio: d.municipio || null, uf: d.uf || null, oficina_id: d.oficina,
               criado_em: new Date().toISOString(), credenciado_em: null, credenciado_por: null });
      gravar(l);
      return { codigo, nome: d.nome.trim(), oficina: of.nome };
    },
    async recuperar(email, final) {
      await espera();
      const i = ler().find((x) => x.email === String(email).trim().toLowerCase() && digitos(x.telefone).slice(-4) === String(final).trim());
      if (!i) throw erro("NAO_ENCONTRADO");
      return { codigo: i.codigo, nome: i.nome, oficina: nomeOf(i.oficina_id), credenciado_em: i.credenciado_em };
    },
    async verificarPin(pin) { await espera(); return pin === cfg.demo.pin; },
    async validar(codigo, pin, operador) {
      await espera(); checaPin(pin);
      const l = ler(), i = l.find((x) => x.codigo === limpaCod(codigo));
      if (!i) return { status: "INVALIDO" };
      const base = { nome: i.nome, instituicao: i.instituicao, oficina: nomeOf(i.oficina_id) };
      if (i.credenciado_em) return { status: "JA_UTILIZADO", ...base, credenciado_em: i.credenciado_em, credenciado_por: i.credenciado_por };
      i.credenciado_em = new Date().toISOString(); i.credenciado_por = operador || null; gravar(l);
      return { status: "OK", ...base, credenciado_em: i.credenciado_em };
    },
    async desfazer(codigo, pin) {
      await espera(); checaPin(pin);
      const l = ler(), i = l.find((x) => x.codigo === limpaCod(codigo));
      if (!i) return false;
      i.credenciado_em = null; i.credenciado_por = null; gravar(l); return true;
    },
    async alterarVagas(oficina, vagas, pin) {
      await espera(); checaPin(pin);
      if (!Number.isInteger(vagas) || vagas < 0 || vagas > 100000) throw erro("VAGAS_INVALIDAS");
      if (!ofs.some((o) => o.id === oficina)) throw erro("OFICINA_INVALIDA");
      const v = vagasDemo(); v[oficina] = vagas; localStorage.setItem(KEY_VAGAS, JSON.stringify(v));
      return listarDemo().find((o) => o.id === oficina);
    },
    async painel(pin) {
      await espera(); checaPin(pin);
      const pres = lerJ(KEY_PRES, []);
      return { oficinas: listarDemo(),
               inscricoes: ler().map((i) => ({ ...i, oficina: nomeOf(i.oficina_id) })).reverse(),
               sessoes: sessoesDemo().map((x) => ({ ...x, presentes: pres.filter((p) => p.sessao_id === x.id).length })),
               presencas: pres };
    },
    async infoSessao(token) {
      await espera();
      const x = sessoesDemo().find((y) => y.token === limpaCod(token));
      if (!x) return { status: "INVALIDA" };
      return { status: x.aberta ? "ABERTA" : "FECHADA", rotulo: x.rotulo };
    },
    async registrarPresenca(token, email, final) {
      await espera();
      const x = sessoesDemo().find((y) => y.token === limpaCod(token));
      if (!x) throw erro("SESSAO_INVALIDA");
      if (!x.aberta) throw erro("SESSAO_FECHADA");
      const i = ler().find((y) => y.email === String(email).trim().toLowerCase() && digitos(y.telefone).slice(-4) === String(final).trim());
      if (!i) throw erro("NAO_ENCONTRADO");
      const pres = lerJ(KEY_PRES, []);
      if (pres.some((p) => p.codigo === i.codigo && p.sessao_id === x.id)) return { status: "JA_REGISTRADA", nome: i.nome, sessao: x.rotulo };
      pres.push({ codigo: i.codigo, sessao_id: x.id, registrado_em: new Date().toISOString() });
      localStorage.setItem(KEY_PRES, JSON.stringify(pres));
      return { status: "OK", nome: i.nome, sessao: x.rotulo };
    },
    async alternarSessao(sessao, aberta, pin) {
      await espera(); checaPin(pin);
      const l = sessoesDemo(), x = l.find((y) => y.id === sessao);
      if (!x) throw erro("SESSAO_INVALIDA");
      x.aberta = !!aberta; gravaSes(l);
      return !!aberta;
    },
    async criarSessao(dia, periodo, descricao, pin) {
      await espera(); checaPin(pin);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dia || "") || !["manha", "tarde"].includes(periodo)) throw erro("SESSAO_DADOS_INVALIDOS");
      const l = sessoesDemo();
      if (l.some((y) => y.dia === dia && y.periodo === periodo)) throw erro("SESSAO_DUPLICADA");
      const [a, m, d] = dia.split("-"), sem = ["dom","seg","ter","qua","qui","sex","sáb"][new Date(+a, m - 1, +d).getDay()];
      const id = a + m + d + (periodo === "manha" ? "m" : "t");
      const rotulo = `${d}/${m} (${sem}) — ${periodo === "manha" ? "Manhã" : "Tarde"}` + (descricao && descricao.trim() ? " · " + descricao.trim() : "");
      l.push({ id, rotulo, dia, periodo, token: gerarCodigo(), aberta: false }); gravaSes(l);
      return { id, rotulo };
    },
    async excluirSessao(sessao, pin) {
      await espera(); checaPin(pin);
      gravaSes(sessoesDemo().filter((y) => y.id !== sessao));
      localStorage.setItem(KEY_PRES, JSON.stringify(lerJ(KEY_PRES, []).filter((p) => p.sessao_id !== sessao)));
      return true;
    },
  };

  return Object.assign({ DEMO }, DEMO ? local : remoto);
})();

// Utilitários compartilhados
window.UTIL = {
  esc: (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
  dataHora: (iso) => iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "",
  formataCodigo: (c) => String(c || "").replace(/(.{5})(?=.)/g, "$1-"),
  // certificado emitido pelo banco -> campos do modelo (certificado.html)
  itemCertificado(c) {
    const h = (v) => (v === null || v === undefined || v === "") ? "" : String(Math.round(Number(v) * 10) / 10).replace(".", ",");
    if (c.tipo === "mesa") return { tipo: "mesa", nome: c.nome, funcao: c.funcao || "", atividade: c.atividade || "da mesa", mesa: c.mesa || "", dataMesa: c.data_mesa || "", codigo: c.codigo };
    if (c.tipo === "equipe") return { tipo: "equipe", nome: c.nome, ch: h(c.ch), codigo: c.codigo };
    return { tipo: "participante", nome: c.nome, gt: c.gt || "", ch: h(c.ch), codigo: c.codigo };
  },
  urlValidacao: (codigo) => new URL("validar.html" + (codigo ? "?c=" + encodeURIComponent(codigo) : ""), location.href).href,
  // Desenha o QR num canvas (nítido, bom para baixar e imprimir)
  desenhaQR(canvas, texto, tamanho = 280) {
    const qr = qrcode(0, "M"); qr.addData(texto); qr.make();
    const n = qr.getModuleCount(), margem = 4, total = n + margem * 2;
    const escala = Math.max(2, Math.floor(tamanho / total));
    canvas.width = canvas.height = total * escala;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
      if (qr.isDark(r, c)) ctx.fillRect((c + margem) * escala, (r + margem) * escala, escala, escala);
  },
};
