// Utilitários de exportação do dashboard: PNG, CSV e PDF.
// As libs pesadas são importadas sob demanda para não pesar o bundle inicial.

const download = (href, filename) => {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
};

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

// ── PNG ──────────────────────────────────────────────────────────────
// Captura qualquer elemento do DOM (ex.: o painel de um gráfico) em alta resolução.
export const captureElementPng = async (element, { background = '#0f111a', pixelRatio = 2 } = {}) => {
  const { toPng } = await import('html-to-image');
  return toPng(element, { backgroundColor: background, pixelRatio, cacheBust: true });
};

export const exportElementAsPng = async (element, name = 'grafico') => {
  const dataUrl = await captureElementPng(element);
  download(dataUrl, `betedu-${name}-${stamp()}.png`);
};

// ── CSV ──────────────────────────────────────────────────────────────
// Separador ";" e vírgula decimal + BOM: abre direto no Excel em pt-BR.
const csvCell = (v) => {
  if (typeof v === 'number') return String(v).replace('.', ',');
  const s = String(v ?? '');
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCsv = (headers, rows) =>
  [headers, ...rows].map((r) => r.map(csvCell).join(';')).join('\r\n');

export const downloadCsv = (csv, name = 'dados') => {
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  download(url, `betedu-${name}-${stamp()}.csv`);
  URL.revokeObjectURL(url);
};

export const exportDashboardCsv = ({ stats, gameLabels, balanceHistory }) => {
  const gameRows = Object.entries(stats).map(([key, d]) => [
    gameLabels[key] || key,
    d.totalPlays,
    d.totalWagered,
    d.totalReturned,
    d.totalReturned - d.totalWagered,
  ]);
  const historyRows = balanceHistory.map((p, i) => [i, p.label, p.game || '', p.saldo]);

  const csv = [
    'DESEMPENHO POR JOGO',
    toCsv(['Jogo', 'Jogadas', 'Volume apostado (R$)', 'Total retornado (R$)', 'P&L (R$)'], gameRows),
    '',
    'EVOLUCAO DO SALDO',
    toCsv(['Ordem', 'Rotulo', 'Jogo', 'Saldo (R$)'], historyRows),
  ].join('\r\n');

  downloadCsv(csv, 'dashboard');
};

// ── PDF ──────────────────────────────────────────────────────────────
export const exportDashboardPdf = async ({
  username,
  kpis,
  stats,
  gameLabels,
  triggers = [],
  chartElement,
}) => {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 15;
  let y = M;

  const clean = (s) => String(s).replace(/[^\x20-\x7EÀ-ÿ]/g, '').trim(); // remove emojis (fonte padrão não suporta)
  const brl = (n) => `R$ ${n.toFixed(2).replace('.', ',')}`;
  const ensure = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };

  // Cabeçalho
  doc.setFillColor(15, 17, 26);
  doc.rect(0, 0, W, 28, 'F');
  doc.setTextColor(0, 255, 100);
  doc.setFontSize(20);
  doc.text('BetEdu - Relatorio de Sessao', M, 14);
  doc.setTextColor(200);
  doc.setFontSize(10);
  doc.text(`Usuario: ${username || 'Demo'}   |   Gerado em: ${new Date().toLocaleString('pt-BR')}`, M, 22);
  y = 38;
  doc.setTextColor(30);

  // KPIs
  doc.setFontSize(13);
  doc.text('Resumo', M, y); y += 7;
  doc.setFontSize(11);
  kpis.forEach(([label, value]) => {
    doc.text(`${label}:`, M, y);
    doc.text(String(value), M + 60, y);
    y += 6;
  });
  y += 4;

  // Gráfico
  if (chartElement) {
    try {
      const img = await captureElementPng(chartElement);
      const props = doc.getImageProperties(img);
      const w = W - 2 * M;
      const h = (props.height * w) / props.width;
      ensure(h + 10);
      doc.setFontSize(13);
      doc.text('Evolucao do saldo', M, y); y += 4;
      doc.addImage(img, 'PNG', M, y, w, h);
      y += h + 8;
    } catch (e) {
      console.error('Falha ao capturar grafico para o PDF:', e);
    }
  }

  // Tabela por jogo
  ensure(30);
  doc.setFontSize(13);
  doc.text('Desempenho por jogo', M, y); y += 7;
  doc.setFontSize(10);
  doc.setFillColor(235);
  doc.rect(M, y - 4.5, W - 2 * M, 7, 'F');
  const cols = [M + 1, M + 70, M + 95, M + 130, M + 160];
  ['Jogo', 'Jogadas', 'Apostado', 'Retornado', 'P&L'].forEach((t, i) => doc.text(t, cols[i], y));
  y += 7;
  const played = Object.entries(stats).filter(([, d]) => d.totalPlays > 0);
  if (!played.length) { doc.text('Nenhuma jogada registrada.', M + 1, y); y += 6; }
  played.forEach(([key, d]) => {
    ensure(8);
    const pnl = d.totalReturned - d.totalWagered;
    doc.setTextColor(30);
    doc.text(clean(gameLabels[key] || key), cols[0], y);
    doc.text(String(d.totalPlays), cols[1], y);
    doc.text(brl(d.totalWagered), cols[2], y);
    doc.text(brl(d.totalReturned), cols[3], y);
    doc.setTextColor(pnl >= 0 ? 0 : 200, pnl >= 0 ? 140 : 30, 30);
    doc.text(`${pnl >= 0 ? '+' : ''}${brl(pnl)}`, cols[4], y);
    y += 6;
  });
  doc.setTextColor(30);
  y += 6;

  // Gatilhos
  if (triggers.length) {
    ensure(20);
    doc.setFontSize(13);
    doc.text('Vieses psicologicos detectados', M, y); y += 7;
    doc.setFontSize(10);
    triggers.forEach(({ label, count }) => {
      ensure(7);
      doc.text(`- ${clean(label)}: ${count} ativacao(oes)`, M + 1, y);
      y += 6;
    });
  }

  // Nota educacional + rodapé
  ensure(25);
  y += 4;
  doc.setFontSize(9);
  doc.setTextColor(90);
  const note = doc.splitTextToSize(
    'Nota educacional: o BetEdu e uma simulacao com saldo ficticio. Os resultados ilustram o House Edge: a margem matematica da casa faz o saldo cair no longo prazo, independentemente de sorte ou estrategia.',
    W - 2 * M
  );
  doc.text(note, M, y);

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(140);
    doc.text(`BetEdu - pagina ${i}/${pages}`, W - M, H - 6, { align: 'right' });
  }

  doc.save(`betedu-relatorio-${stamp()}.pdf`);
};

// ════════════════════════════════════════════════════════════════════
// ADMIN: dados e relatório de TODOS os jogadores
// ════════════════════════════════════════════════════════════════════

const fmtDate = (d) => (d ? new Date(d).toLocaleString('pt-BR') : '');

// Resumo por usuário (usado no CSV e no PDF)
export const buildUserSummaries = (users, bets, triggers) =>
  users.map((u) => {
    const ub = bets.filter((b) => b.user_id === u.id);
    const ut = triggers.filter((t) => t.user_id === u.id);
    const wagered = ub.reduce((s, b) => s + Number(b.bet_amount || 0), 0);
    const pnl = ub.reduce((s, b) => s + Number(b.pnl || 0), 0);
    const wins = ub.filter((b) => b.result === 'WIN').length;
    return {
      username: u.username,
      createdAt: u.created_at,
      initial: Number(u.initial_balance ?? 1000),
      balance: Number(u.balance),
      plays: ub.length,
      wagered,
      pnl,
      winRate: ub.length ? (wins / ub.length) * 100 : 0,
      triggers: ut.length,
    };
  });

export const exportAdminCsv = ({ users, bets, triggers, gameLabels, getTriggerLabel, gameStatsData = [], dailyPnl = [] }) => {
  const nameOf = Object.fromEntries(users.map((u) => [u.id, u.username]));
  const clean = (s) => String(s).replace(/[^\x20-\x7EÀ-ÿ]/g, '').trim();
  const summaries = buildUserSummaries(users, bets, triggers);

  const csv = [
    'RESUMO POR JOGO (dados dos graficos)',
    toCsv(
      ['Jogo', 'Apostas', 'Volume apostado (R$)', 'Total retornado (R$)', 'P&L dos jogadores (R$)', 'RTP (%)'],
      gameStatsData.map((g) => [clean(g.game), g.apostas, g.volume, g.retorno, g.pnl, g.rtp])
    ),
    '',
    'P&L ACUMULADO POR DIA (dados dos graficos)',
    toCsv(['Dia', 'Apostas no dia', 'P&L acumulado dos jogadores (R$)'], dailyPnl.map((d) => [d.dia, d.apostas, d.acumulado])),
    '',
    'RESUMO POR JOGADOR',
    toCsv(
      ['Usuario', 'Cadastro', 'Saldo inicial (R$)', 'Saldo atual (R$)', 'Jogadas', 'Volume apostado (R$)', 'P&L (R$)', 'Taxa de vitoria (%)', 'Gatilhos'],
      summaries.map((s) => [s.username, fmtDate(s.createdAt), s.initial, s.balance, s.plays, s.wagered, s.pnl, Number(s.winRate.toFixed(1)), s.triggers])
    ),
    '',
    'TODAS AS APOSTAS',
    toCsv(
      ['Data', 'Usuario', 'Jogo', 'Valor apostado (R$)', 'Resultado', 'Multiplicador', 'P&L (R$)', 'Saldo apos (R$)'],
      bets.map((b) => [fmtDate(b.created_at), nameOf[b.user_id] || b.user_id, clean(gameLabels[b.game_type] || b.game_type), Number(b.bet_amount), b.result, Number(b.multiplier), Number(b.pnl), Number(b.balance_after)])
    ),
    '',
    'GATILHOS PSICOLOGICOS',
    toCsv(
      ['Data', 'Usuario', 'Vies', 'Jogo', 'Descricao'],
      triggers.map((t) => [fmtDate(t.created_at), nameOf[t.user_id] || t.user_id, clean(getTriggerLabel(t.trigger_type)), clean(gameLabels[t.game_type] || t.game_type), t.description || ''])
    ),
  ].join('\r\n');

  downloadCsv(csv, 'admin-todos-jogadores');
};

export const exportAdminPdf = async ({ users, bets, triggers, kpis, gameBarData, triggerBarData, gameStatsData = [], chartElement }) => {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 15;
  let y = M;
  const clean = (s) => String(s).replace(/[^\x20-\x7EÀ-ÿ]/g, '').trim();
  const brl = (n) => `R$ ${n.toFixed(2).replace('.', ',')}`;
  const ensure = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };
  const title = (t) => { ensure(14); doc.setTextColor(30); doc.setFontSize(13); doc.text(t, M, y); y += 7; doc.setFontSize(10); };

  doc.setFillColor(15, 17, 26);
  doc.rect(0, 0, W, 28, 'F');
  doc.setTextColor(255, 215, 0);
  doc.setFontSize(20);
  doc.text('BetEdu - Relatorio do Administrador', M, 14);
  doc.setTextColor(200);
  doc.setFontSize(10);
  doc.text(`Todos os jogadores   |   Gerado em: ${new Date().toLocaleString('pt-BR')}`, M, 22);
  y = 38;

  title('Indicadores gerais');
  doc.setTextColor(30);
  kpis.forEach(([label, value]) => {
    doc.text(`${label}:`, M, y);
    doc.text(String(value), M + 60, y);
    y += 6;
  });
  y += 4;

  if (chartElement) {
    try {
      const img = await captureElementPng(chartElement);
      const p = doc.getImageProperties(img);
      let w = W - 2 * M;
      let h = (p.height * w) / p.width;
      const maxH = H - 2 * M - 12; // cabe em uma página
      if (h > maxH) { w = (p.width * maxH) / p.height; h = maxH; }
      doc.addPage(); y = M;
      title('Graficos da plataforma');
      doc.addImage(img, 'PNG', M + (W - 2 * M - w) / 2, y, w, h);
      y += h + 8;
      doc.addPage(); y = M;
    } catch (e) {
      console.error('Falha ao capturar graficos para o PDF:', e);
    }
  }

  title('Desempenho por jogo');
  const gcols = [M + 1, M + 55, M + 80, M + 108, M + 138, M + 163];
  doc.setFillColor(235);
  doc.rect(M, y - 4.5, W - 2 * M, 7, 'F');
  doc.setTextColor(30);
  ['Jogo', 'Apostas', 'Apostado', 'Retornado', 'P&L', 'RTP'].forEach((t, i) => doc.text(t, gcols[i], y));
  y += 7;
  gameStatsData.forEach((g) => {
    ensure(7);
    doc.setTextColor(30);
    doc.text(clean(g.game), gcols[0], y);
    doc.text(String(g.apostas), gcols[1], y);
    doc.text(brl(g.volume), gcols[2], y);
    doc.text(brl(g.retorno), gcols[3], y);
    doc.setTextColor(g.pnl >= 0 ? 0 : 200, g.pnl >= 0 ? 140 : 30, 30);
    doc.text(`${g.pnl >= 0 ? '+' : ''}${brl(g.pnl)}`, gcols[4], y);
    doc.setTextColor(30);
    doc.text(`${g.rtp.toFixed(1)}%`, gcols[5], y);
    y += 6;
  });
  y += 6;

  title('Desempenho por jogador');
  const cols = [M + 1, M + 48, M + 76, M + 96, M + 123, M + 150];
  const header = () => {
    doc.setFillColor(235);
    doc.rect(M, y - 4.5, W - 2 * M, 7, 'F');
    doc.setTextColor(30);
    ['Usuario', 'Saldo', 'Jogadas', 'Apostado', 'P&L', 'Gatilhos'].forEach((t, i) => doc.text(t, cols[i], y));
    y += 7;
  };
  header();
  const rows = buildUserSummaries(users, bets, triggers).sort((a, b) => b.plays - a.plays);
  if (!rows.length) doc.text('Nenhum usuario cadastrado.', M + 1, y), (y += 6);
  rows.forEach((s) => {
    if (y + 7 > H - M) { doc.addPage(); y = M; header(); }
    doc.setTextColor(30);
    doc.text(clean(s.username).slice(0, 22), cols[0], y);
    doc.text(brl(s.balance), cols[1], y);
    doc.text(String(s.plays), cols[2], y);
    doc.text(brl(s.wagered), cols[3], y);
    doc.setTextColor(s.pnl >= 0 ? 0 : 200, s.pnl >= 0 ? 140 : 30, 30);
    doc.text(`${s.pnl >= 0 ? '+' : ''}${brl(s.pnl)}`, cols[4], y);
    doc.setTextColor(30);
    doc.text(String(s.triggers), cols[5], y);
    y += 6;
  });
  y += 6;

  const ranking = (t, data, key) => {
    if (!data.length) return;
    title(t);
    data.forEach((d) => { ensure(7); doc.text(`- ${clean(d.label)}: ${d[key]}`, M + 1, y); y += 6; });
    y += 4;
  };
  ranking('Jogos mais populares (apostas)', gameBarData.map((d) => ({ label: d.game, v: d.apostas })), 'v');
  ranking('Vieses mais ativados', triggerBarData.map((d) => ({ label: d.trigger, v: d.ativacoes })), 'v');

  ensure(22);
  doc.setFontSize(9);
  doc.setTextColor(90);
  doc.text(
    doc.splitTextToSize('Nota: dados de uma simulacao educacional com saldo ficticio. O CSV do painel traz a lista completa de apostas e gatilhos de cada jogador.', W - 2 * M),
    M, y
  );

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(140);
    doc.text(`BetEdu admin - pagina ${i}/${pages}`, W - M, H - 6, { align: 'right' });
  }
  doc.save(`betedu-admin-relatorio-${stamp()}.pdf`);
};
