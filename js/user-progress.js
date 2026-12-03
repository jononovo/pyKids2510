const UserProgressManager = (function() {
    const STORAGE_KEY = 'userProgress';

    let currentLevelId = null;
    let codeLevelOpenedWith = null;
    let codesOfLevelsBefore = [];

    function init() {
        window.addEventListener('pagehide', saveCodeFromEditor);

        if (!localStorage.getItem(STORAGE_KEY)) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({}));
        }
    }

    function sendReady() {
        window.parent.postMessage({
            type: 'app-ready',
            currentLevelId: currentLevelId
        }, '*');
    }

    function setCurrentLevel(level) {
        saveCodeFromEditor();
        if (codeLevelOpenedWith !== null) codesOfLevelsBefore.push(codeLevelOpenedWith);
        if (EditorManager.isInitialized()) codesOfLevelsBefore.push(EditorManager.getCode());
        currentLevelId = level.slug + '-' + level.textFingerprint;
        return currentLevelId;
    }

    function codeForLevel(level) {
        codeLevelOpenedWith = getSavedCode() || level.starterCode;
        return codeLevelOpenedWith;
    }

    function getCurrentLevelId() {
        return currentLevelId;
    }

    function getAllProgress() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch (e) {
            return {};
        }
    }

    function getLevelProgress(levelId) {
        const all = getAllProgress();
        return all[levelId] || null;
    }

    function getSavedCode() {
        const progress = getLevelProgress(currentLevelId);
        return progress ? progress.code : null;
    }

    function saveCode(code) {
        if (!currentLevelId) return;

        codesOfLevelsBefore = [];
        const all = getAllProgress();
        all[currentLevelId] = { ...all[currentLevelId], code: code };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    }

    function saveCodeFromEditor() {
        if (!EditorManager.isInitialized()) return;

        const code = EditorManager.getCode();
        if (!codesOfLevelsBefore.includes(code)) saveCode(code);
    }

    function reportTestResults(testResults) {
        testResults
            .filter(testResult => testResult.name)
            .forEach(testResult => {
                window.parent.postMessage({ type: 'checker-validation', checkerId: testResult.name, valid: testResult.passed }, '*');
            });
    }

    function clearProgress(levelId) {
        if (levelId) {
            const all = getAllProgress();
            delete all[levelId];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
        } else {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({}));
        }
    }

    function registerLessonType(typeName, handlers) {
        if (!window.UserProgressLessonTypes) {
            window.UserProgressLessonTypes = {};
        }
        window.UserProgressLessonTypes[typeName] = handlers;
    }

    function getLessonTypeHandlers(typeName) {
        if (window.UserProgressLessonTypes && window.UserProgressLessonTypes[typeName]) {
            return window.UserProgressLessonTypes[typeName];
        }
        return null;
    }

    return {
        init: init,
        setCurrentLevel: setCurrentLevel,
        codeForLevel: codeForLevel,
        getCurrentLevelId: getCurrentLevelId,
        saveCode: saveCode,
        reportTestResults: reportTestResults,
        clearProgress: clearProgress,
        registerLessonType: registerLessonType,
        getLessonTypeHandlers: getLessonTypeHandlers,
        getAllProgress: getAllProgress,
        getLevelProgress: getLevelProgress,
        sendReady: sendReady
    };
})();

window.UserProgressManager = UserProgressManager;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        UserProgressManager.init();
    });
} else {
    UserProgressManager.init();
}
