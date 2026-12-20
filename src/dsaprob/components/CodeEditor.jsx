import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor/editor.main.js";
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";
import TsWorker from "monaco-editor/language/typescript/ts.worker.js?worker";

// Serve Monaco from our own bundle instead of the jsDelivr CDN, so the editor
// works behind firewalls / offline and does not depend on a third party.
self.MonacoEnvironment = {
  // JavaScript/TypeScript need their own language-service worker
  getWorker: (_moduleId, label) =>
    label === "typescript" || label === "javascript"
      ? new TsWorker()
      : new EditorWorker(),
};
loader.config({ monaco });

const languageMap = {
  javascript: "javascript",
  python: "python",
  java: "java",
  cpp: "cpp",
};

// Matches the app's dark surfaces
const defineTheme = (monaco) => {
  monaco.editor.defineTheme("inviants-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#101011",
      "editor.lineHighlightBackground": "#ffffff0a",
      "editorLineNumber.foreground": "#5c5b57",
      "editorLineNumber.activeForeground": "#c3c1b8",
      "editorGutter.background": "#101011",
      "editor.selectionBackground": "#f0440b44",
      "editorCursor.foreground": "#f0440b",
    },
  });
};

function CodeEditor({ code, setCode, language = "javascript" }) {
  return (
    <Editor
      height="100%"
      language={languageMap[language] || "javascript"}
      theme="inviants-dark"
      beforeMount={defineTheme}
      value={code}
      onChange={(value) => setCode(value || "")}
      loading={
        <div className="flex flex-col items-center gap-3 text-ink-3" role="status">
          <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-white/10 border-t-brand" />
          <span className="text-xs">Loading editor…</span>
        </div>
      }
      options={{
        fontSize: 14,
        fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', Consolas, monospace",
        fontLigatures: true,
        minimap: { enabled: false },
        lineNumbers: "on",
        automaticLayout: true,
        scrollBeyondLastLine: false,
        wordWrap: "on",
        tabSize: 4,
        padding: { top: 16, bottom: 16 },
        cursorBlinking: "smooth",
        smoothScrolling: true,
        renderLineHighlight: "line",
        bracketPairColorization: { enabled: true },
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
      }}
    />
  );
}

export default CodeEditor;
