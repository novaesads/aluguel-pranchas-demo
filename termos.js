// Termos do aluguel nos quatro idiomas. Usado pelo portal, pelo painel e pelo
// servidor (que guarda uma cópia do texto exato que o cliente assinou).
export const VERSAO_TERMOS = '2026-12-rascunho-1';

const T = {
  pt: c => [
    ['Aluguel', `Você aluga a prancha indicada na reserva, pelas datas combinadas. A devolução é no mesmo local, até as ${c.hora_fechamento} do último dia. O prazo máximo é de ${c.max_dias} dias.`],
    ['Pagamento', 'O aluguel é pago na retirada, em reais.'],
    ['Caução', 'Na retirada fica uma garantia, no valor informado na reserva. Ela é liberada depois da vistoria de devolução, se não houver nada a cobrar. Se for bloqueio no cartão, seu banco pode levar alguns dias para mostrar a liberação.'],
    ['Vistoria', 'A prancha é fotografada na saída e na volta, na sua presença. Aponte qualquer defeito antes de sair: o que já existia não será cobrado.'],
    ['Danos', 'Desgaste normal e defeito da prancha não são cobrados. Dano por mau uso é cobrado pelo custo real do conserto, com fotos e orçamento apresentados a você. Exemplos: bater em pedra, arrastar no chão, deixar no sol forte ou em carro fechado, transportar sem proteção, emprestar a outra pessoa. Se não houver conserto, cobra-se o valor atual da prancha, limitado ao valor informado na reserva.'],
    ['Atraso', 'Cada dia de atraso custa uma diária cheia da prancha. Se algo acontecer, avise: dá para estender se a prancha estiver livre.'],
    ['Perda ou roubo', 'Se a prancha não for devolvida, cobra-se o valor atual dela, limitado ao valor informado na reserva. Roubo ou força maior, comprovados (por exemplo, com boletim de ocorrência), são analisados caso a caso e não geram cobrança automática.'],
    ['Segurança', 'Surfar envolve risco. Você declara que sabe nadar, vai usar o leash e respeitar as condições do mar. Menores de 18 anos só alugam com o responsável presente. Isso não afasta nossa responsabilidade por defeito no equipamento.'],
    ['Cancelamento', 'Cancelar antes da retirada é grátis. Quem não aparece no primeiro dia perde a reserva, sem cobrança.'],
    ['Seus dados', 'Usamos nome, contato, documento, assinatura e fotos da prancha somente para este contrato e para obrigações legais. Você pode pedir acesso ou exclusão. Não retemos seu documento.'],
    ['Lei aplicável', 'Vale a lei brasileira, incluindo o Código de Defesa do Consumidor.'],
  ],
  en: c => [
    ['Rental', `You are renting the board shown in your booking for the agreed dates. Return it to the same place by ${c.hora_fechamento} on the last day. The maximum rental is ${c.max_dias} days.`],
    ['Payment', 'The rental is paid at pickup, in Brazilian reais.'],
    ['Deposit', 'A security deposit, in the amount shown in your booking, is taken at pickup. It is released after the return inspection if nothing is owed. If it is a hold on your card, your bank may take a few days to show the release.'],
    ['Inspection', 'The board is photographed with you at pickup and at return. Point out any defect before you leave: you will not be charged for anything that was already there.'],
    ['Damage', 'Normal wear and board defects are not charged. Damage from misuse is charged at the actual repair cost, with photos and a quote shown to you. Examples: hitting rocks, dragging it on the ground, leaving it in strong sun or a closed car, carrying it unprotected, lending it to someone else. If it cannot be repaired, you pay the board’s current value, up to the value shown in your booking.'],
    ['Late return', 'Each late day costs one full daily rate. If something comes up, tell us: you can extend if the board is free.'],
    ['Loss or theft', 'If the board is not returned, you pay its current value, up to the value shown in your booking. Proven robbery or force majeure (for example, with a police report) is reviewed case by case and is not charged automatically.'],
    ['Safety', 'Surfing involves risk. You confirm that you can swim, will wear the leash and will respect sea conditions. Under-18s may rent only with a parent or guardian present. This does not remove our responsibility for faulty equipment.'],
    ['Cancellation', 'Cancelling before pickup is free. If you do not show up on the first day the booking is released, at no charge.'],
    ['Your data', 'We use your name, contact, ID number, signature and board photos only for this contract and for legal obligations. You may ask for access or deletion. We never keep your ID document.'],
    ['Governing law', 'Brazilian law applies, including the Consumer Protection Code.'],
  ],
  es: c => [
    ['Alquiler', `Alquilas la tabla indicada en la reserva por las fechas acordadas. Se devuelve en el mismo lugar, hasta las ${c.hora_fechamento} del último día. El plazo máximo es de ${c.max_dias} días.`],
    ['Pago', 'El alquiler se paga al retirar la tabla, en reales.'],
    ['Depósito', 'Al retirar queda una garantía por el valor indicado en la reserva. Se libera después de la revisión de devolución si no hay nada que cobrar. Si es una retención en la tarjeta, tu banco puede tardar unos días en mostrar la liberación.'],
    ['Revisión', 'La tabla se fotografía contigo al salir y al volver. Señala cualquier defecto antes de irte: lo que ya existía no se cobra.'],
    ['Daños', 'El desgaste normal y los defectos de la tabla no se cobran. El daño por mal uso se cobra al costo real de la reparación, con fotos y presupuesto. Ejemplos: golpear rocas, arrastrarla, dejarla al sol fuerte o en un auto cerrado, transportarla sin protección, prestarla. Si no tiene arreglo, se cobra el valor actual de la tabla, hasta el valor indicado en la reserva.'],
    ['Atraso', 'Cada día de atraso cuesta una tarifa diaria completa. Si pasa algo, avísanos: puedes extender si la tabla está libre.'],
    ['Pérdida o robo', 'Si la tabla no se devuelve, se cobra su valor actual, hasta el valor indicado en la reserva. El robo o la fuerza mayor comprobados (por ejemplo, con denuncia policial) se analizan caso por caso y no se cobran automáticamente.'],
    ['Seguridad', 'Surfear implica riesgos. Declaras que sabes nadar, que usarás el leash y que respetarás el mar. Los menores de 18 años solo alquilan con su responsable presente. Esto no elimina nuestra responsabilidad por equipos defectuosos.'],
    ['Cancelación', 'Cancelar antes de retirar es gratis. Si no apareces el primer día, la reserva se libera sin costo.'],
    ['Tus datos', 'Usamos nombre, contacto, documento, firma y fotos de la tabla solo para este contrato y obligaciones legales. Puedes pedir acceso o eliminación. No retenemos tu documento.'],
    ['Ley aplicable', 'Se aplica la ley brasileña, incluido el Código de Defensa del Consumidor.'],
  ],
  ru: c => [
    ['Аренда', `Вы арендуете указанную в брони доску на согласованные даты. Верните её в то же место до ${c.hora_fechamento} последнего дня. Максимальный срок аренды (дней): ${c.max_dias}.`],
    ['Оплата', 'Аренда оплачивается при получении, в бразильских реалах.'],
    ['Залог', 'При получении берётся залог в размере, указанном в брони. Он возвращается после осмотра доски, если нет задолженности. Если это блокировка на карте, банк может показать снятие блокировки через несколько дней.'],
    ['Осмотр', 'Доску фотографируют при вас при выдаче и возврате. Сообщите о любых дефектах до ухода: за уже имевшиеся повреждения платить не нужно.'],
    ['Повреждения', 'Обычный износ и дефекты доски не оплачиваются. Повреждение из-за неправильного использования оплачивается по фактической стоимости ремонта, с фото и сметой. Примеры: удар о камни, волочение по земле, хранение на сильном солнце или в закрытой машине, перевозка без защиты, передача другому человеку. Если ремонт невозможен, оплачивается текущая стоимость доски, но не выше указанной в брони.'],
    ['Опоздание', 'Каждый день просрочки стоит полную дневную ставку. Если что-то случилось, сообщите нам: аренду можно продлить, если доска свободна.'],
    ['Потеря или кража', 'Если доска не возвращена, оплачивается её текущая стоимость, но не выше указанной в брони. Подтверждённое ограбление или форс-мажор (например, заявление в полицию) рассматриваются отдельно, без автоматического списания.'],
    ['Безопасность', 'Сёрфинг связан с риском. Вы подтверждаете, что умеете плавать, будете использовать лиш и учитывать состояние моря. Лица до 18 лет арендуют только в присутствии родителя или опекуна. Это не снимает с нас ответственность за неисправное оборудование.'],
    ['Отмена', 'Отмена до получения бесплатна. Если вы не пришли в первый день, бронь снимается без оплаты.'],
    ['Ваши данные', 'Имя, контакт, номер документа, подпись и фото доски используются только для этого договора и требований закона. Вы можете запросить доступ или удаление. Ваш документ мы не удерживаем.'],
    ['Применимое право', 'Применяется право Бразилии, включая Кодекс защиты прав потребителей.'],
  ],
};

export const termos = (idioma, config) => (T[idioma] || T.pt)(config);
