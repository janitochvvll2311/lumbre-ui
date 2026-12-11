# @lumbre-ui/vue

Vue wrappers for Lumbre UI. Each wrapper is generated from the Custom Elements
Manifest with `bun run vue:generate`.

```vue
<script setup lang="ts">
import { Button, Dialog, Input } from '@lumbre-ui/vue';
</script>

<template>
  <Dialog label="Edit profile" :open="true">
    <Input label="Name" name="name" />
    <template #footer>
      <Button type="submit">Save</Button>
    </template>
  </Dialog>
</template>
```

The wrappers forward attributes and properties to the custom element and expose
custom events with Vue's kebab-case listener syntax, such as `@lm-change` and
`@lm-input`.

Per-component imports are also available:

```ts
import { Button } from '@lumbre-ui/vue/button';
```
