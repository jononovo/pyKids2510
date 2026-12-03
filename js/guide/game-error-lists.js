const GameErrorLists = (function() {
    'use strict';

    const SHARED_LIST_ADDRESSES = [
        '/assets/code-editor-guide/error-list-python.json',
        '/assets/code-editor-guide/error-list-python_skulpt.json'
    ];
    const HELPERS_IMPORT = 'from helpers import *';
    const BRINGS_IN_HELPERS = /^\s*from\s+helpers\s+import\s+\*\s*(?:#.*)?$/;

    let sharedLists = [];

    function loadSharedLists() {
        Promise.all(SHARED_LIST_ADDRESSES.map(address => fetch(address).then(response => response.json())))
            .then(lists => {
                sharedLists = lists;
            })
            .catch(error => console.error('[Game Error Lists] The shared error lists did not load', error));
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
            list: 'python-game',
            words: {
                commands: commands,
                suggest: playerObjects.concat(SkulptRuntime.preludeImports, helperWords),
                keywords: Object.keys(Sk.ParseTables.keywords),
                known: Object.keys(Sk.builtins).map(name => name.replace(/_\$rw\$$/, '')),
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
        return sharedLists.concat(gameList(code));
    }

    loadSharedLists();

    return { forProgram: forProgram };
})();

window.GameErrorLists = GameErrorLists;
