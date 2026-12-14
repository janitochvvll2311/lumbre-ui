// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/select';
import '../router-demo.js';
import type { LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="router">
      <h2>Router</h2>
      <router-demo></router-demo>
    </section>

    <section class="section" data-page="router">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="router-path" label="Route" value="/">
          <option value="/">Home</option>
          <option value="/projects">Projects</option>
          <option value="/projects/42">Project 42</option>
          <option value="/missing">Missing</option>
        </lm-select>
      </div>
      <p id="router-status" class="muted">Use the select to navigate the router demo.</p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const routerDemo = document.querySelector('router-demo');
  const routerPath = document.querySelector<LmSelect>('#router-path');
  const routerStatus = document.querySelector<HTMLElement>('#router-status');

  function keepPlaygroundRoute(): void {
    if (window.location.hash === '#/router') return;
    const target = `${window.location.pathname}${window.location.search}#/router`;
    window.history.replaceState(window.history.state, '', target);
  }

  routerDemo?.addEventListener('click', () => {
    window.setTimeout(keepPlaygroundRoute, 0);
  });

  routerPath?.addEventListener('lm-change', () => {
    const path = routerPath?.value || '/';
    const link = routerDemo?.shadowRoot?.querySelector<HTMLAnchorElement>(`a[href="${path}"]`);
    link?.click();
    if (routerStatus) routerStatus.textContent = `navigating to ${path}`;
  });
}
