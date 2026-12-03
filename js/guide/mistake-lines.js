const MistakeLines = (function() {
    'use strict';

    let red = new Map();
    let lines = [];

    function byLine(mistakes) {
        const grouped = new Map();
        mistakes.forEach(mistake => {
            if (!grouped.has(mistake.line)) grouped.set(mistake.line, []);
            grouped.get(mistake.line).push(mistake);
        });
        return grouped;
    }

    function findMistakes(code, runError) {
        return CodeEditorGuideFinder.findMistakes({ code: code, errorLists: GameErrorLists.forProgram(code), runError: runError });
    }

    function showRedLinesInEditor() {
        const mistakes = [];
        red.forEach((entry, line) => entry.mistakes.forEach(mistake => mistakes.push({ ...mistake, line: line })));
        EditorManager.showMistakes(mistakes);
    }

    function show(code, runError) {
        lines = code.split('\n');
        red = new Map();
        byLine(findMistakes(code, runError).mistakes).forEach((mistakes, line) => red.set(line, { mistakes: mistakes, text: lines[line - 1], fromRunError: mistakes[0].fromRunError }));
        showRedLinesInEditor();
    }

    function clear() {
        red = new Map();
        showRedLinesInEditor();
    }

    function lineMover(oldLines, newLines) {
        let same = 0;
        while (same < oldLines.length && same < newLines.length && oldLines[same] === newLines[same]) same++;
        let sameEnd = 0;
        while (sameEnd < oldLines.length - same && sameEnd < newLines.length - same && oldLines[oldLines.length - 1 - sameEnd] === newLines[newLines.length - 1 - sameEnd]) sameEnd++;
        const changedEnd = newLines.length - sameEnd;
        return line => {
            if (line <= same) return line;
            if (line > oldLines.length - sameEnd) return line + newLines.length - oldLines.length;
            return changedEnd > same ? Math.min(line, changedEnd) : null;
        };
    }

    function codeChanged(code) {
        const newLines = code.split('\n');
        if (red.size) keepRedLines(code, newLines);
        lines = newLines;
    }

    function keepRedLines(code, newLines) {
        const moveLine = lineMover(lines, newLines);
        const found = findMistakes(code, null);
        const fresh = byLine(found.mistakes);
        const kept = new Map();
        red.forEach((entry, line) => {
            const moved = moveLine(line);
            if (moved === null) return;
            const text = newLines[moved - 1];
            let next = null;
            if (entry.fromRunError) next = text === entry.text ? entry : null;
            else if (fresh.has(moved)) next = { mistakes: fresh.get(moved), text: text, fromRunError: false };
            else if (found.unknownWordLines.has(moved)) next = { mistakes: entry.mistakes.map(mistake => ({ ...mistake, showMe: null })), text: text, fromRunError: false };
            if (!next) return;
            kept.set(moved, next);
        });
        red = kept;
        showRedLinesInEditor();
    }

    function firstRedLine() {
        return red.size ? Math.min(...red.keys()) : null;
    }

    return {
        show: show,
        clear: clear,
        codeChanged: codeChanged,
        firstRedLine: firstRedLine
    };
})();

window.MistakeLines = MistakeLines;
