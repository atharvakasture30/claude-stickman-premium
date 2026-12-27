"""Sound effects for the gamer episode ("What If Your Online Gamer Friend Is Your Crush?", 2026-11-28):
the Vortex game (laser shots, hits, eliminations, stingers), the tournament (crowd, applause, PA, gong) and the
dance (muffled party music, door slam). Built from sfxlib primitives; registered in episode_audio.py LIB."""
import numpy as np

from sfxlib import (SR, bp, brown, crackle_bed, env_adsr, env_exp, env_swell, fade, glide, hp, lp, norm, osc, pink,
                    reverb, reverse_swell, saturate, stereo, sub_drop, sweep_filter, t_axis, white)


def _mono(x):
    return x[:, 0] if x.ndim == 2 else x


def laser(level=0.5):
    """Toy sci-fi blaster shot: a falling 'pew' with a bright transient."""
    d = 0.18
    f = glide(2400, 380, d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, 0.05)
    x = x + hp(white(d), 3000) * env_exp(d, 0.008) * 0.6
    return fade(stereo(saturate(x, 1.6) * level, width=0.3), 0.001, 0.02)


def hit(level=0.5):
    """Damage hit: a short crunchy thump with a zap."""
    x = lp(brown(0.16), 900) * env_exp(0.16, 0.04) * 3 + osc(220, 0.16, 'square') * env_exp(0.16, 0.03) * 0.3
    return fade(stereo(norm(x) * level), 0.001, 0.02)


def eliminate(level=0.5):
    """Elimination: a digital shatter (falling arpeggio + glitch noise)."""
    out = np.zeros(int(0.6 * SR))
    for k, fr in enumerate([1568, 1175, 880, 587]):
        n = lp(osc(fr, 0.12, 'square') * env_exp(0.12, 0.05) * 0.4, 6000)
        i = int(k * 0.07 * SR)
        out[i: i + len(n)] += n
    out += bp(white(0.6), 2000, 9000) * env_exp(0.6, 0.12) * 0.35
    return fade(stereo(out * level, width=0.5), 0.001, 0.05)


def victory(level=0.5):
    """Victory stinger: a bright major arpeggio that rings."""
    out = np.zeros(int(1.6 * SR))
    for k, fr in enumerate([523, 659, 784, 1047]):
        n = (osc(fr, 1.2) + 0.3 * osc(fr * 2, 1.2)) * env_exp(1.2, 0.5)
        i = int(k * 0.08 * SR)
        out[i: i + len(n)] += n * 0.35
    return fade(stereo(_mono(reverb(out, 0.5, 0.3)) * level, width=0.4), 0.002, 0.2)


def defeat(level=0.5):
    """Eliminated sting: a descending minor 'bwah'."""
    d = 1.0
    f = glide(330, 140, d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.19) / SR)
    return fade(stereo(lp(saturate(x, 1.4), 2500) * env_exp(d, 0.45) * level), 0.005, 0.1)


def big_shot(level=0.7):
    """The final shot: a heavy laser with a sub thump."""
    a = _mono(laser(1))
    b = _mono(sub_drop(0.4, 90, 40))
    x = np.zeros(max(len(a), len(b)))
    x[: len(a)] += a * 0.8
    x[: len(b)] += b * 0.6
    return stereo(norm(x) * level)


def gong(level=0.6):
    """Big reveal gong: inharmonic partials, slow decay."""
    d = 2.2
    x = sum(osc(f, d) * a for f, a in [(98, 1), (151, 0.6), (233, 0.4), (391, 0.25), (587, 0.15)]) * env_exp(d, 0.9)
    return fade(stereo(_mono(reverb(x, 0.6, 0.3)) * level * 0.5, width=0.3), 0.004, 0.3)


def crowd(dur=2.5, level=0.3, cheer=True):
    """Auditorium crowd: a roar (cheer) or a steady murmur."""
    t = t_axis(dur)
    x = bp(pink(dur), 300, 3500 if cheer else 2200) * np.minimum(1, t / 0.4) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t))
    if cheer:
        for k in range(int(dur * 6)):
            w = bp(white(0.25), 1800, 5000) * env_exp(0.25, 0.08) * 0.4
            i = int((k / 6 + 0.05) * SR)
            m = max(0, min(len(w), len(x) - i))
            x[i: i + m] += w[:m]
    return fade(stereo(norm(x) * level, width=1), 0.05, 0.4)


def applause(dur=2.5, level=0.3):
    """Applause: many random claps."""
    n = int(dur * SR)
    x = np.zeros(n)
    rng = np.random.default_rng(7)
    for _ in range(int(dur * 60)):
        c = hp(white(0.02), 900) * env_exp(0.02, 0.005)
        i = int(rng.random() * (n - len(c)))
        x[i: i + len(c)] += c * (0.4 + 0.6 * rng.random())
    return fade(stereo(norm(x) * level, width=1), 0.08, 0.5)


def laugh_crowd(dur=1.8, level=0.3):
    """Group laughter: bursts of voiced 'ha's."""
    n = int(dur * SR)
    out = np.zeros(n)
    rng = np.random.default_rng(3)
    for _ in range(int(dur * 9)):
        d = 0.12
        v = bp(osc(160 + rng.random() * 160, d, 'saw') * env_adsr(d, 0.01, 0.04, 0.6, 0.05), 500, 2600)
        i = int(rng.random() * (n - len(v)))
        out[i: i + len(v)] += v * (0.5 + 0.5 * rng.random())
    return fade(stereo(norm(out) * level, width=0.8), 0.05, 0.3)


def nervous_laugh(level=0.4):
    """One awkward 'heh-heh': three short voiced bursts."""
    out = np.zeros(int(0.7 * SR))
    for k in range(3):
        d = 0.09
        v = bp(osc(190 - k * 8, d, 'saw') * env_adsr(d, 0.01, 0.03, 0.5, 0.04), 400, 2400)
        i = int(k * 0.17 * SR)
        out[i: i + len(v)] += v
    return fade(stereo(norm(out) * level), 0.002, 0.05)


def door(level=0.5, slam=False):
    """A door closing (latch click) or slammed (boom + rattle)."""
    if slam:
        x = lp(brown(0.5), 400) * env_exp(0.5, 0.09) * 3 + bp(white(0.5), 1500, 5000) * env_exp(0.5, 0.05) * 0.4
    else:
        x = lp(brown(0.25), 600) * env_exp(0.25, 0.05) * 2
        x[: int(0.004 * SR)] += 0.8
    return fade(stereo(norm(x) * level), 0.001, 0.05)


def pa_chime(level=0.4):
    """Public-address ding-dong with a crackle before it."""
    cr = bp(white(0.35), 800, 4000) * (np.abs(lp(white(0.35), 30)) > 0.02) * 0.3
    a = osc(784, 0.5) * env_exp(0.5, 0.25)
    b = osc(622, 0.7) * env_exp(0.7, 0.3)
    out = np.zeros(int(1.6 * SR))
    out[: len(cr)] += cr
    i = int(0.4 * SR)
    out[i: i + len(a)] += a
    j = int(0.75 * SR)
    out[j: j + len(b)] += b
    return fade(stereo(_mono(reverb(out, 0.5, 0.25)) * level), 0.002, 0.1)


def join_chime(level=0.4):
    """Game party join: a rising two-note blip."""
    a = osc(880, 0.08, 'square') * env_exp(0.08, 0.04)
    b = osc(1320, 0.18, 'square') * env_exp(0.18, 0.07)
    out = np.zeros(int(0.3 * SR))
    out[: len(a)] += a
    i = int(0.08 * SR)
    out[i: i + len(b)] += b
    return fade(stereo(lp(out, 7000) * level * 0.6), 0.001, 0.03)


def boot(level=0.4):
    """Game boot-up: a rising synth swell."""
    d = 1.4
    f = glide(120, 440, d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_swell(d, 1.5) + 0.3 * hp(white(d), 4000) * env_swell(d, 3)
    return fade(stereo(lp(x, 5000) * level * 0.6, width=0.5), 0.01, 0.2)


def flashbang(level=0.6):
    """Flashbang: a bang into a long high ring."""
    b = lp(brown(0.4), 700) * env_exp(0.4, 0.06) * 3
    out = osc(3800, 2.0) * env_exp(2.0, 0.9) * 0.3
    out[: len(b)] += b
    return fade(stereo(norm(out) * level), 0.001, 0.2)


def glitch(level=0.4):
    """Digital glitch: chopped, bit-crushed noise."""
    d = 0.35
    x = white(d) * (np.sin(2 * np.pi * 37 * t_axis(d)) > 0.2)
    x = np.round(x * 4) / 4
    return fade(stereo(bp(x, 600, 7000) * level * 0.5), 0.002, 0.03)


def quest(level=0.4):
    """'New quest' UI fanfare: three rising square notes."""
    out = np.zeros(int(0.7 * SR))
    for k, fr in enumerate([523, 659, 988]):
        n = lp(osc(fr, 0.16, 'square') * env_exp(0.16, 0.08), 5000)
        i = int(k * 0.11 * SR)
        out[i: i + len(n)] += n
    return fade(stereo(out * level * 0.5), 0.001, 0.05)


def breath(level=0.3, out_=False):
    """A breath in (or out): shaped band noise."""
    d = 0.9
    e = env_exp(d, 0.35) if out_ else env_swell(d, 1.5)
    return fade(stereo(bp(white(d), 500, 3000) * e * level * 0.5), 0.02, 0.1)


def tap(level=0.3):
    """A fingertip tap on a desk."""
    return fade(stereo(lp(brown(0.06), 1200) * env_exp(0.06, 0.012) * 4 * level), 0.001, 0.01)


def creak(level=0.3):
    """Chair creak: a scraping glide."""
    d = 0.4
    f = glide(220, 160, d)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * env_adsr(d, 0.05, 0.1, 0.6, 0.15)
    return fade(stereo(bp(x, 400, 2500) * level * 0.4), 0.01, 0.05)


def crinkle(level=0.3):
    """Snack-bag crinkle."""
    return crackle_bed(0.6, 40, level)


def music_sweep(level=0.4, down=True):
    """The DJ dips (or brings back) the music: a filter sweep over a beat."""
    d = 1.2
    n = int(d * SR)
    x = np.zeros(n)
    for k in range(3):
        b = osc(60, 0.15) * env_exp(0.15, 0.05)
        i = int(k * 0.47 * SR)
        x[i: i + len(b)] += b[: max(0, min(len(b), n - i))]
    x = x + 0.3 * bp(pink(d), 200, 3000)
    x = sweep_filter(x, 4000 if down else 300, 300 if down else 4000, 1.0, 'lp')
    return fade(stereo(x * level), 0.01, 0.2)


def party_muffled(dur=3.0, level=0.25):
    """Party music through a wall: a muffled four-on-the-floor."""
    n = int(dur * SR)
    out = np.zeros(n)
    for k in range(int(dur / 0.47) + 1):
        b = osc(55, 0.18) * env_exp(0.18, 0.06)
        i = int(k * 0.47 * SR)
        m = max(0, min(len(b), n - i))
        out[i: i + m] += b[:m]
    out = out + lp(pink(dur), 400) * 0.15
    return fade(stereo(lp(out, 500) * level), 0.1, 0.3)


LIB = {
    'laser': lambda d: laser(0.6), 'hit': lambda d: hit(0.6), 'eliminate': lambda d: eliminate(0.6), 'victory': lambda d: victory(0.6),
    'defeat': lambda d: defeat(0.6), 'bigShot': lambda d: big_shot(0.8), 'gong': lambda d: gong(0.7), 'crowdCheer': lambda d: crowd(d or 2.5, 0.35, True),
    'murmur': lambda d: crowd(d or 1.6, 0.25, False), 'crowdGasp': lambda d: reverse_swell(0.4, 0.6), 'applause': lambda d: applause(d or 2.5, 0.35),
    'crowdLaugh': lambda d: laugh_crowd(d or 1.8, 0.35), 'laughSoft': lambda d: laugh_crowd(d or 1.2, 0.2), 'nervousLaugh': lambda d: nervous_laugh(0.5),
    'door': lambda d: door(0.5), 'doorSlam': lambda d: door(0.8, True), 'locker': lambda d: door(0.35, True), 'pa': lambda d: pa_chime(0.5),
    'join': lambda d: join_chime(0.5), 'queue': lambda d: join_chime(0.4), 'boot': lambda d: boot(0.5), 'flashbang': lambda d: flashbang(0.7),
    'glitch': lambda d: glitch(0.5), 'quest': lambda d: quest(0.6), 'breath': lambda d: breath(0.4), 'sigh': lambda d: breath(0.4, True),
    'exhale': lambda d: breath(0.3, True), 'tap': lambda d: tap(0.5), 'creak': lambda d: creak(0.4), 'crinkle': lambda d: crinkle(0.4),
    'matchStart': lambda d: quest(0.7), 'musicDown': lambda d: music_sweep(0.5, True), 'musicUp': lambda d: music_sweep(0.5, False),
    'musicSoft': lambda d: party_muffled(d or 2.0, 0.2), 'musicMuffled': lambda d: party_muffled(d or 2.5, 0.2), 'partyMuffled': lambda d: party_muffled(d or 3.0, 0.25),
    'muffle': lambda d: party_muffled(d or 2.0, 0.1), 'echo': lambda d: reverse_swell(0.6, 0.3), 'scoff': lambda d: nervous_laugh(0.4),
}
DB = {'laser': -13, 'hit': -12, 'eliminate': -10, 'victory': -8, 'defeat': -9, 'bigShot': -6, 'gong': -6, 'crowdCheer': -10, 'murmur': -14, 'applause': -12,
      'crowdGasp': -12, 'crowdLaugh': -12, 'laughSoft': -16, 'nervousLaugh': -12, 'door': -10, 'doorSlam': -6, 'locker': -16, 'pa': -10, 'join': -12,
      'queue': -14, 'boot': -12, 'flashbang': -8, 'glitch': -12, 'quest': -10, 'breath': -14, 'sigh': -14, 'exhale': -16, 'tap': -12, 'creak': -14,
      'crinkle': -14, 'matchStart': -9, 'musicDown': -12, 'musicUp': -12, 'musicSoft': -18, 'musicMuffled': -16, 'partyMuffled': -14, 'muffle': -18,
      'echo': -14, 'scoff': -12}
