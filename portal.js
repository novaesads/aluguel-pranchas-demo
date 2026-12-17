import { html, $, pintar, api, somar, dia, reais, figura, ouvir } from './comum.js';
import { termos } from './termos.js';
import { cuidados } from './mensagens.js';

const TX = {
  pt: {
    loc: 'pt-BR', titulo: 'Sua prancha já está na beira do Matadeiro', sub: 'Escolha a prancha, reserve agora e pague quando retirar. Sem assinatura.',
    quando: 'Retirada', dias: 'Quantos dias', nivel: 'Seu nível', todos: 'Todos', n: { iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado' },
    tipos: { hibrida: 'Híbrida, rema fácil e gira bem', soft: 'Soft, a mais fácil para começar', fun: 'Funboard, estável e solta', long: 'Longboard, para ondas pequenas', fish: 'Fish, rápida em onda fraca', short: 'Shortboard, para manobras' },
    livres: n => n === 1 ? '1 prancha livre' : `${n} pranchas livres`, ate: (d, h) => `Devolução até ${d}, ${h}`, ocupada: 'Ocupada nessas datas', nenhuma: 'Nenhuma prancha desse nível. Veja todos os níveis.',
    nd: n => n === 1 ? '1 dia' : `${n} dias`, litros: 'litros', reservar: 'Reservar', total: 'Aluguel', caucao: 'Caução (devolvida)', valor: 'Valor da prancha', datas: 'Datas',
    nome: 'Nome completo', contato: 'WhatsApp com código do país', pais: 'País', lerTermos: 'Regras do aluguel', aceito: 'Li e aceito as regras do aluguel.', confirmar: 'Confirmar reserva',
    feito: 'Reserva confirmada', guarde: 'Guarde este código e mostre na retirada.', leve: 'Na retirada, leve:', itens: ['Documento com foto (só conferimos, não fica conosco)', 'Cartão de crédito ou dinheiro para o aluguel e a caução'], falar: 'Falar no WhatsApp', fechar: 'Fechar',
    passos: [['Reserve aqui', 'Você não paga nada agora. Se não aparecer no primeiro dia, a reserva cai sozinha.'], ['Retire na pousada', 'A gente fotografa a prancha com você, e você paga o aluguel e deixa a caução.'], ['Surfe e devolva', 'Voltou inteira, a caução é liberada. Desgaste normal não é cobrado.']],
    tenho: 'Já tenho reserva', codigo: 'Código da reserva', ver: 'Ver reserva', aberto: (a, b) => `Aberto das ${a} às ${b}`,
    status: { reservada: 'Reservada', na_rua: 'Com você', devolvida: 'Devolvida', cancelada: 'Cancelada', nao_apareceu: 'Expirada', perdida: 'Não devolvida' },
    nav: ['Alugar', 'Minha reserva', 'Como funciona', 'Área da equipe'],
    volta: 'Devolução até', zapVai: 'A confirmação também vai para o seu WhatsApp.', zap: n => `Ao reservar, você aceita receber a confirmação e as orientações da ${n} neste WhatsApp.`,
    erros: { telefone: 'Confira o WhatsApp e inclua o código do país, começando com +.', ocupada: 'Essa prancha acabou de ser reservada. Escolha outra ou mude as datas.', aceite: 'Marque que aceita as regras.', muitas: 'Você já tem 3 reservas abertas. Fale com a gente.', limite: 'Muitas tentativas. Espere um pouco.', nao_achou: 'Não achamos essa reserva. Confira o código.', geral: 'Não deu certo. Confira os dados e tente de novo.', conexao: 'Sem conexão. Tente de novo.' },
  },
  en: {
    loc: 'en-GB', titulo: 'Your board is already at Matadeiro beach', sub: 'Pick a board, book now and pay when you collect it. No membership.',
    quando: 'Pickup', dias: 'How many days', nivel: 'Your level', todos: 'All', n: { iniciante: 'Beginner', intermediario: 'Intermediate', avancado: 'Advanced' },
    tipos: { hibrida: 'Hybrid, easy to paddle and lively', soft: 'Soft top, easiest to learn on', fun: 'Funboard, stable and loose', long: 'Longboard, for small waves', fish: 'Fish, fast in weak waves', short: 'Shortboard, for turns' },
    livres: n => n === 1 ? '1 board available' : `${n} boards available`, ate: (d, h) => `Return by ${d}, ${h}`, ocupada: 'Taken on these dates', nenhuma: 'No boards for this level. Try all levels.',
    nd: n => n === 1 ? '1 day' : `${n} days`, litros: 'litres', reservar: 'Book', total: 'Rental', caucao: 'Deposit (refundable)', valor: 'Board value', datas: 'Dates',
    nome: 'Full name', contato: 'WhatsApp with country code', pais: 'Country', lerTermos: 'Rental rules', aceito: 'I have read and accept the rental rules.', confirmar: 'Confirm booking',
    feito: 'Booking confirmed', guarde: 'Keep this code and show it at pickup.', leve: 'Bring with you:', itens: ['Photo ID (we only check it, we never keep it)', 'Credit card or cash for the rental and the deposit'], falar: 'Chat on WhatsApp', fechar: 'Close',
    passos: [['Book here', 'You pay nothing now. If you do not show up on the first day, the booking is released.'], ['Collect at the guesthouse', 'We photograph the board with you, then you pay the rental and leave the deposit.'], ['Surf and return', 'Board comes back fine, deposit is released. Normal wear is never charged.']],
    tenho: 'I have a booking', codigo: 'Booking code', ver: 'View booking', aberto: (a, b) => `Open ${a} to ${b}`,
    status: { reservada: 'Booked', na_rua: 'With you', devolvida: 'Returned', cancelada: 'Cancelled', nao_apareceu: 'Expired', perdida: 'Not returned' },
    nav: ['Rent', 'My booking', 'How it works', 'Staff area'],
    volta: 'Return by', zapVai: 'We will also send the confirmation to your WhatsApp.', zap: n => `By booking, you agree to receive the confirmation and instructions from ${n} on this WhatsApp.`,
    erros: { telefone: 'Check your WhatsApp number and include the country code, starting with +.', ocupada: 'That board was just booked. Pick another or change the dates.', aceite: 'Please accept the rental rules.', muitas: 'You already have 3 open bookings. Please contact us.', limite: 'Too many attempts. Please wait a little.', nao_achou: 'We could not find that booking. Check the code.', geral: 'That did not work. Check your details and try again.', conexao: 'No connection. Try again.' },
  },
  es: {
    loc: 'es-AR', titulo: 'Tu tabla ya está en la playa de Matadeiro', sub: 'Elige la tabla, reserva ahora y paga al retirarla. Sin suscripción.',
    quando: 'Retiro', dias: 'Cuántos días', nivel: 'Tu nivel', todos: 'Todos', n: { iniciante: 'Principiante', intermediario: 'Intermedio', avancado: 'Avanzado' },
    tipos: { hibrida: 'Híbrida, fácil de remar y ágil', soft: 'Soft, la más fácil para empezar', fun: 'Funboard, estable y suelta', long: 'Longboard, para olas pequeñas', fish: 'Fish, rápida en olas flojas', short: 'Shortboard, para maniobras' },
    livres: n => n === 1 ? '1 tabla libre' : `${n} tablas libres`, ate: (d, h) => `Devolución hasta ${d}, ${h}`, ocupada: 'Ocupada en esas fechas', nenhuma: 'No hay tablas de ese nivel. Mira todos los niveles.',
    nd: n => n === 1 ? '1 día' : `${n} días`, litros: 'litros', reservar: 'Reservar', total: 'Alquiler', caucao: 'Depósito (se devuelve)', valor: 'Valor de la tabla', datas: 'Fechas',
    nome: 'Nombre completo', contato: 'WhatsApp con código de país', pais: 'País', lerTermos: 'Reglas del alquiler', aceito: 'Leí y acepto las reglas del alquiler.', confirmar: 'Confirmar reserva',
    feito: 'Reserva confirmada', guarde: 'Guarda este código y muéstralo al retirar.', leve: 'Al retirar, trae:', itens: ['Documento con foto (solo lo revisamos, no lo retenemos)', 'Tarjeta de crédito o efectivo para el alquiler y el depósito'], falar: 'Hablar por WhatsApp', fechar: 'Cerrar',
    passos: [['Reserva aquí', 'No pagas nada ahora. Si no apareces el primer día, la reserva se libera sola.'], ['Retira en la posada', 'Fotografiamos la tabla contigo, pagas el alquiler y dejas el depósito.'], ['Surfea y devuelve', 'Si vuelve bien, se libera el depósito. El desgaste normal no se cobra.']],
    tenho: 'Ya tengo reserva', codigo: 'Código de la reserva', ver: 'Ver reserva', aberto: (a, b) => `Abierto de ${a} a ${b}`,
    status: { reservada: 'Reservada', na_rua: 'Contigo', devolvida: 'Devuelta', cancelada: 'Cancelada', nao_apareceu: 'Vencida', perdida: 'No devuelta' },
    nav: ['Alquilar', 'Mi reserva', 'Cómo funciona', 'Área del equipo'],
    volta: 'Devolución hasta', zapVai: 'También enviaremos la confirmación a tu WhatsApp.', zap: n => `Al reservar, aceptas recibir la confirmación y las indicaciones de ${n} en este WhatsApp.`,
    erros: { telefone: 'Revisa el WhatsApp e incluye el código de país, empezando con +.', ocupada: 'Esa tabla acaba de reservarse. Elige otra o cambia las fechas.', aceite: 'Debes aceptar las reglas.', muitas: 'Ya tienes 3 reservas abiertas. Escríbenos.', limite: 'Demasiados intentos. Espera un poco.', nao_achou: 'No encontramos esa reserva. Revisa el código.', geral: 'No funcionó. Revisa los datos e intenta de nuevo.', conexao: 'Sin conexión. Intenta de nuevo.' },
  },
  ru: {
    loc: 'ru-RU', titulo: 'Ваша доска уже ждёт на пляже Матадейру', sub: 'Выберите доску, забронируйте сейчас и оплатите при получении. Без подписки.',
    quando: 'Получение', dias: 'Сколько дней', nivel: 'Ваш уровень', todos: 'Все', n: { iniciante: 'Начинающий', intermediario: 'Средний', avancado: 'Продвинутый' },
    tipos: { hibrida: 'Гибрид, легко грести и манёвренно', soft: 'Софтборд, проще всего для начала', fun: 'Фанборд, устойчивый и манёвренный', long: 'Лонгборд, для маленьких волн', fish: 'Фиш, быстрый на слабой волне', short: 'Шортборд, для манёвров' },
    livres: n => `Свободно досок: ${n}`, ate: (d, h) => `Вернуть до: ${d}, ${h}`, ocupada: 'Занята на эти даты', nenhuma: 'Нет досок этого уровня. Посмотрите все уровни.',
    nd: n => `${n} ${n === 1 ? 'день' : n < 5 ? 'дня' : 'дней'}`, litros: 'л', reservar: 'Забронировать', total: 'Аренда', caucao: 'Залог (возвращается)', valor: 'Стоимость доски', datas: 'Даты',
    nome: 'Имя и фамилия', contato: 'WhatsApp с кодом страны', pais: 'Страна', lerTermos: 'Правила аренды', aceito: 'Я прочитал(а) и принимаю правила аренды.', confirmar: 'Подтвердить бронь',
    feito: 'Бронь подтверждена', guarde: 'Сохраните код и покажите его при получении.', leve: 'Возьмите с собой:', itens: ['Документ с фото (только проверим, не забираем)', 'Кредитную карту или наличные для аренды и залога'], falar: 'Написать в WhatsApp', fechar: 'Закрыть',
    passos: [['Забронируйте здесь', 'Сейчас платить не нужно. Если вы не придёте в первый день, бронь снимется.'], ['Заберите в гостинице', 'Мы вместе сфотографируем доску, вы оплатите аренду и оставите залог.'], ['Катайтесь и верните', 'Доска в порядке, и залог возвращается. Обычный износ не оплачивается.']],
    tenho: 'У меня есть бронь', codigo: 'Код брони', ver: 'Показать бронь', aberto: (a, b) => `Открыто с ${a} до ${b}`,
    status: { reservada: 'Забронирована', na_rua: 'У вас', devolvida: 'Возвращена', cancelada: 'Отменена', nao_apareceu: 'Истекла', perdida: 'Не возвращена' },
    nav: ['Аренда', 'Моя бронь', 'Как это работает', 'Для персонала'],
    volta: 'Вернуть до', zapVai: 'Мы также отправим подтверждение в ваш WhatsApp.', zap: n => `Бронируя, вы соглашаетесь получить подтверждение и инструкции от ${n} в этот WhatsApp.`,
    erros: { telefone: 'Проверьте номер WhatsApp и укажите код страны, начиная с +.', ocupada: 'Эту доску только что забронировали. Выберите другую или измените даты.', aceite: 'Нужно принять правила аренды.', muitas: 'У вас уже 3 открытые брони. Напишите нам.', limite: 'Слишком много попыток. Подождите немного.', nao_achou: 'Бронь не найдена. Проверьте код.', geral: 'Не получилось. Проверьте данные и попробуйте снова.', conexao: 'Нет соединения. Попробуйте снова.' },
  },
};

const guardado = (() => { try { return localStorage.getItem('idioma'); } catch { return null; } })();
const nav = (navigator.language || 'pt').slice(0, 2);
const est = { idioma: TX[guardado] ? guardado : TX[nav] ? nav : 'en', inicio: '', dias: 1, nivel: '', d: null, pedido: 0 };
const t = () => TX[est.idioma];
const dlg = $('#dlg');
const msgErro = e => t().erros[e.chave] || t().erros.geral;

async function carregar() {
  const pedido = ++est.pedido;
  try {
    const d = await api(`portal?dias=${est.dias}${est.inicio ? '&inicio=' + est.inicio : ''}`);
    if (pedido !== est.pedido) return; // chegou uma busca mais nova
    est.d = d; est.inicio = d.inicio;
    desenhar();
  } catch (e) {
    if (pedido !== est.pedido) return;
    if (est.d) { est.inicio = est.d.inicio; est.dias = est.d.dias; desenhar(); }
    else pintar($('#app'), html`<main class="entrar"><p class="erro" role="alert">${msgErro(e)}</p></main>`);
  }
}

function desenhar() {
  const { config: c, pranchas, inicio, fim, dias, hoje } = est.d, x = t();
  document.documentElement.lang = x.loc;
  const foco = document.activeElement?.dataset?.f;
  const lista = pranchas.filter(p => !est.nivel || p.nivel === est.nivel).sort((a, b) => b.livre - a.livre);
  const menu = html`<a href="#busca" data-ir="busca">${x.nav[0]}</a><a href="#" data-consulta>${x.nav[1]}</a><a href="#como" data-ir="como">${x.nav[2]}</a><a href="/painel">${x.nav[3]}</a>`;
  const opc = (nome, valor, rotulo, atual) => html`<label><input type="radio" name="${nome}" value="${valor}" data-f="${nome}${valor}" ${valor === atual ? html`checked` : ''}><span>${rotulo}</span></label>`;
  pintar($('#app'), html`
    ${est.d.demo && html`<div class="demo">Demonstração: os preços são exemplos e nada é reservado de verdade</div>`}
    <header class="topo"><div class="miolo">
      <div class="topo-linha"><span class="marca">${c.nome}</span>
        <details class="menu"><summary>Menu</summary><nav>${menu}</nav></details><nav class="menu-largo">${menu}</nav>
        <div class="idiomas" role="group" aria-label="Idioma / Language">${Object.keys(TX).map(i => html`<button data-idioma="${i}" data-f="id${i}" aria-pressed="${i === est.idioma}">${i.toUpperCase()}</button>`)}</div></div>
      <h1>${x.titulo}</h1><p>${x.sub}</p></div></header>
    <main class="miolo">
      <form class="busca" id="busca">
        <label class="campo"><span>${x.quando}</span><input type="date" name="inicio" data-f="inicio" value="${inicio}" min="${hoje}" max="${somar(hoje, c.antecedencia)}" required></label>
        <fieldset class="opcoes"><legend>${x.dias}</legend>${Array.from({ length: c.max_dias }, (_, i) => opc('dias', i + 1, i + 1, dias))}</fieldset>
        <fieldset class="opcoes"><legend>${x.nivel}</legend>${opc('nivel', '', x.todos, est.nivel)}${Object.entries(x.n).map(([k, v]) => opc('nivel', k, v, est.nivel))}</fieldset>
      </form>
      <div class="rack-topo"><h2 aria-live="polite">${x.livres(lista.filter(p => p.livre).length)}</h2><p class="suave">${x.ate(dia(fim, x.loc), c.hora_fechamento)}</p></div>
      ${lista.length ? html`<ul class="rack">${lista.map(p => html`<li class="vaga"><button data-prancha="${p.id}" ${p.livre ? '' : html`disabled`}>
        <span class="pe">${figura(p, 2.5)}</span>
        <span class="info"><b>${p.nome}</b><span class="suave">${p.tamanho}${p.litros ? `, ${p.litros} ${x.litros}` : ''}</span><span class="suave">${x.n[p.nivel]}</span>
        ${p.livre ? html`<span class="preco">${reais(p.total, x.loc)}</span><span class="suave">${x.nd(dias)}</span>` : html`<span class="suave">${x.ocupada}</span>`}</span></button></li>`)}</ul>`
        : html`<p class="vazio">${x.nenhuma}</p>`}
      <section class="passos" id="como">${x.passos.map(([a, b]) => html`<div><h3>${a}</h3><p>${b}</p></div>`)}</section>
    </main>
    <footer class="rodape"><div class="miolo"><div><p>${c.local}</p><p>${x.aberto(c.hora_abertura, c.hora_fechamento)}</p></div>
      <div>${c.whatsapp && html`<a href="https://wa.me/${c.whatsapp}" target="_blank" rel="noopener">${x.falar}</a> &nbsp; `}<a href="#" data-consulta>${x.tenho}</a></div></div></footer>`);
  if (foco) $(`[data-f="${foco}"]`)?.focus();
}

const abrir = h => { pintar(dlg, h); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
const topoFolha = titulo => html`<div class="folha-topo"><h2 id="dlg-titulo">${titulo}</h2><button type="button" class="fechar" data-fechar aria-label="${t().fechar}">×</button></div>`;
const periodo = (a, b) => a === b ? dia(a, t().loc) : `${dia(a, t().loc)} – ${dia(b, t().loc)}`;

function abrirReserva(p) {
  const x = t(), { config: c, inicio, fim, dias } = est.d;
  abrir(html`<form class="folha" id="reserva" data-prancha-id="${p.id}">${topoFolha(`${p.nome} ${p.tamanho}`)}
    <p class="suave">${x.tipos[p.tipo]}</p>
    <div class="resumo">${figura(p, 1.6)}<dl>
      <div><dt>${x.datas}</dt><dd>${periodo(inicio, fim)}</dd></div><div><dt>${x.total}, ${x.nd(dias)}</dt><dd>${reais(p.total, x.loc)}</dd></div>
      <div><dt>${x.caucao}</dt><dd>${reais(p.caucao, x.loc)}</dd></div><div><dt>${x.valor}</dt><dd>${reais(p.valor, x.loc)}</dd></div></dl></div>
    <label class="campo"><span>${x.nome}</span><input name="nome" autocomplete="name" maxlength="100" required></label>
    <div class="duplo"><label class="campo"><span>${x.contato}</span><input name="contato" type="tel" autocomplete="tel" placeholder="+" maxlength="30" pattern="\\+?[0-9 \\(\\)\\-]{8,30}" required><small>${x.zap(c.nome)}</small></label>
    <label class="campo"><span>${x.pais}</span><input name="pais" autocomplete="country-name" maxlength="60" required></label></div>
    <div class="campo"><span>${x.lerTermos}</span><div class="termos" tabindex="0">${termos(est.idioma, c).map(([a, b]) => html`<div><h4>${a}</h4><p>${b}</p></div>`)}</div></div>
    <label class="marcar"><input type="checkbox" name="aceite" required><span>${x.aceito}</span></label>
    <p class="erro" role="alert"></p><button class="bt cheio">${x.confirmar}</button></form>`);
}

function mostrarReserva(r, nova) {
  const x = t(), c = est.d.config;
  abrir(html`<div class="folha">${topoFolha(nova ? x.feito : `${r.prancha} ${r.tamanho}`)}
    ${nova ? html`<p>${x.guarde}${est.d.zapAuto ? ' ' + x.zapVai : ''}</p>` : html`<p><span class="etq ok">${x.status[r.status]}</span></p>`}
    <div class="codigo">${r.codigo}</div>
    <div class="resumo">${figura(r, 1.3)}<dl><div><dt>${x.quando}</dt><dd>${dia(r.inicio, x.loc)}</dd></div><div><dt>${x.volta}</dt><dd>${dia(r.fim, x.loc)}, ${c.hora_fechamento}</dd></div><div><dt>${x.total}, ${x.nd(r.dias)}</dt><dd>${reais(r.total, x.loc)}</dd></div><div><dt>${x.caucao}</dt><dd>${reais(r.caucao, x.loc)}</dd></div></dl></div>
    ${r.status === 'reservada' && html`<div><b>${x.leve}</b><ul class="lista">${x.itens.map(i => html`<li>${i}</li>`)}</ul></div>`}
    ${['reservada', 'na_rua'].includes(r.status) && html`<div><b>${cuidados(est.idioma).titulo}:</b><ul class="lista">${cuidados(est.idioma).itens.map(i => html`<li>${i}</li>`)}</ul></div>`}
    <p class="suave">${c.local}. ${x.aberto(c.hora_abertura, c.hora_fechamento)}.</p>
    ${c.whatsapp && html`<a class="bt cheio" target="_blank" rel="noopener" href="https://wa.me/${c.whatsapp}?text=${encodeURIComponent(r.codigo)}">${x.falar}</a>`}</div>`);
}

const abrirConsulta = () => abrir(html`<form class="folha" id="consulta">${topoFolha(t().tenho)}<label class="campo"><span>${t().codigo}</span><input name="codigo" required maxlength="7" autocapitalize="characters" autocomplete="off"></label><p class="erro" role="alert"></p><button class="bt cheio">${t().ver}</button></form>`);

ouvir('portal', 'click', e => {
  const b = e.target.closest('button, a'), menu = $('.menu[open]');
  if (menu && (b || !menu.contains(e.target))) menu.open = false;
  if (e.target === dlg || b?.dataset.fechar !== undefined) return dlg.close();
  if (!b) return;
  if (b.dataset.ir) { e.preventDefault(); $('#' + b.dataset.ir).scrollIntoView({ behavior: 'smooth' }); }
  if (b.dataset.idioma) { est.idioma = b.dataset.idioma; try { localStorage.setItem('idioma', est.idioma); } catch { } desenhar(); }
  if (b.dataset.prancha) abrirReserva(est.d.pranchas.find(p => p.id === Number(b.dataset.prancha)));
  if (b.dataset.consulta !== undefined) { e.preventDefault(); abrirConsulta(); }
});
ouvir('portal', 'change', e => {
  if (!e.target.closest('#busca')) return;
  if (e.target.name === 'nivel') { est.nivel = e.target.value; return desenhar(); }
  if (e.target.name === 'dias') est.dias = Number(e.target.value);
  if (e.target.name === 'inicio') { if (!e.target.value) return; est.inicio = e.target.value; }
  carregar();
});
ouvir('portal', 'submit', async e => {
  e.preventDefault();
  const f = e.target, bt = $('button.cheio', f), erro = $('.erro', f);
  if (!bt) return;
  bt.disabled = true; erro.textContent = '';
  const v = Object.fromEntries(new FormData(f));
  try {
    if (f.id === 'reserva') {
      const { codigo } = await api('reservas', { ...v, aceite: v.aceite === 'on', prancha_id: Number(f.dataset.pranchaId), inicio: est.d.inicio, dias: est.d.dias, idioma: est.idioma });
      mostrarReserva(await api('reservas/' + codigo), true);
      carregar();
    } else mostrarReserva(await api('reservas/' + encodeURIComponent(v.codigo.trim())), false);
  } catch (err) { erro.textContent = msgErro(err); bt.disabled = false; if (err.chave === 'ocupada') carregar(); }
});
export const iniciar = carregar;
carregar();
