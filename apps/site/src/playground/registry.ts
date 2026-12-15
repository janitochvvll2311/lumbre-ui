export interface PlaygroundPage {
  id: string;
  title: string;
  description: string;
  tags?: string[];
}

export interface PlaygroundGroup {
  id: string;
  title: string;
  pages: PlaygroundPage[];
}

export const PLAYGROUND_GROUPS: readonly PlaygroundGroup[] = [
  {
    id: 'actions',
    title: 'Acciones',
    pages: [
      { id: 'context-menu', title: 'Context menu', description: 'Menú en el punto del puntero.' },
    ],
  },
  {
    id: 'overlays',
    title: 'Overlays',
    pages: [
      { id: 'popover', title: 'Popover', description: 'Contenido flotante anclado.' },
      { id: 'dialog', title: 'Dialog', description: 'Diálogos modales y de tarea.' },
      { id: 'drawer', title: 'Drawer', description: 'Paneles laterales y bottom sheet.' },
      { id: 'toast', title: 'Toast', description: 'Notificaciones temporales.' },
      { id: 'tooltip', title: 'Tooltip', description: 'Ayuda contextual al enfocar o pasar.' },
      {
        id: 'floating-window',
        title: 'Floating window',
        description: 'Ventanas flotantes y docking.',
      },
    ],
  },
  {
    id: 'advanced',
    title: 'Avanzado',
    pages: [
      {
        id: 'pickers',
        title: 'Pickers',
        description: 'Fecha, rango, hora, zona horaria y color.',
      },
      {
        id: 'reorderable-list',
        title: 'Reorderable list',
        description: 'Reordenación con puntero y teclado.',
      },
      { id: 'router', title: 'Router', description: 'Rutas anidadas del router.' },
      { id: 'primitives', title: 'Primitives', description: 'Iconos, spinners y composición.' },
    ],
  },
];

export const PLAYGROUND_PAGES: readonly PlaygroundPage[] = PLAYGROUND_GROUPS.flatMap(
  (group) => group.pages,
);

export function findPlaygroundPage(id: string): PlaygroundPage | undefined {
  return PLAYGROUND_PAGES.find((page) => page.id === id);
}
