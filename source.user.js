// ==UserScript==
// @name         Unlock Right-Click & DevTools
// @namespace    https://github.com/mich111discord
// @version      1.0.0
// @description  Unlocks right-click, text selection and copy/paste events.
// @author       MightyMich
// @icon         https://raw.githubusercontent.com/mich111discord/Unlock-Right-Click-DevTools/main/assets/logo.png
// @match        *://*/*
// @updateURL    https://raw.githubusercontent.com/mich111discord/Unlock-Right-Click-DevTools/main/source.user.js
// @downloadURL  https://raw.githubusercontent.com/mich111discord/Unlock-Right-Click-DevTools/main/source.user.js
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
    'use strict';

    const STORAGE_KEY = 'unlock_devtools_enabled';
    let isEnabled = GM_getValue(STORAGE_KEY, true);

    GM_registerMenuCommand(
        `Status: ${isEnabled ? 'ON (Click to disable)' : 'OFF (Click to enable)'}`,
        () => {
            GM_setValue(STORAGE_KEY, !isEnabled);
            location.reload();
        }
    );

    if (!isEnabled) return;

    const events = ['contextmenu', 'selectstart', 'copy', 'cut', 'paste', 'mousedown'];
    events.forEach((evt) => {
        window.addEventListener(evt, (e) => {
            e.stopImmediatePropagation();
        }, true);
    });

    const isDevToolsShortcut = (e) => {
        const key = (e.key || '').toUpperCase();
        const code = e.code || '';
        const ctrlOrMeta = e.ctrlKey || e.metaKey;
        const shift = e.shiftKey;
        const alt = e.altKey;

        if (key === 'F12' || code === 'F12') return true;
        if (ctrlOrMeta && shift && ['I', 'J', 'C', 'K'].includes(key)) return true;
        if (e.metaKey && alt && ['I', 'J', 'C', 'U'].includes(key)) return true;
        if (e.ctrlKey && !shift && !alt && ['U', 'S'].includes(key)) return true;

        return false;
    };

    ['keydown', 'keyup'].forEach((evt) => {
        window.addEventListener(evt, (e) => {
            if (isDevToolsShortcut(e)) {
                e.stopImmediatePropagation();
            }
        }, true);
    });

    const origConstructor = Function.prototype.constructor;
    Function.prototype.constructor = function (str) {
        if (typeof str === 'string' && str.includes('debugger')) {
            return function () {};
        }
        return origConstructor.apply(this, arguments);
    };

    window.addEventListener('DOMContentLoaded', () => {
        const style = document.createElement('style');
        style.textContent = '* { user-select: text !important; -webkit-user-select: text !important; }';
        document.head.appendChild(style);
    });
})();
