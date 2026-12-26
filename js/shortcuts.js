// TASTIERA: evita di intercettare i tasti quando è aperto un dialogo.
import { select } from './dom.js';
import { soundButton, videoDeck } from './state.js';
import { handleTransport } from './interaction.js';
import { toggleFullscreen } from './fullscreen.js';

export function initializeShortcuts() {
    document.addEventListener('keydown', (event) => {
        if (
            select('#fullscreenHelp').open ||
            select('#photoViewer').open ||
            select('#menuDialog')?.open ||
            select('#mediaViewer').open ||
            select('#languagePicker').open ||
            !select('#siteMenu').hidden ||
            !select('#rotateNotice').hidden ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        )
            return;
        if (event.code === 'KeyM') {
            soundButton.click();
            return;
        }
        if (event.code === 'KeyF' && !select('#mobileExpand').hidden) {
            toggleFullscreen();
            return;
        }
        if (event.code === 'Space' && event.target.tagName === 'BUTTON') return;
        const command = { Space: 2, ArrowLeft: 1, ArrowRight: 3 }[event.code];
        if (command !== undefined) {
            event.preventDefault();
            handleTransport(videoDeck, command);
        }
    });
}
