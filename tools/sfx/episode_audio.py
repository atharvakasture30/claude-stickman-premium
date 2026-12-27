"""Full episode soundtrack: narration + music (ducked under the voice) + per-set ambience +
automatic and scripted sound effects → public/episodes/<slug>/mix.wav (stems in out/audio/<slug>/).

    .venv/Scripts/python -I tools/sfx/episode_audio.py <slug>

Scripted cues: shot "sfx": [{"t": 0.4, "name": "boom", "vol": -6, "dur": 1.2}], t = seconds into the shot.
               or a file: {"t": "@laughing", "file": "sfx/laugh.mp3", "vol": -6} (path under public/, peak-normalised).
Automatic: whoosh into cards, whip/flash cuts, ticks + chime on stat overlays, hits on titles.
Music: episode "music": [{"shot": 0, "mood": "curious"}, {"shot": 14, "mood": "tension"}] or a file:
       {"shot": 0, "file": "music/my_track.mp3", "vol": -18} (path under public/); optional "lead" (seconds before the
       shot) and "fadeIn" (seconds; 0 keeps an opening hit intact).
"""
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from scipy.io import wavfile  # noqa: E402

import music as M  # noqa: E402
import sfxlib as S  # noqa: E402
import sfx_gamer as GM  # noqa: E402

SR = S.SR
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
slug = sys.argv[1]
D = os.path.join(ROOT, 'public', 'episodes', slug)
ep = json.load(open(os.path.join(D, 'episode.json'), encoding='utf-8'))
tm = json.load(open(os.path.join(D, 'timing.json'), encoding='utf-8'))
TOTAL = tm['total'] + 1.0
N = int(TOTAL * SR)
S.seed(42)

OUTDOOR = {'suburb', 'city', 'park', 'stadium', 'rooftop', 'apartments', 'school', 'fair', 'campus', 'town', 'hill'}
BUSY = {'corridor', 'cafeteria', 'fair', 'auditorium', 'dancehall'}  # crowd murmur under the ambience (crowded variants)
NIGHT = {'night', 'interiorNight', 'luxeNight', 'dusk', 'rooftopNight', 'cityNight', 'stadiumNight', 'aquarium'}


def load_wav(path):
    sr, x = wavfile.read(path)
    integer = x.dtype.kind == 'i'
    x = x.astype(np.float64)
    if integer:
        x /= 32768.0
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    if sr != SR:
        raise SystemExit(f'{path}: expected {SR} Hz, got {sr}')
    return x


def decode(path):
    """Any audio file → float stereo at SR via ffmpeg."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


class Bus:
    # float32 buses (2026-12-17): five float64 stereo buses of a 58-min episode were 13 GB, and the master's temporaries
    # pushed the build past 20 GB, which starved the machine (renders were killed for low memory); float32 halves it
    # and the master mixes in place
    def __init__(self):
        self.x = np.zeros((N, 2), dtype=np.float32)

    def add(self, t, y, db=0.0):
        if y.ndim == 1:
            y = S.stereo(y)
        i = int(round(t * SR))
        if i < 0:
            y, i = y[-i:], 0
        m = min(len(y), N - i)
        if m > 0:
            self.x[i:i + m] += y[:m] * 10 ** (db / 20)


vo, mus, amb, fx = Bus(), Bus(), Bus(), Bus()


def cue(spec, words, fallback=0.0):
    """Same word-cue syntax as src/episode/cue.ts: number, '@word', '@word#2', '@word+0.1'."""
    import re
    if spec is None:
        return fallback
    if isinstance(spec, (int, float)):
        return float(spec)
    m = re.match(r"^@([a-z0-9']+)(?:#(\d+))?([+-][\d.]+)?$", str(spec).strip(), re.I)
    if not m:
        return fallback
    hits = [t for w, t in (words or []) if w == m.group(1).lower()]
    if not hits:
        return fallback
    n = int(m.group(2) or 1)
    return hits[min(n, len(hits)) - 1] + float(m.group(3) or 0)


# --- narration ------------------------------------------------------------------------------
draft = tm.get('draft', False)
if not draft:
    for sec in tm['sections']:
        if sec.get('file'):  # chunked episodes: chunks not voiced yet have no file
            vo.add(sec['start'], load_wav(os.path.join(ROOT, 'public', sec['file'])), 0)


# --- ElevenLabs sound pack (2026-12-04) ---------------------------------------------------------
# Files in public/sfx/el/ named <name>.mp3 or <name>_<n>.mp3 (whoosh, swoosh, whip, impact, flash, zoom, click, pop,
# riser, title, transition, notify, buzz, chime, glint, heartbeat, subdrop, door, footsteps…) replace the synthesized
# sound of that name; variants rotate deterministically so repeated cuts don't sound identical.
import glob as _glob
_EL_DIR = os.path.join(ROOT, 'public', 'sfx', 'el')
_EL_CACHE = {}
def _el_files(name):
    if name not in _EL_CACHE:
        fs = sorted(_glob.glob(os.path.join(_EL_DIR, name + '.mp3')) + _glob.glob(os.path.join(_EL_DIR, name + '_*.mp3')) + _glob.glob(os.path.join(_EL_DIR, name + '.wav')) + _glob.glob(os.path.join(_EL_DIR, name + '_*.wav')))
        _EL_CACHE[name] = fs
    return _EL_CACHE[name]
_EL_DECODED = {}
def el(name, fallback, k=0, dur=None):
    """the ElevenLabs file for `name` (variant k) if the pack has one, else the synthesized fallback (a callable)"""
    fs = _el_files(name)
    if not fs:
        return fallback()
    f = fs[k % len(fs)]
    if f not in _EL_DECODED:
        y = decode(f)
        _EL_DECODED[f] = y / (np.max(np.abs(y)) + 1e-9)
    y = _EL_DECODED[f]
    if dur:
        y = S.fade(y[: int(dur * SR)], 0.01, 0.2)
    # match the loudness of the synthesized sound it replaces (RMS over the active part), so every mix level tuned
    # for the synthesized library still holds: peak-normalised ElevenLabs sub drops (RMS -5 dB) drowned the voice
    if name in ('climax',):  # a build-up's whole point is its peak: keep the file's own (peak-normalised) shape
        return y
    try:
        ref = fallback()
        def _rms(z):
            m = np.abs(z).mean(axis=1) if z.ndim > 1 else np.abs(z)
            act = m > m.max() * 0.05
            return float(np.sqrt((z[act] ** 2).mean())) if act.any() else 0.0
        r_ref, r_y = _rms(ref), _rms(y)
        if r_ref > 0 and r_y > 0:
            y = y * min(4.0, r_ref / r_y)
    except Exception:
        pass
    return y

# --- ambience per 3D shot (crossfaded) ------------------------------------------------------
for i, shot in enumerate(ep['shots']):
    st, du = tm['shots'][i]['start'], tm['shots'][i]['dur']
    if shot.get('kind') == 'card':
        continue
    if shot.get('hush'):  # "the background noise fades out completely": no ambience under this shot (2026-11-30)
        continue
    seg = du + 0.3
    set_ = shot.get('set', 'suburb')
    night = shot.get('time') in NIGHT
    if set_ in OUTDOOR:
        a = S.ambience(seg, 0.12)
        if night:
            a = S.stereo(S.lp(S.pink(seg), 900) * 0.04, width=1)
            for c in range(int(seg * 3)):
                ch = S.osc(4300, 0.05) * np.sin(np.pi * S.t_axis(0.05) / 0.05) * 0.03
                j = int((c / 3 + 0.1) * SR)
                a[j:j + len(ch)] += S.stereo(ch, 0.5 - (c % 2))[: max(0, min(len(ch), len(a) - j))]
        if set_ == 'stadium':
            crowd = S.bp(S.pink(seg), 300, 2500) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * S.t_axis(seg)))
            a += S.stereo(S.norm(crowd) * 0.15, width=1)
        if set_ == 'apartments':
            # a building fire instead of birds: roar + flame rush + wood crackle, a siren far off
            a = S.stereo(S.lp(S.brown(seg), 300) * 0.03, width=1) + S.fire_bed(seg, 0.16) + S.siren(seg, 0.05, 0.75)
    else:
        a = S.stereo(S.lp(S.pink(seg), 500) * 0.05 + S.lp(S.brown(seg), 120) * 0.04, width=1)
    if set_ in BUSY and (shot.get('variant', 0) % 2 == 0 or shot.get('variant') == 3) and not (shot.get('fx') or {}).get('rewind'):
        a = a + S.crowd_chatter(seg, 0.12 if set_ == 'fair' else 0.09)
    amb.add(st - 0.15, S.fade(a, 0.15, 0.15), -2)

# --- sound effects ----------------------------------------------------------------------------
LIB = {
    'whoosh': lambda d: S.whoosh(d or 0.5, 2600, 500, 0.8),
    'whooshUp': lambda d: S.whoosh(d or 0.5, 500, 4000, 0.8),
    'swoosh': lambda d: S.whoosh(d or 0.25, 5000, 1500, 0.6),
    'boom': lambda d: S.boom(1.0, 0.0),
    'farBoom': lambda d: S.double_boom(0.8, 0.6),
    'thud': lambda d: S.footstep(1.0),
    'footsteps': lambda d: np.concatenate([np.vstack([S.footstep(0.7, 0.2 * (-1) ** k), np.zeros((int(0.27 * SR) - len(S.footstep()), 2))]) for k in range(int((d or 1.2) / 0.27))]),
    'gulp': lambda d: S.gulp(0.9),
    'click': lambda d: S.click(3200, 0.03, 0.6),
    'pop': lambda d: S.mouth_pop(0.7),
    'cloth': lambda d: S.cloth(d or 0.3, 0.4),
    'heartbeat': lambda d: S.heartbeat(1.0),
    'subdrop': lambda d: S.sub_drop(d or 0.9),
    'riser': lambda d: S.riser(d or 2.0),
    'swell': lambda d: S.reverse_swell(d or 0.5),
    'zap': lambda d: S.zap(3000, 0.06, 0.6),
    'crackle': lambda d: S.crackle_bed(d or 1.0, 25, 0.5),
    'wind': lambda d: S.wind_roar(d or 2.0, 0.7),
    'debris': lambda d: S.debris(d or 0.8, 0.5),
    'rustle': lambda d: S.rustle(d or 0.9, 0.4),
    'chime': lambda d: S.chime(0.45),
    'glint': lambda d: S.glint(0.4),
    'ticks': lambda d: S.ticks(d or 0.4, 26, 12, 0.18),
    'scratch': lambda d: S.record_scratch(0.8),
    'beep': lambda d: S.beep(2300, 1, 0.5),
    'beeps': lambda d: S.beep(2300, 3, 0.5),
    'alarm': lambda d: S.alarm(d or 1.2, 0.5),
    'typing': lambda d: S.typing(d or 1.0, 14, 0.4),
    'snap': lambda d: S.finger_snap(0.9),
    'rewind': lambda d: S.tape_rewind(d or 1.4, 0.6),
    'crunch': lambda d: S.crunch(0.7),
    'crickets': lambda d: S.crickets(d or 2.0, 0.35),
    'slip': lambda d: S.cartoon_slip(d or 0.7, 0.55),
    'notify': lambda d: S.notify(0.45),
    'buzz': lambda d: S.buzz(0.45),
    'bell': lambda d: S.school_bell(d or 1.6, 0.35),
    'shutter': lambda d: S.shutter(0.6),
    'pillow': lambda d: S.pillow(0.7),
    'recbeep': lambda d: S.beep(1800, 1, 0.4), 'birds': lambda d: S.ambience(d or 3.0, 0.2),
    **GM.LIB,  # gamer episode (2026-11-28): game, tournament, dance
    # ElevenLabs pack names (2026-12-04; public/sfx/el/, synthesized fallback if the pack is missing)
    'climax': lambda d: S.riser(d or 4.0), 'impact': lambda d: S.boom(0.6, 0.4), 'push': lambda d: S.reverse_swell(d or 1.2, 0.5), 'transition': lambda d: S.whoosh(d or 0.45, 900, 3200, 0.35),
    'whip': lambda d: S.whoosh(d or 0.3, 3000, 600, 0.9), 'zoom': lambda d: S.whoosh(d or 0.25, 5000, 1500, 0.6), 'flash': lambda d: S.glint(0.4),
    # boxing pack (2026-12-26, crush-boxer; ElevenLabs files in public/sfx/el/). The lambda is only the loudness reference
    # (and the fallback if a file goes missing): every name here has its own ElevenLabs file.
    'ringBell': lambda d: S.school_bell(d or 1.2, 0.35), 'schoolBell': lambda d: S.school_bell(d or 1.6, 0.35),
    'punchBag': lambda d: S.footstep(1.0), 'punchMitt': lambda d: S.footstep(1.0), 'punchBody': lambda d: S.footstep(1.0), 'punchJab': lambda d: S.footstep(1.0),
    'bodyFall': lambda d: S.boom(0.6, 0.4), 'treeKick': lambda d: S.footstep(1.0), 'chains': lambda d: S.debris(d or 0.8, 0.5),
    'crowdRoar': lambda d: GM.LIB['crowdCheer'](d), 'arenaHorn': lambda d: S.alarm(d or 1.2, 0.5), 'clacker': lambda d: S.click(3200, 0.03, 0.6),
    'whistle': lambda d: S.beep(2300, 1, 0.5), 'boneSnap': lambda d: S.finger_snap(0.9), 'splat': lambda d: S.mouth_pop(0.7),
    'tapeMeasure': lambda d: S.whoosh(d or 0.4, 3000, 600, 0.6), 'leafRustle': lambda d: S.rustle(d or 0.9, 0.4), 'steelDoor': lambda d: GM.LIB['doorSlam'](d),
    'boxerBreath': lambda d: GM.LIB['breath'](d), 'choke': lambda d: S.gulp(0.9), 'jumpRope': lambda d: S.cloth(d or 1.0, 0.4), 'speedBag': lambda d: S.cloth(d or 1.0, 0.4),
    'fluorescentHum': lambda d: S.ambience(d or 3.0, 0.2), 'gymAmbience': lambda d: S.ambience(d or 3.0, 0.2),
}
DEFAULT_DB = {'ringBell': -8, 'schoolBell': -12, 'punchBag': -6, 'punchMitt': -6, 'punchBody': -5, 'punchJab': -6, 'bodyFall': -5, 'treeKick': -6, 'chains': -12,
              'crowdRoar': -9, 'arenaHorn': -10, 'clacker': -10, 'whistle': -12, 'boneSnap': -5, 'splat': -6, 'tapeMeasure': -10, 'leafRustle': -12, 'steelDoor': -6,
              'boxerBreath': -14, 'choke': -6, 'jumpRope': -12, 'speedBag': -12, 'fluorescentHum': -20, 'gymAmbience': -18,
              'whoosh': -9, 'swoosh': -12, 'whooshUp': -9, 'boom': -4, 'farBoom': -8, 'gulp': -2, 'chime': -8, 'ticks': -12, 'glint': -10,
              'wind': -8, 'riser': -10, 'crackle': -12, 'heartbeat': -4, 'subdrop': -8, 'click': -10, 'pop': -6, 'cloth': -10, 'footsteps': -10, 'scratch': -6, 'beep': -14, 'beeps': -14, 'alarm': -16, 'typing': -18,
              'snap': -4, 'rewind': -8, 'crunch': -9, 'crickets': -12, 'slip': -8, 'notify': -10, 'buzz': -10, 'bell': -14, 'shutter': -10, 'pillow': -6, 'recbeep': -14, 'birds': -16, 'impact': -9, 'climax': -4, 'push': -14, 'transition': -14, 'whip': -10, 'zoom': -12, 'flash': -12, **GM.DB}

# --- diegetic music beds (2026-12-07, the user: "loud DJ music at the dance, lowered as 'The DJ lowers the music' is said") ---
# public/episodes/<slug>/audio.json (kept out of episode.json so rendered chunks don't go stale; `chunk.mjs remux` re-muxes them):
# {"beds": [{"file": "music/el/dance_1.mp3", "from": "<shot id>", "to": "<shot id>", "sets": ["dancehall"],
#   "levels": {"full": {"db": -4, "score": -12}, "low": {"db": -20}, "muffled": {"db": -15, "lp": 450}},
#   "keys": [{"shot": "<id>", "t": "@word" | seconds, "level": "full", "ramp": 1.2}]}]}
# `db` is relative to the narration's level (before ducking); the bed ducks ~12 dB under every voice so lines stay clear;
# `score` lowers the mood music under it; shots outside `sets` (flashbacks, cutaways) silence the bed. While a bed plays,
# the synthesized musicDown/musicUp/musicSoft/musicMuffled/partyMuffled/muffle cues are skipped (the bed does that job).
_AUD = os.path.join(D, 'audio.json')
BEDS = json.load(open(_AUD, encoding='utf-8')).get('beds', []) if os.path.exists(_AUD) else []
_SID = {s_.get('id'): k_ for k_, s_ in enumerate(ep['shots'])}
for b_ in BEDS:
    b_['i0'], b_['i1'] = _SID[b_['from']], _SID[b_['to']]
    b_['t0'], b_['t1'] = tm['shots'][b_['i0']]['start'], tm['shots'][b_['i1']]['start']
BED_SFX = {'musicDown', 'musicUp', 'musicSoft', 'musicMuffled', 'partyMuffled', 'muffle'}
def in_bed(t):
    return any(b_['t0'] - 0.5 <= t <= b_['t1'] for b_ in BEDS)

for i, shot in enumerate(ep['shots']):
    st = tm['shots'][i]['start']
    if shot.get('kind') == 'card' and shot.get('card') != 'black':  # a smash cut to black stays silent
        fx.add(st - 0.05, el('swoosh', lambda: S.whoosh(0.3, 4200, 900, 0.5), i), -15)
    # cut sounds (2026-12-04, the user: "better sfx incl. whooshes and swooshes, like the reference video"): ONE cue per
    # cut, by priority: whip / flash / zoom cuts (below) > scene change (chunk start, dip, fade) > location or time
    # change > punch-in to a giant face. Plain reverse-shots inside a conversation stay dry.
    cut_ = shot.get('cut')
    prev3 = next((ep['shots'][k] for k in range(i - 1, -1, -1) if ep['shots'][k].get('kind') != 'card'), None)
    if cut_ not in ('whip', 'flash', 'zoom') and i > 0 and shot.get('card') != 'black':
        if shot.get('chunk') or cut_ in ('dip', 'fade'):  # scene changes: a soft transition swell (the reference's editing)
            fx.add(st - 0.3, el('transition', lambda: S.whoosh(0.45, 900, 3200, 0.35), i), -16)
        elif shot.get('kind') != 'card' and prev3 is not None and (prev3.get('set') != shot.get('set') or prev3.get('time') != shot.get('time')):
            fx.add(st - 0.2, el('whoosh', lambda: S.whoosh(0.4, 2600, 500, 0.8), i), -17)
        elif (shot.get('camera') or {}).get('shot') == 'bigface' and ((prev3 or {}).get('camera') or {}).get('shot') != 'bigface' and shot.get('kind') != 'card':
            fx.add(st - 0.12, el('swoosh', lambda: S.whoosh(0.25, 5000, 1500, 0.6), i), -20)
    words = tm['shots'][i].get('words')
    swap = (shot.get('fx') or {}).get('swap')
    if swap:
        ts = st + cue(swap['t'], words, 0.5)
        fx.add(ts - 0.3, S.whoosh(0.3, 600, 5200, 0.6), -11)   # blink-blink charge
        fx.add(ts, S.mouth_pop(0.8), -6)                      # the swap 'pop'
        fx.add(ts, S.glint(0.4), -13)
    # the rewind power: a tape rewind under every rewind shot, a snap on every fx.snap
    fx_ = shot.get('fx') or {}
    if fx_.get('rewind'):
        # ElevenLabs tape rewind when the pack has one (public/sfx/el/rewind_*.mp3), trimmed to the shot (the user's rule 2026-12-20: no synthesized sounds)
        _rd = max(0.5, tm['shots'][i]['dur'] - 0.05)
        fx.add(st, el('rewind', lambda: S.tape_rewind(_rd, 0.6), i, dur=_rd), -8)
    if fx_.get('snap') is not None:
        sn = fx_['snap']
        fx.add(st + cue(sn['t'] if isinstance(sn, dict) else sn, words, 0), el('snap', lambda: S.finger_snap(0.9), i), -4)
    # laser bolts (fx.shots): a 'pew' per bolt
    for b in fx_.get('shots') or []:
        t0 = cue(b.get('t', 0), words, 0)
        for k in range(int(b.get('n', 3))):
            fx.add(st + t0 + k * b.get('every', 0.13), el('laser', lambda: GM.laser(0.5), i * 7 + k), -15)
    cut = shot.get('cut')
    if cut == 'whip':
        fx.add(st - 0.12, el('whip', lambda: S.whoosh(0.3, 3000, 600, 0.9), i), -8)
    elif cut == 'flash':
        fx.add(st - 0.08, el('flash', lambda: S.glint(0.4), i), -12)
        fx.add(st, el('impact', lambda: S.boom(0.6, 0.4), i), -12)
    elif cut == 'zoom':
        fx.add(st - 0.05, el('zoom', lambda: S.whoosh(0.25, 5000, 1500, 0.6), i), -12)
    # rain shots get a rain bed under them (the reference's storm scenes)
    # (not while time is frozen: the drops hang silent in the air)
    if (shot.get('fx') or {}).get('particles') == 'rain' and 'freeze' not in (shot.get('fx') or {}) and not shot.get('hush'):
        d = tm['shots'][i]['dur']
        fx.add(st - 0.2, S.rain_bed(d + 0.6, 0.3), -16)
    for o in shot.get('overlays', []):
        at = st + cue(o.get('at', 0), words, 0)
        if o['type'] == 'stat':
            # ElevenLabs pack sounds (the user's rule 2026-12-20: nothing synthesized); the synthesized ones stay only as fallbacks
            fx.add(at, el('pop', lambda: S.ticks(0.33, 30, 12, 0.18), i), -14)
            fx.add(at + 0.33, el('glint', lambda: S.chime(0.45), i), -10)
        elif o['type'] == 'title':
            fx.add(at - 0.3, el('whoosh', lambda: S.reverse_swell(0.3, 0.5), i), -10)
            fx.add(at, el('boom', lambda: S.boom(0.8, 0.3), i), -9)
        elif o['type'] in ('label', 'chip'):
            fx.add(at - 0.1, el('swoosh', lambda: S.whoosh(0.25, 5000, 1500, 0.6), i + 1), -21)
            fx.add(at, el('click', lambda: S.click(2600, 0.03, 0.4), i), -16)
        elif o['type'] == 'chat':
            for k in range(len(o.get('lines', []))):
                fx.add(at + k * o.get('every', 0.45), el('pop', lambda: S.mouth_pop(0.5), i + k), -22)
        elif o['type'] == 'tagline':
            fx.add(at, el('boom', lambda: S.boom(0.5, 0.3), i), -14)
        elif o['type'] == 'badge':
            fx.add(at, el('glint', lambda: S.glint(0.4), i), -12)
        elif o['type'] == 'hook' and o.get('sound', True) is not False:  # Shorts hook title: a bass hit as it slams in (`sound: false` when the shot has its own opening hit)
            fx.add(at - 0.25, el('whoosh', lambda: S.reverse_swell(0.25, 0.5), i), -12)
            fx.add(at, el('boom', lambda: S.boom(0.8, 0.3), i), -8)
        elif o['type'] == 'cta':  # Shorts end card: a soft notification chime
            fx.add(at, el('notify', lambda: S.chime(0.45), i), -10)
    for c in shot.get('sfx', []):
        if c.get('file'):  # a sound file under public/ (the user's own recordings): {"t": "@word", "file": "sfx/x.mp3", "vol": -6}
            y = decode(os.path.join(ROOT, 'public', c['file']))
            y = y / (np.max(np.abs(y)) + 1e-9)
            if c.get('dur'):
                y = S.fade(y[: int(c['dur'] * SR)], 0.01, 0.25)
            fx.add(st + cue(c.get('t', 0), words, 0), y, c.get('vol', -8))
            continue
        name = c['name']
        if name in BED_SFX and in_bed(st + cue(c.get('t', 0), words, 0)):
            continue
        if name not in LIB:
            print(f'  ! unknown sfx "{name}" in shot {i} (known: {", ".join(LIB)})')
            continue
        y_ = el(name, lambda: LIB[name](c.get('dur')), i, c.get('dur'))
        # `end: true`: the sound ENDS at t (a riser that stops dead on a smash cut, whatever the file's length)
        t_ = st + cue(c.get('t', 0), words, 0) - (len(y_) / SR if c.get('end') else 0)
        fx.add(t_, y_, c.get('vol', DEFAULT_DB.get(name, -8)))

# --- music --------------------------------------------------------------------------------------
# a cue's shot is an index or a shot id (ids survive inserting shots)
_ids = {s.get('id'): i for i, s in enumerate(ep['shots'])}
cues = [{**c, 'shot': _ids[c['shot']] if isinstance(c['shot'], str) else c['shot']} for c in ep.get('music', [{'shot': 0, 'mood': 'curious'}])]
cues = sorted(cues, key=lambda c: c['shot'])
# ElevenLabs music pack (2026-12-04, the user: "background music by mood from ElevenLabs, with proper instruments"):
# public/music/el/<mood>_<n>.mp3. Back-to-back cues of one mood play as ONE continuous stretch (the generator puts a
# cue on every chunk, and restarting the track replayed its intro every ~30 s); each time a mood comes back the next
# version plays, continuing where that track left off; long stretches loop with a crossfade; each track is matched
# to the loudness of the synthesized bed it replaces, so the cue levels still hold. No pack file: the synthesized bed.
_MUS_DIR = os.path.join(ROOT, 'public', 'music', 'el')
def _mus_files(mood):
    return sorted(_glob.glob(os.path.join(_MUS_DIR, mood + '_*.mp3')) + _glob.glob(os.path.join(_MUS_DIR, mood + '.mp3')))
_MUS_Y, _MUS_POS, _MUS_TURN = {}, {}, {}
def _rms_act(z):
    m = np.abs(z).mean(axis=1) if z.ndim > 1 else np.abs(z)
    act = m > m.max() * 0.05
    return float(np.sqrt((z[act] ** 2).mean())) if act.any() else 0.0
def _loop(y, n, xf):
    """n samples of y, looped with an xf-sample crossfade (equal power) at every wrap"""
    if len(y) >= n:
        return y[:n].copy()
    out = y.copy()
    ramp = np.sin(np.linspace(0, np.pi / 2, xf))[:, None]
    while len(out) < n:
        a = out[-xf:] * ramp[::-1] + y[:xf] * ramp
        out = np.concatenate([out[:-xf], a, y[xf:]])
    return out[:n]
def pack_bed(mood, seg):
    fs = _mus_files(mood)
    if not fs:
        return None
    k = _MUS_TURN.get(mood, 0); _MUS_TURN[mood] = k + 1
    f = fs[k % len(fs)]
    if f not in _MUS_Y:
        y = decode(f)
        if len(y) > 60 * SR:  # the generated tracks end with a ~10 s fade-out: loop the body only
            y = y[: len(y) - int(9 * SR)]
        # slow leveller (3 s windows, at most +12 / -12 dB): a soft intro or a quiet passage stays audible under the scene
        hopm = SR // 2
        blk = np.array([np.sqrt((y[j:j + hopm] ** 2).mean() + 1e-12) for j in range(0, len(y), hopm)])
        env = np.convolve(blk, np.ones(6) / 6, 'same')
        target = np.median(env)
        gk = np.clip(target / np.maximum(env, 1e-6), 0.25, 4.0)
        gs = np.interp(np.arange(len(y)), np.arange(len(gk)) * hopm + hopm // 2, gk)
        y = y * gs[:, None]
        # loudness: the synthesized bed's level +6 dB (2026-12-04: matched 1:1 the score sat ~22 dB under the voice,
        # barely audible; the user wants the music clearly present)
        r_ref, r_y = _rms_act(M.bed(mood, 30.0)), _rms_act(y)
        _MUS_Y[f] = y * (r_ref / r_y if r_ref > 0 and r_y > 0 else 0.1) * 10 ** (10 / 20)  # +10 dB (the user, 2026-12-04: +6 was still a little quiet)
        # start where the track reaches its normal level (10 s windows within 6 dB of the median): a sparse intro
        # (mystery_1's first 30 s are lone plucks fading to silence) would leave the opening scene with no music
        w10 = np.array([np.sqrt((y[j:j + 10 * SR] ** 2).mean() + 1e-12) for j in range(0, max(1, len(y) - 10 * SR), SR)])
        ok = np.nonzero(w10 >= np.median(w10) * 0.5)[0]
        _MUS_POS[f] = int(ok[0]) * SR if len(ok) else 0
    y = _MUS_Y[f]
    pos = _MUS_POS.get(f, 0)
    n = int(seg * SR)
    rot = np.concatenate([y[pos:], y[:pos]]) if pos else y
    _MUS_POS[f] = (pos + n) % len(y)
    return _loop(rot, n, int(3.0 * SR))
# merge back-to-back cues of the same mood (a file cue never merges)
runs = []
for c in cues:
    if runs and not c.get('file') and not runs[-1].get('file') and not c.get('hard') and c.get('mood', 'curious') == runs[-1].get('mood', 'curious'):
        continue
    runs.append(c)
for k, c in enumerate(runs):
    t0 = tm['shots'][c['shot']]['start']
    t1 = tm['shots'][runs[k + 1]['shot']]['start'] if k + 1 < len(runs) else TOTAL
    # a `hard` cue (smash cut) stops the music before it dead on its start, with no overlap
    hard_next = k + 1 < len(runs) and runs[k + 1].get('hard')
    # mood changes crossfade over ~4 s (the next track rises from 1.5 s before its cue, the old one falls for 2.5 s after):
    # a 1 s overlap sounded like a switch (the user, 2026-12-10: 'the final stitch should sound smooth')
    lead = 0 if k == 0 or c.get('hard') else 1.5
    if 'lead' in c: lead = float(c['lead'])  # a cue can start earlier than its shot, e.g. a Short's score on frame 0 (2026-12-12)
    seg = t1 - t0 + (0.03 if hard_next else 2.5) + lead
    if c.get('file'):
        y = decode(os.path.join(ROOT, 'public', c['file']))
        # a music file sits at the same level as the pack beds (the synthesized bed's loudness +10 dB, on its active
        # parts only, so its own hits, swells and silences keep their shape). Raw files sat ~10 dB under the beds and the
        # user found the Short's score "barely audible" (2026-12-12). `level: false` keeps a file's raw level.
        if c.get('level', True) is not False:
            r_ref, r_y = _rms_act(M.bed(c.get('mood', 'curious'), 30.0)), _rms_act(y)
            if r_ref > 0 and r_y > 0:
                y = y * (r_ref / r_y) * 10 ** (10 / 20)
        reps = int(np.ceil(seg * SR / len(y))) + 1
        y = np.tile(y, (reps, 1))[: int(seg * SR)]
    else:
        y = pack_bed(c.get('mood', 'curious'), seg)
        if y is None:
            y = M.bed(c.get('mood', 'curious'), seg)
    fade_in = float(c['fadeIn']) if 'fadeIn' in c else (0.6 if k == 0 else (0.15 if c.get('hard') else 2.5))  # fadeIn 0: a score that opens on a hit
    y = S.fade(y, max(fade_in, 0.002), 0.03 if hard_next else 2.5)
    mus.add(t0 - lead, y, c.get('vol', -17))

# diegetic beds (see audio.json above): level envelope per key, gated to the bed's sets, muffle crossfade
dj = Bus()
_score = np.ones(N)
def _env_rms(z):
    m = np.abs(z).mean(axis=1) if z.ndim > 1 else np.abs(z)
    act = m > m.max() * 0.05
    return float(np.sqrt((z[act] ** 2).mean())) if act.any() else 1e-6
_rv = _env_rms(vo.x) if np.any(vo.x) else 0.05
for b_ in BEDS:
    t0b, t1b = b_['t0'], b_['t1']
    n = int((t1b - t0b) * SR)
    if n <= 0:
        continue
    y = decode(os.path.join(ROOT, 'public', b_['file']))
    # drop a quiet tail (the generated track fades out) so the loop stays at full energy
    blk = np.array([np.sqrt((y[j:j + SR // 2] ** 2).mean() + 1e-12) for j in range(0, len(y), SR // 2)])
    good = np.nonzero(blk >= np.median(blk) * 0.4)[0]
    if len(good):
        y = y[: min(len(y), (good[-1] + 1) * (SR // 2))]
    y = _loop(y, n, int(2.0 * SR))
    y = y * (_rv / _env_rms(y))
    lv = b_.get('levels', {})
    keys = sorted(({**k_, 'T': tm['shots'][_SID[k_['shot']]]['start'] + cue(k_.get('t', 0), tm['shots'][_SID[k_['shot']]].get('words'), 0) - t0b} for k_ in b_['keys']), key=lambda k_: k_['T'])
    hopb = 480
    tt = np.arange(0, n, hopb) / SR
    db = np.full(len(tt), lv.get(keys[0]['level'], {}).get('db', -6.0))
    mf = np.zeros(len(tt)); sc = np.zeros(len(tt))
    for k_ in keys:
        L = lv.get(k_['level'], {})
        r = max(0.05, k_.get('ramp', 1.2))
        w = np.clip((tt - k_['T']) / r, 0, 1)
        db = db * (1 - w) + L.get('db', -6.0) * w
        mf = mf * (1 - w) + (1.0 if L.get('lp') else 0.0) * w
        sc = sc * (1 - w) + L.get('score', 0.0) * w
    # gate: silent under shots outside the bed's sets (flashbacks, cutaways), 0.3 s fades
    gate = np.zeros(len(tt))
    for k_ in range(b_['i0'], b_['i1']):
        if ep['shots'][k_].get('set') in b_.get('sets', ['dancehall']) and ep['shots'][k_].get('kind') != 'card':
            a_ = tm['shots'][k_]['start'] - t0b; e_ = a_ + tm['shots'][k_]['dur']
            gate[(tt >= a_) & (tt < e_)] = 1.0
    sm = int(0.3 * SR / hopb)
    gate = np.convolve(gate, np.ones(sm) / sm, 'same')
    lpf = next((L['lp'] for L in lv.values() if L.get('lp')), 500)
    wet = np.stack([S.lp(y[:, 0], lpf), S.lp(y[:, 1], lpf)], axis=1)
    g = np.repeat(10 ** (db / 20) * gate, hopb)[:n]
    m_ = np.repeat(mf, hopb)[:n][:, None]
    dj.add(t0b, (y * (1 - m_) + wet * m_) * g[:, None], 0)
    i0s = int(t0b * SR)
    _score[i0s:i0s + n] *= np.repeat(10 ** (sc * gate / 20), hopb)[:n][: max(0, min(n, N - i0s))]
mus.x *= _score[:, None]

# duck music + ambience under the voice (smoothed envelope sidechain)
env = np.abs(vo.x).mean(axis=1)
hop = 480
e = np.array([env[j:j + hop].max() for j in range(0, N, hop)])
g = np.zeros_like(e)
for j in range(len(e)):
    target = 1.0 if e[j] > 0.02 else 0.0
    coef = 0.5 if target > (g[j - 1] if j else 0) else 0.06  # fast attack, slow release
    g[j] = (g[j - 1] if j else 0) + coef * (target - (g[j - 1] if j else 0))
duck = np.repeat(g, hop)[:N]
mus.x *= (1 - 0.55 * duck)[:, None]
amb.x *= (1 - 0.35 * duck)[:, None]
dj.x *= (1 - 0.78 * duck)[:, None]  # ~-13 dB under every line: loud between lines, voices stay clear

# debugging: MIX_STEMS=<seconds> writes the first seconds of each bus (after ducking) to out/<slug>/stems/
if os.environ.get('MIX_STEMS'):
    _n = int(float(os.environ['MIX_STEMS']) * SR)
    _d = os.path.join(ROOT, 'out', slug, 'stems'); os.makedirs(_d, exist_ok=True)
    for _k, _b in (('vo', vo), ('music', mus), ('amb', amb), ('fx', fx)):
        np.save(os.path.join(_d, _k + '.npy'), _b.x[:_n].astype(np.float32))

# --- master -------------------------------------------------------------------------------------
out_dir = os.path.join(ROOT, 'out', 'audio', slug)
os.makedirs(out_dir, exist_ok=True)
# the per-bus WAVs are a debugging aid only (2026-12-25): their normalised + clipped copies, made while all five
# full-length buses were alive, ran a 62-minute episode out of memory. Set MIX_BUS_WAVS=1 to write them.
if os.environ.get('MIX_BUS_WAVS'):
    for name, b in (('vo', vo), ('music', mus), ('ambience', amb), ('sfx', fx)):
        S.write_wav(os.path.join(out_dir, f'{name}.wav'), S.norm(b.x, 0.9) if np.any(b.x) else b.x)
# sum the buses into the voice buffer in place and drop the others before the master's own temporaries
mix = vo.x
for _b in (mus, amb, fx, dj):
    mix += _b.x
    _b.x = None
del mus, amb, fx, dj, env, duck, _score
mix -= mix.mean(axis=0)
for _c in range(mix.shape[1]):  # one channel at a time: the float64 filter temporaries of both at once were ~6 GB
    mix[:, _c] = S.hp(mix[:, _c], 25, 2).astype(np.float32)
mix = mix.astype(np.float32, copy=False)
peak = float(np.max(np.abs(mix))) + 1e-9
mix /= peak
np.multiply(mix, 1.2, out=mix)
np.tanh(mix, out=mix)
mix /= float(np.tanh(1.2))
# in place from here on (2026-12-25: each full-length copy of a 62-minute mix is 1.3 GB)
mix *= np.float32(10 ** (-1.0 / 20) / (float(np.max(np.abs(mix))) + 1e-9))
mix = S.fade(mix, 0.01, 0.8).astype(np.float32, copy=False)
_pcm = np.empty(mix.shape, dtype=np.int16)
for _j in range(0, len(mix), SR * 60):  # convert a minute at a time instead of whole-mix clip/scale temporaries
    _pcm[_j:_j + SR * 60] = (np.clip(mix[_j:_j + SR * 60], -1, 1) * 32767).astype(np.int16)
from scipy.io import wavfile as _wf
_wf.write(os.path.join(D, 'mix.wav'), SR, _pcm)
del _pcm
rms = 20 * np.log10(np.sqrt(float(np.mean(np.square(mix, dtype=np.float32)))) + 1e-9)
print(f'mix.wav: {TOTAL:.1f} s, rms {rms:.1f} dBFS' + (' (draft timing: no narration yet)' if draft else ''))
