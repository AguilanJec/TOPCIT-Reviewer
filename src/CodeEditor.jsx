import React, { useEffect, useRef } from 'react';
import { basicSetup, EditorView } from 'codemirror';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { Compartment, EditorState } from '@codemirror/state';

export default function CodeEditor({ language, value, onChange, readOnly }) {
  const host = useRef(null);
  const view = useRef(null);
  const listener = useRef(onChange);
  const lock = useRef(new Compartment());
  listener.current = onChange;

  useEffect(() => {
    const editor = new EditorView({
      parent: host.current,
      doc: value,
      extensions: [
        basicSetup, language === 'Python' ? python() : sql(), oneDark,
        EditorView.contentAttributes.of({ 'aria-label': language + ' code editor', spellcheck: 'false' }),
        lock.current.of(EditorState.readOnly.of(readOnly)),
        EditorView.updateListener.of(update => {
          if (update.docChanged) listener.current(update.state.doc.toString());
        })
      ]
    });
    view.current = editor;
    return () => { editor.destroy(); view.current = null; };
  }, [language]);

  useEffect(() => {
    const editor = view.current;
    if (!editor) return;
    const existing = editor.state.doc.toString();
    if (existing !== value) editor.dispatch({ changes: { from: 0, to: existing.length, insert: value } });
  }, [value]);

  useEffect(() => {
    view.current?.dispatch({ effects: lock.current.reconfigure(EditorState.readOnly.of(readOnly)) });
  }, [readOnly]);

  return <div className="code-editor" ref={host} />;
}
