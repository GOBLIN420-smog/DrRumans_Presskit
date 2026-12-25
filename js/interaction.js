// GESTI: click, trascinamento e tastiera; uno stesso codice funziona con mouse e touch.
import { playlists } from './state.js';
import { seek, play, pause, selectTrack } from './playback.js';
import { renderDeck } from './render.js';

// Accende il tasto per 180 ms tramite la classe CSS .lit.
export function illuminateButton(element) {
    element.classList.add('lit');
    clearTimeout(element.illuminationTimer);
    element.illuminationTimer = setTimeout(() => element.classList.remove('lit'), 180);
}
export function bindDrag(element, start, move, stop) {
    let pointerId = null;
    element.onpointerdown = (event) => {
        if (pointerId !== null || event.button !== 0) return;
        event.preventDefault();
        pointerId = event.pointerId;
        element.setPointerCapture(pointerId);
        element.classList.add('held');
        start(event);
    };
    element.onpointermove = (event) => {
        if (pointerId === event.pointerId) move(event);
    };
    element.onlostpointercapture =
        element.onpointercancel =
        element.onpointerup =
            (event) => {
                if (pointerId !== event.pointerId) return;
                pointerId = null;
                element.classList.remove('held');
                stop(event);
            };
}
export function bindSeekKeys(element, deck) {
    element.onkeydown = (event) => {
        let position = {
            ArrowLeft: deck.currentTime - 1,
            ArrowRight: deck.currentTime + 1,
            Home: 0,
            End: deck.duration,
        }[event.key];
        if (position !== undefined) {
            event.preventDefault();
            event.stopPropagation();
            seek(deck, position);
        }
    };
}

// I cinque pulsanti hanno gli indici 0, 1, 2, 3, 4 da sinistra a destra.
export function handleTransport(deck, command) {
    const button = deck.buttons[command];
    illuminateButton(button);
    if (command === 0 || command === 4) {
        if (playlists[deck.index].length > 1)
            selectTrack(deck, deck.trackIndex + (command === 0 ? -1 : 1));
        else seek(deck, 0);
    }
    if (command === 1 || command === 3)
        seek(deck, deck.currentTime + (command === 1 ? -10 : 10));
    if (command === 2) {
        if (deck.isPlaying) pause(deck);
        else play(deck);
    }
    renderDeck(deck);
}
