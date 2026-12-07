import { afterEach, describe, expect, it } from 'vitest';
import { LitElement } from 'lit';
import { defineElement } from './define-element.js';
import { LazyContentController } from './lazy-content.js';

class TestLazy extends LitElement {
  static properties = { active: { type: Boolean } };

  declare active: boolean;

  readonly lazyContent = new LazyContentController(this, {
    active: () => this.active,
  });

  constructor() {
    super();
    this.active = false;
  }
}

defineElement('test-lazy-content', TestLazy);

function createLazy(templateHtml = '<p class="heavy">Heavy</p>'): TestLazy {
  const host = document.createElement('test-lazy-content') as TestLazy;
  const template = document.createElement('template');
  template.innerHTML = templateHtml;
  host.append(template);
  document.body.append(host);
  return host;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('LazyContentController', () => {
  it('keeps template content inert until active', async () => {
    const host = createLazy();
    await host.updateComplete;

    expect(host.lazyContent.hydrated).toBe(false);
    expect(host.querySelector('.heavy')).toBeNull();
    expect(host.querySelector('template')).not.toBeNull();

    host.active = true;
    await host.updateComplete;

    expect(host.lazyContent.hydrated).toBe(true);
    expect(host.querySelector('.heavy')?.textContent).toBe('Heavy');
    expect(host.querySelector('template')).toBeNull();
  });

  it('does not clone twice and keeps the content mounted', async () => {
    const host = createLazy();
    host.active = true;
    await host.updateComplete;
    const content = host.querySelector('.heavy');

    host.active = false;
    await host.updateComplete;
    host.active = true;
    await host.updateComplete;

    expect(host.querySelectorAll('.heavy')).toHaveLength(1);
    expect(host.querySelector('.heavy')).toBe(content);
  });
});
