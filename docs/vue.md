# Vue

`@lumbre-ui/vue` exposes generated Vue wrappers for every public Lumbre UI
custom element.

The wrappers are thin facades over the custom elements. Vue passes attributes
and properties to the element, named slots are assigned to the native slots,
and custom events use Vue's kebab-case listener syntax.

## Installation

```bash
bun add @lumbre-ui/vue @lumbre-ui/components vue
```

Import the tokens once in your application:

```ts
import '@lumbre-ui/tokens/tokens.css';
```

## Usage

```vue
<script setup lang="ts">
import { Button, Dialog, Input } from '@lumbre-ui/vue';

const open = true;
</script>

<template>
  <Dialog label="Edit profile" :open="open">
    <Input label="Name" name="name" />
    <template #footer>
      <Button type="submit">Save</Button>
    </template>
  </Dialog>
</template>
```

Per-component imports keep the bundle small:

```ts
import { Button } from '@lumbre-ui/vue/button';
```

## Properties and attributes

- Use camelCase for element properties (`headingLevel`, `noHeader`,
  `matchAnchorWidth`). Vue sets them as DOM properties when the element defines
  them.
- Ordinary attributes keep their kebab-case form.
- Object and array properties (`columns`, `rows`, `items`, `presets`) are passed
  as properties, not serialized into attributes.
- `class` and `style` keep their Vue behavior and are forwarded to the custom
  element.
- `slot` keeps its native meaning inside a custom element.

## Events

Listen to custom events with their kebab-case names:

```vue
<Input label="Name" @lm-input="value = $event.detail.value" />
```

| Web component event | Vue listener       |
| ------------------- | ------------------ |
| `lm-change`         | `@lm-change`       |
| `lm-input`          | `@lm-input`        |
| `lm-open`           | `@lm-open`         |
| `lm-close`          | `@lm-close`        |
| `lm-before-close`   | `@lm-before-close` |
| `lm-move`           | `@lm-move`         |
| `lm-resize`         | `@lm-resize`       |

The handler receives the native `CustomEvent`, including its `detail`.

## Slots

Use Vue slot syntax. Default content goes in the element body; named slots use
`<template #name>`:

```vue
<Dialog label="Confirm">
  <p>This action cannot be undone.</p>
  <template #footer>
    <Button>Cancel</Button>
    <Button tone="danger">Delete</Button>
  </template>
</Dialog>
```

The wrappers use `assignSlotNodes` from `@lit-labs/vue-utils`, which moves each
Vue slot onto the corresponding native slot. Text and component content is
wrapped in a `display: contents` span so it distributes correctly.

## Refs

A `ref` points to the Vue wrapper component. Read the custom element through
`$el` when you need imperative methods or element properties:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Dialog } from '@lumbre-ui/vue';

const dialog = ref<InstanceType<typeof Dialog> | null>(null);

function openDialog() {
  (dialog.value?.$el as HTMLElement & { show(): void }).show();
}
</script>

<template>
  <Dialog ref="dialog" label="Edit profile">...</Dialog>
</template>
```

## Generation

The wrappers live in `packages/vue/src/` and are generated from the Custom
Elements Manifest:

```bash
bun run vue:generate
bun run check:vue
```

Do not edit the generated files by hand. When a component is added, run the
generator and commit the new wrapper plus the updated index.

## SSR

The wrappers render the custom element tag and its children on the server.
Properties configured through Vue (such as `heading` or `open`) are applied on
the client after hydration. For server markup that must include a property
value, render the corresponding attribute in your framework or use the custom
element directly.

## Related

- [Core](./core.md)
- [React](./react.md)
- [SSR](./ssr.md)
- [API guidelines](./api-guidelines.md)
