// Audio generale: allinea i tre riproduttori, il pulsante del terminale e il menu.
import { select, setIcon } from './dom.js';
import { decks, soundButton, navigationAudio } from './state.js';
import { t } from './i18n.js';

let audioEnabled = true;

function syncMute() {
    for (const deck of decks) deck.media.muted = !audioEnabled;
    const label = t(audioEnabled ? 'mute' : 'unmute');
    const icon = audioEnabled ? 'AUDIO_ON' : 'AUDIO_OFF';
    soundButton.title = label;
    soundButton.setAttribute('aria-label', label);
    soundButton.setAttribute('aria-pressed', audioEnabled);
    setIcon(soundButton, icon);
    setIcon(navigationAudio, icon);
    navigationAudio.setAttribute('aria-pressed', audioEnabled);
    navigationAudio.setAttribute('aria-label', label);
    const menuSound = select('#menuSound');
    if (menuSound) {
        setIcon(menuSound, icon);
        menuSound.setAttribute('aria-pressed', String(audioEnabled));
        menuSound.setAttribute('aria-label', label);
    }
}

export function initializeAudio() {
    for (const deck of decks) {
        deck.media.preload = deck.index === 1 ? 'metadata' : 'none';
        deck.media.muted = !audioEnabled;
        if (deck.index !== 1) {
            deck.media.volume = 0.85;
            deck.media.id = 'audio-' + deck.id;
            deck.media.hidden = true;
            deck.media.setAttribute('aria-hidden', 'true');
            select('main').append(deck.media);
        }
    }
    soundButton.onclick = () => {
        audioEnabled = !audioEnabled;
        syncMute();
    };
    navigationAudio.onclick = () => soundButton.click();
    document.addEventListener('presskit-language', syncMute);
    syncMute();
}
