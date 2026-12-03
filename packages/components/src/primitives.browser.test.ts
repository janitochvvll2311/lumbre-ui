import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '@lumbre-ui/tokens/tokens.css';
import './icon/index.js';
import './spinner/index.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('primitives in the browser', () => {
  it('has no axe violations for labelled icons and spinners', async () => {
    const main = document.createElement('main');
    const icon = document.createElement('lm-icon');
    icon.setAttribute('name', 'check');
    icon.setAttribute('label', 'Saved');
    const spinner = document.createElement('lm-spinner');
    spinner.setAttribute('label', 'Saving');
    main.append(icon, spinner);
    document.body.append(main);

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
