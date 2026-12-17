// Mensagem de confirmação enviada ao cliente no WhatsApp, nos quatro idiomas.
// O mesmo texto serve para o envio com um toque (painel) e para o modelo aprovado na Meta
// (envio automático). Se mudar algo aqui, rode `npm run modelos` e atualize o modelo na Meta.
const T = {
  pt: {
    loc: 'pt-BR', meta: 'pt_BR', de: (d, h, l) => `${d}, das ${h} às ${l}`, ate: (d, h) => `${d}, até as ${h}`,
    cuidados: ['Use o leash e fique longe das pedras.', 'Não arraste a prancha na areia nem no chão.', 'Não deixe no sol forte nem em carro fechado.', 'Não empreste para outra pessoa.', 'Se bater ou quebrar, pare de usar e avise a gente.'],
    titulo: 'Cuidados com a prancha',
    corpo: v => `Oi, ${v.nome}! Sua reserva na ${v.negocio} está confirmada.

Código: ${v.codigo}
Prancha: ${v.prancha}
Retirada: ${v.retirada}
Devolução: ${v.devolucao}
Aluguel: ${v.total}, sinal já pago: ${v.sinal}
Falta pagar na retirada: ${v.resta}
Caução: ${v.caucao} (liberada na devolução, se não houver nada a cobrar)
Local: ${v.local}

Leve um documento com foto e cartão ou dinheiro. Se for atrasar, avise: depois do horário a prancha é liberada e o sinal não volta.`,
    duvidas: f => `Dúvidas? Chame no WhatsApp ${f} a qualquer momento.`,
    fim: 'Desgaste normal não é cobrado. Dano por mau uso é cobrado pelo custo do conserto. Boas ondas!',
  },
  en: {
    loc: 'en-GB', meta: 'en', de: (d, h, l) => `${d}, from ${h} to ${l}`, ate: (d, h) => `${d}, by ${h}`,
    cuidados: ['Wear the leash and stay clear of the rocks.', 'Do not drag the board on sand or ground.', 'Do not leave it in strong sun or in a closed car.', 'Do not lend it to anyone else.', 'If it gets hit or breaks, stop using it and tell us.'],
    titulo: 'Looking after the board',
    corpo: v => `Hi ${v.nome}! Your booking with ${v.negocio} is confirmed.

Code: ${v.codigo}
Board: ${v.prancha}
Pickup: ${v.retirada}
Return: ${v.devolucao}
Rental: ${v.total}, already paid: ${v.sinal}
To pay at pickup: ${v.resta}
Deposit: ${v.caucao} (released on return if nothing is owed)
Place: ${v.local}

Bring a photo ID and a card or cash. Running late? Tell us: after that time the board is released and the advance payment is not refunded.`,
    duvidas: f => `Questions? Message us on WhatsApp ${f} at any time.`,
    fim: 'Normal wear is never charged. Damage from misuse is charged at the repair cost. Enjoy the waves!',
  },
  es: {
    loc: 'es-AR', meta: 'es', de: (d, h, l) => `${d}, de ${h} a ${l}`, ate: (d, h) => `${d}, hasta las ${h}`,
    cuidados: ['Usa el leash y mantente lejos de las rocas.', 'No arrastres la tabla por la arena ni por el suelo.', 'No la dejes al sol fuerte ni en un auto cerrado.', 'No se la prestes a otra persona.', 'Si se golpea o se rompe, deja de usarla y avísanos.'],
    titulo: 'Cuidados de la tabla',
    corpo: v => `¡Hola, ${v.nome}! Tu reserva en ${v.negocio} está confirmada.

Código: ${v.codigo}
Tabla: ${v.prancha}
Retiro: ${v.retirada}
Devolución: ${v.devolucao}
Alquiler: ${v.total}, seña ya pagada: ${v.sinal}
Falta pagar al retirar: ${v.resta}
Depósito: ${v.caucao} (se libera al devolver, si no hay nada que cobrar)
Lugar: ${v.local}

Trae un documento con foto y tarjeta o efectivo. Si te atrasas, avísanos: después de esa hora la tabla se libera y la seña no se devuelve.`,
    duvidas: f => `¿Dudas? Escríbenos por WhatsApp al ${f} en cualquier momento.`,
    fim: 'El desgaste normal no se cobra. El daño por mal uso se cobra al costo de la reparación. ¡Buenas olas!',
  },
  ru: {
    loc: 'ru-RU', meta: 'ru', de: (d, h, l) => `${d}, с ${h} до ${l}`, ate: (d, h) => `${d}, до ${h}`,
    cuidados: ['Пользуйтесь лишем и держитесь подальше от камней.', 'Не волочите доску по песку и земле.', 'Не оставляйте её на сильном солнце и в закрытой машине.', 'Не передавайте её другим людям.', 'Если доска ударилась или сломалась, прекратите кататься и сообщите нам.'],
    titulo: 'Как беречь доску',
    corpo: v => `Здравствуйте, ${v.nome}! Ваша бронь в ${v.negocio} подтверждена.

Код: ${v.codigo}
Доска: ${v.prancha}
Получение: ${v.retirada}
Возврат: ${v.devolucao}
Аренда: ${v.total}, уже оплачено: ${v.sinal}
Доплата при получении: ${v.resta}
Залог: ${v.caucao} (возвращается после сдачи доски, если нет задолженности)
Место: ${v.local}

Возьмите документ с фото и карту или наличные. Если опаздываете, напишите: после этого времени доска освобождается, а предоплата не возвращается.`,
    duvidas: f => `Есть вопросы? Пишите нам в WhatsApp ${f} в любое время.`,
    fim: 'Обычный износ не оплачивается. Повреждение из-за неправильного использования оплачивается по стоимости ремонта. Хороших волн!',
  },
};
export const IDIOMAS_MSG = Object.keys(T);
export const codigoMeta = idioma => (T[idioma] || T.pt).meta;
export const cuidados = idioma => { const x = T[idioma] || T.pt; return { titulo: x.titulo, itens: x.cuidados }; };

const montar = (x, v) => [x.corpo(v), v.fone && x.duvidas(v.fone), `${x.titulo}:\n${x.cuidados.map(i => '- ' + i).join('\n')}`, x.fim].filter(Boolean).join('\n\n');

// Ordem das variáveis {{1}}, {{2}}... no modelo da Meta.
export const CAMPOS = ['nome', 'negocio', 'codigo', 'prancha', 'retirada', 'devolucao', 'total', 'sinal', 'resta', 'caucao', 'local', 'fone'];
// l: locação; p: prancha ({nome, tamanho}); c: configuração.
export function valores(l, p, c) {
  const x = T[l.idioma] || T.pt;
  const dia = d => new Intl.DateTimeFormat(x.loc, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(d + 'T00:00Z'));
  const reais = v => new Intl.NumberFormat(x.loc, { style: 'currency', currency: 'BRL', minimumFractionDigits: Number.isInteger(v) ? 0 : 2 }).format(v);
  const v = {
    // Só o primeiro nome e só letras: o campo é livre e a mensagem sai em nome do negócio.
    nome: (l.nome.trim().split(/\s+/)[0].match(/[\p{L}\p{M}'’-]+/u)?.[0] || '').slice(0, 30) || 'surfer',
    negocio: c.nome, codigo: l.codigo, prancha: `${p.nome} ${p.tamanho}`, retirada: x.de(dia(l.inicio), c.hora_abertura, l.limite || c.hora_fechamento), devolucao: x.ate(dia(l.fim), c.hora_fechamento),
    total: reais(l.total), sinal: reais(l.pago || 0), resta: reais(Math.max(0, l.total - (l.pago || 0))), caucao: reais(l.caucao), local: c.local, fone: c.whatsapp ? '+' + c.whatsapp : '',
  };
  return Object.fromEntries(Object.entries(v).map(([k, s]) => [k, s.replace(/\s+/g, ' ').trim()]));
}
export const mensagem = (l, p, c) => montar(T[l.idioma] || T.pt, valores(l, p, c));
export const modelo = idioma => montar(T[idioma], Object.fromEntries(CAMPOS.map((k, i) => [k, `{{${i + 1}}}`])));
