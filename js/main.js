// PUNTO DI INGRESSO: il browser carica i moduli qui importati.
// Ordine importante: prima l'interfaccia, poi i listener e il caricamento media.
import { select, fitDisplay } from './dom.js';
import { decks, videoDeck, mediaTime } from './state.js';
import { initializeAudio } from './audio.js';
import { initializeControls } from './controls.js';
import { initializeSliders } from './sliders.js';
import { initializeGallery } from './gallery.js';
import { initializeFullscreen } from './fullscreen.js';
import { initializeViewport } from './viewport.js';
import { initializeShortcuts } from './shortcuts.js';
import { bindMediaEvents, loadSource, pause } from './playback.js';
import { handleTransport } from './interaction.js';
import { renderDeck } from './render.js';
import { initializeMenu } from './menu.js';
import { initializeMediaViewer } from './media-viewer.js';
import { initializeLanguage } from './i18n.js';
import { initMarquee } from './marquee.js';

fitDisplay(select('#term'), 'V');
initMarquee(select('#status .track-window'));
fitDisplay(select('#styles'), 'P');
initializeAudio();
initializeFullscreen();
initializeControls();
initializeSliders();
initializeGallery();
bindMediaEvents();
select('#videoTap').onclick = () => handleTransport(videoDeck, 2);
loadSource(videoDeck);
decks.forEach(renderDeck);
initializeViewport();
initializeShortcuts();
initializeMenu();
initializeMediaViewer();
document.addEventListener('presskit-language', () => decks.forEach(renderDeck));
initializeLanguage();

// Ferma la riproduzione quando la scheda non è più visibile.
document.addEventListener('visibilitychange', () => {
    if (document.hidden) for (const deck of decks) if (deck.isPlaying) pause(deck);
});

// Aggiorna l'animazione circa ogni 32 ms, soltanto se la riproduzione è attiva.
let lastFrame = 0;
function tick(now) {
    if (now - lastFrame > 32) {
        lastFrame = now;
        for (const deck of decks) {
            if (
                deck.isPlaying &&
                !deck.isDragging &&
                deck.sourceReady &&
                deck.pendingTime === null &&
                !deck.media.seeking
            ) {
                deck.currentTime = mediaTime(deck);
                renderDeck(deck);
            }
        }
    }
    requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
