import { linter } from '@codemirror/lint';
import type { Extension } from '@codemirror/state';

import { diagnosticsUpdated, languageServerPlugin } from './plugin.js';

/**
 * Shows the language server's diagnostics through a CodeMirror linter, so
 * they appear alongside diagnostics from other linters.
 */
export function diagnostics(): Extension {
    return linter(
        (view) => view.plugin(languageServerPlugin)?.getDiagnostics() ?? [],
        {
            needsRefresh: (update) =>
                update.transactions.some((tr) =>
                    tr.effects.some((e) => e.is(diagnosticsUpdated)),
                ),
        },
    );
}
