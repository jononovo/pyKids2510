const EditorManager = (function() {
    const MAIN_FILE_NAME = 'main.py';
    const HELPERS_FILE_NAME = 'helpers.py';

    function isInitialized() {
        return !!window.CodeTribeCodeEditor;
    }

    function getCode() {
        return window.CodeTribeCodeEditor.fileBody(MAIN_FILE_NAME);
    }

    function updateCode(code) {
        window.CodeTribeCodeEditor.setFileBody(MAIN_FILE_NAME, code);
    }

    function placeCursorAtLineEnd(lineNumber) {
        window.CodeTribeCodeEditor.placeCursorAtLineEnd(lineNumber);
    }

    function levelFiles(mainFileBody) {
        const files = [{ name: MAIN_FILE_NAME, body: mainFileBody, readOnly: false }];
        if (LevelHelpers.hasHelpers()) files.push({ name: HELPERS_FILE_NAME, body: LevelHelpers.fileText(), readOnly: true });
        return files;
    }

    function showLevelFiles(mainFileBody) {
        window.parent.postMessage({
            type: 'code-editor-slot-ready',
            files: levelFiles(mainFileBody),
            commandWords: Object.keys(GameCommands)
        }, '*');
    }

    return {
        isInitialized: isInitialized,
        getCode: getCode,
        updateCode: updateCode,
        placeCursorAtLineEnd: placeCursorAtLineEnd,
        showLevelFiles: showLevelFiles
    };
})();

window.EditorManager = EditorManager;
