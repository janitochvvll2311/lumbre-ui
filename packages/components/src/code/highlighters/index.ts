export {
  astroHighlighter,
  cssHighlighter,
  diffHighlighter,
  htmlHighlighter,
  javascriptHighlighter,
  jsonHighlighter,
  litHighlighter,
  scssHighlighter,
  shellHighlighter,
  sqlHighlighter,
  typescriptHighlighter,
  vueHighlighter,
  xmlHighlighter,
} from './languages.js';
export {
  createCodeHighlighter,
  interpolationRegions,
  type CodeHighlighterDefinition,
  type CodeInterpolatedString,
  type CodeStringInterpolation,
  type CodeStringPattern,
} from './tokenizer.js';
export {
  createRoutedHighlighter,
  type CodeHighlighterResolver,
  type CodeRegion,
  type CodeRegionRouter,
  type RoutedHighlighterOptions,
} from '../regions.js';
