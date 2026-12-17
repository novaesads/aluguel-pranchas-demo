// Alterna entre o site do cliente e a área da equipe na mesma página.
const modulos = {};
async function mostrar() {
  const tela = location.hash === '#equipe' ? 'painel' : 'portal';
  if (document.body.dataset.tela === tela) return;
  document.body.dataset.tela = tela;
  document.getElementById('dlg').close();
  scrollTo(0, 0);
  if (modulos[tela]) modulos[tela].iniciar(); else modulos[tela] = await import(`./${tela}.js?v=aa797df7`);
}
document.addEventListener('click', e => {
  const destino = e.target.closest('a')?.getAttribute('href');
  if (destino !== '/' && destino !== '/painel') return;
  e.preventDefault(); e.stopPropagation();
  location.hash = destino === '/' ? 'cliente' : 'equipe';
  mostrar();
}, true);
addEventListener('hashchange', mostrar);
mostrar();
