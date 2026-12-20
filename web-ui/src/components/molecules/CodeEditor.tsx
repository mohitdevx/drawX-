import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import { oneDark } from '@codemirror/theme-one-dark';
import { StreamLanguage } from '@codemirror/language';

const diagramLanguage = StreamLanguage.define({
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.match(/^(\/\/|#).*/)) return 'comment';
    if (stream.match(/^"(?:[^"\\]|\\.)*"/)) return 'string';
    if (stream.match(/^(?:shape|label|icon|color|subtitle)\s*:/)) return 'keyword';
    if (stream.match(/^(?:<->|<>|-->|->|<-|--|>|<)/)) return 'operator';
    if (stream.match(/^[[\]{}]/)) return 'bracket';
    if (stream.match(/^[a-z]+-[a-z0-9-]+/)) return 'atom';
    if (stream.match(/^[\w]+/)) return 'variableName';
    stream.next();
    return null;
  },
  languageData: { commentTokens: { line: '//' } },
});
const extensions = [diagramLanguage, EditorView.lineWrapping];
const setup = { foldGutter: false, autocompletion: false, highlightActiveLine: true };

export default function CodeEditor({
  dark,
  value,
  onChange,
}: {
  dark: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <CodeMirror
      height="100%"
      className="h-full text-[13px]"
      theme={dark ? oneDark : 'light'}
      value={value}
      extensions={extensions}
      onChange={onChange}
      basicSetup={setup}
    />
  );
}
