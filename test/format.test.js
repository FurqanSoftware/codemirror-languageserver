import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EditorState } from '@codemirror/state';

import { formatDocument } from '../dist/index.js';

// Runs the real command with a stand-in for the view and the server.
async function format(text, end) {
    const plugin = {
        documentUri: 'file:///a.txt',
        client: {
            ready: true,
            capabilities: { documentFormattingProvider: true },
            textDocumentFormatting: async () => [
                {
                    range: { start: { line: 0, character: 0 }, end },
                    newText: 'A\nB\n',
                },
            ],
        },
    };
    const view = {
        state: EditorState.create({ doc: text }),
        plugin: () => plugin,
        dispatch(tr) {
            this.state = tr.state;
        },
    };
    formatDocument(view);
    await new Promise(setImmediate);
    return view.state.doc.toString();
}

test('end position one line past the last line', async () => {
    assert.equal(await format('a\nb', { line: 2, character: 0 }), 'A\nB\n');
});

test('end position far past the last line', async () => {
    const end = { line: 2147483647, character: 2147483647 };
    assert.equal(await format('a\nb', end), 'A\nB\n');
});

test('end character past the last line length', async () => {
    const end = { line: 1, character: 2147483647 };
    assert.equal(await format('a\nb', end), 'A\nB\n');
});

test('end character past an inner line length', async () => {
    const end = { line: 0, character: 99 };
    assert.equal(await format('a\nbcdef', end), 'A\nB\n\nbcdef');
});
