/* ZIP32: archivio non ricompresso, perché i media sono già ottimizzati. */

const enc = new TextEncoder();
const table = Uint32Array.from({ length: 256 }, (_, i) => {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
});
const crc32 = (bytes) => {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = table[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
};
const number = (n) => String(n).padStart(2, '0');
const safe = (s) =>
    s
        .replace(/[<>:"/\\|?*\x00-\x1f]/g, '-')
        .trim()
        .replace(/[. ]+$/, '') || 'file';
const ext = (src) => src.split('.').pop().split('?')[0];
const entries = (c) => {
    const list = [];
    const add = (name, src) => list.push({ name, src });
    const text = (name, data) => list.push({ name, data });
    text(
        'LEGGIMI.txt',
        'DR. RUMANS — AFTERHOURS / PRESSKIT\r\n\r\nContiene i media della versione web: foto, 20 video e sei tracce audio.\r\nI video e le sessioni lunghe mantengono le durate integrali, ma sono copie ottimizzate per il sito.\r\nI set divisi in parti sono accompagnati da una playlist M3U8 da aprire nel lettore audio.\r\n',
    );
    c.photos.forEach((f, i) => add('FOTO/' + number(i + 1) + ' - ' + safe(f.name), f.src));
    c.videos.forEach((f, i) =>
        add('VIDEO/' + number(i + 1) + ' - ' + safe(f.name) + '.' + ext(f.src), f.src),
    );
    [...c.audioA, ...c.audioB].forEach((a, i) => {
        const dir = 'AUDIO/' + number(i + 1) + ' - ' + safe(a.name);
        if (!a.segments) {
            add(dir + '.' + ext(a.src), a.src);
            return;
        }
        let m3u = '#EXTM3U\r\n';
        a.segments.forEach((p, j) => {
            const name = 'Parte ' + number(j + 1) + '.' + ext(p.src);
            add(dir + '/' + name, p.src);
            m3u +=
                '#EXTINF:' +
                Math.round(p.duration) +
                ',' +
                safe(a.name) +
                ' — ' +
                name +
                '\r\n' +
                name +
                '\r\n';
        });
        text(dir + '/Riproduci tutto.m3u8', m3u);
    });
    return list;
};
const makeHeader = (n) => {
    const bytes = new Uint8Array(n);
    return [bytes, new DataView(bytes.buffer)];
};
async function build(
    list,
    {
        signal,
        onProgress = () => {},
        fetchFile = async (url, signal) => {
            const r = await fetch(url, { signal });
            if (!r.ok) throw Error('HTTP ' + r.status);
            return new Uint8Array(await r.arrayBuffer());
        },
    } = {},
) {
    const parts = [],
        central = [];
    let offset = 0,
        centralSize = 0,
        done = 0;
    const now = new Date(),
        date =
            ((Math.max(1980, now.getFullYear()) - 1980) << 9) |
            ((now.getMonth() + 1) << 5) |
            now.getDate(),
        time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    function check() {
        if (signal?.aborted) throw new DOMException('Annullato', 'AbortError');
    }
    for (const entry of list) {
        check();
        onProgress({ done, total: list.length, name: entry.name, bytes: offset });
        let data =
            entry.data !== undefined
                ? enc.encode(entry.data)
                : await fetchFile(entry.src, signal);
        check();
        const name = enc.encode(entry.name),
            size = data.byteLength,
            crc = crc32(data);
        if (size > 0xffffffff || offset + size > 0xffffffff)
            throw Error('Archivio troppo grande');
        const [local, l] = makeHeader(30 + name.length);
        l.setUint32(0, 0x04034b50, true);
        l.setUint16(4, 20, true);
        l.setUint16(6, 0x800, true);
        l.setUint16(10, time, true);
        l.setUint16(12, date, true);
        l.setUint32(14, crc, true);
        l.setUint32(18, size, true);
        l.setUint32(22, size, true);
        l.setUint16(26, name.length, true);
        local.set(name, 30);
        const [record, c] = makeHeader(46 + name.length);
        c.setUint32(0, 0x02014b50, true);
        c.setUint16(4, 20, true);
        c.setUint16(6, 20, true);
        c.setUint16(8, 0x800, true);
        c.setUint16(12, time, true);
        c.setUint16(14, date, true);
        c.setUint32(16, crc, true);
        c.setUint32(20, size, true);
        c.setUint32(24, size, true);
        c.setUint16(28, name.length, true);
        c.setUint32(42, offset, true);
        record.set(name, 46);
        parts.push(local, data);
        central.push(record);
        offset += local.length + size;
        centralSize += record.length;
        done++;
        onProgress({ done, total: list.length, name: entry.name, bytes: offset });
    }
    check();
    const [end, e] = makeHeader(22);
    e.setUint32(0, 0x06054b50, true);
    e.setUint16(8, list.length, true);
    e.setUint16(10, list.length, true);
    e.setUint32(12, centralSize, true);
    e.setUint32(16, offset, true);
    return new Blob([...parts, ...central, end], { type: 'application/zip' });
}
export { entries as archiveEntries, build as buildArchive };
