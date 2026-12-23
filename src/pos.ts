import type { Text } from '@codemirror/state';

export function posToOffset(
    doc: Text,
    pos: { line: number; character: number },
) {
    // Positions past the end of a line or of the document stop at that end.
    if (pos.line >= doc.lines) {
        return doc.length;
    }
    const line = doc.line(pos.line + 1);
    return Math.min(line.from + pos.character, line.to);
}

export function offsetToPos(doc: Text, offset: number) {
    const line = doc.lineAt(offset);
    return {
        character: offset - line.from,
        line: line.number - 1,
    };
}
