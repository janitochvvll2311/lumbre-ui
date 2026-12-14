export {
  getCodeEditorAdapters,
  registerCodeEditorAdapter,
  resolveCodeEditorAdapter,
  unregisterCodeEditorAdapter,
  type CodeEditorAdapter,
  type CodeEditorAdapterContext,
  type CodeEditorSelection,
  type CodeEditorSession,
  type CodeEditorStatus,
} from './adapters.js';
export {
  LmCodeEditor,
  type CodeEditorChangeDetail,
  type CodeEditorEolChangeDetail,
  type CodeEditorHistoryEventDetail,
  type CodeEditorIndentChangeDetail,
  type CodeEditorInputDetail,
  type CodeEditorSaveDetail,
  type CodeEditorTabBehavior,
} from './code-editor.js';
export type { CodeEditorEol } from './eol.js';
export {
  normalizeCodeDiagnostics,
  type CodeDiagnostic,
  type CodeDiagnosticContext,
  type CodeDiagnosticEventDetail,
  type CodeDiagnosticProvider,
  type CodeDiagnosticSeverity,
} from '../code/diagnostic.js';
export {
  completionPrefix,
  completionRange,
  filterCodeCompletions,
  normalizeCodeCompletions,
  type CodeCompletionContext,
  type CodeCompletionInsertDetail,
  type CodeCompletionItem,
  type CodeCompletionKind,
  type CodeCompletionProvider,
  type CodeCompletionRange,
} from './completion.js';
