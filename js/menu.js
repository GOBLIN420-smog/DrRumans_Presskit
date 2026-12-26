// MENU: apre/chiude le opzioni, mostra i pannelli e coordina il download.
import { soundButton } from './state.js';
import { mediaCatalog } from '../config/catalog.js';
import { archiveEntries, buildArchive } from './archive.js';
import { t, openLanguagePicker } from './i18n.js';

export function initializeMenu() {
    const get = (id) => document.getElementById(id),
        toggle = get('menuToggle'),
        menu = get('siteMenu'),
        dialog = get('menuDialog'),
        body = get('menuDialogBody');
    function openMenu(open) {
        menu.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', t(open ? 'menuClose' : 'menuOpen'));
    }
    toggle.onclick = () => openMenu(menu.hidden);
    document.addEventListener('presskit-language', () => openMenu(!menu.hidden));
    get('menuLanguage').onclick = () => {
        openMenu(false);
        openLanguagePicker();
    };
    document.addEventListener('pointerdown', (e) => {
        if (!menu.hidden && !get('siteNav').contains(e.target)) openMenu(false);
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !menu.hidden && !dialog.open) {
            e.preventDefault();
            openMenu(false);
            toggle.focus();
        }
    });
    function showPanel(title) {
        openMenu(false);
        get('menuDialogTitle').textContent = title;
        body.replaceChildren();
        dialog.showModal();
    }
    function createParagraph(text, cls) {
        const node = document.createElement('p');
        if (cls) node.className = cls;
        node.textContent = text;
        body.append(node);
        return node;
    }
    function createLink(label, url) {
        const a = document.createElement('a');
        a.textContent = label;
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        body.append(a);
        return a;
    }
    function createPanelButton(label, fn) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.onclick = fn;
        body.append(b);
        return b;
    }
    get('menuDialogClose').onclick = () => dialog.close();
    dialog.addEventListener('close', () => toggle.focus());
    get('menuInfo').onclick = () => {
        showPanel(t('info'));
        createParagraph('DR. RUMANS // AFTERHOURS');
        createParagraph(t('infoBody'));
    };
    get('menuBooking').onclick = () => {
        showPanel(t('booking'));
        createParagraph(t('bookingBody'));
    };
    get('menuYouTube').onclick = () => {
        showPanel('YouTube');
        createParagraph(t('youtubeBody'));
        createLink(t('watchVideo') + ' 01', 'https://youtu.be/yPsk8erU4eY');
        createLink(t('watchVideo') + ' 02', 'https://youtu.be/NzD_N58gYec');
    };
    for (const a of menu.querySelectorAll('a'))
        a.addEventListener('click', () => openMenu(false));
    get('menuSound').onclick = () => soundButton.click();
    get('mobileExpand').addEventListener('click', () => openMenu(false));
    // Il ZIP usa le stesse copie web già disponibili: preparazione e salvataggio sono due azioni separate.
    let job = null,
        archive = null,
        archiveUrl = null,
        update = null,
        onReady = null,
        onFail = null;
    function progressText(state) {
        return `${state.done}/${state.total} ${t('files')} · ${(state.bytes / 1048576).toFixed(1)} MB`;
    }
    function downloadPanel() {
        showPanel(t('download'));
        createParagraph(t('zipIntro'));
        const status = createParagraph(t('zipReady'), 'download-status'),
            bar = document.createElement('progress');
        bar.max = 1;
        bar.value = 0;
        bar.hidden = true;
        bar.setAttribute('aria-label', t('zipProgress'));
        body.append(bar);
        const start = createPanelButton(t('zipPrepare'), prepare),
            cancel = createPanelButton(t('zipCancel'), () => job?.controller.abort());
        cancel.hidden = true;
        function ready() {
            status.textContent = `${t('zipDone')} · ${(archive.size / 1048576).toFixed(1)} MB`;
            bar.hidden = true;
            start.hidden = true;
            cancel.hidden = true;
            const a = document.createElement('a');
            a.href = archiveUrl;
            a.download = 'drrumans-presskit.zip';
            a.textContent = t('zipDownload');
            body.append(a);
            a.focus();
        }
        update = (state) => {
            bar.hidden = false;
            bar.max = state.total;
            bar.value = state.done;
            status.textContent = progressText(state);
        };
        onReady = ready;
        onFail = (error) => {
            status.textContent =
                error.name === 'AbortError'
                    ? t('zipAborted')
                    : t('zipError');
            bar.hidden = true;
            start.disabled = false;
            cancel.hidden = true;
        };
        if (archive) {
            ready();
            return;
        }
        if (job) {
            start.disabled = true;
            cancel.hidden = false;
            if (job.state) update(job.state);
        }
        async function prepare() {
            if (job) return;
            const controller = new AbortController();
            job = { controller, state: null };
            start.disabled = true;
            cancel.hidden = false;
            status.textContent = t('zipStart');
            try {
                archive = await buildArchive(archiveEntries(mediaCatalog), {
                    signal: controller.signal,
                    onProgress: (state) => {
                        if (job) job.state = state;
                        update?.(state);
                    },
                });
                archiveUrl = URL.createObjectURL(archive);
                job = null;
                if (dialog.open && get('menuDialogTitle').textContent === t('download'))
                    onReady?.();
            } catch (e) {
                job = null;
                if (dialog.open && get('menuDialogTitle').textContent === t('download'))
                    onFail?.(e);
            }
        }
    }
    get('menuDownload').onclick = downloadPanel;
    dialog.addEventListener('close', () => {
        if (!dialog.open) {
            update = null;
            onReady = null;
            onFail = null;
        }
    });
    window.addEventListener('pagehide', () => {
        job?.controller.abort();
        if (archiveUrl) URL.revokeObjectURL(archiveUrl);
    });
}
