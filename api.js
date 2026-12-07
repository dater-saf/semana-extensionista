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

  const local = {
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
      return { oficinas: listarDemo(),
               inscricoes: ler().map((i) => ({ ...i, oficina: nomeOf(i.oficina_id) })).reverse() };
    },
  };

  return Object.assign({ DEMO }, DEMO ? local : remoto);
})();

// Utilitários compartilhados
window.UTIL = {
  esc: (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
  dataHora: (iso) => iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "",
  formataCodigo: (c) => String(c || "").replace(/(.{5})(?=.)/g, "$1-"),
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
