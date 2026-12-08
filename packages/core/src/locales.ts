import type { LocaleModule } from '@lit/localize';

/**
 * Runtime catalogs. Source strings live in `en`; target translations in `es`.
 * Keys are the explicit message ids passed to `msg()`.
 */
export const templates: Record<string, LocaleModule> = {
  en: { templates: {} },
  es: {
    templates: {
      'form.invalid': 'Valor no válido',
      'form.valueMissing': 'Completa este campo.',
      'checkbox.invalid': 'Valor no válido',
      'checkbox.valueMissing': 'Marca esta casilla.',
      'textarea.invalid': 'Valor no válido',
      'slider.invalid': 'Valor no válido',
      'radioGroup.invalid': 'Valor no válido',
      'radioGroup.valueMissing': 'Selecciona una opción.',
      'switch.invalid': 'Valor no válido',
      'switch.valueMissing': 'Activa este interruptor.',
      'input.invalid': 'Valor no válido',
      'select.invalid': 'Valor no válido',
      'select.valueMissing': 'Selecciona una opción.',
      'select.placeholder': 'Selecciona una opción',
      'select.empty': 'Sin opciones',
      'spinner.loading': 'Cargando',
      'dialog.close': 'Cerrar',
      'toast.close': 'Cerrar',
      'toast.region': 'Notificaciones',
      'breadcrumb.label': 'Migas de pan',
      'pagination.label': 'Paginación',
      'pagination.previous': 'Página anterior',
      'pagination.next': 'Página siguiente',
      'tabs.label': 'Pestañas',
      'menu.label': 'Menú',
      'window.label': 'Ventana',
      'window.close': 'Cerrar',
      'window.minimize': 'Minimizar',
      'window.maximize': 'Maximizar',
      'window.restore': 'Restaurar',
    },
  },
};
