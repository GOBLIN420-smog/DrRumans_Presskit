// Traduzioni in un solo punto: italiano, inglese, spagnolo e rumeno.
// I nomi delle tracce, dell'artista e dei file rimangono originali.
const locales = ['it', 'en', 'es', 'ro'];
const strings = {
    previous: ['Precedente', 'Previous', 'Anterior', 'Anterior'],
    next: ['Successivo', 'Next', 'Siguiente', 'Următor'],
    rewind: ['Indietro di 10 secondi', 'Back 10 seconds', 'Retroceder 10 segundos', 'Înapoi 10 secunde'],
    forward: ['Avanti di 10 secondi', 'Forward 10 seconds', 'Avanzar 10 segundos', 'Înainte 10 secunde'],
    play: ['Riproduci', 'Play', 'Reproducir', 'Redă'],
    pause: ['Pausa', 'Pause', 'Pausa', 'Pauză'],
    resume: ['Riprendi', 'Resume', 'Reanudar', 'Continuă'],
    loading: ['Caricamento…', 'Loading…', 'Cargando…', 'Se încarcă…'],
    READY: ['PRONTO', 'READY', 'LISTO', 'GATA'],
    SEEK: ['CERCA', 'SEEK', 'BUSCA', 'CAUTĂ'],
    LOAD: ['CARICA', 'LOAD', 'CARGA', 'ÎNCARCĂ'],
    PLAY: ['PLAY', 'PLAY', 'PLAY', 'PLAY'],
    PAUSE: ['PAUSA', 'PAUSE', 'PAUSA', 'PAUZĂ'],
    END: ['FINE', 'END', 'FIN', 'FINAL'],
    'PREMI PLAY': ['PREMI PLAY', 'PRESS PLAY', 'PULSA PLAY', 'APASĂ PLAY'],
    'RIPROVA SEEK': ['RIPROVA', 'RETRY SEEK', 'REINTENTA', 'REÎNCEARCĂ'],
    'ERRORE MEDIA': ['ERRORE MEDIA', 'MEDIA ERROR', 'ERROR MEDIA', 'EROARE MEDIA'],
    dragSeek: ['Trascina per cercare', 'Drag to seek', 'Arrastra para buscar', 'Trage pentru a căuta'],
    position: ['Posizione', 'Position', 'Posición', 'Poziție'],
    videoPosition: ['Posizione del video', 'Video position', 'Posición del vídeo', 'Poziția videoclipului'],
    photoPosition: ['Posizione nella galleria fotografica', 'Photo gallery position', 'Posición en la galería', 'Poziția în galerie'],
    expandAudio: ['Ingrandisci traccia', 'Expand track', 'Ampliar pista', 'Mărește piesa'],
    expandVideo: ['Ingrandisci video', 'Expand video', 'Ampliar vídeo', 'Mărește videoclipul'],
    fullscreen: ['Schermo intero', 'Fullscreen', 'Pantalla completa', 'Ecran complet'],
    exitFullscreen: ['Esci dallo schermo intero', 'Exit fullscreen', 'Salir de pantalla completa', 'Ieși din ecran complet'],
    mute: ['Disattiva audio', 'Mute audio', 'Silenciar audio', 'Dezactivează sunetul'],
    unmute: ['Attiva audio', 'Unmute audio', 'Activar audio', 'Activează sunetul'],
    menuOpen: ['Apri menu', 'Open menu', 'Abrir menú', 'Deschide meniul'],
    menuClose: ['Chiudi menu', 'Close menu', 'Cerrar menú', 'Închide meniul'],
    menu: ['Menu generale', 'Main menu', 'Menú principal', 'Meniu principal'],
    info: ['Info', 'Info', 'Información', 'Informații'],
    booking: ['Booking', 'Booking', 'Contratación', 'Booking'],
    download: ['Scarica presskit', 'Download presskit', 'Descargar presskit', 'Descarcă presskit'],
    language: ['Lingua', 'Language', 'Idioma', 'Limbă'],
    close: ['Chiudi', 'Close', 'Cerrar', 'Închide'],
    photoPrev: ['Foto precedente', 'Previous photo', 'Foto anterior', 'Fotografia anterioară'],
    photoNext: ['Foto successiva', 'Next photo', 'Foto siguiente', 'Fotografia următoare'],
    photoOpen: ['Apri foto', 'Open photo', 'Abrir foto', 'Deschide fotografia'],
    photoGo: ['Vai alla foto', 'Go to photo', 'Ir a foto', 'Mergi la fotografia'],
    photo: ['Foto', 'Photo', 'Foto', 'Fotografie'],
    of: ['di', 'of', 'de', 'din'],
    gallery: ['Galleria fotografica', 'Photo gallery', 'Galería de fotos', 'Galerie foto'],
    viewer: ['Visualizzatore fotografico', 'Photo viewer', 'Visor de fotos', 'Vizualizator foto'],
    videoToggle: ['Riproduci o metti in pausa il video', 'Play or pause video', 'Reproducir o pausar vídeo', 'Redă sau pune videoclipul pe pauză'],
    all: ['Tutto', 'All', 'Todo', 'Tot'],
    framing: ['Inquadratura', 'View', 'Vista', 'Vizualizare'],
    rotateTitle: ['Ruota lo schermo', 'Rotate your screen', 'Gira la pantalla', 'Rotește ecranul'],
    rotateText: ['Tieni il telefono in orizzontale per usare l’intera console.', 'Hold your phone horizontally to use the whole console.', 'Gira el teléfono a horizontal para usar toda la consola.', 'Ține telefonul orizontal pentru a folosi întreaga consolă.'],
    continuePortrait: ['Continua in verticale', 'Continue in portrait', 'Continuar en vertical', 'Continuă în mod portret'],
    understood: ['Ho capito', 'Got it', 'Entendido', 'Am înțeles'],
    appleHelp: ['Su iPhone e iPad, puoi aprire la console come app, senza le barre di Safari.', 'On iPhone and iPad, you can open the console as an app without Safari’s bars.', 'En iPhone y iPad, abre la consola como app sin las barras de Safari.', 'Pe iPhone și iPad poți deschide consola ca aplicație, fără barele Safari.'],
    browserHelp: ['Questo browser non permette lo schermo intero. Prova ad aprire la pagina come app.', 'This browser does not allow fullscreen. Try opening the page as an app.', 'Este navegador no permite la pantalla completa. Abre la página como app.', 'Browserul nu permite ecranul complet. Încearcă să deschizi pagina ca aplicație.'],
    appleStep1: ['Apri la pagina in Safari.', 'Open the page in Safari.', 'Abre la página en Safari.', 'Deschide pagina în Safari.'],
    appleStep2: ['Tocca Condividi, poi Aggiungi alla schermata Home.', 'Tap Share, then Add to Home Screen.', 'Pulsa Compartir y Añadir a pantalla de inicio.', 'Apasă Partajează, apoi Adaugă pe ecranul principal.'],
    appleStep3: ['Se compare, abilita Apri come app web; poi tocca Aggiungi.', 'If shown, enable Open as Web App; then tap Add.', 'Si aparece, activa Abrir como app web y pulsa Añadir.', 'Dacă apare, activează Deschide ca aplicație web și apasă Adaugă.'],
    appleStep4: ['Apri Dr. Rumans dalla schermata Home e ruota il telefono.', 'Open Dr. Rumans from the Home Screen and rotate your phone.', 'Abre Dr. Rumans desde la pantalla de inicio y gira el teléfono.', 'Deschide Dr. Rumans de pe ecranul principal și rotește telefonul.'],
    browserStep1: ['Apri la pagina nel browser del telefono.', 'Open the page in your phone browser.', 'Abre la página en el navegador del teléfono.', 'Deschide pagina în browserul telefonului.'],
    browserStep2: ['Dal menu, cerca Installa app o Aggiungi alla schermata Home.', 'In the menu, look for Install app or Add to Home Screen.', 'Busca Instalar app o Añadir a pantalla de inicio en el menú.', 'În meniu, caută Instalează aplicația sau Adaugă pe ecranul principal.'],
    browserStep3: ['Apri Dr. Rumans dalla schermata Home.', 'Open Dr. Rumans from your Home Screen.', 'Abre Dr. Rumans desde la pantalla de inicio.', 'Deschide Dr. Rumans de pe ecranul principal.'],
    infoBody: ['Presskit interattivo. Musica, video e fotografie.', 'Interactive presskit. Music, videos and photographs.', 'Presskit interactivo. Música, vídeos y fotografías.', 'Presskit interactiv. Muzică, videoclipuri și fotografii.'],
    bookingBody: ['Contatti booking in aggiornamento.', 'Booking contacts coming soon.', 'Contactos de contratación próximamente.', 'Contactele pentru booking vor fi disponibile în curând.'],
    youtubeBody: ['Video con Dr. Rumans.', 'Videos featuring Dr. Rumans.', 'Vídeos con Dr. Rumans.', 'Videoclipuri cu Dr. Rumans.'],
    watchVideo: ['Guarda video', 'Watch video', 'Ver vídeo', 'Vezi videoclipul'],
    zipIntro: ['Archivio ZIP con foto, video e audio del sito. Circa 250 MB; consigliata una connessione Wi-Fi. Le sessioni lunghe sono divise in parti e playlist.', 'ZIP archive of site photos, video and audio. About 250 MB; Wi-Fi recommended. Long sessions are split into parts and playlists.', 'Archivo ZIP con fotos, vídeos y audio. Unos 250 MB; se recomienda Wi-Fi. Las sesiones largas se dividen en partes y listas.', 'Arhivă ZIP cu fotografii, videoclipuri și audio. Aproximativ 250 MB; se recomandă Wi-Fi. Sesiunile lungi sunt împărțite în părți și playlisturi.'],
    zipReady: ['Pronto per preparare l’archivio.', 'Ready to prepare the archive.', 'Listo para preparar el archivo.', 'Gata pentru pregătirea arhivei.'],
    zipPrepare: ['Prepara ZIP', 'Prepare ZIP', 'Preparar ZIP', 'Pregătește ZIP'],
    zipCancel: ['Annulla preparazione', 'Cancel preparation', 'Cancelar preparación', 'Anulează pregătirea'],
    zipDone: ['Archivio pronto', 'Archive ready', 'Archivo listo', 'Arhivă pregătită'],
    zipDownload: ['Scarica ZIP', 'Download ZIP', 'Descargar ZIP', 'Descarcă ZIP'],
    zipAborted: ['Preparazione annullata.', 'Preparation cancelled.', 'Preparación cancelada.', 'Pregătire anulată.'],
    zipError: ['Download non completato. Riprova con una connessione stabile.', 'Download incomplete. Retry with a stable connection.', 'Descarga incompleta. Reintenta con una conexión estable.', 'Descărcare incompletă. Reîncearcă folosind o conexiune stabilă.'],
    zipStart: ['Avvio preparazione.', 'Preparing archive.', 'Preparando el archivo.', 'Se pregătește arhiva.'],
    zipProgress: ['Preparazione archivio', 'Archive preparation', 'Preparación del archivo', 'Pregătirea arhivei'],
    files: ['file', 'files', 'archivos', 'fișiere'],
};
let locale = 'it';
let chosen = false;
const storageKey = 'drrumans.language';
export function t(key) {
    return strings[key]?.[locales.indexOf(locale)] ?? key;
}
function applyLanguage() {
    document.documentElement.lang = locale;
    const textBindings = {
        '#menuInfo span': 'info', '#menuBooking span': 'booking', '#menuDownload span': 'download',
        '#nav [data-p="3"]': 'all', '#rotateTitle': 'rotateTitle', '#rotateNotice p': 'rotateText',
        '#continuePortrait': 'continuePortrait', '#fullscreenTitle': 'fullscreen', '#closeFullscreenHelp': 'understood',
    };
    const ariaBindings = {
        '#menuInfo': 'info', '#menuBooking': 'booking', '#menuDownload': 'download',
        '#siteMenu': 'menu', '#menuDialogClose': 'close', '#nav': 'framing',
        '#styles': 'gallery', '#photoViewer': 'viewer',
        '#photoPrev': 'photoPrev', '#photoNext': 'photoNext',
        '#largePrev': 'photoPrev', '#largeNext': 'photoNext', '#closePhoto': 'close',
        '#videoTap': 'videoToggle',
    };
    for (const [selector, key] of Object.entries(textBindings)) document.querySelector(selector).textContent = t(key);
    for (const [selector, key] of Object.entries(ariaBindings)) document.querySelector(selector).setAttribute('aria-label', t(key));
    for (const [attribute, target] of [['data-i18n', 'textContent'], ['data-i18n-aria', 'aria-label'], ['data-i18n-title', 'title']]) {
        document.querySelectorAll('[' + attribute + ']').forEach((el) => {
            const value = t(el.getAttribute(attribute));
            if (target === 'textContent') el.textContent = value;
            else el.setAttribute(target, value);
        });
    }
    document.dispatchEvent(new Event('presskit-language'));
}
export function openLanguagePicker() {
    const dialog = document.getElementById('languagePicker');
    dialog.querySelectorAll('[data-language]').forEach((button) => {
        button.setAttribute('aria-pressed', String(chosen && button.dataset.language === locale));
    });
    document.getElementById('closeLanguage').hidden = !chosen;
    if (!dialog.open) dialog.showModal();
}
export function initializeLanguage() {
    try {
        const saved = localStorage.getItem(storageKey);
        if (locales.includes(saved)) {
            locale = saved;
            chosen = true;
        }
    } catch { /* Il sito resta utilizzabile anche senza storage. */ }
    const dialog = document.getElementById('languagePicker');
    dialog.querySelectorAll('[data-language]').forEach((button) => {
        button.onclick = () => {
            locale = button.dataset.language;
            chosen = true;
            try { localStorage.setItem(storageKey, locale); } catch { /* sessione corrente */ }
            applyLanguage();
            dialog.close();
        };
    });
    dialog.addEventListener('cancel', (event) => {
        if (!chosen) event.preventDefault();
    });
    document.getElementById('closeLanguage').onclick = () => dialog.close();
    applyLanguage();
    if (!chosen) openLanguagePicker();
}
