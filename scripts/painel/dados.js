/* global dash */
// Leitura do Trello e contas do painel (ADR 0272). Cada função é autossuficiente: o texto dela
// aparece em "Sources", e nada de fora entra na conta.

dash.loader('cards', {
  description:
    'Uma linha por card aberto do board, com o que a descrição diz de etapa, épico e datas.',
  fn: ({ answer, items }) => {
    // O Trello manda a resposta duas vezes, e só uma das cópias traz os cards por lista.
    const board = [answer, ...items].find((r) => r && Array.isArray(r.lists));
    if (!board) {
      const chaves = [answer, ...items].map((r) => Object.keys(Object(r)).slice(0, 8).join(' '));
      throw new Error(`A resposta do Trello veio sem as listas (${chaves.join(' | ')})`);
    }
    const iso = (br) => (br ? br.split('/').reverse().join('-') : null);
    const local = (d) =>
      [d.getFullYear(), d.getMonth() + 1, d.getDate()]
        .map((n) => String(n).padStart(2, '0'))
        .join('-');
    const rows = [];
    for (const lista of board.lists) {
      lista.cards.forEach((c, ordem) => {
        const texto = c.description || '';
        const achar = (re) => (texto.match(re) || [])[1] || null;
        const nomeado = c.name.match(/^#(\d+)\s+(.*)$/);
        const juntas = achar(/aberta e fechada em (\d{2}\/\d{2}\/\d{4})/);
        // Os oito primeiros dígitos do id do Trello são a data de criação do card.
        const criado = new Date(parseInt(c.id.split('/').pop().slice(0, 8), 16) * 1000);
        const etiquetas = (c.labels || []).map((l) => l.name).filter(Boolean);
        rows.push({
          id: c.shortUrl.split('/').pop(),
          numero: nomeado ? Number(nomeado[1]) : null,
          titulo: nomeado ? nomeado[2] : c.name,
          lista: lista.name,
          ordem,
          etiquetas: etiquetas.join(', '),
          epico: etiquetas.includes('Épico'),
          etapa: Number(achar(/Etapa (\d+) da ordem do projeto/)) || null,
          pai: Number(achar(/(?:Parte|Card \d+) do épico[^#\n]*#(\d+)/)) || null,
          resumo: texto
            .split(/\n\s*\n/)
            .map((p) => p.trim())
            .filter((p) => p && !/^(#|---|- |Parte do épico|Card \d+ do épico)/.test(p))
            .slice(0, 1)
            .join('')
            .replace(/[`*]/g, '')
            .slice(0, 400),
          prs: [
            ...new Set(texto.match(/https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+/g) || []),
          ].join(' '),
          marcado: Boolean(c.complete),
          prazo: (c.due && c.due.date) || null,
          veio_do_github: texto.includes('Issue original:'),
          aberto_em: iso(juntas || achar(/aberta em (\d{2}\/\d{2}\/\d{4})/)) || local(criado),
          fechado_em: iso(juntas || achar(/fechada em (\d{2}\/\d{2}\/\d{4})/)),
          atividade: c.lastActivityAt,
          url: c.shortUrl,
        });
      });
    }
    return { data: rows, truncated: Boolean(board.hasNextPage) };
  },
});

dash.loader('movimentos', {
  description: 'Uma linha por passagem de card de uma lista para outra, até 500.',
  fn: async ({ answer, call, args }) => {
    const rows = [];
    let pagina = answer;
    for (let n = 1; ; n++) {
      if (!pagina || !Array.isArray(pagina.activities))
        throw new Error('O Trello não devolveu os movimentos.');
      for (const a of pagina.activities) {
        rows.push({
          id: a.id.split('/').pop(),
          card: a.card.url.split('/')[4],
          quando: a.date,
          de: a.listBefore ? a.listBefore.name : null,
          para: a.listAfter ? a.listAfter.name : null,
        });
      }
      if (!pagina.hasMore || n === 5) break;
      pagina = await call('trelloReadBoard', { ...args, cursor: pagina.nextCursor });
    }
    return { data: rows, truncated: Boolean(pagina.hasMore) };
  },
});

dash.loader('novidades', {
  description: 'Uma linha por card criado, movido ou comentado, dos 60 eventos mais recentes.',
  fn: ({ answer }) => {
    if (!answer || !Array.isArray(answer.activities))
      throw new Error('O Trello não devolveu as novidades.');
    return answer.activities.map((a) => ({
      id: a.id.split('/').pop(),
      card: a.card.url.split('/')[4],
      titulo: a.card.name.replace(/^#\d+\s+/, ''),
      quando: a.date,
      tipo: a.type === 'commentCard' ? 'comentario' : a.listAfter ? 'movimento' : 'criado',
      para: a.listAfter ? a.listAfter.name : null,
      texto: (a.commentText || '').slice(0, 600),
    }));
  },
});

dash.calc('concluidos', {
  title: 'Cards concluídos, com a data',
  description:
    'A data é a de fechamento da issue ou, sem ela, a da passagem para Concluído. Sem as duas, a da última atividade.',
  inputs: ['cards', 'movimentos'],
  fn: (cards, movimentos) => {
    const dia = (iso) => {
      const d = new Date(iso);
      return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
        .map((n) => String(n).padStart(2, '0'))
        .join('-');
    };
    const passagem = {};
    for (const m of movimentos)
      if (m.para === 'Concluído' && !(passagem[m.card] > m.quando)) passagem[m.card] = m.quando;
    return cards
      .filter((c) => c.lista === 'Concluído')
      .map((c) => ({
        id: c.id,
        titulo: c.titulo,
        dia: c.fechado_em || dia(passagem[c.id] || c.atividade),
        momento: passagem[c.id] || `${c.fechado_em || c.atividade}`,
      }));
  },
});

dash.calc('etapas', {
  title: 'Etapas do projeto',
  description: 'Os épicos na ordem do projeto, com os cards de cada um que estão em Concluído.',
  inputs: ['cards'],
  fn: (cards) => {
    const linhas = cards
      .filter((c) => c.etapa)
      .sort((a, b) => a.etapa - b.etapa)
      .map((e) => {
        const filhos = cards.filter((c) => c.pai !== null && c.pai === e.numero);
        const feitos = filhos.filter((c) => c.lista === 'Concluído').length;
        const feita = e.lista === 'Concluído';
        return {
          etapa: e.etapa,
          nome: e.titulo,
          lista: e.lista,
          feitos,
          cards: filhos.length,
          parte: feita ? 1 : filhos.length ? feitos / filhos.length : 0,
          situacao: feita ? 'feita' : 'futura',
          url: e.url,
          id: e.id,
        };
      });
    const atual =
      linhas.find((l) => l.situacao !== 'feita' && l.lista !== 'Backlog') ||
      linhas.find((l) => l.situacao !== 'feita');
    if (atual) atual.situacao = 'atual';
    return linhas;
  },
});

dash.calc('resumo', {
  title: 'Números do painel',
  description: 'Contagem de etapas e de cards. Os 7 dias incluem hoje.',
  inputs: ['cards', 'etapas', 'concluidos'],
  fn: (cards, etapas, concluidos) => {
    const hoje = new Date();
    const inicio = (diasAtras) => {
      const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - diasAtras);
      return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
        .map((n) => String(n).padStart(2, '0'))
        .join('-');
    };
    const atual = etapas.find((e) => e.situacao === 'atual') || etapas[etapas.length - 1];
    return [
      {
        etapa: atual ? atual.etapa : null,
        etapa_nome: atual ? atual.nome : null,
        etapa_feitos: atual ? atual.feitos : 0,
        etapa_cards: atual ? atual.cards : 0,
        etapas: etapas.length,
        etapas_feitas: etapas.filter((e) => e.situacao === 'feita').length,
        concluidos: concluidos.length,
        abertos: cards.length - concluidos.length,
        ultimos_7: concluidos.filter((c) => c.dia >= inicio(6)).length,
        anteriores_7: concluidos.filter((c) => c.dia >= inicio(13) && c.dia < inicio(6)).length,
      },
    ];
  },
});

dash.calc('semanas', {
  title: 'Cards concluídos por semana',
  description: 'Semanas de segunda a domingo, até as 16 mais recentes.',
  inputs: ['concluidos'],
  fn: (concluidos) => {
    const segunda = (d) =>
      new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
    const chave = (d) =>
      [d.getFullYear(), d.getMonth() + 1, d.getDate()]
        .map((n) => String(n).padStart(2, '0'))
        .join('-');
    const porSemana = {};
    for (const c of concluidos) {
      const [a, m, d] = c.dia.slice(0, 10).split('-').map(Number);
      (porSemana[chave(segunda(new Date(a, m - 1, d)))] ||= []).push(c.titulo);
    }
    const primeira = Object.keys(porSemana).sort()[0];
    if (!primeira) return [];
    const linhas = [];
    let s = segunda(new Date());
    while (chave(s) >= primeira && linhas.length < 16) {
      const titulos = porSemana[chave(s)] || [];
      linhas.unshift({ semana: chave(s), cards: titulos.length, titulos: titulos.join('; ') });
      s = new Date(s.getFullYear(), s.getMonth(), s.getDate() - 7);
    }
    return linhas;
  },
});

dash.calc('atencao', {
  title: 'O que pede atenção',
  description:
    'Card em Revisão, prazo vencido, card em andamento sem atividade há 7 dias, épico com todos os cards prontos e card em Concluído sem a marca de concluído.',
  inputs: ['cards', 'movimentos', 'etapas'],
  fn: (cards, movimentos, etapas) => {
    const dias = (iso) => Math.floor((Date.now() - new Date(iso)) / 864e5);
    const ha = (n) => (n < 1 ? 'desde hoje' : n === 1 ? 'há 1 dia' : `há ${n} dias`);
    const linhas = [];
    const avisar = (c, motivo, peso) =>
      linhas.push({ id: c.id, titulo: c.titulo, motivo, peso, url: c.url });
    for (const c of cards) {
      const pronto = c.lista === 'Concluído';
      if (c.lista === 'Revisão') {
        const entrou = movimentos
          .filter((m) => m.card === c.id && m.para === 'Revisão')
          .map((m) => m.quando)
          .sort()
          .pop();
        avisar(c, `espera o seu merge ${ha(dias(entrou || c.atividade))}`, 1);
      }
      if (!pronto && c.prazo && dias(c.prazo) >= 0 && new Date(c.prazo) < new Date())
        avisar(c, `passou do prazo ${ha(dias(c.prazo))}`, 2);
      if (c.lista === 'Em andamento' && !c.epico && dias(c.atividade) >= 7)
        avisar(c, `está em andamento e sem atividade ${ha(dias(c.atividade))}`, 3);
      if (pronto && !c.marcado)
        avisar(c, 'está em Concluído, mas sem a marca de concluído no Trello', 5);
    }
    for (const e of etapas)
      if (e.situacao !== 'feita' && e.cards > 0 && e.feitos === e.cards)
        avisar(
          { id: e.id, titulo: e.nome, url: e.url },
          'tem todos os cards prontos e pode ser fechado',
          4,
        );
    return linhas.sort((a, b) => a.peso - b.peso);
  },
});

dash.calc('feed', {
  title: 'O que mudou no board',
  description: 'As novidades, sem os cards que só vieram do GitHub na mudança para o Trello.',
  inputs: ['novidades', 'cards'],
  fn: (novidades, cards) => {
    const migrados = new Set(cards.filter((c) => c.veio_do_github).map((c) => c.id));
    return novidades.filter((n) => !(n.tipo === 'criado' && migrados.has(n.card)));
  },
});
