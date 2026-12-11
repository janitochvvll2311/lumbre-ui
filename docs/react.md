# React

`@lumbre-ui/react` exposes generated React wrappers for every public Lumbre UI
custom element.

The wrappers are built on `@lit/react`: properties are set on the element,
children and `style`/`className` go through React, and custom events become
React-style event props.

## Installation

```bash
bun add @lumbre-ui/react @lumbre-ui/components react react-dom
```

Import the tokens once in your application:

```ts
import '@lumbre-ui/tokens/tokens.css';
```

## Usage

```tsx
import { Button, Dialog, Input } from '@lumbre-ui/react';

export function EditProfile({ open }: { open: boolean }) {
  return (
    <Dialog label="Edit profile" open={open}>
      <Input label="Name" name="name" />
      <Button slot="footer" type="submit">
        Save
      </Button>
    </Dialog>
  );
}
```

Per-component imports keep the bundle small:

```ts
import { Button } from '@lumbre-ui/react/button';
```

## Properties and attributes

- Component properties use camelCase, matching the web component API
  (`headingLevel`, `noHeader`, `matchAnchorWidth`).
- Plain HTML attributes still work and are forwarded by React.
- Boolean properties accept `true`/`false`; the wrapper sets the element
  property instead of relying on attribute presence.
- `className`, `style`, `children` and `ref` keep their React behavior.

## Events

Custom events are available with an `onLm*` prop:

| Web component event | React prop        |
| ------------------- | ----------------- |
| `lm-change`         | `onLmChange`      |
| `lm-input`          | `onLmInput`       |
| `lm-open`           | `onLmOpen`        |
| `lm-close`          | `onLmClose`       |
| `lm-before-close`   | `onLmBeforeClose` |
| `lm-move`           | `onLmMove`        |
| `lm-resize`         | `onLmResize`      |

```tsx
<Input label="Name" onLmInput={(event) => console.log(event.detail)} />
```

The event is the native `CustomEvent`, including its `detail`.

## Refs

Use a React ref to call imperative methods:

```tsx
import { useRef, type ComponentRef } from 'react';

const dialog = useRef<ComponentRef<typeof Dialog>>(null);

<Dialog ref={dialog} label="Confirm">
  ...
</Dialog>;

dialog.current?.show();
```

## Generation

The wrappers live in `packages/react/src/` and are generated from the Custom
Elements Manifest:

```bash
bun run react:generate
bun run check:react
```

Do not edit the generated files by hand. When a component is added, run the
generator and commit the new wrapper plus the updated index.

## SSR

The wrappers render the custom element tag and its children on the server.
Element properties configured through React (such as `heading` or `open`) are
applied on the client after hydration. For server markup that must include a
property value, render the corresponding attribute in your framework or use the
custom element directly.

## Related

- [Core](./core.md)
- [Vue](./vue.md)
- [SSR](./ssr.md)
- [API guidelines](./api-guidelines.md)
