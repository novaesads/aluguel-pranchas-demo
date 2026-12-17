// Utilidades usadas pelo portal e pelo painel.
class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = v => v instanceof Html ? v.s : Array.isArray(v) ? v.map(esc).join('') : v == null || v === false ? ''
  : String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// html`...` escapa tudo o que é inserido, exceto outro html`...`.
export const html = (p, ...v) => new Html(p.reduce((a, s, i) => a + esc(v[i - 1]) + s));
export const $ = (s, el = document) => el.querySelector(s);
export const pintar = (el, h) => { el.innerHTML = h.toString(); };

// Na demonstração por link não há servidor: demo-online/api-local.js responde no lugar dele.
export const semServidor = () => Boolean(globalThis.apiLocal);
export const foto = arquivo => globalThis.fotosLocais?.[arquivo] || '/fotos/' + arquivo;
// Portal e painel são páginas separadas, mas na demonstração dividem a mesma: cada um só ouve a sua tela.
export const ouvir = (tela, evento, fn) => document.addEventListener(evento, e => { if ((document.body.dataset.tela || tela) === tela) fn(e); });

export async function api(caminho, dados) {
  if (semServidor()) return globalThis.apiLocal(caminho, dados);
  let r;
  try {
    r = await fetch('/api/' + caminho, dados === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
  } catch { throw Object.assign(new Error('Sem conexão com o sistema.'), { chave: 'conexao' }); }
  const j = await r.json().catch(() => ({ erro: 'Erro interno.' }));
  if (!r.ok) throw Object.assign(new Error(j.erro), { status: r.status, chave: j.chave });
  return j;
}

export const somar = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const diff = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
export const dia = (d, loc = 'pt-BR', o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat(loc, { ...o, timeZone: 'UTC' }).format(new Date(d + 'T00:00Z'));
export const reais = (v, loc = 'pt-BR') => new Intl.NumberFormat(loc, { style: 'currency', currency: 'BRL', minimumFractionDigits: Number.isInteger(v) ? 0 : 2 }).format(v);

// ---------- desenho da prancha em escala ----------
const LARGURA = { soft: 22.5, hibrida: 21, fun: 21.5, long: 23, fish: 21, short: 18.75 };
export const polegadas = t => { const [p, i] = String(t).split("'"); return Number(p) * 12 + Number(i || 0); };
export function desenho({ tipo, tamanho, cor }, escala = 2.1) {
  const L = polegadas(tamanho) * 10, W = (LARGURA[tipo] || 20) * 10, c = W / 2;
  const redondo = ['soft', 'fun', 'long', 'hibrida'].includes(tipo);
  const rabo = { soft: .27, hibrida: .24, fun: .18, long: .24, fish: .3, short: .21 }[tipo] * W;
  const lado = s => redondo
    ? `C ${c + s * .36 * W} 0 ${c + s * W / 2} ${.16 * L} ${c + s * W / 2} ${.46 * L} C ${c + s * W / 2} ${.76 * L} ${c + s * (rabo + .05 * W)} ${.93 * L} ${c + s * rabo} ${L}`
    : `C ${c + s * .2 * W} ${.05 * L} ${c + s * W / 2} ${.24 * L} ${c + s * W / 2} ${.5 * L} C ${c + s * W / 2} ${.78 * L} ${c + s * (rabo + .06 * W)} ${.93 * L} ${c + s * rabo} ${L}`;
  const fundo = tipo === 'fish' ? `L ${c} ${L - .09 * L}` : '';
  const forma = `M ${c} 0 ${lado(1)} ${fundo} L ${c - rabo} ${L} M ${c} 0 ${lado(-1)} ${fundo} L ${c} ${tipo === 'fish' ? L - .09 * L : L} L ${c} 0`;
  const contorno = `M ${c} 0 ${lado(1)} ${fundo} L ${c - rabo} ${L}`;
  const id = 'b' + Math.random().toString(36).slice(2, 9);
  return new Html(`<svg class="prancha" viewBox="-6 -6 ${W + 12} ${L + 12}" width="${(W + 12) / 10 * escala}" height="${(L + 12) / 10 * escala}" aria-hidden="true">
    <clipPath id="${id}"><path d="${forma}"/><path d="${contorno} L ${c} 0"/></clipPath>
    <g clip-path="url(#${id})"><rect width="${W}" height="${L}" fill="${esc(cor)}"/>
    <rect y="${L * .7}" width="${W}" height="${L * .035}" fill="#fff" opacity=".75"/><rect y="${L * .75}" width="${W}" height="${L * .012}" fill="#fff" opacity=".75"/>
    <rect x="${c - 1.5}" width="3" height="${L}" fill="#10231f" opacity=".35"/><rect x="${c}" width="${c}" height="${L}" fill="#10231f" opacity=".07"/></g></svg>`);
}

// Foto da prancha quando existe, desenho quando não. Nos dois casos a altura segue o tamanho real.
export const figura = (p, escala = 2.1) => p.foto ? html`<img class="prancha" src="${foto(p.foto)}" alt="" style="height:${Math.round(polegadas(p.tamanho) * escala)}px">` : desenho(p, escala);

// Reduz a foto da câmera antes de enviar.
export async function reduzirFoto(arquivo) {
  const img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
  const k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const cv = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', .75);
}
