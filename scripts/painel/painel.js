/* global dash, d3, document */
// Desenho do painel (ADR 0272). Fora dos desenhos, o script só ouve e liga ou desliga elementos.

const NS = 'http://www.w3.org/2000/svg';
const LISTAS = ['Em andamento', 'Revisão', 'Backlog', 'Concluído'];
const VAZIO = {
  'Em andamento': 'Nenhum card em andamento.',
  Revisão: 'Nenhum PR esperando o seu merge.',
  Backlog: 'O backlog está vazio.',
  Concluído: 'Nenhum card concluído ainda.',
};
const filtro = { texto: '', etiqueta: '' };
const abertos = new Set();
let concluidosAMostra = 4;
let eventosAMostra = 8;

const no = (tag, props = {}, ...filhos) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k === 'texto') el.textContent = v;
    else if (k === 'classe') el.className = v;
    else el.setAttribute(k, v);
  }
  el.append(...filhos.filter(Boolean));
  return el;
};
const svg = (tag, props = {}, texto) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v);
  if (texto != null) el.textContent = texto;
  return el;
};
const link = (url) => (/^https:\/\//.test(url) ? url : null);
const semAcento = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const doDia = (iso) => {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d);
};
const curta = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const plural = (n) => (n === 1 ? '1 card' : `${n} cards`);
const haQuanto = (iso) => {
  const min = Math.max(0, Math.floor((Date.now() - new Date(iso)) / 6e4));
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  if (min < 1440) return `há ${Math.floor(min / 60)} h`;
  const dias = Math.floor(min / 1440);
  return dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
};
const visto = () => {
  const s = svg('svg', { viewBox: '0 0 14 14', 'aria-hidden': 'true' });
  s.append(
    svg('path', {
      d: 'M2.5 7.5l3 3 6-7',
      fill: 'none',
      stroke: '#fff',
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }),
  );
  return s;
};
const barra = (feitos, total) => {
  const i = no('i');
  i.style.width = `${total ? (feitos / total) * 100 : 0}%`;
  return no('span', { classe: 'lr-barra-fina', 'aria-hidden': 'true' }, i);
};

/** Lê a fonte e cuida dos estados. Devolve os dados, ou null quando não há o que desenhar. */
const ler = (el, id) => {
  const fonte = dash.data(id);
  if (fonte.status === 'loading') return null;
  el.classList.remove('dash-skeleton');
  if (fonte.status === 'ok') return fonte.data;
  el.replaceChildren(
    fonte.status === 'error'
      ? no('p', { classe: 'lr-vazio', texto: 'Não deu para ler o Trello. Use o botão Atualizar.' })
      : '—',
  );
  return null;
};

/** Dica presa ao gráfico, sempre dentro dele. */
const mostrarDica = (caixa, dica, x, y, titulo, texto) => {
  dica.replaceChildren(no('b', { texto: titulo }), texto);
  dica.hidden = false;
  const larg = dica.offsetWidth;
  const alt = dica.offsetHeight;
  dica.style.left = `${Math.max(0, Math.min(x - larg / 2, caixa.clientWidth - larg))}px`;
  dica.style.top = `${y - alt - 14 < 0 ? y + 18 : y - alt - 14}px`;
};

// Números soltos: cada elemento diz a coluna que mostra.
dash.draw('valor', (el) => {
  const { status, data } = dash.data(el.dataset.source);
  const v = status === 'ok' && data[0] ? data[0][el.dataset.field] : null;
  el.textContent = v ?? '—';
});

dash.onData(() => {
  const resumo = dash.data('resumo');
  const temCards = resumo.status === 'ok' && resumo.data[0]?.etapa_cards > 0;
  for (const el of document.querySelectorAll('.lr-com-cards')) el.hidden = !temCards;

  const atencao = dash.data('atencao');
  for (const el of document.querySelectorAll('.lr-atencao'))
    el.hidden = !(atencao.status === 'ok' && atencao.data.length);

  const feed = dash.data('feed');
  for (const el of document.querySelectorAll('.lr-mais-feed'))
    el.hidden = !(feed.status === 'ok' && feed.data.length > eventosAMostra);

  const cards = dash.data('cards');
  for (const el of document.querySelectorAll('.lr-outras'))
    el.hidden = !(cards.status === 'ok' && cards.data.some((c) => !LISTAS.includes(c.lista)));

  const lendo = ['cards', 'movimentos', 'novidades'].some((id) => {
    const f = dash.data(id);
    return f.refreshing || f.status === 'loading';
  });
  for (const el of document.querySelectorAll('.lr-atualizar')) el.disabled = lendo;
});

const notaDaEtapa = (e) =>
  e.cards ? `${e.feitos} de ${plural(e.cards)}` : e.situacao === 'feita' ? '' : 'sem cards ainda';

// A pista: uma volta é o projeto inteiro, no sentido da corrida, a partir da linha de chegada.
dash.draw('pista', (el) => {
  const etapas = ler(el, 'etapas');
  const W = el.clientWidth;
  if (!etapas || !W) return;
  if (!etapas.length) return el.replaceChildren();
  const H = Math.round(Math.min(W * (W < 480 ? 0.68 : 0.56), 430));
  const T = Math.max(30, W * 0.075);
  const margem = 26;
  const r = H / 2 - margem - T / 2;
  const s = W / 2 - margem - T / 2 - r;
  const cx = W / 2;
  const cy = H / 2;
  const volta = (o) => {
    const q = r + o;
    return `M${cx + s} ${cy + q}A${q} ${q} 0 0 0 ${cx + s} ${cy - q}L${cx - s} ${cy - q}A${q} ${q} 0 0 0 ${cx - s} ${cy + q}Z`;
  };
  const feitas = etapas.filter((e) => e.situacao === 'feita').length;
  const g = svg('svg', {
    viewBox: `0 0 ${W} ${H}`,
    height: H,
    role: 'img',
    'aria-label': `Pista com ${etapas.length} etapas, ${feitas} concluídas.`,
  });
  g.append(svg('path', { d: volta(0), fill: 'none', stroke: '#3d393b', 'stroke-width': T }));
  for (const o of [-0.5, -1 / 6, 1 / 6, 0.5])
    g.append(
      svg('path', { d: volta(o * T), fill: 'none', stroke: '#7c7779', 'stroke-width': 1.25 }),
    );
  const corrida = svg('path', {
    d: volta(0),
    fill: 'none',
    stroke: '#e8102a',
    'stroke-width': T / 3,
  });
  g.append(corrida);
  const dica = no('div', { classe: 'lr-dica', hidden: '' });
  el.replaceChildren(g, dica);

  const L = corrida.getTotalLength();
  const n = etapas.length;
  const ponto = (t) => {
    const a = corrida.getPointAtLength((((t % 1) + 1) % 1) * L);
    const b = corrida.getPointAtLength(((((t + 0.002) % 1) + 1) % 1) * L);
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: a.x, y: a.y, nx: -(b.y - a.y) / d, ny: (b.x - a.x) / d };
  };
  etapas.forEach((e, i) => {
    const p = ponto(i / n);
    const meia = T / 2;
    g.append(
      svg('line', {
        x1: p.x - p.nx * meia,
        y1: p.y - p.ny * meia,
        x2: p.x + p.nx * meia,
        y2: p.y + p.ny * meia,
        stroke: '#fff',
        'stroke-width': i === 0 ? 5 : 2,
      }),
    );
    const c = ponto((i + 0.5) / n);
    g.append(
      svg(
        'text',
        {
          x: c.x + c.nx * (meia + 14),
          y: c.y + c.ny * (meia + 14),
          fill: e.situacao === 'futura' ? '#d8d3d4' : '#fff',
          'font-size': 16,
          'font-weight': e.situacao === 'atual' ? 600 : 500,
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
        },
        e.etapa,
      ),
    );
  });

  const parte = etapas.reduce((t, e) => t + e.parte, 0) / n;
  corrida.setAttribute('stroke-dasharray', `${parte * L} ${L}`);
  if (parte < 1) {
    const p = ponto(parte);
    g.append(
      svg('circle', {
        cx: p.x,
        cy: p.y,
        r: T * 0.26,
        fill: '#fff',
        stroke: '#e8102a',
        'stroke-width': T * 0.1,
      }),
    );
  }

  const amostra = d3.range(n * 24).map((k) => ({ ...ponto(k / (n * 24)), i: Math.floor(k / 24) }));
  const apontar = (ev) => {
    const caixa = g.getBoundingClientRect();
    const x = ev.clientX - caixa.left;
    const y = ev.clientY - caixa.top;
    const perto = d3.least(amostra, (a) => Math.hypot(a.x - x, a.y - y));
    if (Math.hypot(perto.x - x, perto.y - y) > T / 2 + 22) return void (dica.hidden = true);
    const e = etapas[perto.i];
    const estado = { feita: 'concluída', atual: 'etapa atual', futura: 'ainda não começou' };
    const nota = notaDaEtapa(e);
    mostrarDica(
      el,
      dica,
      x,
      y,
      `${e.etapa}. ${e.nome}`,
      estado[e.situacao] + (nota && `, ${nota}`),
    );
  };
  g.addEventListener('pointermove', apontar);
  g.addEventListener('pointerdown', apontar);
  g.addEventListener('pointerleave', () => (dica.hidden = true));
});

dash.draw('etapas', (el) => {
  const etapas = ler(el, 'etapas');
  if (!etapas) return;
  el.replaceChildren(
    ...etapas.map((e) => {
      const onde = `etapa=${e.etapa}`;
      const marca = (campo, valor) =>
        no('span', {
          texto: valor,
          'data-source': 'etapas',
          'data-field': campo,
          'data-where': onde,
        });
      const nota = no('span', { classe: 'lr-etapa-nota' });
      if (e.cards)
        nota.append(
          marca('feitos', e.feitos),
          ' de ',
          marca('cards', e.cards),
          e.cards === 1 ? ' card' : ' cards',
        );
      else nota.textContent = notaDaEtapa(e);
      const nome = marca('nome', e.nome);
      nome.className = 'lr-etapa-nome';
      const feita = e.situacao === 'feita';
      return no(
        'li',
        {},
        no(
          'a',
          {
            classe: `lr-etapa lr-etapa-${e.situacao}`,
            href: link(e.url),
            'aria-current': e.situacao === 'atual' ? 'step' : null,
          },
          feita
            ? no('span', { classe: 'lr-disco', role: 'img', 'aria-label': 'Concluída' }, visto())
            : no('span', { classe: 'lr-etapa-num', texto: e.etapa }),
          nome,
          nota,
          e.situacao === 'atual' && e.cards ? barra(e.feitos, e.cards) : null,
        ),
      );
    }),
  );
});

dash.draw('avisos', (el) => {
  const { status, data } = dash.data('atencao');
  if (status !== 'ok') return el.replaceChildren();
  el.replaceChildren(
    ...data.map((a) =>
      no(
        'li',
        { classe: 'lr-aviso' },
        no('a', { href: link(a.url), texto: a.titulo }),
        no('span', { texto: a.motivo }),
      ),
    ),
  );
});

const passa = (c) => {
  if (filtro.etiqueta && !c.etiquetas.split(', ').includes(filtro.etiqueta)) return false;
  const busca = semAcento(filtro.texto.trim());
  return !busca || semAcento(`#${c.numero ?? ''} ${c.titulo} ${c.resumo}`).includes(busca);
};
const daColuna = (cards, lista) =>
  cards.filter((c) => (lista === '*' ? !LISTAS.includes(c.lista) : c.lista === lista) && passa(c));
const redesenharBoard = () => {
  concluidosAMostra = 4;
  for (const nome of ['etiquetas', 'conta', 'coluna']) dash.draw(nome);
};

dash.draw('etiquetas', (el) => {
  const { status, data } = dash.data('cards');
  if (status !== 'ok') return el.replaceChildren();
  const nomes = [...new Set(data.flatMap((c) => c.etiquetas.split(', ')).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, 'pt-BR'),
  );
  const focado = el.contains(document.activeElement) ? document.activeElement.textContent : null;
  el.replaceChildren(
    ...nomes.map((nome) => {
      const b = no('button', {
        type: 'button',
        classe: 'lr-filtro',
        'aria-pressed': String(filtro.etiqueta === nome),
        texto: nome,
      });
      b.onclick = () => {
        filtro.etiqueta = filtro.etiqueta === nome ? '' : nome;
        redesenharBoard();
      };
      return b;
    }),
  );
  if (focado) [...el.children].find((b) => b.textContent === focado)?.focus();
});

dash.draw('conta', (el) => {
  const { status, data } = dash.data('cards');
  el.textContent = status === 'ok' ? daColuna(data, el.dataset.lista).length : '';
});

const desenharCard = (c, cards, dia) => {
  const filhos = c.epico && c.numero ? cards.filter((f) => f.pai === c.numero) : [];
  const feitos = filhos.filter((f) => f.lista === 'Concluído').length;
  const pai = c.pai && cards.find((p) => p.numero === c.pai);
  const quando = dia ? `concluído em ${curta(doDia(dia))}` : `atualizado ${haQuanto(c.atividade)}`;
  const meta = [c.numero && `#${c.numero}`, c.etiquetas, quando].filter(Boolean).join(' · ');
  const onde = `id=${c.id}`;
  const caixa = no(
    'details',
    { classe: 'lr-card' },
    no(
      'summary',
      {},
      no('span', {
        classe: 'lr-card-nome',
        texto: c.titulo,
        'data-source': 'cards',
        'data-field': 'titulo',
        'data-where': onde,
      }),
      no('span', { classe: 'lr-card-meta', texto: meta }),
      filhos.length
        ? no('span', { classe: 'lr-card-meta', texto: `${feitos} de ${plural(filhos.length)}` })
        : null,
      filhos.length && c.lista !== 'Concluído' ? barra(feitos, filhos.length) : null,
    ),
    no(
      'div',
      { classe: 'lr-card-mais' },
      c.resumo ? no('p', { texto: c.resumo }) : null,
      no('p', {
        classe: 'lr-card-meta',
        texto: [
          `Aberto em ${curta(doDia(c.aberto_em))}`,
          pai && `parte de ${pai.titulo}`,
          c.prazo && `prazo ${curta(new Date(c.prazo))}`,
        ]
          .filter(Boolean)
          .join(', '),
      }),
      no(
        'div',
        { classe: 'lr-card-links' },
        no('a', { classe: 'lr-link', href: link(c.url), texto: 'Abrir card' }),
        ...c.prs
          .split(' ')
          .filter(Boolean)
          .map((u) =>
            no('a', { classe: 'lr-link', href: link(u), texto: `PR ${u.split('/').pop()}` }),
          ),
      ),
    ),
  );
  caixa.open = abertos.has(c.id);
  caixa.ontoggle = () => (caixa.open ? abertos.add(c.id) : abertos.delete(c.id));
  return caixa;
};

dash.draw('coluna', (el) => {
  const cards = ler(el, 'cards');
  if (!cards) return;
  const { lista } = el.dataset;
  let linhas = daColuna(cards, lista);
  let datas = new Map();
  if (lista === 'Concluído') {
    const feitos = dash.data('concluidos');
    if (feitos.status === 'ok') {
      datas = new Map(feitos.data.map((c) => [c.id, c]));
      const momento = (c) => datas.get(c.id)?.momento ?? '';
      linhas = d3.sort(linhas, (a, b) => d3.descending(momento(a), momento(b)));
    }
  }
  if (!linhas.length) {
    const texto = filtro.texto || filtro.etiqueta ? 'Nenhum card com este filtro.' : VAZIO[lista];
    return el.replaceChildren(no('p', { classe: 'lr-vazio', texto: texto ?? '' }));
  }
  const limite = lista === 'Concluído' ? concluidosAMostra : linhas.length;
  el.replaceChildren(
    ...linhas.slice(0, limite).map((c) => desenharCard(c, cards, datas.get(c.id)?.dia)),
  );
  if (linhas.length > limite) {
    const mais = no('button', {
      type: 'button',
      classe: 'lr-botao lr-botao-claro',
      texto: `Mostrar mais ${linhas.length - limite}`,
    });
    mais.onclick = () => {
      concluidosAMostra = Infinity;
      dash.draw('coluna');
    };
    el.append(mais);
  }
});

dash.draw('semanas', (el) => {
  const semanas = ler(el, 'semanas');
  const W = el.clientWidth;
  if (!semanas || !W) return;
  if (!semanas.length)
    return el.replaceChildren(
      no('p', { classe: 'lr-vazio', texto: 'Nenhum card concluído ainda.' }),
    );
  const H = 220;
  const base = H - 28;
  const x = d3.scaleBand(d3.range(semanas.length), [0, W]).paddingInner(0.18);
  const y = d3.scaleLinear(
    [
      0,
      Math.max(
        1,
        d3.max(semanas, (s) => s.cards),
      ),
    ],
    [base, 26],
  );
  const larg = Math.min(x.bandwidth(), 56);
  const g = svg('svg', {
    viewBox: `0 0 ${W} ${H}`,
    height: H,
    role: 'img',
    'aria-label': `Cards concluídos por semana. ${semanas
      .filter((s) => s.cards)
      .map((s) => `Semana de ${curta(doDia(s.semana))}: ${s.cards}`)
      .join('. ')}.`,
  });
  const dica = no('div', { classe: 'lr-dica', hidden: '' });
  const pulo = Math.ceil(44 / x.step());
  const barras = semanas.map((s, i) => {
    const meio = x(i) + x.bandwidth() / 2;
    const topo = s.cards ? y(s.cards) : base;
    const alt = base - topo;
    const q = Math.min(4, alt);
    const b = svg('path', {
      d: `M${meio - larg / 2} ${base}v${-(alt - q)}q0 ${-q} ${q} ${-q}h${larg - 2 * q}q${q} 0 ${q} ${q}v${alt - q}z`,
      style: 'fill:var(--cor)',
    });
    g.append(b);
    if (s.cards)
      g.append(
        svg(
          'text',
          {
            x: meio,
            y: topo - 8,
            'text-anchor': 'middle',
            'font-size': 16,
            'font-weight': 600,
            style: 'fill:var(--texto)',
          },
          s.cards,
        ),
      );
    if ((semanas.length - 1 - i) % pulo === 0)
      g.append(
        svg(
          'text',
          {
            x: meio,
            y: H - 6,
            'text-anchor': 'middle',
            'font-size': 13,
            style: 'fill:var(--texto2)',
          },
          curta(doDia(s.semana)),
        ),
      );
    return b;
  });
  g.append(svg('line', { x1: 0, x2: W, y1: base, y2: base, style: 'stroke:var(--contorno)' }));
  const sair = () => {
    dica.hidden = true;
    for (const b of barras) b.style.opacity = 1;
  };
  const apontar = (ev) => {
    const px = ev.clientX - g.getBoundingClientRect().left;
    const i = Math.max(0, Math.min(semanas.length - 1, Math.floor(px / x.step())));
    const s = semanas[i];
    barras.forEach((b, k) => (b.style.opacity = k === i ? 1 : 0.4));
    mostrarDica(
      el,
      dica,
      x(i) + x.bandwidth() / 2,
      s.cards ? y(s.cards) : base - 20,
      `Semana de ${curta(doDia(s.semana))}: ${plural(s.cards)}`,
      s.titulos,
    );
  };
  g.addEventListener('pointermove', apontar);
  g.addEventListener('pointerdown', apontar);
  g.addEventListener('pointerleave', sair);
  el.replaceChildren(g, dica);
});

dash.draw('tabela', (el) => {
  const { status, data } = dash.data('semanas');
  if (status !== 'ok') return el.replaceChildren();
  el.replaceChildren(
    ...data
      .toReversed()
      .map((s) =>
        no(
          'tr',
          { 'data-key': s.semana },
          no('td', { texto: curta(doDia(s.semana)) }),
          no('td', { texto: s.cards }),
          no('td', { texto: s.titulos }),
        ),
      ),
  );
});

dash.draw('feed', (el) => {
  const eventos = ler(el, 'feed');
  if (!eventos) return;
  if (!eventos.length)
    return el.replaceChildren(no('p', { classe: 'lr-vazio', texto: 'Nada mudou ainda.' }));
  const dias = d3.group(eventos.slice(0, eventosAMostra), (e) => new Date(e.quando).toDateString());
  const partes = [];
  for (const [dia, lista] of dias) {
    const d = new Date(dia);
    const nome =
      dia === new Date().toDateString()
        ? 'Hoje'
        : d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    partes.push(no('p', { classe: 'lr-dia', texto: nome[0].toUpperCase() + nome.slice(1) }));
    for (const e of lista) {
      const depois = {
        criado: ' foi criado',
        movimento: e.para === 'Concluído' ? ' foi concluído' : ` foi para ${e.para}`,
        comentario: ' recebeu um comentário',
      }[e.tipo];
      partes.push(
        no(
          'div',
          { classe: 'lr-evento' },
          no('time', {
            classe: 'lr-hora',
            datetime: e.quando,
            texto: new Date(e.quando).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          }),
          no(
            'div',
            {},
            no(
              'p',
              {},
              no('a', {
                href: `https://trello.com/c/${encodeURIComponent(e.card)}`,
                texto: e.titulo,
              }),
              depois,
            ),
            e.texto ? no('p', { classe: 'lr-fala', texto: e.texto.replace(/\n+/g, '\n') }) : null,
          ),
        ),
      );
    }
  }
  el.replaceChildren(...partes);
});

for (const el of document.querySelectorAll('.lr-busca'))
  el.addEventListener('input', () => {
    filtro.texto = el.value;
    redesenharBoard();
  });
for (const el of document.querySelectorAll('.lr-atualizar'))
  el.addEventListener('click', () => {
    for (const id of ['cards', 'movimentos', 'novidades']) dash.refresh(id);
  });
for (const el of document.querySelectorAll('.lr-mais-feed'))
  el.addEventListener('click', () => {
    eventosAMostra += 12;
    dash.draw('feed');
    el.hidden = dash.data('feed').data.length <= eventosAMostra;
  });
