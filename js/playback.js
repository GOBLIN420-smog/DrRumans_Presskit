// MOTORE MEDIA: nessun disegno qui, solo avvio, pausa, seek e lettura dei segmenti.
import { clamp } from './dom.js';
import { decks, playlists, currentItem, currentSegment, mediaTime } from './state.js';
import { blobSource, usesMouse } from './media-cache.js';
import { renderDeck } from './render.js';
// Azzera la richiesta di ricerca precedente.
function cancelSeek(deck) {
    clearTimeout(deck.seekTimer);
    deck.seekTimer = null;
    deck.seekIssued = null;
    deck.seekAttempts = 0;
}
// Interrompe l’elemento nativo senza perdere il tempo assoluto.
export function stopMedia(deck) {
    deck.playbackVersion++;
    deck.playPromise = null;
    deck.media.pause();
}
// Carica la parte corretta; un token evita che una risposta vecchia sovrascriva quella nuova.
export function loadSource(deck, forceBlob = false) {
    const entry = currentSegment(deck);
    if (!forceBlob && deck.loaded === entry.src) return;
    stopMedia(deck);
    cancelSeek(deck);
    deck.loaded = entry.src;
    deck.segmentOffset = entry.start || 0;
    deck.segmentDuration = entry.duration;
    deck.error = '';
    deck.pendingTime = deck.currentTime;
    deck.sourceReady = false;
    const token = ++deck.sourceVersion,
        media = deck.media;
    const assign = (src, mode) => {
        if (token !== deck.sourceVersion) return;
        deck.sourceMode = mode;
        deck.sourceReady = true;
        media.preload = 'auto';
        media.src = src;
        media.load();
        applyPendingSeek(deck);
        renderDeck(deck);
    };
    if (forceBlob || usesMouse) {
        deck.sourceMode = 'fetching';
        blobSource(entry, deck.index === 1).then(
            (src) => assign(src, 'blob'),
            () => assign(entry.src, 'direct-fallback'),
        );
    } else assign(entry.src, 'native');
}
// Il browser può rifiutare play(): in tal caso chiediamo un nuovo gesto.
function requestPlay(deck) {
    const media = deck.media;
    if (
        !deck.isPlaying ||
        deck.isDragging ||
        !deck.sourceReady ||
        !media.paused ||
        deck.playPromise
    )
        return;
    const playbackVersion = deck.playbackVersion,
        token = deck.sourceVersion;
    try {
        const promise = media.play();
        if (promise?.then) {
            deck.playPromise = promise;
            promise.then(
                () => {
                    if (deck.playPromise === promise) deck.playPromise = null;
                },
                (event) => {
                    if (deck.playPromise === promise) deck.playPromise = null;
                    if (
                        playbackVersion !== deck.playbackVersion ||
                        token !== deck.sourceVersion ||
                        event.name === 'AbortError'
                    )
                        return;
                    deck.isPlaying = false;
                    deck.error = 'PREMI PLAY';
                    renderDeck(deck);
                },
            );
        }
    } catch (event) {
        deck.isPlaying = false;
        deck.error = 'PREMI PLAY';
        renderDeck(deck);
    }
}
// Fallback: se il seek nativo fallisce, riprova usando il file locale.
function handleSeekFailure(deck) {
    cancelSeek(deck);
    if (deck.sourceMode === 'native') {
        loadSource(deck, true);
        return;
    }
    // Non riportare il cursore a zero se il decoder non ha accettato il nuovo tempo.
    deck.isPlaying = false;
    stopMedia(deck);
    deck.error = 'RIPROVA SEEK';
    renderDeck(deck);
}
// Aspetta la conferma del decoder prima di sincronizzare nuovamente il display.
function watchSeekConfirmation(deck) {
    clearTimeout(deck.seekTimer);
    const token = deck.sourceVersion,
        target = deck.seekIssued;
    deck.seekTimer = setTimeout(
        () => {
            if (
                token !== deck.sourceVersion ||
                target !== deck.seekIssued ||
                deck.pendingTime === null ||
                deck.isDragging
            )
                return;
            if (!deck.media.seeking && Math.abs(deck.media.currentTime - target) < 0.35) {
                applyPendingSeek(deck);
                return;
            }
            if (deck.sourceMode === 'native') {
                handleSeekFailure(deck);
                return;
            }
            if (deck.seekAttempts >= 2) {
                handleSeekFailure(deck);
                return;
            }
            deck.seekIssued = null;
            applyPendingSeek(deck);
        },
        deck.sourceMode === 'native' ? 1800 : 3500,
    );
}
// Traduce il tempo del set in tempo del singolo segmento.
function applyPendingSeek(deck) {
    const media = deck.media;
    if (!deck.sourceReady || deck.isDragging) return;
    if (deck.pendingTime === null) {
        requestPlay(deck);
        return;
    }
    if (media.readyState < 1) {
        // Su mobile, l’avvio deve ancora avvenire nel gesto dell’utente.
        if (
            Math.abs(deck.pendingTime - deck.segmentOffset) < 0.02 &&
            deck.sourceMode === 'native' &&
            deck.isPlaying
        )
            requestPlay(deck);
        return;
    }
    const target = clamp(
        deck.pendingTime - deck.segmentOffset,
        0,
        Math.max(
            0,
            (Number.isFinite(media.duration) ? media.duration : deck.segmentDuration) - 0.001,
        ),
    );
    if (!media.seeking && Math.abs(media.currentTime - target) < 0.35) {
        cancelSeek(deck);
        deck.pendingTime = null;
        deck.currentTime = mediaTime(deck);
        deck.error = '';
        requestPlay(deck);
        renderDeck(deck);
        return;
    }
    if (deck.seekIssued === target) return;
    try {
        deck.seekIssued = target;
        deck.seekAttempts++;
        media.currentTime = target;
        watchSeekConfirmation(deck);
    } catch (event) {
        handleSeekFailure(deck);
    }
}
// Avvia, oppure riprende dalla posizione memorizzata.
export function play(deck) {
    if (deck.currentTime >= deck.duration - 0.01) {
        deck.currentTime = 0;
        deck.jogTime = 0;
        deck.pendingTime = 0;
        cancelSeek(deck);
    }
    deck.isPlaying = true;
    deck.error = '';
    loadSource(deck);
    applyPendingSeek(deck);
    renderDeck(deck);
}
// Mette in pausa conservando il tempo effettivo.
export function pause(deck) {
    deck.isPlaying = false;
    stopMedia(deck);
    if (deck.pendingTime === null && deck.media.readyState >= 1 && !deck.isDragging)
        deck.currentTime = mediaTime(deck);
    renderDeck(deck);
}
// Seek: il tempo voluto resta nello stato finché il browser non lo conferma.
export function seek(deck, position) {
    deck.currentTime = clamp(position, 0, deck.duration);
    deck.jogTime = deck.currentTime;
    deck.pendingTime = deck.currentTime;
    deck.error = '';
    cancelSeek(deck);
    if (!deck.isDragging) {
        if (deck.currentTime >= deck.duration) deck.isPlaying = false;
        stopMedia(deck);
        loadSource(deck);
        applyPendingSeek(deck);
    }
    renderDeck(deck);
}
export function finishSeek(deck) {
    deck.isDragging = false;
    seek(deck, deck.currentTime);
}
// Passa al brano successivo o precedente conservando lo stato play/pausa.
export function selectTrack(deck, nextIndex) {
    const wasPlaying = deck.isPlaying;
    pause(deck);
    const list = playlists[deck.index];
    deck.trackIndex = (nextIndex + list.length) % list.length;
    deck.duration = currentItem(deck).duration;
    deck.currentTime = 0;
    deck.jogTime = 0;
    deck.pendingTime = 0;
    deck.isPlaying = wasPlaying;
    loadSource(deck);
    applyPendingSeek(deck);
    renderDeck(deck);
}
// Eventi nativi: mantengono sincronizzati stato, decoder e grafica.
export function bindMediaEvents() {
    for (const deck of decks) {
        const media = deck.media;
        media.addEventListener('loadedmetadata', () => {
            if (!deck.sourceReady) return;
            if (Number.isFinite(media.duration) && media.duration > 0) {
                deck.segmentDuration = media.duration;
                if (!currentItem(deck).segments) deck.duration = media.duration;
            }
            applyPendingSeek(deck);
            renderDeck(deck);
        });
        for (const name of ['canplay', 'progress', 'seeked']) {
            media.addEventListener(name, () => {
                if (!deck.sourceReady || deck.isDragging) return;
                if (
                    name === 'seeked' &&
                    deck.pendingTime !== null &&
                    deck.seekIssued !== null &&
                    !media.seeking &&
                    Math.abs(media.currentTime - deck.seekIssued) >= 0.35
                ) {
                    if (deck.sourceMode === 'native') {
                        handleSeekFailure(deck);
                        return;
                    }
                    if (deck.seekAttempts >= 2) {
                        handleSeekFailure(deck);
                        return;
                    }
                    deck.seekIssued = null;
                }
                applyPendingSeek(deck);
                renderDeck(deck);
            });
        }
        media.addEventListener('timeupdate', () => {
            if (
                !deck.isDragging &&
                deck.pendingTime === null &&
                !media.seeking &&
                deck.sourceReady
            ) {
                deck.currentTime = mediaTime(deck);
                renderDeck(deck);
            }
        });
        media.addEventListener('playing', () => {
            if (deck.pendingTime === null) deck.error = '';
            renderDeck(deck);
        });
        media.addEventListener('ended', () => {
            if (deck.pendingTime !== null || deck.isDragging || !deck.sourceReady) return;
            const entry = currentItem(deck);
            if (entry.segments) {
                const next = entry.segments.find((x) => x.start > deck.segmentOffset + 0.01);
                if (next) {
                    deck.currentTime = next.start;
                    deck.pendingTime = deck.currentTime;
                    loadSource(deck);
                    applyPendingSeek(deck);
                    renderDeck(deck);
                    return;
                }
            }
            if (
                deck.index === 2 &&
                deck.isPlaying &&
                deck.trackIndex < playlists[2].length - 1
            ) {
                selectTrack(deck, deck.trackIndex + 1);
                return;
            }
            deck.isPlaying = false;
            deck.currentTime = deck.duration;
            renderDeck(deck);
        });
        media.addEventListener('error', () => {
            if (!deck.sourceReady) return;
            if (deck.sourceMode === 'native' && deck.pendingTime > 0) {
                handleSeekFailure(deck);
                return;
            }
            deck.isPlaying = false;
            deck.error = 'ERRORE MEDIA';
            renderDeck(deck);
        });
        media.addEventListener('waiting', () => renderDeck(deck));
    }
}
