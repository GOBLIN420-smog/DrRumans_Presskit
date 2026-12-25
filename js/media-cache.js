// CACHE: il desktop carica il file come Blob per permettere il seek affidabile
// anche se il server non gestisce correttamente le richieste HTTP Range.
import { decks } from './state.js';
const mediaCache = new Map();
export const usesMouse = matchMedia('(pointer: fine)').matches;
export function blobSource(entry, isVideo) {
    if (!mediaCache.has(entry.src)) {
        const request = fetch(entry.src)
            .then((response) => {
                if (!response.ok) throw Error('HTTP ' + response.status);
                return response.blob();
            })
            .then((blob) => {
                if (!blob.size) throw Error('empty media');
                return URL.createObjectURL(
                    new Blob([blob], {
                        type: entry.mime || (isVideo ? 'video/mp4' : 'audio/mp4'),
                    }),
                );
            })
            .catch((error) => {
                mediaCache.delete(entry.src);
                throw error;
            });
        mediaCache.set(entry.src, request);
        // Liberiamo dalla cache soltanto i file che nessun riproduttore sta usando.
        if (mediaCache.size > 8) {
            for (const [sourceUrl, request] of mediaCache) {
                if (mediaCache.size <= 8) break;
                if (sourceUrl === entry.src || decks.some((deck) => deck.loaded === sourceUrl))
                    continue;
                mediaCache.delete(sourceUrl);
                request.then(URL.revokeObjectURL, () => {});
            }
        }
    }
    return mediaCache.get(entry.src);
}
