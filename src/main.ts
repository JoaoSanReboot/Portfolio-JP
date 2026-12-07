import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

/**
 * Recarregar a página (F5) recomeça do início: na página principal, com todas as animações de novo. Sem isso, o
 * navegador devolveria a rolagem de antes ou pularia para a âncora do endereço (#quem-sou...). O modo manual vale
 * sempre, porque o navegador decide se devolve a rolagem pelo que a página já tinha marcado antes do F5. Roda
 * antes do Angular, para nenhuma seção nascer fora do topo.
 */
function startAtTopOnReload(): void {
  history.scrollRestoration = 'manual';

  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (navigation?.type !== 'reload') return;

  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  window.scrollTo(0, 0);
}

startAtTopOnReload();
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
