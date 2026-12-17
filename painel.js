import { html, $, pintar, api, somar, diff, dia, reais, figura, reduzirFoto, foto, ouvir, semServidor } from './comum.js?v=aa797df7';
import { termos } from './termos.js?v=aa797df7';
import { mensagem } from './mensagens.js?v=aa797df7';

const app = $('#app'), dlg = $('#dlg');
const est = { d: null, aba: 'hoje', filtro: '', mes: '', caixa: null, fotos: [] };
const TIPOS = { soft: 'Soft', fun: 'Funboard', hibrida: 'Híbrida', long: 'Longboard', fish: 'Fish', short: 'Shortboard' };
const NIVEIS = { iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado' };
const METODOS = { cartao: 'Cartão', dinheiro: 'Dinheiro', pix: 'Pix' };
const PAG = { sinal: 'Sinal', estorno: 'Sinal devolvido', aluguel: 'Aluguel', extensao: 'Dias a mais', atraso: 'Atraso', dano: 'Dano' };
const IDIOMAS = { pt: 'Português', en: 'Inglês', es: 'Espanhol', ru: 'Russo' };
const STATUS = { aguardando: ['Esperando o sinal', 'cons'], expirada: ['Não pagou o sinal', ''], reservada: ['Reservada', ''], na_rua: ['Na rua', 'rua'], devolvida: ['Devolvida', 'ok'], cancelada: ['Cancelada', ''], nao_apareceu: ['Não veio buscar', ''], perdida: ['Não devolvida', 'mal'] };
const CAUCAO = { retida: ['Caução retida', 'cons'], liberada: ['Caução liberada', ''], usada: ['Caução usada', 'mal'] };
const ESTADO = { ok: 'Voltou em ordem', desgaste: 'Desgaste normal', mau_uso: 'Mau uso', nao_devolvida: 'Não devolvida' };

const prancha = id => est.d.pranchas.find(p => p.id === id);
const loc = id => est.d.locacoes.find(l => l.id === Number(id));
const dias = n => n === 1 ? '1 dia' : `${n} dias`;
const curto = d => dia(d, 'pt-BR', { day: '2-digit', month: '2-digit' });
const periodo = l => l.inicio === l.fim ? curto(l.inicio) : `${curto(l.inicio)} a ${curto(l.fim)}`;
const etq = ([t, c]) => html`<span class="etq ${c}">${t}</span>`;
const zap = s => s.replace(/\D/g, '');
const ZAP = { enviada: 'Enviada sozinha pelo sistema', manual: 'Mandada pelo painel', falhou: 'O envio automático falhou' };
const texto = l => mensagem(l, prancha(l.prancha_id), est.d.config);
const atrasada = l => l.status === 'na_rua' && l.fim < est.d.hoje;
const ocupada = (p, ini, fim, ign) => est.d.locacoes.some(l => l.prancha_id === p.id && l.id !== ign && ['aguardando', 'reservada', 'na_rua'].includes(l.status)
  && l.inicio <= fim && (l.status === 'na_rua' && l.fim < est.d.hoje ? est.d.hoje : l.fim) >= ini);
// Reserva de hoje ou futura cuja prancha está em conserto, fora, ou ainda não voltou.
const conflito = l => {
  const p = prancha(l.prancha_id);
  if (l.status !== 'reservada') return '';
  if (p.situacao === 'manutencao') return 'A prancha está no conserto';
  if (p.situacao === 'fora') return 'A prancha saiu do aluguel';
  return est.d.locacoes.some(o => o.prancha_id === p.id && atrasada(o)) && l.inicio <= somar(est.d.hoje, 1) ? 'A prancha está atrasada com outro cliente' : '';
};

async function carregar() {
  try {
    est.d = await api('painel');
    if (est.aba === 'caixa') est.caixa = await api('caixa?mes=' + (est.mes ||= est.d.hoje.slice(0, 7)));
    desenhar();
  } catch (e) { e.status === 401 ? telaEntrar() : est.d ? alert(e.message) : pintar(app, html`<div class="entrar"><p class="erro" role="alert">${e.message}</p></div>`); }
}
const telaEntrar = () => pintar(app, semServidor() ? html`<div class="entrar"><h1>Área da equipe</h1><p>Nesta demonstração não precisa de senha. Escolha como quer entrar:</p><button class="bt cheio" data-a="entrar-demo" data-v="dono">Entrar como dono</button><button class="bt" data-a="entrar-demo" data-v="balcao">Entrar como pousada</button><p class="suave">A pousada só entrega e recebe pranchas. Caixa e ajustes são só dos donos.</p><a href="/">Voltar para o site do cliente</a></div>` : html`<form class="entrar" id="f-entrar"><h1>Área da equipe</h1><label class="campo"><span>Senha</span><input type="password" name="senha" autocomplete="current-password" required autofocus></label><p class="erro" role="alert"></p><button class="bt cheio">Entrar</button><a href="/">Voltar para o site do cliente</a></form>`);

const ABAS = { hoje: 'Hoje', agenda: 'Agenda', pranchas: 'Pranchas', locacoes: 'Reservas', conserto: 'Consertos', caixa: 'Caixa', ajustes: 'Ajustes' };
function desenhar() {
  const { d } = est, dono = d.papel === 'dono';
  pintar(app, html`${d.demo && html`<div class="demo">Demonstração: clientes, preços e movimento são fictícios</div>`}
    <header class="p-topo"><div class="miolo"><span class="marca">${d.config.nome}</span><nav><a href="/">Ver site do cliente</a><button data-a="sair">Sair</button></nav></div></header>
    <nav class="abas" aria-label="Seções"><div class="miolo">${Object.entries(ABAS).filter(([k]) => dono || !['caixa', 'ajustes'].includes(k)).map(([k, v]) => html`<button data-aba="${k}" ${k === est.aba ? html`aria-current="page"` : ''}>${v}</button>`)}</div></nav>
    <main class="miolo p-corpo">${telas[est.aba]()}</main>`);
  $('.abas [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function linha(l, acoes = '') {
  const p = prancha(l.prancha_id), c = conflito(l), at = atrasada(l) ? diff(est.d.hoje, l.fim) : 0;
  return html`<div class="item ${at ? 'atraso' : ''}"><span class="mini-prancha">${figura(p, .6)}</span>
    <div class="quem"><b>${p.codigo}, ${l.nome}</b><small>${p.nome} ${p.tamanho}, ${periodo(l)}, ${reais(l.total)}${l.tarifa === 'escola' ? ', escolinha' : ''}</small>
    ${l.status === 'reservada' && l.limite ? html`<small>Retira até ${l.limite}, falta pagar ${reais(l.total - l.pago)}</small>` : ''}
    ${at ? html`<small class="erro">${at === 1 ? '1 dia' : at + ' dias'} de atraso</small>` : ''}${c && html`<small class="erro">${c}. Troque a prancha.</small>`}</div>
    <div class="acoes">${acoes}<button class="bt mini" data-a="ver" data-id="${l.id}">Ver</button></div></div>`;
}
const bt = (a, id, t, cls = '') => html`<button class="bt mini ${cls}" data-a="${a}" data-id="${id}">${t}</button>`;
const secao = (titulo, itens, vazio) => html`<section class="secao"><h2>${titulo}</h2><div class="itens">${itens.length ? itens : html`<p class="vazio">${vazio}</p>`}</div></section>`;

const telas = {
  hoje() {
    const { locacoes: L, pranchas: P, hoje } = est.d;
    const rua = L.filter(l => l.status === 'na_rua'), atras = rua.filter(atrasada), volta = rua.filter(l => l.fim === hoje);
    const sai = L.filter(l => l.status === 'reservada' && l.inicio === hoje);
    const presas = L.filter(l => ['devolvida', 'perdida'].includes(l.status) && l.caucao_status === 'retida');
    const conf = L.filter(l => l.inicio > hoje && conflito(l));
    // Quem manda são os sócios: a pousada não precisa ver esta lista.
    const avisar = est.d.papel === 'dono' ? L.filter(l => l.status === 'reservada' && l.origem === 'site' && (!l.zap_status || l.zap_status === 'falhou')) : [];
    const espera = est.d.papel === 'dono' ? L.filter(l => l.status === 'aguardando') : [];
    const faltou = L.filter(l => l.status === 'nao_apareceu' && l.inicio === hoje);
    const devolver = l => bt('devolver', l.id, 'Receber', 'cheio');
    return html`<div class="p-cab"><h1>${dia(hoje, 'pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</h1><button class="bt cheio" data-a="nova">Nova reserva</button></div>
      <div class="placar num"><span><b>${P.filter(p => p.situacao === 'ativa' && !ocupada(p, hoje, hoje)).length}</b>livres</span><span><b>${rua.length}</b>na rua</span><span><b>${P.filter(p => p.situacao === 'manutencao').length}</b>no conserto</span></div>
      ${atras.length ? secao('Atrasadas', atras.map(l => linha(l, html`<a class="bt mini" target="_blank" rel="noopener" href="https://wa.me/${zap(l.contato)}">WhatsApp</a>${devolver(l)}`))) : ''}
      ${conf.length ? secao('Reservas que precisam de outra prancha', conf.map(l => linha(l, bt('trocar', l.id, 'Trocar prancha')))) : ''}
      ${secao('Saem hoje', sai.map(l => linha(l, conflito(l) ? bt('trocar', l.id, 'Trocar prancha') : bt('entregar', l.id, 'Entregar', 'cheio'))), 'Nenhuma retirada marcada para hoje.')}
      ${faltou.length ? secao('Não vieram buscar hoje', faltou.map(l => linha(l, html`<span class="suave">Sinal de ${reais(l.pago)} fica com vocês</span>${prancha(l.prancha_id).situacao === 'ativa' && !ocupada(prancha(l.prancha_id), hoje, l.fim) && bt('reativar', l.id, 'Chegou atrasado')}`))) : ''}
      ${espera.length ? secao('Esperando o sinal', espera.map(l => linha(l, bt('sinal', l.id, 'Sinal recebido')))) : ''}
      ${secao('Voltam hoje', volta.map(l => linha(l, devolver(l))), 'Nenhuma devolução prevista para hoje.')}
      ${secao('Continuam na rua', rua.filter(l => l.fim > hoje).map(l => linha(l, devolver(l))), 'Nenhuma outra prancha na rua.')}
      ${avisar.length ? secao('Confirmações para mandar no WhatsApp', avisar.map(l => linha(l, bt('avisar', l.id, 'Mandar mensagem', 'cheio')))) : ''}
      ${presas.length ? secao('Cauções esperando decisão', presas.map(l => linha(l, bt('caucao', l.id, 'Resolver', 'cheio')))) : ''}`;
  },
  agenda() {
    const { pranchas, locacoes, hoje } = est.d, N = 14, col = Array.from({ length: N }, (_, i) => somar(hoje, i));
    return html`<div class="p-cab"><h1>Próximos 14 dias</h1><button class="bt cheio" data-a="nova">Nova reserva</button></div>
      <div class="agenda-caixa"><table class="agenda"><thead><tr><th>Prancha</th>${col.map(d => html`<th class="${d === hoje ? 'hoje' : ''}">${dia(d, 'pt-BR', { weekday: 'short' })}<br>${curto(d)}</th>`)}</tr></thead>
      <tbody>${pranchas.filter(p => p.situacao !== 'fora').map(p => {
        const cel = [];
        for (let i = 0; i < N;) {
          const d = col[i];
          const l = locacoes.find(l => l.prancha_id === p.id && ['aguardando', 'reservada', 'na_rua'].includes(l.status) && l.inicio <= d && (atrasada(l) ? hoje : l.fim) >= d);
          if (l) {
            const n = Math.min(N - i, diff(atrasada(l) ? hoje : l.fim, d) + 1);
            cel.push(html`<td colspan="${n}"><button class="faixa ${l.status} ${atrasada(l) ? 'tarde' : ''}" data-a="ver" data-id="${l.id}" title="${l.nome}, ${periodo(l)}">${l.nome}</button></td>`); i += n;
          } else if (p.situacao === 'manutencao' && i === 0) { cel.push(html`<td><span class="faixa manut" title="No conserto">Conserto</span></td>`); i++; }
          else { cel.push(html`<td class="${d === hoje ? 'hoje' : ''}"></td>`); i++; }
        }
        return html`<tr><th>${p.codigo} <span class="suave">${p.tamanho}</span></th>${cel}</tr>`;
      })}</tbody></table></div>
      <p><span class="etq rua">Na rua</span> <span class="etq">Reservada</span> <span class="etq mal">Atrasada</span> <span class="etq cons">Conserto</span></p>`;
  },
  pranchas() {
    const { pranchas, hoje, papel } = est.d, dono = papel === 'dono';
    const sit = p => p.situacao === 'manutencao' ? ['No conserto', 'cons'] : p.situacao === 'fora' ? ['Fora do aluguel', ''] : (l => l ? [atrasada(l) ? 'Atrasada' : `Na rua até ${curto(l.fim)}`, atrasada(l) ? 'mal' : 'rua'] : ocupada(p, hoje, hoje) ? ['Reservada para hoje', ''] : ['Livre', 'ok'])(est.d.locacoes.find(l => l.prancha_id === p.id && l.status === 'na_rua'));
    return html`<div class="p-cab"><h1>Pranchas</h1>${dono && html`<button class="bt cheio" data-a="prancha">Cadastrar prancha</button>`}</div>
      <div class="itens">${pranchas.map(p => html`<div class="item"><span class="mini-prancha">${figura(p, .6)}</span><div class="quem"><b>${p.codigo}, ${p.nome} ${p.tamanho}</b><small>${reais(p.diaria)} por dia, caução ${reais(p.caucao)}, vale ${reais(p.valor)}</small></div>${etq(sit(p))}
        <div class="acoes">${p.situacao === 'ativa' && !est.d.locacoes.some(l => l.prancha_id === p.id && l.status === 'na_rua') && bt('quebrou', p.id, 'Mandar consertar')}${dono && bt('prancha', p.id, 'Editar')}</div></div>`)}</div>`;
  },
  locacoes: () => html`<div class="p-cab"><h1>Reservas</h1><label class="campo filtro"><span>Buscar</span><input type="search" id="filtro" value="${est.filtro}" placeholder="Nome, código ou prancha"></label></div><div class="itens" id="lista">${listaLocacoes()}</div>`,
  conserto() {
    const M = est.d.manutencoes, item = m => { const p = prancha(m.prancha_id); return html`<div class="item"><span class="mini-prancha">${figura(p, .6)}</span><div class="quem"><b>${p.codigo}, ${p.nome} ${p.tamanho}</b><small>${m.descricao}</small><small>${m.concluida_em ? `Pronta em ${curto(m.concluida_em)}, custou ${reais(m.custo)}` : `Parada há ${dias(diff(est.d.hoje, m.aberta_em))}`}</small></div><div class="acoes">${m.locacao_id && loc(m.locacao_id) && bt('ver', m.locacao_id, 'Ver reserva')}${!m.concluida_em && bt('pronta', m.id, 'Ficou pronta', 'cheio')}</div></div>`; };
    return html`<h1>Consertos</h1>${secao('Em andamento', M.filter(m => !m.concluida_em).map(item), 'Nenhuma prancha no conserto.')}${secao('Concluídos', M.filter(m => m.concluida_em).map(item), 'Nenhum conserto concluído ainda.')}`;
  },
  caixa() {
    const c = est.caixa; if (!c) return html`<p>Carregando</p>`;
    const f = c.pousada, nomeMes = dia(c.mes + '-01', 'pt-BR', { month: 'long', year: 'numeric' }), r = (t, v, cls = '') => html`<tr class="${cls}"><th>${t}</th><td class="d num">${reais(v)}</td></tr>`;
    return html`<div class="p-cab"><h1>Caixa</h1><label class="campo"><span>Mês</span><input type="month" id="mes" value="${c.mes}" max="${est.d.hoje.slice(0, 7)}"></label></div>
      <div class="itens"><table class="tabela">${r('Aluguéis, sinais, dias a mais e atrasos', c.aluguel)}${r('Danos cobrados', c.danos)}${r('Consertos pagos', -c.consertos)}${r('Parte da pousada', -c.comissao)}${r('Sobra para os sócios', c.aluguel + c.danos - c.consertos - c.comissao, 'soma')}</table></div>
      <p class="suave">Não inclui a taxa da maquininha nem impostos.</p>
      <section class="secao"><h2>Fechamento com a pousada</h2><p class="suave">${est.d.config.comissao_pousada}% do que o cliente pagou de sinal, aluguel, dias a mais e atraso, já com o desconto por dias. Cobrança de dano não entra, porque paga o conserto.</p>
        <div class="itens">${f.itens.length ? html`<table class="tabela"><thead><tr><th>Locação</th><td class="d">Cliente pagou</td><td class="d">Pousada</td></tr></thead><tbody>${f.itens.map(i => html`<tr><th>${i.codigo}, ${i.prancha}, ${dias(i.dias)}</th><td class="d num">${reais(i.base)}</td><td class="d num">${reais(i.parte)}</td></tr>`)}<tr class="soma"><th>Total de ${nomeMes}</th><td class="d num">${reais(f.base)}</td><td class="d num">${reais(f.total)}</td></tr></tbody></table>` : html`<p class="vazio">Nenhum aluguel recebido neste mês.</p>`}</div>
        ${f.itens.length ? html`<div class="acoes"><a class="bt mini" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Fechamento das pranchas, ${nomeMes}${f.fechado ? '' : ' (parcial)'}\n${f.itens.length} ${f.itens.length === 1 ? 'locação' : 'locações'}, ${reais(f.base)} recebidos de aluguel\nParte da pousada: ${reais(f.total)}`)}">Mandar resumo no WhatsApp</a>${f.repasse ? etq([`Repassado em ${curto(f.repasse.pago_em)}`, 'ok']) : f.fechado ? bt('repasse', c.mes, 'Registrar repasse', 'cheio') : html`<span class="suave">O mês fecha no dia 1º. Aí dá para registrar o repasse.</span>`}</div>` : ''}</section>
      <section class="secao"><h2>Por forma de pagamento</h2><div class="itens"><table class="tabela">${Object.entries(c.porMetodo).map(([k, v]) => r(METODOS[k], v))}</table></div></section>
      ${c.porPrancha.length ? html`<section class="secao"><h2>Pranchas que mais renderam</h2><div class="itens"><table class="tabela">${c.porPrancha.map(p => r(`${p.codigo}, ${p.nome}`, p.total))}</table></div></section>` : ''}
      <section class="secao"><h2>Entradas</h2><div class="itens">${c.pagamentos.length ? c.pagamentos.map(p => html`<div class="item"><div class="quem"><b>${p.nome}</b><small>${curto(p.dia)}, ${p.prancha}, ${PAG[p.tipo]}, ${METODOS[p.metodo]}</small></div><b class="num">${reais(p.valor)}</b></div>`) : html`<p class="vazio">Nenhuma entrada neste mês.</p>`}</div></section>`;
  },
  ajustes() {
    const c = est.d.config, n = (nome, rot, v, max) => html`<label class="campo"><span>${rot}</span><input type="number" inputmode="decimal" name="${nome}" value="${v}" min="0" max="${max}" step="any" required></label>`;
    return html`<h1>Ajustes</h1><form class="itens folha" id="f-ajustes">
      <div class="duplo"><label class="campo"><span>Nome do negócio</span><input name="nome" value="${c.nome}" maxlength="60" required></label><label class="campo"><span>WhatsApp de atendimento</span><input name="whatsapp" type="tel" value="${c.whatsapp}" placeholder="55 48 90000-0000"></label></div>
      <label class="campo"><span>Local de retirada</span><input name="local" value="${c.local}" maxlength="150" required></label>
      <div class="duplo"><label class="campo"><span>Abre às</span><input type="time" name="hora_abertura" value="${c.hora_abertura}" required></label><label class="campo"><span>Fecha às</span><input type="time" name="hora_fechamento" value="${c.hora_fechamento}" required></label>
      <label class="campo"><span>Máximo de dias</span><input type="number" name="max_dias" value="${c.max_dias}" min="1" max="30" required><small>Até 5 deixa folga na caução do cartão.</small></label></div>
      <div class="duplo">${Array.from({ length: c.max_dias - 1 }, (_, i) => n(`desc${i + 2}`, `Desconto ${i + 2} dias (%)`, c.descontos[i + 2] ?? 0, 90))}</div>
      <div class="duplo">${n('sinal_pct', 'Sinal na reserva (%)', c.sinal_pct, 50)}<label class="campo"><span>Retirar no primeiro dia até</span><input type="time" name="hora_limite" value="${c.hora_limite}" required><small>Depois disso a prancha volta para o site e o sinal fica com vocês.</small></label></div>
      <div class="duplo">${n('desconto_escola', 'Desconto escolinha (%)', c.desconto_escola, 90)}${n('comissao_pousada', 'Parte da pousada (%)', c.comissao_pousada, 100)}</div>
      <p class="erro" role="alert"></p><button class="bt cheio">Salvar ajustes</button></form>`;
  },
};
function listaLocacoes() {
  const f = est.filtro.toLowerCase();
  const l = est.d.locacoes.filter(l => !f || `${l.nome} ${l.codigo} ${l.contato} ${prancha(l.prancha_id).codigo}`.toLowerCase().includes(f)).reverse();
  return l.length ? l.map(x => linha(x, etq(atrasada(x) ? ['Atrasada', 'mal'] : STATUS[x.status]))) : html`<p class="vazio">Nenhuma reserva encontrada.</p>`;
}

// ---------- janelas ----------
const abrir = h => { est.fotos = []; pintar(dlg, h); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('.assinar', dlg) && prepararAssinatura($('.assinar', dlg)); atualizarCondicionais(); };
const folha = (id, titulo, dentro, botao, dados = '') => html`<form class="folha" id="${id}" data-id="${dados}"><div class="folha-topo"><h2 id="dlg-titulo">${titulo}</h2><button type="button" class="fechar" data-a="fechar" aria-label="Fechar">×</button></div>${dentro}<p class="erro" role="alert"></p>${botao && html`<button class="bt cheio">${botao}</button>`}</form>`;
const radios = (nome, rot, ops, marcado) => html`<fieldset class="opcoes"><legend>${rot}</legend>${Object.entries(ops).map(([k, v]) => html`<label><input type="radio" name="${nome}" value="${k}" ${k === marcado ? html`checked` : ''} required><span>${v}</span></label>`)}</fieldset>`;
const campoFotos = rot => html`<div class="campo"><span>${rot}</span><div class="fotos" id="previas"></div><label class="bt" style="position:relative">Tirar foto<input type="file" id="foto" accept="image/*" capture="environment" style="position:absolute;inset:0;opacity:0"></label></div>`;
// data-se="campo=valor,valor": o bloco só aparece quando o campo tem um desses valores.
function atualizarCondicionais() {
  const f = $('form', dlg); if (!f) return;
  const v = Object.fromEntries(new FormData(f));
  for (const el of f.querySelectorAll('[data-se]')) {
    const [k, vs] = el.dataset.se.split('='), on = vs.split(',').includes(v[k]);
    el.hidden = !on; el.querySelectorAll('input,select,textarea').forEach(i => i.disabled = !on);
  }
}
function prepararAssinatura(cv) {
  const r = cv.getBoundingClientRect(), k = 2; cv.width = r.width * k; cv.height = r.height * k;
  const c = cv.getContext('2d'); c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#10231f';
  const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]; };
  let on = false;
  cv.onpointerdown = e => { on = true; cv.setPointerCapture(e.pointerId); c.beginPath(); c.moveTo(...pos(e)); };
  cv.onpointermove = e => { if (on) { c.lineTo(...pos(e)); c.stroke(); cv.dataset.ok = 1; } };
  cv.onpointerup = cv.onpointercancel = () => { on = false; };
}

const janelas = {
  nova() {
    abrir(folha('f-nova', 'Nova reserva', html`
      <div class="duplo"><label class="campo"><span>Retirada</span><input type="date" name="inicio" value="${est.d.hoje}" min="${est.d.hoje}" required></label>
      <label class="campo"><span>Dias</span><select name="dias">${Array.from({ length: est.d.config.max_dias }, (_, i) => html`<option value="${i + 1}">${dias(i + 1)}</option>`)}</select></label></div>
      ${radios('tarifa', 'Preço', { normal: 'Normal', escola: `Escolinha (${est.d.config.desconto_escola}% de desconto)` }, 'normal')}
      <div class="campo"><span>Pranchas livres</span><div class="escolher" id="livres"></div></div>
      <label class="campo"><span>Nome do cliente</span><input name="nome" maxlength="100" required></label>
      <div class="duplo"><label class="campo"><span>WhatsApp com código do país</span><input name="contato" type="tel" maxlength="30" required></label><label class="campo"><span>País</span><input name="pais" maxlength="60"></label></div>
      <label class="campo"><span>Idioma do contrato</span><select name="idioma">${Object.entries(IDIOMAS).map(([k, v]) => html`<option value="${k}">${v}</option>`)}</select></label>`, 'Criar reserva'));
    listarLivres();
  },
  ver(id) {
    const l = loc(id), p = prancha(l.prancha_id), fotos = (l.fotos || '').split(',').filter(Boolean).map(f => f.split(':'));
    const galeria = (m, t) => { const x = fotos.filter(f => f[0] === m); return x.length ? html`<div class="campo"><span>${t}</span><div class="fotos">${x.map(f => html`<a href="${foto(f[1])}" target="_blank"><img src="${foto(f[1])}" alt="${t}"></a>`)}</div></div>` : ''; };
    const r = (t, v) => v ? html`<div><dt>${t}</dt><dd>${v}</dd></div>` : '';
    abrir(folha('f-ver', `${p.codigo}, ${l.nome}`, html`
      <p>${etq(atrasada(l) ? ['Atrasada', 'mal'] : STATUS[l.status])} ${l.caucao_status && etq(CAUCAO[l.caucao_status])}</p>
      <div class="resumo"><dl>${r('Código', l.codigo)}${r('Prancha', `${p.nome} ${p.tamanho}`)}${r('Datas', `${periodo(l)} (${dias(l.dias)})`)}${r('Aluguel', reais(l.total))}${r('Já pago', l.pago ? reais(l.pago) : '')}${r('Retirar até', l.status === 'reservada' && l.limite)}${r('Caução', reais(l.caucao))}${r('Referência da caução', l.caucao_ref)}${r('WhatsApp', html`<a target="_blank" rel="noopener" href="https://wa.me/${zap(l.contato)}">${l.contato}</a>`)}${r('País', l.pais)}${r('Documento', l.documento)}${r('Devolução', l.estado_volta && ESTADO[l.estado_volta])}${r('Confirmação', ZAP[l.zap_status])}</dl></div>
      ${l.obs_volta && html`<p>${l.obs_volta}</p>`}${galeria('saida', 'Fotos da saída')}${galeria('volta', 'Fotos da volta')}
      ${l.assinatura && html`<div class="campo"><span>Assinatura</span><img src="${foto(l.assinatura)}" alt="Assinatura do cliente" style="max-width:220px;background:#fff"></div>`}
      <div class="acoes opcoes">${l.status === 'reservada' && html`${l.inicio <= est.d.hoje && !conflito(l) && bt('entregar', l.id, 'Entregar', 'cheio')}${bt('avisar', l.id, 'Mandar confirmação')}${bt('trocar', l.id, 'Trocar prancha')}${bt('cancelar', l.id, 'Cancelar reserva', 'perigo')}`}${l.status === 'aguardando' && html`${est.d.papel === 'dono' && bt('sinal', l.id, 'Sinal recebido', 'cheio')}${bt('cancelar', l.id, 'Cancelar reserva', 'perigo')}`}
      ${l.status === 'na_rua' && html`${bt('devolver', l.id, 'Receber', 'cheio')}${!atrasada(l) && l.dias < est.d.config.max_dias && bt('estender', l.id, 'Ficar mais dias')}`}${l.caucao_status === 'retida' && l.status !== 'na_rua' && bt('caucao', l.id, 'Resolver caução', 'cheio')}</div>`, ''));
  },
  entregar(id) {
    const l = loc(id), p = prancha(l.prancha_id);
    abrir(folha('f-entregar', `Entregar ${p.codigo} para ${l.nome}`, html`
      <div class="resumo"><dl>${l.pago ? html`<div><dt>Aluguel</dt><dd>${reais(l.total)}</dd></div><div><dt>Sinal já pago</dt><dd>-${reais(l.pago)}</dd></div>` : ''}<div class="forte"><dt>Cobrar agora</dt><dd>${reais(l.total - l.pago)}</dd></div><div><dt>Caução</dt><dd>${reais(l.caucao)}</dd></div><div><dt>Volta em</dt><dd>${dia(l.fim)}, até ${est.d.config.hora_fechamento}</dd></div></dl></div>
      <label class="campo"><span>Passaporte ou CPF</span><input name="documento" maxlength="60" autocomplete="off" required><small>Só anote o número. Reter o documento é proibido por lei.</small></label>
      ${radios('metodo', 'Como pagou agora', METODOS)}
      ${radios('caucao_tipo', 'Como deixou a caução', { cartao: 'Bloqueio no cartão', dinheiro: 'Dinheiro', pix: 'Pix', sem: 'Sem caução' })}
      <label class="campo"><span>Código do bloqueio ou observação (opcional)</span><input name="caucao_ref" maxlength="100"></label>
      ${campoFotos('Fotos da prancha: frente, verso, bico e rabeta')}
      <div class="campo"><span>Regras para o cliente ler (${IDIOMAS[l.idioma]})</span><div class="termos" tabindex="0" lang="${l.idioma}">${termos(l.idioma, est.d.config).map(([a, b]) => html`<div><h4>${a}</h4><p>${b}</p></div>`)}</div></div>
      <label class="marcar"><input type="checkbox" name="ciente" required><span>O cliente leu e aceita as regras</span></label>
      <div class="campo"><span>Assinatura do cliente</span><canvas class="assinar" aria-label="Área de assinatura"></canvas><button type="button" class="bt mini" data-a="limpar" style="justify-self:start">Limpar</button></div>`, 'Confirmar entrega', l.id));
  },
  devolver(id) {
    const l = loc(id), p = prancha(l.prancha_id), at = Math.max(0, diff(est.d.hoje, l.fim));
    abrir(folha('f-devolver', `Receber ${p.codigo} de ${l.nome}`, html`
      ${(l.fotos || '').includes('saida:') && html`<div class="campo"><span>Como saiu</span><div class="fotos">${l.fotos.split(',').filter(f => f.startsWith('saida:')).map(f => html`<a href="${foto(f.slice(6))}" target="_blank"><img src="${foto(f.slice(6))}" alt="Foto da saída"></a>`)}</div></div>`}
      ${radios('estado', 'Como a prancha voltou', { ok: 'Em ordem', desgaste: 'Desgaste ou defeito normal', mau_uso: 'Dano por mau uso', nao_devolvida: 'Não foi devolvida' }, 'ok')}
      <div data-se="estado=desgaste,mau_uso,nao_devolvida"><label class="campo"><span>O que aconteceu</span><textarea name="obs" rows="3" maxlength="1000" required></textarea></label></div>
      <p class="aviso" data-se="estado=mau_uso">Mostre as fotos e o orçamento ao cliente antes de cobrar. Sem orçamento ainda, deixe o valor em zero e segure a caução.</p>
      ${campoFotos('Fotos da volta')}
      <div data-se="estado=mau_uso,nao_devolvida"><label class="campo"><span>Cobrar pelo dano (R$)</span><input type="number" name="valor_dano" value="0" min="0" max="${l.valor_prancha}" step="any" required><small>Limite do contrato: ${reais(l.valor_prancha)}</small></label></div>
      ${at ? html`<label class="campo"><span>Cobrar pelo atraso (R$)</span><input type="number" name="valor_atraso" value="${at * p.diaria}" min="0" step="any" required><small>${dias(at)} a ${reais(p.diaria)}. Mude se quiser aliviar.</small></label>` : ''}
      ${at ? radios('metodo', 'Como pagou o extra', METODOS, 'cartao') : html`<div data-se="estado=mau_uso,nao_devolvida">${radios('metodo', 'Como pagou o extra', METODOS, 'cartao')}</div>`}
      ${l.caucao_status ? radios('caucao_status', `Caução de ${reais(l.caucao)}`, { liberada: 'Liberar', retida: 'Segurar até o orçamento', usada: 'Usar para cobrir o dano' }, 'liberada') : ''}
      <div data-se="estado=ok,desgaste,mau_uso"><label class="marcar"><input type="checkbox" name="manutencao"><span>Mandar para o conserto (sai do site até ficar pronta)</span></label></div>`, 'Confirmar devolução', l.id));
  },
  caucao(id) {
    const l = loc(id), cobra = ['mau_uso', 'nao_devolvida'].includes(l.estado_volta);
    abrir(folha('f-caucao', `Caução de ${l.nome}`, html`<p>${l.obs_volta}</p>
      ${cobra ? html`<label class="campo"><span>Custo real do conserto (R$)</span><input type="number" name="valor" value="0" min="0" max="${l.valor_prancha}" step="any" required><small>Zero libera a caução inteira. O que sobrar deve ser devolvido.</small></label>${radios('metodo', 'Como foi cobrado', METODOS, 'cartao')}` : html`<p>Não houve dano cobrável. A caução será liberada.</p>`}
      <p class="aviso">O painel só registra. Faça o desbloqueio ou a cobrança na maquininha.</p>`, 'Registrar', l.id));
  },
  estender(id) {
    const l = loc(id), max = est.d.config.max_dias - l.dias;
    abrir(folha('f-estender', `${l.nome} quer ficar mais`, html`<p>Devolução hoje marcada para ${dia(l.fim)}. O desconto por mais dias vale para a locação toda, e só a diferença é cobrada.</p>
      ${radios('dias', 'Dias a mais', Object.fromEntries(Array.from({ length: max }, (_, i) => [i + 1, `+${i + 1}`])), '1')}${radios('metodo', 'Como pagou a diferença', METODOS)}`, 'Estender', l.id));
  },
  trocar(id) {
    const l = loc(id), op = est.d.pranchas.filter(p => p.situacao === 'ativa' && p.id !== l.prancha_id && !ocupada(p, l.inicio, l.fim, l.id));
    abrir(folha('f-trocar', `Trocar a prancha de ${l.nome}`, op.length ? html`<label class="campo"><span>Livres de ${periodo(l)}</span><select name="prancha_id">${op.map(p => html`<option value="${p.id}">${p.codigo}, ${p.nome} ${p.tamanho}, ${reais(p.diaria)} por dia</option>`)}</select></label><p class="suave">O preço e a caução passam a ser os da nova prancha.</p>` : html`<p>Nenhuma outra prancha está livre nessas datas.</p>`, op.length ? 'Trocar' : '', l.id));
  },
  cancelar(id) { const l = loc(id); abrir(folha('f-cancelar', 'Cancelar esta reserva?', html`<p>${l.nome}, ${periodo(l)}. A prancha volta a ficar livre no site. O cliente não é avisado automaticamente.</p>${l.pago ? html`${radios('devolver', `Sinal de ${reais(l.pago)}`, { sim: 'Devolver', nao: 'Fica com vocês' }, l.inicio > est.d.hoje ? 'sim' : 'nao')}<p class="suave">Pela regra, volta inteiro se o cliente cancelar até a véspera ou se a falha for de vocês. O painel só registra: a devolução é feita onde ele pagou.</p>` : ''}`, 'Cancelar reserva', l.id)); },
  avisar(id) { const l = loc(id); abrir(folha('f-avisar', `Mensagem para ${l.nome}`, html`<p class="mensagem" lang="${l.idioma}">${texto(l)}</p><a class="bt cheio" target="_blank" rel="noopener" data-a="avisada" data-id="${id}" href="https://wa.me/${zap(l.contato)}?text=${encodeURIComponent(texto(l))}">Abrir no WhatsApp</a><p class="suave">Vai no idioma do cliente (${IDIOMAS[l.idioma]}). É só apertar enviar.</p>`, '', id)); },
  repasse(mes) { const f = est.caixa.pousada; abrir(folha('f-repasse', 'Registrar repasse', html`<p>Confirme que vocês já pagaram ${reais(f.total)} para a pousada, referente a ${dia(mes + '-01', 'pt-BR', { month: 'long', year: 'numeric' })}. O painel só anota, não transfere o dinheiro.</p>`, 'Já pagamos', mes)); },
  sinal(id) { const l = loc(id); abrir(folha('f-sinal', `Sinal de ${l.nome}`, html`<p>Confirme que recebeu ${reais(l.sinal)}. A reserva fica garantida.</p>${radios('metodo', 'Como pagou', METODOS)}`, 'Sinal recebido', l.id)); },
  reativar(id) { const l = loc(id); abrir(folha('f-reativar', `${l.nome} chegou atrasado?`, html`<p>A reserva volta, com o sinal de ${reais(l.pago)} valendo. A devolução continua em ${dia(l.fim)}.</p>`, 'Reativar reserva', l.id)); },
  quebrou(id) { const p = prancha(Number(id)); abrir(folha('f-quebrou', `Mandar ${p.codigo} para o conserto`, html`<label class="campo"><span>O que precisa consertar</span><textarea name="descricao" rows="3" maxlength="500" required></textarea></label>`, 'Mandar para o conserto', p.id)); },
  pronta(id) { const m = est.d.manutencoes.find(m => m.id === Number(id)); abrir(folha('f-pronta', `${prancha(m.prancha_id).codigo} ficou pronta`, html`<label class="campo"><span>Quanto custou (R$)</span><input type="number" name="custo" min="0" step="any" required></label>`, 'Voltar para o aluguel', m.id)); },
  prancha(id) {
    const p = prancha(Number(id)) || { cor: '#2f7fa8', tipo: 'soft', nivel: 'iniciante' };
    const sel = (n, rot, ops, v) => html`<label class="campo"><span>${rot}</span><select name="${n}">${Object.entries(ops).map(([k, t]) => html`<option value="${k}" ${k === v ? html`selected` : ''}>${t}</option>`)}</select></label>`;
    const num = (n, rot, v, dica) => html`<label class="campo"><span>${rot}</span><input type="number" inputmode="decimal" name="${n}" value="${v ?? ''}" min="0" step="any" ${n === 'litros' ? '' : html`required`}>${dica && html`<small>${dica}</small>`}</label>`;
    abrir(folha('f-prancha', p.id ? `Editar ${p.codigo}` : 'Cadastrar prancha', html`
      <div class="duplo"><label class="campo"><span>Código</span><input name="codigo" value="${p.codigo}" maxlength="12" required><small>Escreva o mesmo na prancha.</small></label><label class="campo"><span>Nome ou modelo</span><input name="nome" value="${p.nome}" maxlength="80" required></label></div>
      <div class="duplo">${sel('tipo', 'Tipo', TIPOS, p.tipo)}${sel('nivel', 'Nível', NIVEIS, p.nivel)}</div>
      <div class="duplo"><label class="campo"><span>Tamanho</span><input name="tamanho" value="${p.tamanho}" placeholder="7'6" pattern="\\d{1,2}'\\d{0,2}" required></label>${num('litros', 'Litros (opcional)', p.litros)}<label class="campo"><span>Cor</span><input type="color" name="cor" value="${p.cor}"></label></div>
      <div class="duplo">${num('diaria', 'Diária (R$)', p.diaria)}${num('caucao', 'Caução (R$)', p.caucao)}${num('valor', 'Valor atual (R$)', p.valor, 'Quanto ela vale usada. É o teto de cobrança.')}</div>
      ${campoFotos('Foto para o site (opcional)')}
      ${p.id && p.situacao !== 'manutencao' ? html`<button type="button" class="bt" data-a="situacao" data-id="${p.id}" data-v="${p.situacao === 'fora' ? 'ativa' : 'fora'}">${p.situacao === 'fora' ? 'Voltar para o aluguel' : 'Tirar do aluguel (vendida ou aposentada)'}</button>` : ''}`, 'Salvar', p.id || ''));
  },
};
function listarLivres() {
  const f = $('#f-nova'), v = Object.fromEntries(new FormData(f)), marcadas = [...f.querySelectorAll('[name=pr]:checked')].map(i => i.value);
  if (!v.inicio) return;
  const fim = somar(v.inicio, Number(v.dias) - 1), op = est.d.pranchas.filter(p => p.situacao === 'ativa' && !ocupada(p, v.inicio, fim));
  pintar($('#livres'), op.length ? html`${op.map(p => html`<label class="marcar"><input type="checkbox" name="pr" value="${p.id}" ${marcadas.includes(String(p.id)) ? html`checked` : ''}><span>${p.codigo}, ${p.nome} ${p.tamanho}, ${reais(p.diaria)} por dia</span></label>`)}` : html`<p>Nenhuma prancha livre nessas datas.</p>`);
}

// ---------- envios ----------
const ENVIOS = {
  'f-entrar': v => api('entrar', v),
  'f-nova': (v, id, f) => { const pranchas = [...f.querySelectorAll('[name=pr]:checked')].map(i => Number(i.value)); if (!pranchas.length) throw new Error('Escolha ao menos uma prancha.'); return api('locacoes', { ...v, pranchas, dias: Number(v.dias) }); },
  'f-entregar': (v, id, f) => {
    const cv = $('.assinar', f);
    if (!est.fotos.length) throw new Error('Tire ao menos 1 foto da prancha.');
    if (!cv.dataset.ok) throw new Error('Falta a assinatura do cliente.');
    return api(`locacoes/${id}/retirada`, { ...v, ciente: v.ciente === 'on', fotos: est.fotos, assinatura: cv.toDataURL('image/png') });
  },
  'f-devolver': (v, id) => api(`locacoes/${id}/devolucao`, { ...v, manutencao: v.manutencao === 'on', fotos: est.fotos }),
  'f-caucao': (v, id) => api(`locacoes/${id}/caucao`, v),
  'f-estender': (v, id) => api(`locacoes/${id}/estender`, { ...v, dias: Number(v.dias) }),
  'f-trocar': (v, id) => api(`locacoes/${id}/trocar`, v),
  'f-cancelar': (v, id) => api(`locacoes/${id}/cancelar`, { devolver_sinal: v.devolver === 'sim' }),
  'f-sinal': (v, id) => api(`locacoes/${id}/sinal`, v),
  'f-reativar': (v, id) => api(`locacoes/${id}/reativar`, {}),
  'f-repasse': (v, mes) => api('repasses', { mes }),
  'f-quebrou': (v, id) => api(`pranchas/${id}/manutencao`, v),
  'f-pronta': (v, id) => api(`manutencoes/${id}/concluir`, v),
  'f-prancha': (v, id) => api('pranchas', { ...v, id: Number(id) || 0, foto: est.fotos.at(-1) }),
  'f-ajustes': v => api('config', { ...v, descontos: Object.fromEntries(Object.entries(v).filter(([k]) => /^desc\d+$/.test(k)).map(([k, x]) => [k.slice(4), x])) }),
};
ouvir('painel', 'submit', async e => {
  e.preventDefault();
  const f = e.target, b = $('button.cheio:not([type=button]):not([data-a])', f), erro = $('.erro[role=alert]', f);
  if (!ENVIOS[f.id] || b.disabled) return;
  const rotulo = b.textContent;
  b.disabled = true; erro.textContent = '';
  try {
    await ENVIOS[f.id](Object.fromEntries(new FormData(f)), f.dataset.id, f);
    if (dlg.open) dlg.close();
    await carregar();
    if (f.id === 'f-ajustes') { const n = $('#f-ajustes button'); n.textContent = 'Ajustes salvos'; setTimeout(() => { n.textContent = rotulo; }, 2000); }
  } catch (err) { erro.textContent = err.message; erro.scrollIntoView({ block: 'nearest' }); b.disabled = false; }
});
ouvir('painel', 'click', async e => {
  const b = e.target.closest('button, a[data-a]');
  if (!b) return;
  if (b.dataset.aba) { est.aba = b.dataset.aba; return carregar(); }
  const { a, id, v } = b.dataset;
  if (!a) return;
  if (a === 'avisada') { api(`locacoes/${id}/avisada`, {}).then(() => { dlg.close(); carregar(); }, err => { $('.erro[role=alert]', dlg).textContent = err.message; }); return; } // o link abre o WhatsApp
  e.preventDefault(); // botões de ação dentro de formulários não enviam o formulário
  if (a === 'fechar') dlg.close();
  else if (a === 'limpar') prepararAssinatura($('.assinar', dlg)), delete $('.assinar', dlg).dataset.ok;
  else if (a === 'sair') { await api('sair', {}).catch(() => { }); est.d = null; est.aba = 'hoje'; telaEntrar(); }
  else if (a === 'entrar-demo') { await api('entrar', { senha: v }); carregar(); }
  else if (a === 'situacao') { try { await api(`pranchas/${id}/situacao`, { situacao: v }); dlg.close(); carregar(); } catch (err) { $('.erro[role=alert]', dlg).textContent = err.message; } }
  else janelas[a]?.(id);
});
ouvir('painel', 'change', async e => {
  const i = e.target;
  if (i.id === 'foto' && i.files[0]) {
    try { est.fotos.push(await reduzirFoto(i.files[0])); pintar($('#previas'), html`${est.fotos.map(s => html`<img src="${s}" alt="Foto tirada">`)}`); }
    catch { $('.erro[role=alert]', dlg).textContent = 'Não deu para ler essa foto. Tente outra.'; }
    i.value = '';
  } else if (i.id === 'mes' && i.value) { est.mes = i.value; carregar(); }
  else if (i.closest('#f-nova') && ['inicio', 'dias'].includes(i.name)) listarLivres();
  if (dlg.open) {
    atualizarCondicionais();
    if (i.name === 'estado') { // sugestões que fazem sentido para cada caso
      const c = $(`[name=caucao_status][value=${['mau_uso', 'nao_devolvida'].includes(i.value) ? 'retida' : 'liberada'}]`, dlg); if (c) c.checked = true;
      const m = $('[name=manutencao]', dlg); if (m) m.checked = i.value === 'mau_uso';
    }
  }
});
ouvir('painel', 'input', e => { if (e.target.id === 'filtro') { est.filtro = e.target.value; pintar($('#lista'), html`${listaLocacoes()}`); } });
// Outra pessoa pode ter mexido: atualiza ao voltar para a tela, se nada estiver sendo preenchido.
ouvir('painel', 'visibilitychange', () => { if (!document.hidden && est.d && !dlg.open && est.aba !== 'ajustes') carregar(); });
export const iniciar = carregar;
carregar();
