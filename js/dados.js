/* dados.js — armazenamento local, dados de demonstração e contas do negócio */
(function () {
  const CHAVE = 'guarda-roupa-v1';
  const LETRAS = ['PP', 'P', 'M', 'G', 'GG'], NUMS = ['36', '38', '40', '42', '44'];
  const DIA = 86400;
  const agora = () => Math.floor(Date.now() / 1000);

  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* [id, nome, categoria, preço, custo, tamanhos, cores[[nome, hex, imagem]], peso de venda] */
  const CATALOGO = [
    [1, 'Camisa de linho', 'Camisas e blusas', 189.9, 78, LETRAS, [['Branco', '#f1efe9', 'camisa'], ['Azul céu', '#a9c8e6', 'camisa-2']], 9],
    [2, 'Camiseta oversized', 'Camisetas', 89.9, 32, LETRAS, [['Preto', '#1d1d1f', 'camiseta']], 15],
    [3, 'Moletom canguru', 'Casacos', 219.9, 92, LETRAS, [['Verde mata', '#2f5a3c', 'moletom'], ['Vinho', '#6b2338', 'moletom-2']], 7],
    [4, 'Jaqueta jeans', 'Casacos', 289.9, 128, LETRAS, [['Azul médio', '#5a7fa8', 'jaqueta']], 5],
    [5, 'Vestido midi floral', 'Vestidos', 259.9, 104, LETRAS, [['Coral', '#e2574c', 'vestido'], ['Azul', '#4c78e2', 'vestido-2']], 11],
    [6, 'Blusa de seda', 'Camisas e blusas', 179.9, 70, LETRAS, [['Rosa seco', '#d9a3a5', 'blusa'], ['Lilás', '#b7a3d9', 'blusa-2']], 8],
    [7, 'Calça de alfaiataria', 'Calças e saias', 229.9, 95, NUMS, [['Bege', '#cdb89a', 'calca']], 8],
    [8, 'Saia plissada', 'Calças e saias', 169.9, 66, LETRAS, [['Verde escuro', '#1f4a38', 'saia'], ['Vinho', '#5c1f33', 'saia-2']], 6],
    [9, 'Blazer estruturado', 'Casacos', 349.9, 155, LETRAS, [['Caramelo', '#a96b3c', 'blazer']], 4],
    [10, 'Tricô listrado', 'Camisas e blusas', 199.9, 84, LETRAS, [['Marinho', '#27324f', 'trico']], 5],
    [11, 'Calça jeans reta', 'Calças e saias', 199.9, 85, NUMS, [['Índigo', '#2b3550', 'jeans']], 12],
    [12, 'Macacão de linho', 'Vestidos', 279.9, 118, LETRAS, [['Mostarda', '#d39a2c', 'macacao'], ['Terracota', '#c4603a', 'macacao-2']], 4],
  ];
  const NOMES = ['Ana Beatriz Lima', 'Carla Menezes', 'Débora Falcão', 'Eduarda Reis', 'Fábio Nogueira', 'Gabriela Torres', 'Helena Prado', 'Igor Bastos', 'Juliana Moura', 'Larissa Couto', 'Marcos Vilela', 'Natália Freire', 'Patrícia Ramos', 'Renata Siqueira', 'Sofia Andrade', 'Tatiane Rocha', 'Vitor Amaral', 'Yasmin Duarte', 'Aline Peixoto', 'Bruno Cavalcanti', 'Camila Duarte', 'Daniela Brito', 'Elisa Fontes', 'Flávia Monteiro', 'Giovana Sales', 'Henrique Lobo', 'Isabela Pires', 'Joana Teixeira', 'Karina Dantas', 'Lívia Barreto', 'Mariana Porto', 'Nicole Aguiar', 'Olívia Guedes', 'Priscila Maia', 'Rafael Coutinho', 'Simone Leal', 'Tereza Galvão', 'Úrsula Meira', 'Vanessa Pontes', 'Wesley Farias'];

  const inicioDia = (t) => { const d = new Date(t * 1000); d.setHours(0, 0, 0, 0); return d.getTime() / 1000; };

  function vendasDoDia(S, d0, ate) {
    const d = new Date(d0 * 1000), r = rng(Math.floor(d0 / DIA) * 7919);
    const semana = [.45, .7, .75, .85, 1, 1.45, 1.8][d.getDay()];
    const mes = [.8, .78, .9, .95, 1.25, 1.15, .95, 1, .95, 1.02, 1.25, 1.75][d.getMonth()];
    const meses = (new Date().getFullYear() - d.getFullYear()) * 12 + new Date().getMonth() - d.getMonth();
    const n = Math.round(6.2 * semana * mes * Math.pow(.988, meses) * (.65 + r() * .7));
    const horas = [9, 10, 10, 11, 11, 12, 12, 13, 14, 15, 15, 16, 16, 17, 17, 17, 18, 18, 18, 18, 19, 19, 20];
    const lista = [], total = CATALOGO.reduce((a, c) => a + c[7], 0);
    for (let i = 0; i < n; i++) {
      const t = d0 + horas[Math.floor(r() * horas.length)] * 3600 + Math.floor(r() * 3600);
      const itens = [], q = r() < .58 ? 1 : r() < .75 ? 2 : 3;
      for (let k = 0; k < q; k++) {
        let x = r() * total, c = CATALOGO[0]; for (const p of CATALOGO) { x -= p[7]; if (x < 0) { c = p; break; } }
        if (itens.some(z => z[0] === c[0])) continue;
        const ti = Math.min(4, Math.floor((r() + r()) * 2.5));
        itens.push([c[0], c[6][Math.floor(r() * c[6].length)][0], c[5][ti], 1, c[3], c[4]]);
      }
      const bruto = itens.reduce((a, z) => a + z[4], 0), pr = r();
      lista.push({ t, x: itens, d: r() < .16 ? Math.round(bruto * .1) : 0, p: pr < .44 ? 'Pix' : pr < .76 ? 'Crédito' : pr < .92 ? 'Débito' : 'Dinheiro', c: r() < .2 ? 1 + Math.floor(Math.pow(r(), 1.25) * NOMES.length) : 0, k: r() < .72 ? 'Loja' : r() < .6 ? 'WhatsApp' : 'Instagram', s: r() < .012 ? 1 : 0 });
    }
    lista.sort((a, b) => a.t - b.t);
    for (const v of lista) if (v.t <= ate) { v.i = ++S.seq; S.vendas.push(v); }
  }

  function demo() {
    const S = { cfg: { loja: 'Guarda Roupa', meta: 90000, tema: 'claro', som: true, credito: 3.2, debito: 1.4, demo: true }, seq: 1000, pid: 12, cid: NOMES.length, did: 0, prods: [], vendas: [], clis: [], desp: [], movs: [], sacola: [] };
    const r = rng(42), hoje = inicioDia(agora());
    S.prods = CATALOGO.map(c => {
      const est = {};
      for (const cor of c[6]) for (const t of c[5]) est[cor[0] + '|' + t] = Math.max(0, Math.round(3 + r() * 11 - (r() < .16 ? 9 : 0)));
      return { id: c[0], nome: c[1], cat: c[2], preco: c[3], custo: c[4], tams: c[5].slice(), cores: c[6].map(k => ({ n: k[0], h: k[1], img: 'img/' + k[2] + '.webp' })), est, min: 3 };
    });
    S.clis = NOMES.map((n, i) => ({ id: i + 1, nome: n, tel: '', nota: '', desde: hoje - Math.floor(60 + r() * 600) * DIA }));
    const ini = new Date(); ini.setHours(0, 0, 0, 0); ini.setDate(1); ini.setMonth(ini.getMonth() - 23);
    for (const d = new Date(ini); d.getTime() / 1000 <= hoje; d.setDate(d.getDate() + 1)) vendasDoDia(S, d.getTime() / 1000, agora());
    /* despesas mensais */
    for (const d = new Date(ini); d <= new Date(); d.setMonth(d.getMonth() + 1)) {
      const add = (dia, desc, cat, valor) => { const t = new Date(d.getFullYear(), d.getMonth(), dia, 10).getTime() / 1000; S.desp.push({ id: ++S.did, t, desc, cat, valor: Math.round(valor), pg: t <= agora() }); };
      add(5, 'Aluguel da loja', 'Aluguel', 4200); add(5, 'Folha de pagamento', 'Equipe', 7600 + (d.getMonth() === 11 ? 3800 : 0));
      add(10, 'Energia e internet', 'Contas', 620 + r() * 260); add(15, 'Fornecedor de tecidos e peças', 'Fornecedores', 13500 + r() * 4500 + (d.getMonth() >= 10 ? 7000 : 0));
      add(18, 'Anúncios no Instagram', 'Marketing', 700 + r() * 600); add(28, 'Embalagens e sacolas', 'Embalagens', 280 + r() * 160); add(30 > 28 && d.getMonth() === 1 ? 28 : 30, 'Contador', 'Contas', 450);
    }
    return S;
  }

  let S;
  function carregar() {
    try { S = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { S = null; }
    if (!S || !S.cfg || !Array.isArray(S.vendas)) { S = demo(); salvar(); }
    else if (S.cfg.demo) { /* mantém a demonstração viva: completa os dias que passaram */
      const ult = S.vendas.reduce((a, v) => Math.max(a, v.t), 0), hoje = inicioDia(agora());
      const d = new Date(inicioDia(ult || agora()) * 1000); d.setDate(d.getDate() + 1);
      if (ult) { let mudou = false; for (; d.getTime() / 1000 <= hoje; d.setDate(d.getDate() + 1)) { vendasDoDia(S, d.getTime() / 1000, agora()); mudou = true; } if (mudou) salvar(); }
    }
    return S;
  }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); return true; } catch (e) { window.toast && toast('Sem espaço neste aparelho. Baixe um backup em Ajustes.'); return false; } }

  const DB = {
    LETRAS, NUMS, DIA, agora, inicioDia, carregar, salvar,
    get S() { return S; },
    foto() { return JSON.stringify(S); },
    voltar(j) { S = JSON.parse(j); salvar(); },
    trocar(n) { S = n; salvar(); },
    zerar() { const c = S.cfg; S = { cfg: { ...c, demo: false }, seq: 0, pid: 0, cid: 0, did: 0, prods: [], vendas: [], clis: [], desp: [], movs: [], sacola: [] }; salvar(); },
    demo() { const c = S.cfg; S = demo(); S.cfg.tema = c.tema; S.cfg.som = c.som; salvar(); },
    prod: id => S.prods.find(p => p.id === id), cli: id => S.clis.find(c => c.id === id),
    total: v => v.x.reduce((a, z) => a + z[3] * z[4], 0) - v.d,
    custo: v => v.x.reduce((a, z) => a + z[3] * z[5], 0),
    pecas: v => v.x.reduce((a, z) => a + z[3], 0),
    taxa: v => DB.total(v) * (v.p === 'Crédito' ? S.cfg.credito : v.p === 'Débito' ? S.cfg.debito : 0) / 100,
    qtd: p => Object.values(p.est).reduce((a, b) => a + b, 0),
    baixos: p => Object.entries(p.est).filter(([, q]) => q <= p.min),
    entre: (a, b) => S.vendas.filter(v => !v.s && v.t >= a && v.t < b),
    soma(vs) { const o = { fat: 0, custo: 0, pecas: 0, taxa: 0, n: vs.length }; for (const v of vs) { o.fat += DB.total(v); o.custo += DB.custo(v); o.pecas += DB.pecas(v); o.taxa += DB.taxa(v); } o.ticket = o.n ? o.fat / o.n : 0; o.lucro = o.fat - o.custo - o.taxa; return o; },
    mover(p, chave, delta, motivo) { p.est[chave] = Math.max(0, (p.est[chave] || 0) + delta); S.movs.unshift({ t: agora(), p: p.id, v: chave, d: delta, m: motivo }); S.movs.length = Math.min(S.movs.length, 300); },
    /* intervalo do período + baldes para o gráfico */
    periodo(id) {
      const n = agora(), h = inicioDia(n), D = x => x.getTime() / 1000;
      const dia = (base, k) => { const d = new Date(base * 1000); d.setDate(d.getDate() + k); return D(d); };
      let a, pa, pb, b = [], passo;
      const fd = t => new Date(t * 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      if (id === 'hoje') { a = h; pa = dia(h, -1); pb = dia(n, -1); for (let i = 8; i <= 21; i++) b.push({ a: h + (i === 8 ? 0 : i * 3600), b: h + (i === 21 ? DIA : (i + 1) * 3600), pa: pa + (i === 8 ? 0 : i * 3600), pb: pa + (i === 21 ? DIA : (i + 1) * 3600), l: i + 'h' }); }
      else if (id === '12m') {
        const d = new Date(h * 1000); d.setDate(1); const y = d.getFullYear(), m = d.getMonth(); a = D(new Date(y, m - 11, 1)); pa = D(new Date(y, m - 23, 1)); const q = new Date(n * 1000); q.setFullYear(q.getFullYear() - 1); pb = D(q);
        for (let i = 11; i >= 0; i--) b.push({ a: D(new Date(y, m - i, 1)), b: D(new Date(y, m - i + 1, 1)), pa: D(new Date(y, m - i - 12, 1)), pb: D(new Date(y, m - i - 11, 1)), l: new Date(y, m - i, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '') });
      } else {
        const k = id === '7d' ? 7 : 30; a = dia(h, 1 - k); pa = dia(a, -k); pb = dia(n, -k);
        for (let i = 0; i < k; i++) b.push({ a: dia(a, i), b: dia(a, i + 1), pa: dia(pa, i), pb: dia(pa, i + 1), l: fd(dia(a, i)) });
      }
      return { id, a, b: n + 1, pa, pb, baldes: b };
    },
  };
  window.DB = DB;
})();
