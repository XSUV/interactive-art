// 万物时钟 · the tick at noon is 立春. Each row pairs a botanical specimen with its habitat.
const terms = [
    ['立春', 0, 0, '风把第一点青，写上枝头'],
    ['雨水', 12, 1, '一丝柳色，牵来半江雨'],
    ['惊蛰', 1, 0, '春雷一响，桃花醒了'],
    ['春分', 3, 3, '半日春光，半日花香'],
    ['清明', 13, 1, '山色洗过，白玉兰初开'],
    ['谷雨', 14, 0, '檐下藤花，滴着暮春的雨'],
    ['立夏', 15, 0, '一朵白绒，坐着风远行'],
    ['小满', 16, 3, '麦粒渐盈，还留几分青'],
    ['芒种', 5, 3, '风一过，田野就有了潮声'],
    ['夏至', 4, 2, '日光走得慢，荷尖染了红'],
    ['小暑', 6, 0, '竹影移上窗，凉风入座'],
    ['大暑', 17, 2, '蜻蜓落定，一池水都静了'],
    ['立秋', 18, 3, '草尖一低，风里已有秋意'],
    ['处暑', 19, 2, '暑气散尽，茉莉还香'],
    ['白露', 2, 1, '草叶上，悬着一小片天'],
    ['秋分', 20, 4, '昼夜平分，桂香各得一半'],
    ['寒露', 7, 1, '一汀芦雪，白到水天尽头'],
    ['霜降', 8, 4, '霜落无声，枫林一夜红'],
    ['立冬', 9, 4, '银杏把秋天，叠成一柄扇'],
    ['小雪', 21, 5, '初雪落在晚菊的衣襟上'],
    ['大雪', 22, 5, '松枝低了，山中更静了'],
    ['冬至', 10, 5, '长夜尽头，冰里藏着光'],
    ['小寒', 11, 5, '冷雾过树梢，结出一枝白'],
    ['大寒', 23, 5, '一枝红梅，先替春天落款']
];
const turn = Math.PI * 2, step = turn / 24;
const mod = (n, m = 24) => (n % m + m) % m;
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const smooth = (n) => n * n * (3 - 2 * n);
const pivot = [154, 465, 778, 1091, 154, 464, 765, 1033, 146, 464, 780, 1073, 179, 470, 779, 1073, 184, 470, 765, 1066, 178, 465, 766, 1070];
function clock(initial, notify) {
    let i = initial, was = i, at = 0, elapsed = 0, next = 4200, running = true, from = i, goal = i, position = i, glint = -3000, scrub = false;
    let W = 420, H = 800, X = 210, Y = 345, R = 137, S = 1, small = false, foot = 0, seeked = false;
    function resize(w, h, card = false) {
        W = w;
        H = h;
        small = card;
        X = W / 2;
        S = small ? Math.min(W / 420, H / 511) : Math.min(W / 420, H / 710);
        R = 136 * S;
        Y = small ? H * .409 : Math.max(264 * S, H * .441);
        foot = small ? Y + 209 * S : Y + 197 * S + Math.min(65 * S, (H - 710 * S) * .22 + 15 * S);
    }
    function select(index, manual = true, drag = false) {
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
        next = elapsed + 4200;
        notify(i, running, manual);
    }
    function toggle() { running = !running; seeked = true; glint = elapsed; next = elapsed + 4200; notify(i, running, true); }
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
        elapsed += Math.min(millis, 100);
        if (running && elapsed >= next)
            select(i + 1, false);
        const t = elapsed / 1000, f = elapsed - at, blend = smooth(clamp(f / (scrub ? 190 : 1120))), s = smooth(clamp(f / (scrub ? 120 : 930)));
        position = from + (goal - from) * s;
        const a = position * step, gold = '#ebce8e', white = '#fff2ce';
        function disk(x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, turn); c.fill(); }
        function ring(x, y, r, color, w, start = 0, end = turn) { c.beginPath(); c.arc(x, y, r, start, end); c.lineWidth = w; c.strokeStyle = color; c.stroke(); }
        function line(x, y, x2, y2, stroke, w) { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = stroke; c.stroke(); }
        function halo(x, y, r, col, n) {
            if (c.createRadialGradient) {
                const g = c.createRadialGradient(x, y, 0, x, y, r);
                g.addColorStop(0, 'rgba(' + col + ',' + n + ')');
                g.addColorStop(.34, 'rgba(' + col + ',' + n * .36 + ')');
                g.addColorStop(1, 'rgba(' + col + ',0)');
                c.fillStyle = g;
                c.fillRect(x - r, y - r, r * 2, r * 2);
            }
            else {
                disk(x, y, r * .42, 'rgba(' + col + ',' + n * .2 + ')');
            }
        }
        function text(str, x, y, size, color, font = serif) {
            c.font = size + 'px ' + font;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = color;
            c.fillText(str, x, y);
        }
        function bg(id, alpha = 1) {
            const b = terms[id][2], img = pics[0];
            c.globalAlpha = alpha;
            c.fillStyle = ['#142b20', '#122a32', '#102729', '#382419', '#351913', '#1c2938'][b];
            if (!img)
                c.fillRect(0, 0, W, H);
            if (img) {
                const z = 1.022 + .012 * Math.sin(t * .21 + b) + .025 * (b % 3);
                const u = clamp(W / H, .64, 1), v = clamp(H / W, .64, 1);
                const sw = 504 * u / z, sh = 504 * v / z;
                const cx = [.13, .31, .84, .19, .80, .66][b] + .058 * Math.sin(t * .17);
                const sx = 4 + b % 3 * 512 + (504 - sw) * cx, sy = 4 + Math.floor(b / 3) * 512 + (504 - sh) * (.23 + .11 * Math.cos(t * .14));
                const k = (img.naturalWidth || img.width || 1536) / 1536;
                c.drawImage(img, sx * k, sy * k, sw * k, sh * k, 0, 0, W, H);
            }
            c.fillStyle = ['rgba(5,15,10,.18)', 'rgba(4,16,21,.39)', 'rgba(1,18,20,.24)', 'rgba(27,12,3,.25)', 'rgba(20,6,4,.24)', 'rgba(4,13,26,.26)'][b];
            c.fillRect(0, 0, W, H);
        }
        c.save();
        if (blend < 1 && terms[i][2] !== terms[was][2] && pics[0]) {
            bg(was);
            bg(i, blend);
            c.globalAlpha = 1;
        }
        else
            bg(i);
        const shade = c.createLinearGradient(0, 0, 0, H);
        shade.addColorStop(0, 'rgba(5,10,9,.10)');
        shade.addColorStop(.46, 'rgba(1,8,8,.12)');
        shade.addColorStop(1, 'rgba(1,9,9,.75)');
        c.fillStyle = shade;
        c.fillRect(0, 0, W, H);
        if (onlyArt) {
            c.restore();
            return;
        }
        const snow = i >= 19, rain = [1, 4, 5].includes(i), autumn = i >= 15 && i < 19;
        for (let j = 0; j < (rain ? 58 : snow ? 64 : 25); j++) {
            const seed = j * 71.791, sp = mod(seed, 1), speed = (.028 + sp * .042) * (rain ? 5 : snow ? 1 : autumn ? .8 : .24);
            const x = W * mod(seed * .33 + .042 * Math.sin(t * .4 + seed), 1), y = H * mod(seed * .16 + t * speed * (rain || snow || autumn ? 1 : -1), 1);
            c.globalAlpha = (.34 + .25 * Math.sin(seed + t * 1.3)) * (.34 + sp * .63);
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
        if (i === 2 && t % 6 < .6) {
            halo(W * .69, 0, W * .8, '219,234,230', .16 * Math.sin(t % 6 / .6 * Math.PI) ** 2);
        }
        if (rain) {
            for (let j = 0; j < 5; j++) {
                const phase = mod(t * .45 + j * .39, 1);
                c.save();
                c.translate(W * (.06 + mod(j * .618, .87)), H * (.56 + .3 * mod(j * .84, 1)));
                c.scale(S, S * .24);
                ring(0, 0, 3 + phase * 48, 'rgba(190,226,214,' + (.23 * (1 - phase) ** 2) + ')', 1.2);
                c.restore();
            }
        }
        c.translate(X, Y);
        c.scale(S, S);
        halo(0, 0, 232, '1,9,8', .58);
        const radius = R / S;
        disk(0, 0, radius, 'rgba(7,15,12,.16)');
        ring(0, 0, radius + 7, 'rgba(246,214,145,.54)', .62);
        ring(0, 0, radius - 7, 'rgba(246,214,145,.32)', .56);
        ring(0, 0, radius - 11, 'rgba(246,214,145,.15)', .48);
        for (let j = 0; j < 144; j++) {
            const m = j % 6 === 0, cardinal = j % 36 === 0, r = radius + 4, inner = r - (cardinal ? 16 : m ? 11 : 4), x = Math.sin(step * j / 6), y = -Math.cos(step * j / 6);
            line(x * r, y * r, x * inner, y * inner, m ? 'rgba(255,228,166,.95)' : 'rgba(243,218,161,.46)', cardinal ? 1.28 : m ? .98 : .65);
            if (cardinal)
                disk(x * 119, y * 119, 1.6, gold);
        }
        if (c.createRadialGradient) {
            const shadow = c.createRadialGradient(0, 0, 143, 0, 0, 202);
            shadow.addColorStop(0, 'rgba(2,8,8,0)');
            shadow.addColorStop(.48, 'rgba(1,6,7,.43)');
            shadow.addColorStop(1, 'rgba(1,6,7,0)');
            c.fillStyle = shadow;
            c.fillRect(-203, -203, 406, 406);
        }
        for (let j = 0; j < 24; j++) {
            const v = j * step, lit = j === i, rr = lit ? 174 : 169;
            const x = Math.sin(v) * rr, y = -Math.cos(v) * rr;
            if (lit)
                halo(x, y, 36, '255,179,59', .45);
            c.shadowColor = '#07100d';
            c.shadowBlur = 7;
            text(terms[j][0], x, y, lit ? 19.5 : small ? 15.6 : 15.3, lit ? '#fff1bc' : j % 6 === 0 ? '#ffe2aa' : 'rgba(255,248,222,.98)');
            c.shadowBlur = 0;
        }
        c.save();
        c.rotate(a);
        halo(0, -71, 73, '255,197,92', .12);
        line(0, -5, 0, -143, 'rgba(253,225,168,.52)', .78);
        if ([9, 15, 17, 19].includes(terms[i][1]))
            line(0, -8, 0, -89, 'rgba(255,226,129,.82)', 1.5);
        function hand(h, alpha) {
            if (alpha < .01)
                return;
            const id = terms[h][1], img = pics[id >= 12 ? 2 : 1], j = id % 12;
            c.globalAlpha = alpha;
            if (img) {
                const k = (img.naturalWidth || img.width || 1254) / 1254, sx = Math.floor(j % 4 * 313.5), sy = Math.floor(j / 4) * 418 + 4;
                const l = (id === 14 ? .24 : id === 9 ? .246 : .292) * (.92 + .08 * alpha);
                c.save();
                c.shadowColor = 'rgba(255,204,110,.35)';
                c.shadowBlur = 6;
                c.scale(l, .301 * (.86 + .14 * alpha));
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
        if (was !== i && s < 1)
            hand(was, 1 - s);
        hand(i, was === i ? 1 : s);
        c.globalAlpha = 1;
        halo(0, -143, 19, '255,178,67', .94);
        disk(0, -143, 3.1, white);
        ring(0, -143, 5.9, 'rgba(255,224,155,.62)', .6);
        c.restore();
        const glow = (Math.sin(t * 1.65) + 1) * .5;
        halo(0, 0, 36 + glow * 8, '255,170,55', .67);
        ring(0, 0, 13.5, 'rgba(249,211,139,.65)', .74);
        disk(0, 0, 9.5, '#76532c');
        disk(0, 0, 8.2, '#e7bb67');
        disk(0, 0, 5.6, '#fff1b1');
        halo(0, 0, 13, '255,249,208', .85);
        disk(0, 0, 3.5, '#fffdf1');
        if (running)
            ring(0, 0, 16.4, white, 1.05, -turn / 4, -turn / 4 + turn * clamp(1 - (next - elapsed) / 4200));
        const p = clamp((elapsed - glint) / 1000);
        if (p < 1)
            ring(0, 0, 17 + p * 57, 'rgba(254,230,170,' + (.72 * (1 - p) ** 2) + ')', .95);
        c.restore();
        c.save();
        c.translate(X, foot);
        c.scale(S, S);
        if (small) {
            text(seeked ? (running ? '轻点节气，停在此刻' : '轻点圆心，继续流转') : '轻点节气，停在这一刻', 0, 0, 15, white);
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
            text(terms[i][3], 0, 43, 16, '#f6e4bf');
        }
        c.restore();
    }
    return { frame, resize, tap, select, toggle, pause() { running = false; }, get index() { return i; }, get playing() { return running; }, get layout() { return { X, Y, S, foot }; } };
}
