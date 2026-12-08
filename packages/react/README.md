# @lumbre-ui/react

React wrappers for Lumbre UI. Each wrapper is generated from the Custom
Elements Manifest with `bun run react:generate`.

```tsx
import { Button, Input, Dialog } from '@lumbre-ui/react';

export function Form() {
  return (
    <Dialog label="Edit profile" open>
      <Input label="Name" name="name" />
      <Button slot="footer" type="submit">
        Save
      </Button>
    </Dialog>
  );
}
```

The wrappers accept the component properties and attributes. Custom events are
exposed with React-style props such as `onLmChange`, `onLmClose` and
`onLmOpen`.

Per-component imports are also available:

```ts
import { Button } from '@lumbre-ui/react/button';
```
