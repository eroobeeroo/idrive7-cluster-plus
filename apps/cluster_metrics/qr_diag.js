'use strict';
/*
 * qr_diag.js - the app's own log (cluster_metrics.log, which survives an overnight park) as QR codes on the
 * cluster, for a phone photo when the head unit's files can't be reached. Same codes as the kit's QR log
 * (kit/qrlog.js: "MGULOG2 ..." pages, newest first), auto-cycling one page every CYCLE_MS.
 */
const qr = require('./kit/qr');
const qrlog = require('./kit/qrlog');

const CYCLE_MS = 8000;
const QR_VERSION = 15;          // qrlog 'large': 77 modules, the easiest to photograph
const REBUILD_MS = 15000;

function buildPages(logFile, head) {
    let text;
    try { text = qrlog.logText(logFile); } catch (e) { text = '(log unreadable: ' + (e && e.message || e) + ')'; }
    let pages = null;
    try { pages = qrlog.pages(text, 'large', head); } catch (e) { pages = null; }
    const out = [];
    (pages || []).forEach((buf) => { try { out.push(qr.encode(buf, { version: QR_VERSION, ecl: 'L' })); } catch (e) { /* skip */ } });
    return out;
}

/** White page, the code centred with a 4-module quiet zone, a caption above it. */
function draw(cv, q, idx, n, head) {
    const WHITE = [255, 255, 255, 255], BLACK = [0, 0, 0, 255];
    cv.clear(WHITE);
    const capH = 34;
    if (!q) {
        cv.text(head + ': no log yet', 12, 30, 20, BLACK, { font: 'bold', literal: true });
        return;
    }
    const quiet = 4, total = q.size + quiet * 2;
    const cell = Math.max(2, Math.floor(Math.min(cv.w, cv.h - capH) / total));
    const px = cell * total;
    const ox = Math.floor((cv.w - px) / 2), oy = capH + Math.floor((cv.h - capH - px) / 2);
    for (let y = 0; y < q.size; y++) {
        for (let x = 0; x < q.size; x++) {
            if (q.get(x, y)) cv.fillRect(ox + (quiet + x) * cell, oy + (quiet + y) * cell, cell, cell, BLACK);
        }
    }
    cv.text('LOG ' + (idx + 1) + ' / ' + n + '  -  photo each, it cycles', 12, 24, 18, BLACK, { font: 'bold', literal: true });
}

module.exports = { buildPages, draw, CYCLE_MS, REBUILD_MS };
