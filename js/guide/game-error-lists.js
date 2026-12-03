const GameErrorLists = (function() {
    'use strict';

    const SHARED_LIST_ADDRESS = '/assets/code-editor-guide/error-list-python_skulpt.json';
    const HELPERS_IMPORT = 'from helpers import *';
    const BRINGS_IN_HELPERS = /^\s*from\s+helpers\s+import\s+\*\s*(?:#.*)?$/;

    let sharedList = null;
    let sharedListIsLoading = false;

    function loadSharedList() {
        sharedListIsLoading = true;
        fetch(SHARED_LIST_ADDRESS)
            .then(response => response.json())
            .then(list => {
                sharedList = list;
            })
            .catch(error => console.error('[Game Error Lists] The shared error list did not load', error))
            .then(() => {
                sharedListIsLoading = false;
            });
    }

    function helpersNotBroughtIn(helperNames) {
        return {
            id: 'not-brought-in',
            catch: { undefined_name: helperNames },
            tip: "{name}() is in helpers.py, but this program doesn't bring it in.",
            show_me: 'Put this on line 1: `' + HELPERS_IMPORT + '`',
            add_line: HELPERS_IMPORT
        };
    }

    function gameList(code) {
        const commands = Object.keys(GameCommands);
        const playerModule = window.playerModuleNames();
        const playerObjects = playerModule.filter(name => !commands.includes(name));
        const helperNames = LevelHelpers.names();
        const helpersBroughtIn = code.split('\n').some(line => BRINGS_IN_HELPERS.test(line));
        const helperWords = helperNames.length ? ['helpers'].concat(helpersBroughtIn ? helperNames : []) : [];
        return {
            list: 'python_skulpt_game',
            words: {
                commands: commands,
                suggest: playerObjects.concat(SkulptRuntime.preludeImports, helperWords),
                members: {
                    player: playerModule,
                    backpack: PythonBackpackInventory.backpackMethods,
                    inventory: PythonBackpackInventory.inventoryMethods
                }
            },
            entries: helperNames.length && !helpersBroughtIn ? [helpersNotBroughtIn(helperNames)] : []
        };
    }

    function forProgram(code) {
        if (!sharedList && !sharedListIsLoading) loadSharedList();
        return (sharedList ? [sharedList] : []).concat(gameList(code));
    }

    loadSharedList();

    return { forProgram: forProgram };
})();

window.GameErrorLists = GameErrorLists;
