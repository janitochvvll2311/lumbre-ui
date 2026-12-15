# Form

Status: **experimental**.

`<lm-form>` keeps a native `<form>` in its light DOM so `LumbreFormControl`
elements and native controls participate in native submission, validation,
reset and form state restoration.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/form';
import '@lumbre-ui/components/input';
```

## Examples

```html
<lm-form action="/save" method="post">
  <lm-input label="Name" name="name" required></lm-input>
  <lm-input label="Email" name="email" type="email"></lm-input>
  <lm-button type="submit">Save</lm-button>
</lm-form>
```

Nested native form (used as-is):

```html
<lm-form>
  <form action="/save">
    <lm-input label="Name" name="name"></lm-input>
  </form>
</lm-form>
```

```ts
const form = document.querySelector('lm-form');
form.reportValidity();
form.reset();
```

## API

### Attributes and properties

| Attribute    | Property     | Type      | Default | Description             |
| ------------ | ------------ | --------- | ------- | ----------------------- |
| `action`     | `action`     | `string`  | `""`    | Submission URL          |
| `method`     | `method`     | `string`  | `""`    | HTTP method             |
| `novalidate` | `noValidate` | `boolean` | `false` | Skips native validation |

### Methods

| Method             | Description                           |
| ------------------ | ------------------------------------- |
| `form`             | Managed native form element           |
| `submit()`         | Submits through native validation     |
| `reset()`          | Resets all controls                   |
| `checkValidity()`  | Runs validation without reporting     |
| `reportValidity()` | Runs validation and reports the error |

### Events

Native `submit` and `reset` events bubble from the managed form to `lm-form`, so
applications can listen to them directly.

## Behavior

- On connection, existing children are moved into a native `<form>`.
- If a `<form>` child already exists, it is reused.
- Direct children added later are adopted into the form.
- Attributes are forwarded to the native form.
- The component does not intercept submit or reset; native semantics remain.

## Accessibility

- Native validation messages stay available.
- `lm-form` adds no ARIA role; use headings and fieldsets inside the form.
- The wrapper adds no visuals or motion of its own, so it inherits RTL and
  forced-colors behavior from its form controls and fills the available inline
  size.
- Validation errors come from the child controls and follow their localized
  messages (`msg()`), including required and invalid states.

## Related

- [Form controls](../form-controls.md)
- [Field](./field.md)
- [Input](./input.md)
