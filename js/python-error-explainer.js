(function() {
    'use strict';

    function pythonMessage(error) {
        return error.args && error.args.v.length > 0 ? String(Sk.ffi.remapToJs(error.args.v[0])) : String(error);
    }

    function wordsOfGameError(error) {
        if (!(error instanceof Sk.builtin.BaseException)) return String(error.message || error);
        if (error.tp$name === 'ExternalError') return String((error.nativeError && error.nativeError.message) || pythonMessage(error));
        return null;
    }

    function helperCallTip(name) {
        return 'The mistake is in how this line calls ' + name + "(): check what's inside the brackets.";
    }

    function calledHelper(error, calledFrame, hiddenLineCount, helpersFile) {
        if (calledFrame) return calledFrame.filename === helpersFile ? LevelHelpers.functionAt(calledFrame.lineno - hiddenLineCount) : null;
        const called = error.tp$name === 'TypeError' && pythonMessage(error).match(/^(\w+)\(\)/);
        return called && LevelHelpers.names().includes(called[1]) ? called[1] : null;
    }

    function explainPythonError(error, code, hiddenLineCount, helpersFile) {
        const frames = error.traceback || [];
        const mainFile = frames.length ? frames[frames.length - 1].filename : null;
        const mainAt = frames.findIndex(frame => frame.filename === mainFile);
        const calledFrame = mainAt > 0 ? frames[mainAt - 1] : null;
        const isSyntaxError = error.tp$name === 'SyntaxError';
        const helper = isSyntaxError ? null : calledHelper(error, calledFrame, hiddenLineCount, helpersFile);
        const lastLineWithCode = code.replace(/\s+$/, '').split('\n').length;
        const line = mainAt >= 0 ? Math.min(Math.max(1, frames[mainAt].lineno - hiddenLineCount), lastLineWithCode) : null;
        if (helper) return { line: line, tip: helperCallTip(helper), showMe: line ? helperCallShowMe(helper, code.split('\n')[line - 1]) : null };
        const gameWords = wordsOfGameError(error);
        if (gameWords !== null) return { line: line, tip: gameWords, showMe: null };
        return { line: line, name: error.tp$name, message: pythonMessage(error), isSyntaxError: isSyntaxError };
    }

    window.explainPythonError = explainPythonError;
})();
