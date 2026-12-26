// STATO: i tre riproduttori condividono la stessa struttura dati.
// Il DOM indica come appare una console; lo stato indica cosa sta facendo.
import { mediaCatalog } from '../config/catalog.js';
import { select, clamp } from './dom.js';

export const rig = select('#rig');
export const soundButton = select('#sound');
export const playerVideo = select('#vis');
export const videoStatus = select('#status');
export const navigationAudio = select('#audioNav');
export const deckLabels = ['Deck A', 'Video', 'Deck B'];
export const playlists = [mediaCatalog.audioA, mediaCatalog.videos, mediaCatalog.audioB];
const deckIds = ['A', 'V', 'B'];

// I due deck laterali sono elementi audio; al centro usiamo il video già presente nell'HTML.
export const decks = deckIds.map((id, index) => ({
    id,
    index,
    trackIndex: 0,
    currentTime: 0,
    jogAngle: 0,
    jogTime: 0,
    isPlaying: false,
    duration: playlists[index][0].duration,
    segmentOffset: 0,
    segmentDuration: 0,
    isDragging: false,
    buttons: [],
    pendingTime: null,
    media: index === 1 ? playerVideo : new Audio(),
    error: '',
    playbackVersion: 0,
    sourceVersion: 0,
    sourceReady: false,
    sourceMode: '',
    seekIssued: null,
    seekAttempts: 0,
    seekTimer: null,
    playPromise: null,
}));

export const videoDeck = decks[1];
export const sliders = [];

// Restituisce la scheda del contenuto corrente nel catalogo.
export function currentItem(deck) {
    return playlists[deck.index][deck.trackIndex];
}

// Se un lungo set è diviso in parti, trova quella che contiene il tempo richiesto.
export function currentSegment(deck) {
    const entry = currentItem(deck);
    if (!entry.segments) return { ...entry, start: 0 };
    return (
        entry.segments.findLast(
            (segment) =>
                segment.start <= Math.min(deck.currentTime, entry.duration - 0.001) + 0.001,
        ) || entry.segments[0]
    );
}

// Trasforma il tempo locale di un segmento nel tempo assoluto del set.
export function mediaTime(deck) {
    return clamp(deck.segmentOffset + deck.media.currentTime, 0, deck.duration);
}
