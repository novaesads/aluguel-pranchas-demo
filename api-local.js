// Demonstração por link: responde no lugar do servidor, só na memória de quem abriu.
// Segue as regras de servidor.js com dados inventados. Recarregar a página volta ao começo.
import { somar, diff } from './comum.js';
import { PRANCHAS } from './pranchas-demo.js';

const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
let papel = null, seq = 100;
const config = {
  nome: 'Quiver Matadeiro', local: 'Pousada Maré de Lua, Praia do Matadeiro, Florianópolis', whatsapp: '', hora_abertura: '08:00', hora_fechamento: '18:00',
  max_dias: 5, antecedencia: 60, descontos: { 2: 10, 3: 15, 4: 20, 5: 25 }, desconto_escola: 30, comissao_pousada: 15,
};
const pranchas = PRANCHAS.map(([codigo, nome, tipo, nivel, tamanho, litros, diaria, valor, caucao, cor, foto], i) => ({ id: i + 1, codigo, nome, tipo, nivel, tamanho, litros, diaria, valor, caucao, cor, foto, situacao: 'ativa' }));
const locacoes = [], pagamentos = [], manutencoes = [], repasses = {};
globalThis.fotosLocais = Object.fromEntries(pranchas.map(p => [p.foto, 'pranchas/' + p.foto]));

const falha = (msg, chave, status = 400) => { throw Object.assign(new Error(msg), { chave, status }); };
const exigir = (c, ...a) => c || falha(...a);
const porId = (lista, id) => lista.find(x => x.id === Number(id)) || falha('Não encontrado.', undefined, 404);
const preco = (diaria, dias, tarifa) => {
  const d = Math.max(0, ...Object.entries(config.descontos).filter(([n]) => Number(n) <= dias).map(([, v]) => Number(v)));
  return Math.round(diaria * dias * (1 - (tarifa === 'escola' ? Math.max(d, config.desconto_escola) : d) / 100));
};
const livre = (pid, ini, fim, ign) => !locacoes.some(l => l.prancha_id === pid && l.id !== ign && ['reservada', 'na_rua'].includes(l.status) && l.inicio <= fim && (l.status === 'na_rua' && l.fim < hoje() ? hoje() : l.fim) >= ini);
const novoCodigo = () => Array.from({ length: 7 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
const pagar = (l, tipo, metodo, valor, dia = hoje()) => {
  valor = Number(valor) || 0;
  if (valor > 0) pagamentos.push({ id: ++seq, locacao_id: l.id, tipo, metodo, valor, dia, comissao: tipo === 'dano' ? 0 : Math.round(valor * config.comissao_pousada) / 100 });
};
const guardar = dados => { const n = 'f' + ++seq; globalThis.fotosLocais[n] = dados; return n; };
const anexar = (l, momento, fotos = []) => { l.fotos = [l.fotos, ...fotos.map(f => `${momento}:${guardar(f)}`)].filter(Boolean).join(','); };
const conserto = (pid, descricao, lid = null) => { porId(pranchas, pid).situacao = 'manutencao'; manutencoes.unshift({ id: ++seq, prancha_id: pid, locacao_id: lid, descricao, aberta_em: hoje(), concluida_em: null, custo: null }); };
function criar(b, pid, origem) {
  const dias = Number(b.dias), p = porId(pranchas, pid), fim = somar(b.inicio, dias - 1);
  exigir(b.inicio >= hoje() && b.inicio <= somar(hoje(), config.antecedencia) && dias >= 1 && dias <= config.max_dias, 'Data inválida.');
  exigir(p.situacao === 'ativa' && livre(p.id, b.inicio, fim), 'Essa prancha não está livre nessas datas.', 'ocupada', 409);
  const tarifa = origem === 'balcao' && b.tarifa === 'escola' ? 'escola' : 'normal';
  const l = { id: ++seq, codigo: novoCodigo(), prancha_id: p.id, inicio: b.inicio, fim, dias, nome: b.nome.trim(), contato: b.contato, pais: b.pais || '', idioma: b.idioma || 'pt', tarifa, total: preco(p.diaria, dias, tarifa), caucao: p.caucao, valor_prancha: p.valor, status: 'reservada', origem, caucao_status: null, zap_status: null, fotos: '' };
  locacoes.push(l); return l;
}
function fone(v, idioma) {
  const s = v.trim(); let n = s.replace(/\D/g, '');
  if (!s.startsWith('+')) { if (n.startsWith('00')) n = n.slice(2); else if (idioma === 'pt' && /^0?[1-9]\d{9,10}$/.test(n)) n = '55' + n.replace(/^0/, ''); else exigir(/^55\d{10,11}$/.test(n), 'Confira o WhatsApp.', 'telefone'); }
  exigir(/^[1-9]\d{7,14}$/.test(n), 'Confira o WhatsApp.', 'telefone'); return '+' + n;
}

// ---------- exemplos ----------
const ex = (pid, ini, dias, nome, contato, pais, idioma, status, o = {}) => {
  const p = pranchas[pid - 1], inicio = somar(hoje(), ini), fora = status !== 'reservada', l = {
    id: ++seq, codigo: novoCodigo(), prancha_id: pid, inicio, fim: somar(inicio, dias - 1), dias, nome, contato, pais, idioma, tarifa: o.tarifa || 'normal', total: preco(p.diaria, dias, o.tarifa), caucao: p.caucao, valor_prancha: p.valor,
    status, origem: o.tarifa ? 'balcao' : 'site', documento: fora ? 'DEMO-0000' : null, caucao_tipo: fora ? 'cartao' : null, caucao_status: fora ? o.caucao || (status === 'na_rua' ? 'retida' : 'liberada') : null, estado_volta: o.estado, obs_volta: o.obs, zap_status: fora ? 'manual' : null, fotos: '' };
  locacoes.push(l); if (fora) pagar(l, 'aluguel', o.metodo || 'cartao', l.total, inicio); return l;
};
// Tudo já devolvido: na demonstração todas as pranchas começam livres.
ex(7, -4, 3, 'Cliente Exemplo A', '+7 000 000-00-00', 'Rússia', 'ru', 'devolvida', { estado: 'ok' });
ex(3, -6, 3, 'Cliente Exemplo B', '+49 000 0000000', 'Alemanha', 'en', 'devolvida', { estado: 'ok' });
ex(5, -8, 2, 'Cliente Exemplo C', '+54 0 00 0000 0000', 'Argentina', 'es', 'devolvida', { estado: 'desgaste', obs: 'Risco leve no fundo', metodo: 'dinheiro' });
ex(4, -10, 2, 'Cliente Exemplo D', '+1 000 000 0000', 'EUA', 'en', 'devolvida', { estado: 'ok' });
ex(2, -5, 4, 'Escolinha Exemplo', '+55 48 00000-0000', 'Brasil', 'pt', 'devolvida', { estado: 'ok', tarifa: 'escola', metodo: 'pix' });
conserto(6, 'Bico quebrado nas pedras do canto', ex(6, -5, 2, 'Cliente Exemplo E', '+33 0 00 00 00 00', 'França', 'en', 'devolvida', { estado: 'mau_uso', obs: 'Bico quebrado nas pedras do canto', caucao: 'retida' }).id);
Object.assign(manutencoes[0], { concluida_em: hoje(), custo: 180 }); pranchas[5].situacao = 'ativa';
const passado = somar(hoje().slice(0, 7) + '-01', -12); // um mês já fechado, para ver o repasse
for (const [pid, dias, nome, n] of [[1, 5, 'Cliente Exemplo F', 0], [4, 2, 'Cliente Exemplo G', 3]]) ex(pid, diff(somar(passado, n), hoje()), dias, nome, '+1 000 000 0000', 'EUA', 'en', 'devolvida', { estado: 'ok' });

// ---------- respostas ----------
function fechamento(mes) {
  const itens = locacoes.map(l => { const g = pagamentos.filter(x => x.locacao_id === l.id && x.tipo !== 'dano' && x.dia.startsWith(mes)); return { codigo: l.codigo, dias: l.dias, prancha: porId(pranchas, l.prancha_id).codigo, base: g.reduce((s, x) => s + x.valor, 0), parte: g.reduce((s, x) => s + x.comissao, 0) }; }).filter(x => x.base);
  return { itens, base: itens.reduce((s, x) => s + x.base, 0), total: Math.round(itens.reduce((s, x) => s + x.parte, 0) * 100) / 100, fechado: mes < hoje().slice(0, 7), repasse: repasses[mes] || null };
}
const GET = {
  portal(_, u) {
    const inicio = u.get('inicio') || hoje(), dias = Number(u.get('dias') || 1), fim = somar(inicio, dias - 1);
    exigir(inicio >= hoje() && inicio <= somar(hoje(), config.antecedencia), 'Data inválida.');
    return { config, hoje: hoje(), demo: true, inicio, dias, fim, pranchas: pranchas.filter(p => p.situacao === 'ativa').map(p => ({ ...p, livre: livre(p.id, inicio, fim), total: preco(p.diaria, dias) })) };
  },
  reservas([codigo]) {
    const l = locacoes.find(x => x.codigo === decodeURIComponent(codigo).toUpperCase()) || falha('Reserva não encontrada.', 'nao_achou', 404), p = porId(pranchas, l.prancha_id);
    return { ...l, prancha: p.nome, tamanho: p.tamanho, tipo: p.tipo, cor: p.cor, foto: p.foto };
  },
  painel() {
    exigir(papel, 'Entre.', undefined, 401);
    return { papel, demo: true, hoje: hoje(), config, pranchas: [...pranchas].sort((a, b) => a.codigo.localeCompare(b.codigo)), manutencoes, locacoes: locacoes.map(l => ({ ...l, pago: pagamentos.filter(g => g.locacao_id === l.id).reduce((s, g) => s + g.valor, 0) })).sort((a, b) => a.inicio.localeCompare(b.inicio) || a.id - b.id) };
  },
  caixa(_, u) {
    const mes = u.get('mes') || hoje().slice(0, 7), soma = f => pag.filter(f).reduce((s, x) => s + x.valor, 0), pousada = fechamento(mes);
    const pag = pagamentos.filter(g => g.dia.startsWith(mes)).map(g => { const l = porId(locacoes, g.locacao_id); return { ...g, nome: l.nome, codigo: l.codigo, prancha: porId(pranchas, l.prancha_id).codigo }; }).reverse();
    return {
      mes, pagamentos: pag, aluguel: soma(x => x.tipo !== 'dano'), danos: soma(x => x.tipo === 'dano'), consertos: manutencoes.filter(m => m.concluida_em?.startsWith(mes)).reduce((s, m) => s + m.custo, 0), comissao: pousada.total, pousada,
      porMetodo: Object.fromEntries(['cartao', 'dinheiro', 'pix'].map(m => [m, soma(x => x.metodo === m)])),
      porPrancha: pranchas.map(p => ({ codigo: p.codigo, nome: p.nome, total: soma(x => x.prancha === p.codigo && x.tipo !== 'dano') })).filter(x => x.total).sort((a, b) => b.total - a.total),
    };
  },
};
const ACOES = {
  retirada(l, b) { anexar(l, 'saida', b.fotos); pagar(l, 'aluguel', b.metodo, l.total); Object.assign(l, { status: 'na_rua', documento: b.documento, caucao_tipo: b.caucao_tipo, caucao_ref: b.caucao_ref, caucao_status: b.caucao_tipo === 'sem' ? null : 'retida', assinatura: guardar(b.assinatura) }); },
  devolucao(l, b) {
    const grave = ['mau_uso', 'nao_devolvida'].includes(b.estado);
    exigir(b.estado !== 'mau_uso' || b.fotos?.length, 'Para registrar mau uso, tire ao menos 1 foto do dano.');
    anexar(l, 'volta', b.fotos); pagar(l, 'atraso', b.metodo, b.valor_atraso); if (grave) pagar(l, 'dano', b.metodo, b.valor_dano);
    Object.assign(l, { status: b.estado === 'nao_devolvida' ? 'perdida' : 'devolvida', estado_volta: b.estado, obs_volta: b.obs, caucao_status: l.caucao_status && b.caucao_status });
    if (b.estado === 'nao_devolvida') porId(pranchas, l.prancha_id).situacao = 'fora'; else if (b.manutencao) conserto(l.prancha_id, b.obs || 'Revisar após devolução', l.id);
  },
  caucao(l, b) { pagar(l, 'dano', b.metodo, b.valor); l.caucao_status = Number(b.valor) > 0 ? 'usada' : 'liberada'; },
  estender(l, b) {
    const fim = somar(l.fim, b.dias); exigir(livre(l.prancha_id, l.inicio, fim, l.id), 'Já existe reserva para essa prancha nesses dias.');
    const total = Math.max(l.total, preco(porId(pranchas, l.prancha_id).diaria, l.dias + b.dias, l.tarifa)); pagar(l, 'extensao', b.metodo, total - l.total); Object.assign(l, { fim, dias: l.dias + b.dias, total });
  },
  trocar(l, b) { const p = porId(pranchas, b.prancha_id); Object.assign(l, { prancha_id: p.id, total: preco(p.diaria, l.dias, l.tarifa), caucao: p.caucao, valor_prancha: p.valor }); },
  cancelar(l) { l.status = 'cancelada'; },
  avisada(l) { l.zap_status = 'manual'; },
};
const POST = {
  entrar: (_, b) => { papel = b.senha; }, sair: () => { papel = null; },
  reservas: (_, b) => ({ codigo: criar({ ...b, contato: fone(b.contato, b.idioma) }, b.prancha_id, 'site').codigo }),
  locacoes([id, acao], b) { if (!id) return b.pranchas.forEach(p => criar(b, p, 'balcao')); ACOES[acao](porId(locacoes, id), b); },
  pranchas([id, acao], b) {
    if (acao === 'situacao') { exigir(!locacoes.some(l => l.prancha_id === Number(id) && l.status === 'na_rua'), 'A prancha está alugada agora.'); porId(pranchas, id).situacao = b.situacao; return; }
    if (acao === 'manutencao') return conserto(Number(id), b.descricao);
    const v = { codigo: b.codigo.toUpperCase(), nome: b.nome, tipo: b.tipo, nivel: b.nivel, tamanho: b.tamanho, litros: Number(b.litros) || null, diaria: Number(b.diaria), valor: Number(b.valor), caucao: Number(b.caucao), cor: b.cor, ...(b.foto && { foto: guardar(b.foto) }) };
    exigir(!pranchas.some(p => p.codigo === v.codigo && p.id !== b.id), 'Já existe uma prancha com esse código.');
    if (b.id) Object.assign(porId(pranchas, b.id), v); else pranchas.push({ id: ++seq, foto: null, situacao: 'ativa', ...v });
  },
  manutencoes([id], b) { const m = porId(manutencoes, id); Object.assign(m, { concluida_em: hoje(), custo: Number(b.custo) }); porId(pranchas, m.prancha_id).situacao = 'ativa'; },
  repasses(_, b) { repasses[b.mes] = { valor: fechamento(b.mes).total, pago_em: hoje() }; },
  config(_, b) { for (const k of Object.keys(config)) if (k in b) config[k] = typeof config[k] === 'number' ? Number(b[k]) : k === 'whatsapp' ? b[k].replace(/\D/g, '') : b[k]; },
};
globalThis.apiLocal = async (caminho, dados) => {
  const [rota, busca] = caminho.split('?'), [nome, ...resto] = rota.split('/');
  const r = dados === undefined ? GET[nome](resto, new URLSearchParams(busca)) : POST[nome](resto, structuredClone(dados));
  return structuredClone(r ?? {});
};
