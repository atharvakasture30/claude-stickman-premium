// Captions follow the RECORDING, not the script (the user's rule, 2026-11-22).
// The user's ElevenLabs audio is transcribed (Whisper) and compared word by word with the script.
// Where they agree, the caption keeps the script's own token (its spelling, capitals and punctuation:
// "favourite", "2036", "Emma's"). Where the recording differs, the caption shows what was actually said:
//   - a word said differently ("mint" for "chocolate", "gonna" for "going to") → the heard word;
//   - a script word the voice skipped → dropped from the captions;
//   - extra words in the recording (an ad-lib, an unscripted "WHAT?!") → added at their time.
// Spelling variants and small mishearings of the same word (favourite/favorite, Marcus/Markus) count as
// the same word. A real Whisper mishearing can be corrected per episode with "captionFixes": {"heard": "Shown"}.
//
//   node tools/spoken.mjs --selftest
import { fileURLToPath } from 'node:url';

/** Spoken words only: drop [directions] and <tags>. */
export const spoken = s => (s || '').replace(/\[[^\]]*\]/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
export const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').trim();
export const toks = s => norm(spoken(s).replace(/-/g, ' ')).split(/\s+/).filter(Boolean);

const NUMWORD = /^(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|and|oh|point|percent|times|\d+)$/;

function lev(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[b.length];
}
/** The same spoken word: identical, or a spelling variant / tiny mishearing (same start, ≤ 1 edit per 4 letters). */
export const sameWord = (a, b) => a === b || (a.length > 2 && a.slice(0, 3) === b.slice(0, 3) && lev(a, b) <= Math.max(1, Math.floor(Math.min(a.length, b.length) / 4)));

/** Consonant skeleton: how a stretch of words sounds, roughly (vowels, h, w, y and doubled letters dropped). */
const skeleton = words => words.join('').toLowerCase().replace(/'/g, '').replace(/ph/g, 'f').replace(/ck|c|q/g, 'k').replace(/z/g, 's').replace(/x/g, 'ks')
  .replace(/[aeiouhwy]/g, '').replace(/(.)\1+/g, '$1');
/**
 * Whisper heard the same sounds (a mishearing, not a change): "When he" / "Honey", "How" / "Why",
 * "could've" / "could have", "She" / "He". Real wording changes ("mint" for "chocolate") differ by more.
 */
export function soundsAlike(scriptWords, heardWords) {
  const a = skeleton(scriptWords), b = skeleton(heardWords);
  const n = Math.max(a.length, b.length);
  return lev(a, b) <= (n <= 3 ? 1 : Math.floor(n / 4));
}

/**
 * Caption tokens for one audio section.
 * shots: [{ i, vo }] in order; sw: the script words (toks of every vo, in order); hw: heard words
 * [{ w, t0, raw? }]; match[q] = index into hw of script word q (-1 = not heard); T[q] = time of script word q;
 * shotOffset[i] = the shot's first-word time in the section.
 * The script and the recording are walked together. Script tokens heard as written are anchors; between two
 * anchors, the script's stretch is compared with what was heard there: the same sounds keep the script's
 * words (a mishearing), anything else shows what was heard (changed, skipped or added words).
 * → { out: [{ text, t, shot, heard? }], diffs: [{ t, script, heard, kept? }] } (times in section seconds)
 */
export function spokenCaptions({ shots, sw, hw, match, T, shotOffset }) {
  const out = [], diffs = [];
  // the script as caption tokens, each with its first script-word index
  const tk = [];
  let p = 0;
  for (const { i, vo } of shots) {
    for (const r of spoken(vo).split(' ').filter(Boolean)) {
      const k = toks(r).length;
      if (!k) { const last = tk[tk.length - 1]; if (last && last.i === i) last.r += ' ' + r; continue; } // a lone dash or symbol
      tk.push({ r, i, p, k });
      p += k;
    }
  }
  const hostAt = t => { let host = shots[0]?.i; for (const s of shots) if (shotOffset[s.i] !== undefined && shotOffset[s.i] <= t + 1e-6) host = s.i; return host; };
  const sentenceStart = () => !out.length || /[.!?…]["”']?$/.test(out[out.length - 1].text);
  // heard words as caption text: Whisper's own text when known (case, punctuation), else the word, capitalised
  // at a sentence start; words split from one Whisper piece ("2036" → two thousand …) show once
  const heardText = js => {
    const res = [];
    let prevKey = null;
    for (const j of js) {
      const h = hw[j];
      const key = `${h.t0}|${h.raw ?? h.w}`;
      if (key === prevKey) continue;
      prevKey = key;
      let text = (h.raw || h.w).trim();
      if (!h.raw && (text === 'i' || text.startsWith("i'"))) text = 'I' + text.slice(1);
      if (res.length ? /[.!?…]["”']?$/.test(res[res.length - 1].text) : sentenceStart()) text = text[0].toUpperCase() + text.slice(1);
      res.push({ text, t: h.t0 });
    }
    return res;
  };
  let lastJ = -1;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, x) => a + x);
  // resolve the stretch between the previous anchor and the next one (`next`, whose first heard word is endJ)
  const flush = (S, endJ, next, nextT) => {
    const H = range(lastJ + 1, endJ);
    if (!S.length && !H.length) return;
    const sText = S.map(s => s.r).join(' ');
    if (S.length && H.length && soundsAlike(S.flatMap(s => toks(s.r)), H.map(j => hw[j].w))) {
      S.forEach(s => out.push({ text: s.r, t: T[s.p], shot: s.i }));
      diffs.push({ t: T[S[0].p], script: sText, heard: heardText(H).map(w => w.text).join(' '), kept: true });
      return;
    }
    const ws = heardText(H);
    if (S.length && ws.length) {
      const punct = (S[S.length - 1].r.match(/[.!?…,;:]+["”']?$/) || [''])[0];
      if (punct && !/[.!?…,;:]["”']?$/.test(ws[ws.length - 1].text)) ws[ws.length - 1].text += punct;
    }
    const prevT = out.length ? out[out.length - 1].t : -Infinity;
    for (const w of ws) {
      let shot;
      if (S.length) shot = S.every(s => s.i === S[0].i) ? S[0].i : hostAt(w.t);
      // words added between two lines belong to the nearer one ("But" right before "Before he can…")
      else if (next && next.i !== out[out.length - 1]?.shot) shot = nextT - w.t < w.t - prevT ? next.i : out[out.length - 1]?.shot ?? next.i;
      else shot = out.length ? out[out.length - 1].shot : hostAt(w.t);
      out.push({ ...w, shot, heard: true });
    }
    diffs.push({ t: ws[0]?.t ?? T[S[0].p], script: sText, heard: ws.map(w => w.text).join(' ') });
  };
  const nextMatched = q => { for (; q < sw.length; q++) if (match[q] >= 0) return match[q]; return hw.length; };
  let span = [];
  for (const x of tk) {
    const js = [];
    let same = true;
    for (let q = x.p; q < x.p + x.k; q++) {
      const j = match[q];
      if (j >= 0 && j > lastJ) { js.push(j); if (!sameWord(sw[q], hw[j].w)) same = false; } else same = false;
    }
    let anchor = null;
    if (/\d/.test(x.r)) {
      // a number the script writes in digits ("2036") and the voice says in words: keep the script's digits
      const j0 = lastJ + 1 + 0, j1 = nextMatched(x.p + x.k);
      const gap = range(j0, j1);
      if (gap.length && gap.every(j => NUMWORD.test(hw[j].w))) anchor = { j0, j1: j1 - 1, t: hw[j0].t0 };
    }
    if (!anchor && same) anchor = { j0: Math.min(...js), j1: Math.max(...js), t: T[x.p] };
    if (!anchor) { span.push(x); continue; }
    flush(span, anchor.j0, x, anchor.t);
    span = [];
    // words added in front of a sentence ("But before…"): the script's capital follows Whisper's own case
    let text = x.r;
    const h0 = hw[anchor.j0];
    if (out[out.length - 1]?.heard && /^[A-Z][a-z]/.test(text) && h0?.raw && /^[a-z]/.test(h0.raw.trim())) text = text[0].toLowerCase() + text.slice(1);
    out.push({ text, t: anchor.t, shot: x.i });
    lastJ = anchor.j1;
  }
  flush(span, hw.length, null, Infinity);
  return { out, diffs };
}

// ---- self-test -------------------------------------------------------------------------------------------
function selftest() {
  // the same edit-distance alignment as episode.mjs (exact or 3-letter near matches)
  const align = (sw, hw) => {
    const n = sw.length, m = hw.length;
    const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
    for (let i = 0; i <= n; i++) D[i][0] = i;
    for (let j = 0; j <= m; j++) D[0][j] = j;
    const sub = (a, b) => (a === b ? 0 : a.slice(0, 3) === b.slice(0, 3) ? 0.4 : 1);
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + sub(sw[i - 1], hw[j - 1].w), D[i - 1][j] + 1, D[i][j - 1] + 1);
    const match = new Array(n).fill(-1);
    for (let i = n, j = m; i > 0 && j > 0;) {
      if (Math.abs(D[i][j] - (D[i - 1][j - 1] + sub(sw[i - 1], hw[j - 1].w))) < 1e-9) { match[i - 1] = j - 1; i--; j--; }
      else if (Math.abs(D[i][j] - (D[i - 1][j] + 1)) < 1e-9) i--;
      else j--;
    }
    return match;
  };
  const run = (vos, heard, raw = false) => {
    const shots = vos.map((vo, i) => ({ i, vo }));
    const sw = shots.flatMap(s => toks(s.vo));
    const hw = heard.split(' ').map((w, k) => ({ w: norm(w), t0: k * 0.4, ...(raw ? { raw: w } : {}) }));
    const match = align(sw, hw);
    const T = sw.map((_, q) => (match[q] >= 0 ? hw[match[q]].t0 : 0));
    const shotOffset = {};
    let q = 0;
    shots.forEach(s => { shotOffset[s.i] = T[q] ?? 0; q += toks(s.vo).length; });
    return spokenCaptions({ shots, sw, hw, match, T, shotOffset });
  };
  const text = r => r.out.map(x => x.text).join(' ');
  const cases = [
    ['identical keeps the script text', run(['My favourite flavour is chocolate.'], 'my favorite flavor is chocolate'), 'My favourite flavour is chocolate.'],
    ['a changed word shows what was said', run(['I want chocolate ice cream.'], 'i want mint ice cream'), 'I want mint ice cream.'],
    ['a skipped word is dropped', run(['She really, truly loves you.'], 'she truly loves you'), 'She truly loves you.'],
    ['an ad-lib is added', run(['Then who was the best man?'], 'then who was the best man oh no'), 'Then who was the best man? Oh no'],
    ['digits said as words keep the digits', run(['It is 2036 now.'], 'it is two thousand and thirty six now'), 'It is 2036 now.'],
    ['a contraction heard in full keeps the script (same sounds)', run(["You could've won."], 'you could have won'), "You could've won."],
    ['a Whisper mishearing keeps the script', run(['When he wants pizza, she says no.'], 'honey wants pizza she says no'), 'When he wants pizza, she says no.'],
    ['an added word joins the next line', run(['He joins a team.', 'Before he can finish, she laughs.'], 'He joins a team. But before he can finish, she laughs.', true), 'He joins a team. But before he can finish, she laughs.'],
  ];
  let fail = 0;
  for (const [name, r, want] of cases) {
    const got = text(r);
    const ok = got === want;
    if (!ok) fail++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  captions follow the audio: ${name}${ok ? '' : `\n      want "${want}"\n      got  "${got}"`}`);
  }
  console.log(fail ? `${fail} caption test(s) failed` : `${cases.length}/${cases.length} caption tests passed`);
  process.exit(fail ? 1 : 0);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv.includes('--selftest')) selftest();
