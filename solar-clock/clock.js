const terms = [
    ['立春', 0, 0, '风把第一点青，写上枝头'],
    ['雨水', -1, 6, '一滴雨，敲开一池春水'],
    ['惊蛰', -1, 7, '一道春雷，惊醒山河'],
    ['春分', -1, 8, '纸鸢乘风，昼夜平分'],
    ['清明', -1, 1, '一炷清香，遥寄故人'],
    ['谷雨', 2, 10, '新茶叶上，留住最后一场春雨'],
    ['立夏', 4, 2, '小荷初露，一池入夏'],
    ['小满', 16, 3, '麦粒渐盈，还留几分青'],
    ['芒种', 5, 11, '风一过，田野就有了潮声'],
    ['夏至', -1, 13, '日光把白昼，拉到最长'],
    ['小暑', 6, 12, '竹影移上窗，凉风入座'],
    ['大暑', 17, 2, '蜻蜓落定，一池水都静了'],
    ['立秋', 8, 14, '一叶落，天下秋'],
    ['处暑', -1, 15, '晚风一到，收起手中扇'],
    ['白露', -1, 10, '草叶上，悬着一小片天'],
    ['秋分', -1, 15, '一半是日光，一半是月色'],
    ['寒露', -1, 1, '雁过长空，秋水渐寒'],
    ['霜降', -1, 16, '霜沿着叶脉，写满一夜白'],
    ['立冬', 9, 4, '银杏把秋天，叠成一柄扇'],
    ['小雪', -1, 5, '第一片雪，轻轻落下'],
    ['大雪', 22, 5, '松枝低了，山中更静了'],
    ['冬至', 10, 17, '长夜尽头，冰里藏着光'],
    ['小寒', 11, 1, '冷雾过树梢，结出一枝白'],
    ['大寒', 23, 4, '一枝红梅，先替春天落款']
];
const turn = Math.PI * 2, step = turn / 24;
const mod = (n, m = 24) => (n % m + m) % m;
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const smooth = (n) => n * n * (3 - 2 * n);
const pivot = [154, 465, 778, 1091, 154, 464, 765, 1033, 146, 464, 780, 1073, 179, 470, 779, 1073, 184, 470, 765, 1066, 178, 465, 766, 1070];
function clock(initial, notify) {
    let i = initial, was = i, at = 0, elapsed = 0, next = 1000, running = true, from = i, goal = i, position = i, glint = -3000, scrub = false;
    let reading = false;
    let W = 420, H = 800, X = 210, Y = 345, R = 137, S = 1, small = false, foot = 0, seeked = false;
    function resize(w, h, card = false) {
        W = w;
        H = h;
        small = card;
        X = card ? W * .47 : W / 2;
        S = small ? Math.min(W / 442, H / 511) : Math.min(W / 420, H / 710);
        R = 136 * S;
        Y = small ? H * .409 : Math.max(264 * S, H * .441);
        foot = small ? H * .807 : Y + 197 * S + Math.min(65 * S, (H - 710 * S) * .22 + 15 * S);
    }
    function select(index, manual = true, drag = false) {
        reading = false;
        index = mod(index);
        if (manual) {
            running = false;
            seeked = true;
            glint = elapsed;
        }
        if (index !== i) {
            was = i;
            i = index;
            at = elapsed;
            from = position;
            goal = from + mod(i - from + 12) - 12;
            scrub = drag;
        }
        next = elapsed + 1000;
        notify(i, running, manual);
    }
    function toggle() { reading = false; running = !running; seeked = true; glint = elapsed; next = elapsed + 1000; notify(i, running, true); }
    function tap(x, y, drag = false) {
        const dx = x - X, dy = y - Y, d = Math.hypot(dx, dy) / S;
        if (d <= 33) {
            if (!drag)
                toggle();
            return true;
        }
        if (d < 201 && Math.abs(dy) < 194 * S) {
            const b = Math.round(Math.atan2(dx, -dy) / step);
            if (!drag || mod(b) !== i || running)
                select(b, true, drag);
            return true;
        }
        return false;
    }
    function frame(c, pics, millis, serif = 'serif', onlyArt = false) {
        elapsed += Math.min(millis, 1250);
        if (running && elapsed >= next) {
            const advance = 1 + Math.floor((elapsed - next) / 1000), landing = next + (advance - 1) * 1000;
            select(i + advance, false);
            at = landing;
            next = landing + 1000;
        }
        const t = elapsed / 1000, f = elapsed - at;
        const phase = running ? clamp(f / 1000) : mod(f / 1600, 1);
        const kick = Math.exp(-f / 169), relax = Math.exp(-f / 490);
        const blend = smooth(clamp(f / (scrub ? 80 : running ? 102 : 265)));
        const s = 1 - Math.pow(1 - clamp(f / (scrub ? 100 : running ? 196 : 345)), 3);
        position = from + (goal - from) * s;
        const wind = running ? .032 * Math.sin(phase * Math.PI) : .017 * Math.sin(f * .0032);
        const a = position * step + wind, gold = '#ebce8e', white = '#fff2ce';
        function disk(x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, turn); c.fill(); }
        function ring(x, y, r, color, w, start = 0, end = turn) { c.beginPath(); c.arc(x, y, r, start, end); c.lineWidth = w; c.strokeStyle = color; c.stroke(); }
        function line(x, y, x2, y2, stroke, w) { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = stroke; c.stroke(); }
        // Native Lynx can flatten transparent gradient stops to opaque black.
        // Circular paths only: no transparent gradient rectangles, including on rotated hands.
        function halo(x, y, r, col, n) {
            const count = r > 46 ? 18 : 12;
            const peak = clamp(n, 0, .985);
            let outer = 0;
            c.save();
            c.fillStyle = 'rgb(' + col + ')';
            for (let j = count; j > 0; j--) {
                const edge = j / count, q = (j - .64) / count;
                const v = peak * Math.pow(1 - q, 2.2);
                c.globalAlpha = (v - outer) / (1 - outer);
                c.beginPath();
                c.arc(x, y, r * edge, 0, turn);
                c.fill();
                outer = v;
            }
            c.restore();
        }
        function text(str, x, y, size, color, font = serif) {
            c.font = size + 'px ' + font;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = color;
            c.fillText(str, x, y);
        }
        function bg(id, alpha = 1) {
            const b = terms[id][2], hd = pics[4 + b];
            const more = b >= 6, img = hd || pics[more ? 3 : 0] || pics[0], ext = more && pics[3];
            c.globalAlpha = alpha;
            if (!img) {
                c.fillStyle = '#0b1b1d';
                c.fillRect(0, 0, W, H);
            }
            else if (hd) {
                const iw = img.naturalWidth || img.width || (b === 6 ? 1024 : 864);
                const ih = img.naturalHeight || img.height || (b === 6 ? 1536 : 1728);
                const zoom = 1.012 + .006 * Math.sin(t * .23 + b) + (id === i ? .025 * kick + .016 * (1 - relax) : .02);
                const fit = Math.max(W / iw, H / ih) * zoom;
                const sw = Math.min(iw, W / fit), sh = Math.min(ih, H / fit);
                const px = b === 6 ? .365 : .5 + .045 * Math.sin(t * .29);
                const py = b === 6 ? .72 : b === 1 ? .35 : b === 12 ? .24 : .45 + .036 * Math.sin(t * .21);
                c.drawImage(img, (iw - sw) * px, (ih - sh) * py, sw, sh, 0, 0, W, H);
            }
            else {
                const n = ext ? b - 6 : b % 6, tile = ext ? 362 : 512, cols = ext ? 4 : 3;
                const size = tile - 8, sw = size * clamp(W / H, .64, 1), sh = size * clamp(H / W, .64, 1);
                const px = ext ? .5 : [.13, .31, .84, .19, .80, .66][n];
                const sx = 4 + n % cols * tile + (size - sw) * px, sy = 4 + Math.floor(n / cols) * tile + (size - sh) * (ext ? .5 : .28);
                const k = (img.naturalWidth || img.width || (tile * cols)) / (tile * cols);
                c.drawImage(img, sx * k, sy * k, sw * k, sh * k, 0, 0, W, H);
            }
            c.fillStyle = '#01090c';
            c.globalAlpha = alpha * [.29, .46, .15, .42, .35, .28, .17, .22, .43, .39, .4, .49, .47, .44, .4, .34, .56, .33][b];
            c.fillRect(0, 0, W, H);
            c.globalAlpha = 1;
        }
        c.save();
        if (blend < 1 && terms[i][2] !== terms[was][2] && pics[0]) {
            bg(was);
            bg(i, blend);
        }
        else
            bg(i);
        // A dimmer lower half keeps the verse legible without a native gradient brush.
        c.save();
        c.fillStyle = '#010909';
        c.globalAlpha = .1;
        c.fillRect(0, 0, W, H);
        const bands = 60, rows = c.canvas?.height || Math.round(H * 2);
        for (let j = 1; j <= bands; j++) {
            const y = Math.round(rows * (.49 + .51 * (j - 1) / bands)), end = Math.round(rows * (.49 + .51 * j / bands));
            c.globalAlpha = .695 * ((j - .5) / bands) ** 1.16;
            c.fillRect(0, y * H / rows, W, (end - y) * H / rows);
        }
        c.restore();
        if (onlyArt) {
            c.restore();
            return;
        }
        const snow = i >= 19 && i !== 23, rain = [1, 2, 4, 5].includes(i), autumn = [12, 13, 17, 18].includes(i);
        for (let j = 0; j < (rain ? 58 : snow ? 64 : 25); j++) {
            const seed = j * 71.791, sp = mod(seed, 1), speed = (.028 + sp * .042) * (rain ? 12 : snow ? 2.2 : autumn ? 1.75 : .42);
            const x = W * mod(seed * .33 + .042 * Math.sin(t * .4 + seed), 1), y = H * mod(seed * .16 + t * speed * (rain || snow || autumn ? 1 : -1), 1);
            c.globalAlpha = (.34 + .25 * Math.sin(seed + t * 1.3)) * (.34 + sp * .63);
            if (i === 4)
                c.globalAlpha *= .32;
            if (i === 1)
                c.globalAlpha *= .68;
            if (rain)
                line(x, y, x - 1.7 * S, y + 14 * S, '#ddf1e7', .68 * S);
            else if (autumn && j % 3 === 1) {
                c.save();
                c.translate(x, y);
                c.rotate(t + seed);
                c.scale(.32 + .18 * Math.sin(t + seed), 1);
                disk(0, 0, 4.6 * S, j % 2 ? '#ff9336' : '#ffc164');
                c.restore();
            }
            else
                disk(x, y, (.55 + sp * 1.6) * S, snow ? '#f5fdff' : '#ffe797');
        }
        c.globalAlpha = 1;
        if (i === 2) {
            const q = mod(f, 2800);
            halo(X, Y - 75 * S, 300 * S, '194,198,255', .5 * Math.exp(-q / 189) + .23 * Math.exp(-Math.abs(q - 248) / 64));
        }
        if (rain) {
            for (let j = 0; j < 5; j++) {
                const phase = mod(t * .45 + j * .39, 1);
                c.save();
                c.translate(W * (.06 + mod(j * .618, .87)), H * ((i === 1 ? .72 : .56) + (i === 1 ? .22 : .3) * mod(j * .84, 1)));
                c.scale(S, S * .24);
                ring(0, 0, 3 + phase * 48, 'rgba(190,226,214,' + (.23 * (1 - phase) ** 2) + ')', 1.2);
                c.restore();
            }
        }
        c.translate(X, Y);
        c.scale(S, S);
        halo(0, 0, 232, '1,9,8', .58);
        const radius = R / S;
        disk(0, 0, radius, 'rgba(7,15,12,.115)');
        ring(0, 0, radius + 7, 'rgba(246,214,145,.42)', .62);
        ring(0, 0, radius - 7, 'rgba(246,214,145,.32)', .56);
        ring(0, 0, radius - 11, 'rgba(246,214,145,.15)', .48);
        for (let j = 0; j < 144; j++) {
            const m = j % 6 === 0, cardinal = j % 36 === 0, r = radius + 4, inner = r - (cardinal ? 16 : m ? 11 : 4), x = Math.sin(step * j / 6), y = -Math.cos(step * j / 6);
            line(x * r, y * r, x * inner, y * inner, m ? 'rgba(255,228,166,.95)' : 'rgba(243,218,161,.46)', cardinal ? 1.28 : m ? .98 : .65);
            if (cardinal)
                disk(x * 119, y * 119, 1.6, gold);
        }
        // Feather the lettering with circular strokes, independent of host shader support.
        c.save();
        for (let band = 0; band < 12; band++) {
            c.globalAlpha = (terms[i][2] === 4 ? .076 : .051) * (1 - .21 * Math.cos(band * .27));
            ring(0, 0, 171, '#040d0e', 54 - 4.75 * band);
        }
        c.restore();
        if (i === 4)
            offerings(f / 1000);
        for (let j = 0; j < 24; j++) {
            const v = j * step, lit = j === i, rr = lit ? 174 : 169;
            const x = Math.sin(v) * rr, y = -Math.cos(v) * rr;
            if (lit)
                halo(x, y, 36 + 15 * kick, '255,179,59', .49 + .32 * kick);
            c.shadowColor = '#07100d';
            c.shadowBlur = 5;
            text(terms[j][0], x, y, lit ? 21 + 2 * kick : small ? 15.65 : 15, lit ? '#fff1bc' : j % 6 === 0 ? '#ffe2aa' : running ? 'rgba(255,248,222,.85)' : 'rgba(255,248,222,.98)');
            c.shadowBlur = 0;
        }
        c.save();
        c.rotate(a);
        halo(0, -71, 73, '255,197,92', .12);
        if (i !== 2 && i !== 4)
            line(0, -5, 0, -143, 'rgba(253,225,168,.45)', .78);
        if ([9, 15, 17, 19].includes(terms[i][1]))
            line(0, -8, 0, -89, 'rgba(255,226,129,.82)', 1.5);
        function hand(h, alpha) {
            if (alpha < .01)
                return;
            const id = terms[h][1], img = pics[id >= 12 ? 2 : 1], j = id % 12;
            c.globalAlpha = id === 9 ? alpha * .90 : alpha;
            if (img) {
                const k = (img.naturalWidth || img.width || 1254) / 1254, sx = Math.floor(j % 4 * 313.5), sy = Math.floor(j / 4) * 418 + 4;
                const l = (id === 9 ? .288 : id === 4 ? .39 : .336) * (.92 + .08 * alpha);
                c.save();
                c.shadowColor = 'rgba(255,204,110,.35)';
                c.shadowBlur = 6;
                c.scale(l, .322 * (.86 + .14 * alpha));
                c.drawImage(img, (sx + 4) * k, sy * k, 305 * k, 408 * k, sx + 4 - pivot[id], -405, 305, 408);
                c.restore();
            }
            else {
                line(0, 0, 0, -118, gold, 1.4);
                for (let p = 0; p < 6; p++) {
                    c.save();
                    c.translate(0, -48 - p * 11);
                    c.rotate((p % 2 ? 1 : -1) * .61);
                    c.scale(.27, 1);
                    disk(0, -12, 13, white);
                    c.restore();
                }
            }
        }
        function polygon(xy, color, stroke, w = .7) {
            c.beginPath();
            c.moveTo(xy[0], xy[1]);
            for (let k = 2; k < xy.length; k += 2)
                c.lineTo(xy[k], xy[k + 1]);
            c.closePath();
            c.fillStyle = color;
            c.fill();
            if (stroke) {
                c.lineWidth = w;
                c.strokeStyle = stroke;
                c.stroke();
            }
        }
        function drop(x, y, r) {
            halo(x, y, r * 2, '181,237,255', .33);
            disk(x, y, r, 'rgba(12,49,58,.66)');
            ring(x, y, r, '#bfedfc', 1.1);
            ring(x, y, r * .82, '#e3fcff', r * .24, .08, 2.2);
            disk(x - r * .37, y - r * .45, r * .23, '#f0ffff');
            disk(x + r * .18, y - r * .56, r * .085, 'white');
        }
        function lightning() {
            const age = mod(f, 2800), power = Math.exp(-age / 335) + .52 * Math.exp(-Math.abs(age - 271) / 53);
            const salt = age < 95 ? 1 : age < 234 ? 2 : 3;
            const random = (v) => mod(Math.sin(76.9 * v + salt) * 4027.31, 1) - .5;
            function fork(x, y, X1, Y1, w, count, branch) {
                c.beginPath();
                c.moveTo(x, y);
                const ends = [];
                for (let b = 1; b <= count; b++) {
                    const q = b / count, z = Math.sin(Math.PI * q);
                    const xx = x + (X1 - x) * q + z * (random(b * .63 + x) * w * 6 + 6 * Math.sin(13 * q + x));
                    const yy = y + (Y1 - y) * q + random(b * .77 + y) * 4 * z;
                    c.lineTo(xx, yy);
                    if (!branch && b % 5 === 3 && b < count - 2)
                        ends.push([xx, yy, b]);
                }
                c.lineJoin = 'round';
                c.lineCap = 'round';
                c.strokeStyle = 'rgba(141,141,255,.25)';
                c.lineWidth = 5 * w;
                c.stroke();
                c.shadowColor = '#a1a1ff';
                c.shadowBlur = 10;
                c.strokeStyle = '#d6d8ff';
                c.lineWidth = w * 1.75;
                c.stroke();
                c.shadowBlur = 0;
                c.strokeStyle = '#ffffff';
                c.lineWidth = w;
                c.stroke();
                for (const e of ends)
                    fork(e[0], e[1], e[0] + (e[2] % 2 ? -1 : 1) * (27 + random(e[2]) * 21), e[1] - 16 - random(e[2] * 5) * 34, .46, 10, true);
            }
            halo(0, -74, 139, '174,168,255', .25 + .42 * power);
            halo(0, -142, 49, '188,198,255', .81);
            fork(0, 0, 0, -143, 1.35 + power * .85, 32, false);
        }
        // Qingming paper offerings drift upwards, quietly turning along a central crease.
        function offerings(age) {
            c.save();
            const sheets = [
                [-79, 3, 16, .3], [-29, -77, 12, 1.2], [42, 46, 14, 2.4], [-42, 92, 8, 3.1],
                [82, 9, 7, 4.2], [-114, -65, 6, 5.2], [1, 55, 5, 6.4], [13, -111, 5, 1.1]
            ];
            for (const [x, y, r, offset] of sheets) {
                const u = age * (.77 + .026 * r), p = mod(y - 44 * (u - .55) + 130, 260) - 130;
                const v = offset + 2.84 * u, px = x + 13 * Math.sin(v * .7) + 9 * Math.sin(p * .032 + v * .4);
                const depth = clamp((135 - Math.hypot(px, p)) / 31);
                if (depth < .01)
                    continue;
                c.save();
                c.translate(px, p);
                c.rotate(.61 * Math.sin(v) + offset + u * .46);
                const angle = .82 * Math.sin(v * .85 + .16) + .18;
                const lean = r * (.29 + .18 * Math.cos(v));
                c.scale(r * (.25 + .75 * Math.abs(angle)), r);
                c.globalAlpha = depth * (r > 9 ? .95 : .67);
                c.fillStyle = angle > .08 ? '#e9e0ca' : '#c2baa7';
                // Round cut paper with a square central opening and gently buckled edges.
                c.beginPath();
                for (let j = 0; j <= 36; j++) {
                    const q = j * turn / 36, xx = Math.cos(q), yy = Math.sin(q);
                    const xx1 = xx * (1 + .07 * Math.sin(q * 7 + offset)) + .085 * yy * yy;
                    const yy1 = yy + xx * xx * lean / r + .053 * Math.cos(q * 9) + .064 * Math.sin(q * 5 + offset);
                    if (!j)
                        c.moveTo(xx1, yy1);
                    else
                        c.lineTo(xx1, yy1);
                }
                c.closePath();
                c.moveTo(-.26, -.25);
                c.lineTo(-.26, .27);
                c.lineTo(.26, .27);
                c.lineTo(.26, -.25);
                c.closePath();
                c.fill();
                // A singed fragment curling away from the lower edge.
                if (r > 9) {
                    polygon([-.82, .78, -.69, .79, -.55, .84, -.39, .97, -.13, 1.02, -.48, 1.04, -.66, .98], '#6b5240');
                    line(-.64, .92, -.48, 1.02, '#ed9957', .047);
                    line(-.22, .32, -.52, .91, 'rgba(107,93,71,.25)', .03);
                }
                line(-.05, -.92, -.05, -.35, 'rgba(255,255,238,.58)', .04);
                line(-.05, .36, -.05, .97, 'rgba(255,255,238,.58)', .04);
                c.restore();
            }
            c.restore();
        }
        function incense() {
            const age = f / 1000, fire = .8 + .12 * Math.sin(age * 8) + .07 * Math.sin(age * 17);
            c.save();
            // A red bamboo handle and a cylindrical stick of sandalwood.
            line(0, -6, 0, -126, '#271b16', 5.2);
            line(0, -6, 0, -38, '#a63725', 3.7);
            line(-1, -12, -1, -38, '#ee9266', .76);
            line(0, -38, 0, -116, '#b7834b', 4.3);
            line(-1.25, -38, -1.25, -115, '#ffe3a6', 1.1);
            line(1.53, -38, 1.53, -117, '#5d3626', .8);
            for (let j = 0; j < 17; j++)
                line(-1.7, -39 - j * 4.5, 1.7, -38.6 - j * 4.5, 'rgba(54,26,10,.18)', .48);
            line(0, -114, 0, -124, '#44201b', 4.4);
            line(0, -117, 0, -124, '#ff4a1e', 4.6);
            line(0, -119, 0, -124, '#ffd382', 2.5);
            polygon([-2.1, -122, -2.8, -129, -1.5, -132, .5, -130, 2.1, -131, 2.2, -123, .6, -121], '#c3b9a7', '#e5ded2', .35);
            for (let j = 0; j < 5; j++)
                line(-2.1, -124 - j * 1.36, 1.7, -123 - j * 1.26, 'rgba(52,44,37,.65)', .58);
            halo(0, -121, 28, '255,62,11', fire);
            halo(0, -121, 12, '255,126,37', fire);
            disk(0, -121, 1.98, '#fff1c5');
            c.translate(0, -130);
            c.rotate(-a);
            // Smoke rises in world coordinates even while the dial is turning.
            for (let j = 0; j < 12; j++) {
                const k = j / 11 - .5;
                c.lineWidth = 1.12 + 2.2 * (.5 - Math.abs(k));
                c.lineJoin = 'round';
                c.strokeStyle = '#ecf0eb';
                c.beginPath();
                c.moveTo(0, 1);
                for (let m = 1; m <= 41; m++) {
                    const v = m / 41;
                    const dx = -99 * Math.pow(v, 1.37) + Math.sin(v * 14 - age * 3.1 + k * .77) * 16 * Math.sqrt(v) + k * 26 * v;
                    const dy = -96 * v + 7 * Math.sin(v * 11 - age * 2 + k * 2) * v;
                    c.lineTo(dx, dy);
                    if (m % 6 === 0 || m === 41) {
                        c.globalAlpha = .29 * (1 - v) ** 1.32;
                        c.stroke();
                        c.beginPath();
                        c.moveTo(dx, dy);
                    }
                }
            }
            for (let j = 0; j < 7; j++) {
                const p = mod(age * .72 + j * .37, 1);
                c.globalAlpha = .86 * (1 - p);
                disk(-p * (9 + 5 * j) + Math.sin(p * 8 + j) * 4, -p * (25 + j * 6), .58 + (1 - p) * .42, '#ffb666');
            }
            c.restore();
        }
        function sceneHand(h) {
            const wave = Math.sin(t * 4.3), mist = '#e4f6ff';
            if (h === 1) {
                const travel = mod(f / 970, 1), z = 116 - 99 * travel ** 1.8;
                line(0, -140, 0, -z, '#d3f6ff', 1.36);
                polygon([-1, -z - 35, 5, -z, -5, -z], 'rgba(180,229,255,.51)');
                drop(0, -z, 9.1);
                drop(0, -(z + 142) * .5, 3);
                for (let k = 0; k < 3; k++) {
                    const p = mod(travel + k / 3, 1);
                    c.save();
                    c.rotate(-a);
                    c.scale(1, .38);
                    ring(0, 0, 10 + 78 * p, 'rgba(191,234,251,' + (.66 * (1 - p)) + ')', 1.4);
                    c.restore();
                }
            }
            else if (h === 2)
                lightning();
            else if (h === 3) {
                const x = wave * 6;
                c.beginPath();
                c.moveTo(0, 0);
                c.quadraticCurveTo(-10, -39, x, -100);
                c.strokeStyle = white;
                c.lineWidth = 1;
                c.stroke();
                c.save();
                c.translate(x, -102 + 4 * wave);
                c.rotate(wave * .17);
                for (const b of [-1, 1]) {
                    c.save();
                    c.scale(b, 1);
                    polygon([0, -28, 28, -8, 0, 26], '#f7d89a', gold);
                    polygon([0, -27, 27, -8, 0, -7], b === 1 ? '#c64b27' : '#2d605c');
                    polygon([0, -6, 25, -7, 0, 24], b === 1 ? '#2f5956' : '#ce5329');
                    polygon([1, 4, 13, -2, 1, 16], '#ffebbb');
                    line(0, -25, 0, 23, white, .75);
                    c.beginPath();
                    c.moveTo(22, 0);
                    c.bezierCurveTo(4, 16, 39 + wave * 6, 32, 12, 55 + wave * 6);
                    c.lineWidth = 2;
                    c.strokeStyle = b === 1 ? '#ffc578' : '#f45831';
                    c.stroke();
                    c.restore();
                }
                c.restore();
            }
            else if (h === 4)
                incense();
            else if (h === 9) {
                const width = 23 + 4 * wave;
                for (let q = 6; q > 0; q--) {
                    const r = width * q / 6;
                    polygon([0, 0, -r, -142, r, -142], 'rgba(255,173,54,.135)');
                }
                for (let k = -4; k <= 4; k++)
                    line(0, 0, k * 5, -138, 'rgba(255,222,127,.49)', .65);
                halo(0, -114, 68, '255,151,29', .91);
                disk(0, -114, 14, '#ffdf82');
                disk(0, -114, 12, '#fff5bd');
                for (let k = 0; k < 16; k++) {
                    const ang = turn * k / 16 + t * .24;
                    line(17 * Math.cos(ang), -114 + 17 * Math.sin(ang), 22 * Math.cos(ang), -114 + 22 * Math.sin(ang), white, .85);
                }
            }
            else if (h === 13) {
                const spread = running ? .56 + .24 * Math.cos(phase * Math.PI) : .5 + .25 * Math.cos(t * 1.65);
                c.save();
                c.translate(0, -30);
                for (let k = -10; k < 10; k++) {
                    const q = k * spread / 10, j = (k + 1) * spread / 10;
                    polygon([0, 0, 94 * Math.sin(q), -94 * Math.cos(q), 94 * Math.sin(j), -94 * Math.cos(j)], k % 2 ? '#e4ac6f' : '#f6d8a4', '#976339', .55);
                    line(83 * Math.sin(q), -83 * Math.cos(q), 83 * Math.sin(j), -83 * Math.cos(j), '#a52e1b', 1.8);
                    line(0, 0, 43 * Math.sin(q), -43 * Math.cos(q), '#98542d', 2.8);
                }
                disk(0, 0, 3, '#ffecb2');
                line(0, 1, 0, 23, '#b44628', 3);
                c.restore();
            }
            else if (h === 14) {
                polygon([0, 0, -12, -70, 0, -138, 9, -50], '#488241', '#baca61');
                line(0, -3, 0, -132, '#dcf693', 1.1);
                drop(0, -88 + wave * 4, 12);
                drop(1, -49, 4.5);
            }
            else if (h === 15) {
                c.save();
                c.translate(0, -99);
                c.rotate(-a);
                halo(0, 0, 66, '255,193,94', .55);
                disk(0, 0, 24, '#ffce77');
                c.beginPath();
                c.arc(0, 0, 24, -Math.PI / 2, Math.PI / 2);
                c.closePath();
                c.fillStyle = '#1e334d';
                c.fill();
                c.beginPath();
                c.arc(9, -1, 8, -1.85, 1.84);
                c.quadraticCurveTo(15, 0, 7, -9);
                c.fillStyle = '#fffadc';
                c.fill();
                disk(-10, 0, 6, '#fff9d9');
                ring(0, 0, 24, '#ffebc4', 1.1);
                c.restore();
                line(0, -7, 0, -74, white, 1.45);
            }
            else if (h === 16) {
                for (let k = 0; k < 5; k++) {
                    c.save();
                    c.translate((k % 2 ? -1 : 1) * k * 7, -115 + k * 16);
                    c.rotate(-a + .35);
                    const size = k === 0 ? 1.1 : .57, up = -14 * Math.cos(t * 4 - k * .6);
                    c.scale(size, size);
                    for (const side of [-1, 1]) {
                        c.save();
                        c.scale(side, 1);
                        c.beginPath();
                        c.moveTo(0, 1);
                        c.quadraticCurveTo(9, -11 + up * .66, 26, up);
                        c.quadraticCurveTo(10, -5 + up * .66, 1, 5);
                        c.fillStyle = '#ffefd3';
                        c.fill();
                        c.restore();
                    }
                    c.restore();
                }
            }
            else if (h === 17) {
                c.beginPath();
                c.moveTo(0, -8);
                c.bezierCurveTo(-39, -55, -17, -95, 0, -129);
                c.bezierCurveTo(36, -80, 27, -48, 0, -8);
                c.fillStyle = '#b25324';
                c.fill();
                c.strokeStyle = '#e4f7fc';
                c.lineWidth = 1.3;
                c.stroke();
                line(0, -1, 0, -129, '#f5dab2', 1.4);
                for (let k = 0; k < 9; k++) {
                    const y = -30 - k * 9;
                    for (const side of [-1, 1])
                        line(0, y, side * (8 + 10 * Math.sin(k * .44)), y - 14, '#ffdbad', .65);
                }
                for (let k = 0; k < 78; k++) {
                    const p = mod(k * .618, 1);
                    disk(Math.sin(k * 17.34) * 18 * Math.sin(p * Math.PI), -19 - 104 * p, .55 + .75 * Math.cos(k) ** 2, 'rgba(219,245,255,.81)');
                }
            }
            else if (h === 19) {
                for (let m = 0; m < 4; m++) {
                    c.save();
                    c.translate(0, -27 - m * 29);
                    c.rotate(t * .48 + m);
                    const r = 6 + m * m * 1.63;
                    halo(0, 0, r * 2, '182,220,255', .36);
                    for (let k = 0; k < 6; k++) {
                        c.rotate(turn / 6);
                        line(0, 0, 0, -r, mist, 1.24);
                        for (const side of [-1, 1]) {
                            line(0, -r * .59, side * r * .27, -r * .81, mist, 1);
                            line(0, -r * .34, side * r * .26, -r * .54, mist, .8);
                        }
                    }
                    c.restore();
                }
            }
        }
        c.save();
        c.scale(1 + .043 * kick, 1 + .043 * kick);
        if (terms[i][1] < 0)
            sceneHand(i);
        else
            hand(i, 1);
        c.restore();
        c.globalAlpha = 1;
        halo(0, -143, 19, '255,178,67', .94);
        disk(0, -143, 3.1, white);
        ring(0, -143, 5.9, 'rgba(255,224,155,.62)', .6);
        c.restore();
        const glow = (Math.sin(t * 1.65) + 1) * .5;
        halo(0, 0, 30 + glow * 8 + kick * 34, '255,170,55', .67);
        ring(0, 0, 12, 'rgba(249,211,139,.65)', .74);
        disk(0, 0, 9.5, '#76532c');
        disk(0, 0, 8.2, '#e7bb67');
        disk(0, 0, 5.6, '#fff1b1');
        halo(0, 0, 13, '255,249,208', .85);
        disk(0, 0, 3.5, '#fffdf1');
        if (running)
            ring(0, 0, 14.5, white, 1.05, -turn / 4, -turn / 4 + turn * clamp(1 - (next - elapsed) / 1000));
        const p = clamp((elapsed - glint) / 1000);
        if (p < 1)
            ring(0, 0, 17 + p * 57, 'rgba(254,230,170,' + (.72 * (1 - p) ** 2) + ')', .95);
        c.restore();
        c.save();
        c.translate(W / 2, foot);
        c.scale(S, S);
        if (small) {
            text(reading ? terms[i][3] : seeked ? (running ? '轻点节气，停在此刻' : '轻点圆心，继续流转') : '轻点节气，停在这一刻', 0, 0, 15, white);
        }
        else {
            for (let k = -1; k <= 1; k += 2) {
                line(k * 61, 0, k * 103, 0, 'rgba(250,219,163,.54)', .66);
                c.save();
                c.translate(k * 57, 0);
                c.rotate(turn / 8);
                c.fillStyle = gold;
                c.fillRect(-1.8, -1.8, 3.6, 3.6);
                c.restore();
            }
            text(terms[i][0][0], -21, 0, 34, white);
            text(terms[i][0][1], 21, 0, 34, white);
            c.shadowColor = 'rgba(1,7,9,.9)';
            c.shadowBlur = 6;
            text(terms[i][3], 0, 44, 17.8, '#fff0cf');
        }
        c.restore();
    }
    function sync(sec) {
        if (!running || !Number.isFinite(sec))
            return;
        const beat = mod(Math.floor(sec)), part = mod(sec, 1) * 1000;
        if (i !== beat)
            select(beat, false);
        next = elapsed + 1000 - part;
        at = elapsed - part;
    }
    return { frame, resize, tap, select, toggle, sync, read() { select(i); reading = true; }, pause() { running = false; }, get index() { return i; }, get playing() { return running; }, get layout() { return { X, Y, S, foot }; } };
}
