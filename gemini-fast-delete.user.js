// ==UserScript==
// @name         Gemini One-Click Delete (Global Search)
// @namespace    http://tampermonkey.net/
// @version      1.7
// @description  Finds the menu button globally to bypass nesting issues
// @author       Amir
// @match        https://gemini.google.com/*
// @grant        none
// @updateURL    https://raw.githubusercontent.com/YOUR_GITHUB_USERNAME/gemini-chat-fast-delete/main/gemini-fast-delete.user.js
// @downloadURL  https://raw.githubusercontent.com/YOUR_GITHUB_USERNAME/gemini-chat-fast-delete/main/gemini-fast-delete.user.js
// ==/UserScript==

(function() {
    'use strict';

    const style = document.createElement('style');
    style.textContent = `
        .tm-delete-btn {
            display: inline-flex !important;
            align-items: center;
            justify-content: center;
            color: #ea4335;
            cursor: pointer;
            margin: 0 8px;
            font-size: 20px;
            font-weight: bold;
            width: 26px;
            height: 26px;
            z-index: 10000;
            background: rgba(234, 67, 53, 0.1);
            border: 1px solid rgba(234, 67, 53, 0.3);
            border-radius: 4px;
            flex-shrink: 0;
        }
        .tm-delete-btn:hover {
            background-color: #ea4335 !important;
            color: white !important;
        }
        a[href^="/app/"] { display: flex !important; align-items: center; width: 100%; }
    `;
    document.head.appendChild(style);

    async function deleteChat(chatElement) {
        // Get the chat title to find the specific menu button
        // Gemini buttons often have aria-labels like "More options for [Chat Title]"
        const chatTitle = chatElement.textContent.replace('×', '').trim();
        console.log("Attempting to delete chat:", chatTitle);

        // Search for the button anywhere on the page
        const allButtons = document.querySelectorAll('button[data-test-id="actions-menu-button"]');
        let menuBtn = Array.from(allButtons).find(btn =>
            btn.getAttribute('aria-label')?.includes(chatTitle)
        );

        // If not found, fall back to the first button inside the element
        if (!menuBtn) {
            menuBtn = chatElement.querySelector('button[data-test-id="actions-menu-button"]');
        }

        if (!menuBtn) {
            console.error("Could not locate menu button for title:", chatTitle);
            alert("Could not find the menu button. Try hovering over the chat first.");
            return;
        }

        menuBtn.click();

        // 2. Wait for the pop-up menu
        setTimeout(() => {
            const menuOptions = document.querySelectorAll('button, [role="menuitem"], span');
            const deleteOption = Array.from(menuOptions).find(el =>
                el.textContent.trim() === 'Delete' && el.offsetParent !== null
            );

            if (deleteOption) {
                deleteOption.click();

                // 3. Wait for the final confirmation dialog
                setTimeout(() => {
                    const confirmBtn = Array.from(document.querySelectorAll('button'))
                        .find(btn =>
                            btn.textContent.includes('Delete') &&
                            btn.offsetParent !== null &&
                            !btn.classList.contains('tm-delete-btn')
                        );

                    if (confirmBtn) {
                        confirmBtn.click();
                        console.log("Chat deleted.");
                    }
                }, 400);
            }
        }, 200);
    }

    function injectButtons() {
        // Selector for the chat history links
        const chatItems = document.querySelectorAll('a[href^="/app/"]');

        chatItems.forEach(item => {
            if (item.querySelector('.tm-delete-btn')) return;

            const delBtn = document.createElement('button');
            delBtn.className = 'tm-delete-btn';
            delBtn.textContent = '×';
            delBtn.type = 'button';

            delBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                deleteChat(item);
            });

            item.appendChild(delBtn);
        });
    }

    // Monitor for changes
    setInterval(injectButtons, 1500);
})();
