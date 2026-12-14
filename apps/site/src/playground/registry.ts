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
    id: 'foundations',
    title: 'Fundamentos',
    pages: [
      { id: 'icon', title: 'Icon', description: 'Iconos disponibles y tamaños.' },
      { id: 'badge', title: 'Badge', description: 'Etiquetas compactas de estado o conteo.' },
      { id: 'divider', title: 'Divider', description: 'Separadores horizontales y verticales.' },
      { id: 'scrollbar', title: 'Scrollbar', description: 'Contenedor con scroll temático.' },
      { id: 'flag', title: 'Flag', description: 'Banderas offline por código ISO.' },
      { id: 'spinner', title: 'Spinner', description: 'Indicadores de carga.' },
    ],
  },
  {
    id: 'actions',
    title: 'Acciones',
    pages: [
      { id: 'button', title: 'Button', description: 'Variantes, tonos, tamaños y estados.' },
      { id: 'menu', title: 'Menu', description: 'Menú contextual y acciones.' },
      { id: 'context-menu', title: 'Context menu', description: 'Menú en el punto del puntero.' },
    ],
  },
  {
    id: 'forms',
    title: 'Formularios',
    pages: [
      {
        id: 'field-form',
        title: 'Field & Form',
        description: 'Etiquetas, ayuda, errores y coordinación de formularios.',
      },
      { id: 'input', title: 'Input', description: 'Entrada de texto y tipos nativos.' },
      {
        id: 'keyboard',
        title: 'Keyboard',
        description: 'Teclado interactivo con foco móvil y teclas declarativas.',
      },
      {
        id: 'phone-input',
        title: 'Phone input',
        description: 'Teléfono internacional con selector de país y valor E.164.',
      },
      { id: 'textarea', title: 'Textarea', description: 'Entrada de varias líneas.' },
      { id: 'checkbox', title: 'Checkbox', description: 'Selección booleana o múltiple.' },
      { id: 'switch', title: 'Switch', description: 'Ajustes booleanos inmediatos.' },
      { id: 'radio-group', title: 'Radio group', description: 'Selección única entre opciones.' },
      { id: 'select', title: 'Select', description: 'Selector cerrado con opciones ricas.' },
      { id: 'slider', title: 'Slider', description: 'Rango numérico con pasos.' },
    ],
  },
  {
    id: 'data',
    title: 'Datos',
    pages: [
      { id: 'list', title: 'List', description: 'Lista seleccionable con medios y descripciones.' },
      { id: 'tree', title: 'Tree', description: 'Árbol expandible y navegable.' },
      { id: 'table', title: 'Table', description: 'Tabla con columnas, orden y sticky header.' },
      { id: 'chart', title: 'Chart', description: 'Gráficos accesibles con renderers opt-in.' },
      {
        id: 'map',
        title: 'Map',
        description: 'Mapa agnóstico con marcadores, capas y adapter MapLibre opt-in.',
      },
      {
        id: 'sparkline',
        title: 'Sparkline',
        description: 'Tendencia compacta inline con estados de vacío y error.',
      },
      { id: 'card', title: 'Card', description: 'Superficie con cabecera, cuerpo y pie.' },
      { id: 'empty-state', title: 'Empty state', description: 'Estado vacío con acciones.' },
      { id: 'skeleton', title: 'Skeleton', description: 'Placeholders de carga.' },
      { id: 'alert', title: 'Alert', description: 'Mensajes con tono y acciones.' },
      {
        id: 'progress',
        title: 'Progress',
        description: 'Progreso lineal, circular e indeterminado.',
      },
    ],
  },
  {
    id: 'formats',
    title: 'Formatos',
    pages: [
      {
        id: 'format-number',
        title: 'Format number',
        description: 'Números, porcentajes y moneda.',
      },
      {
        id: 'format-bytes',
        title: 'Format bytes',
        description: 'Tamaños legibles en bytes y bits.',
      },
      { id: 'format-date', title: 'Format date', description: 'Fechas localizadas.' },
      {
        id: 'format-relative',
        title: 'Format relative time',
        description: 'Tiempo relativo localizado.',
      },
      {
        id: 'format-phone',
        title: 'Format phone',
        description: 'Teléfonos nacionales, internacionales, E.164 y RFC 3966.',
      },
    ],
  },
  {
    id: 'files',
    title: 'Ficheros y media',
    pages: [
      {
        id: 'bitmap-editor',
        title: 'Bitmap editor',
        description: 'Edición raster con pincel, efectos, historial y archivos.',
      },
      { id: 'dropzone', title: 'Dropzone', description: 'Zona de arrastre para ficheros y datos.' },
      {
        id: 'file-picker',
        title: 'File picker',
        description: 'Selección de ficheros con validación.',
      },
      { id: 'file-icon', title: 'File icon', description: 'Icono por MIME y extensión.' },
      { id: 'file-preview', title: 'File preview', description: 'Vista previa con renderers.' },
      {
        id: 'image-editor',
        title: 'Image editor',
        description: 'Transformaciones, recorte y ajustes de imagen.',
      },
      {
        id: 'image-preview',
        title: 'Image preview',
        description: 'Vista previa con transparencias y metadatos.',
      },
      {
        id: 'media-player',
        title: 'Media player',
        description: 'Audio y vídeo con controles, capítulos y streaming opt-in.',
      },
    ],
  },
  {
    id: 'code',
    title: 'Código',
    pages: [
      {
        id: 'code',
        title: 'Code',
        description: 'Bloque de código con detección de lenguaje y resaltado opt-in.',
      },
      {
        id: 'editors',
        title: 'Editors',
        description: 'Host de edición y editor de código con motores enchufables.',
      },
      {
        id: 'vector-editor',
        title: 'Vector editor',
        description: 'Lienzo vectorial con selección, transforms, snapping e historial.',
      },
      {
        id: 'svg-editor',
        title: 'SVG editor',
        description: 'Fuente SVG con vista previa saneada.',
      },
      {
        id: 'console',
        title: 'Console',
        description: 'Salida técnica de solo lectura con niveles y auto-scroll.',
      },
      {
        id: 'prompt',
        title: 'Prompt',
        description: 'Línea de comando con resaltado e historial.',
      },
      {
        id: 'terminal',
        title: 'Terminal',
        description: 'Host ANSI/PTY con transporte y simulador.',
      },
      {
        id: 'markdown',
        title: 'Markdown',
        description: 'Preview seguro de Markdown con parser propio L1.',
      },
    ],
  },
  {
    id: 'layout',
    title: 'Layout y navegación',
    pages: [
      {
        id: 'layout-primitives',
        title: 'Layout primitives',
        description: 'Column, row y grid.',
      },
      { id: 'page-grid', title: 'Page grid', description: 'Columnas de página por viewport.' },
      { id: 'breadcrumb', title: 'Breadcrumb', description: 'Ruta de navegación.' },
      { id: 'pagination', title: 'Pagination', description: 'Navegación por páginas.' },
      { id: 'tabs', title: 'Tabs', description: 'Pestañas simples, lazy y dinámicas.' },
      { id: 'accordion', title: 'Accordion', description: 'Disclosure con details/summary.' },
      { id: 'panels', title: 'Panels', description: 'Paneles, zonas y grupos redimensionables.' },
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
