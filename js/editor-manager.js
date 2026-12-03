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
        MistakeLines.clear();
    }

    function showMistakes(mistakes) {
        window.CodeTribeCodeEditor.showMistakes(mistakes);
    }

    function showAdvice(advice) {
        window.CodeTribeCodeEditor.showAdvice(advice);
    }

    function openMistakeTips(lineNumber) {
        window.CodeTribeCodeEditor.openMistakeTips(lineNumber);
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
        if (isInitialized()) MistakeLines.clear();
    }

    window.addEventListener('code-editor-student-edit', event => {
        if (event.detail.name !== MAIN_FILE_NAME) return;
        UserProgressManager.saveCode(event.detail.body);
        MistakeLines.codeChanged(event.detail.body);
    });

    return {
        isInitialized: isInitialized,
        getCode: getCode,
        updateCode: updateCode,
        showMistakes: showMistakes,
        showAdvice: showAdvice,
        openMistakeTips: openMistakeTips,
        showLevelFiles: showLevelFiles
    };
})();

window.EditorManager = EditorManager;
