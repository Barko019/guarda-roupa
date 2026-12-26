/* graf.js — gráficos em SVG com leitura ao passar o cursor, tocar ou usar as setas */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a = {}, pai) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); pai && pai.append(e); return e; };
  const teto = v => { if (v <= 0) return 100; const p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(m => m * p).find(x => x >= v); };
  const curto = v => v >= 1e6 ? (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : v >= 1e4 ? (v / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : Math.round(v).toLocaleString('pt-BR');

  function base(box, max, H, labels) {
    box.textContent = '';
    const W = Math.max(260, box.clientWidth), m = { l: 52, r: 22, t: 12, b: 26 };
    const s = el('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, tabindex: 0, role: 'img', 'aria-label': box.dataset.nome || 'Gráfico' }, box);
    const y = v => H - m.b - v / max * (H - m.t - m.b);
    for (let i = 0; i <= 4; i++) { const v = max * i / 4; el('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: 'grade' }, s); el('text', { x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'eixo' }, s).textContent = curto(v); }
    return { s, W, H, m, y };
  }
  function rotulos(g, n, x, lab) { const cabe = Math.max(1, Math.ceil(n / Math.floor((g.W - g.m.l) / 48))); for (let i = n - 1; i >= 0; i -= cabe) el('text', { x: x(i), y: g.H - 7, 'text-anchor': 'middle', class: 'eixo' }, g.s).textContent = lab[i]; }
  function navegar(s, n, idx, mostra, some) {
    let at = -1;
    const ir = (i, e) => { i = Math.max(0, Math.min(n - 1, i)); if (i !== at) { at = i; window.SFX && SFX.hover(i); } mostra(i, e); };
    const mv = e => { const r = s.getBoundingClientRect(); ir(idx(e.clientX - r.left), e); };
    s.addEventListener('pointermove', mv); s.addEventListener('pointerdown', mv);
    s.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { at = -1; some(); } });
    s.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); ir(at < 0 ? n - 1 : at + d); } });
    s.addEventListener('blur', () => { at = -1; some(); });
  }

  /* linha com área: atual (verde) x anterior (cinza) */
  function area(box, { lab, atual, antes, fmt, H = 260, ate = atual.length }) {
    const g = base(box, teto(Math.max(...atual, ...(antes || [0]))), H), n = lab.length, { s, m, W, y } = g;
    const x = i => m.l + (n < 2 ? .5 : i / (n - 1)) * (W - m.l - m.r), d = (a) => a.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
    const vis = atual.slice(0, ate);
    rotulos(g, n, x, lab);
    if (antes) el('path', { d: d(antes), class: 'l-antes' }, s);
    const ar = el('path', { d: d(vis) + `L${x(vis.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`, class: 'a-atual' }, s), li = el('path', { d: d(vis), class: 'l-atual' }, s);
    const fim = el('circle', { cx: x(vis.length - 1), cy: y(vis[vis.length - 1]), r: 5, class: 'p-atual' }, s);
    MK.draw(li, { dur: 1100 }); ar.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 300, fill: 'both' }); fim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: 950, fill: 'both' });
    const mira = el('line', { y1: m.t, y2: H - m.b, class: 'mira', visibility: 'hidden' }, s), p = el('circle', { r: 5, class: 'p-atual', visibility: 'hidden' }, s);
    navegar(s, n, px => Math.round((px - m.l) / (W - m.l - m.r) * (n - 1)), i => {
      mira.setAttribute('x1', x(i)); mira.setAttribute('x2', x(i)); mira.setAttribute('visibility', 'visible');
      const tem = i < ate; p.setAttribute('visibility', tem ? 'visible' : 'hidden'); if (tem) { p.setAttribute('cx', x(i)); p.setAttribute('cy', y(atual[i])); }
      const r = s.getBoundingClientRect(), k = r.width / W;
      dica(r.left + x(i) * k, r.top + (tem ? y(atual[i]) : y(antes ? antes[i] : 0)), lab[i], [tem && [fmt(atual[i]), 'este período', 'var(--c1)'], antes && [fmt(antes[i]), 'período anterior', 'var(--antes)']].filter(Boolean));
    }, () => { mira.setAttribute('visibility', 'hidden'); p.setAttribute('visibility', 'hidden'); semDica(); });
  }

  /* colunas em pares */
  function colunas(box, { lab, series, fmt, H = 250 }) {
    const g = base(box, teto(Math.max(...series.flatMap(k => k.v))), H), n = lab.length, { s, m, W, y } = g;
    const lar = (W - m.l - m.r) / n, bw = Math.min(20, (lar - 8) / series.length - 2), cx = i => m.l + lar * (i + .5);
    rotulos(g, n, cx, lab);
    const grupos = lab.map((_, i) => {
      const gr = el('g', { class: 'coluna' }, s); el('rect', { x: m.l + lar * i, y: m.t, width: lar, height: H - m.t - m.b, fill: 'transparent' }, gr);
      series.forEach((k, j) => { const h = Math.max(0, y(0) - y(k.v[i])), X = cx(i) - (series.length * (bw + 2) - 2) / 2 + j * (bw + 2), r = Math.min(4, h, bw / 2);
        const b = el('path', { d: `M${X} ${y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`, style: `fill:${k.cor};transform-origin:0 ${y(0)}px` }, gr);
        b.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 650, delay: i * 35 + j * 60, easing: MK.E.out, fill: 'backwards' }); });
      return gr;
    });
    navegar(s, n, px => Math.floor((px - m.l) / lar), i => { grupos.forEach((q, j) => q.classList.toggle('fraca', j !== i)); const r = s.getBoundingClientRect(); dica(r.left + cx(i), r.top + y(Math.max(...series.map(k => k.v[i]))), lab[i], series.map(k => [fmt(k.v[i]), k.nome, k.cor])); }, () => { grupos.forEach(q => q.classList.remove('fraca')); semDica(); });
  }

  function mini(v, w = 120, h = 32) { const M = Math.max(...v, 1), x = i => 3 + i / Math.max(1, v.length - 1) * (w - 6), y = q => h - 3 - q / M * (h - 6); return `<svg class="mini" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${v.map((q, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(q).toFixed(1)).join('')}" vector-effect="non-scaling-stroke"/></svg>`; }

  /* zíper da meta: fecha até a porcentagem; o cursor arrasta o puxador para simular */
  function ziper(box, pct, onMove, onLeave) {
    box.textContent = ''; const W = Math.max(240, box.clientWidth), H = 74, c = H / 2, s = el('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Meta do mês em ' + Math.round(pct * 100) + '%' }, box);
    const N = Math.floor((W - 24) / 7), fitas = [el('path', { class: 'fita' }, s), el('path', { class: 'fita' }, s)], dentes = [];
    for (let i = 0; i < N; i++) dentes.push([el('rect', { width: 5, height: 9, rx: 1.6 }, s), 12 + i * 7, i % 2]);
    const pux = el('g', { class: 'puxador' }, s); el('path', { d: 'M-11 -13h15l9 7v12l-9 7h-15q-4 0-4-4v-18q0-4 4-4z' }, pux); el('rect', { x: -6, y: -3, width: 34, height: 6, rx: 3, class: 'alca' }, pux); el('circle', { cx: 27, cy: 0, r: 8, class: 'argola' }, pux);
    let at = 0, alvo = pct, raf;
    const abre = (x, X) => x <= X ? 0 : Math.min(24, Math.pow((x - X) / 60, 1.25) * 15);
    function des() {
      const X = 14 + Math.max(0, Math.min(1, at)) * (W - 60);
      for (const [r, x, par] of dentes) { const a = abre(x, X), lado = par ? 1 : -1; r.setAttribute('x', x - 2.5); r.setAttribute('y', c - 4.5 + lado * (a + (a ? 5 : 2))); r.setAttribute('class', x <= X ? 'dente ok' : 'dente'); }
      for (const l of [-1, 1]) { let d = ''; for (let x = 4; x <= W - 4; x += 8) d += (d ? 'L' : 'M') + x + ' ' + (c + l * (abre(x, X) + 10)); fitas[l < 0 ? 0 : 1].setAttribute('d', d); }
      pux.setAttribute('transform', `translate(${X} ${c})`);
    }
    function passo() { at += (alvo - at) * .11; des(); if (Math.abs(alvo - at) > .0008) raf = requestAnimationFrame(passo); else { at = alvo; des(); raf = 0; } }
    const vai = v => { alvo = v; if (!raf) raf = requestAnimationFrame(passo); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { at = pct; des(); } else { des(); vai(pct); }
    let ult = -1, volta; const mv = e => { clearTimeout(volta); const r = s.getBoundingClientRect(), v = Math.max(0, Math.min(1, (e.clientX - r.left - 14) / (r.width - 60))), k = Math.round(v * 20); if (k !== ult) { ult = k; window.SFX && SFX.hover(k); } vai(v); onMove(v); }, fora = () => { vai(pct); onLeave(); };
    s.addEventListener('pointermove', mv); s.addEventListener('pointerdown', mv); s.addEventListener('pointerleave', fora); s.addEventListener('pointercancel', fora); s.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') volta = setTimeout(fora, 1500); });
  }
  window.GR = { area, colunas, mini, ziper, curto };
})();
