#!/usr/bin/env python3
"""
Subset the three type families to the characters this site can actually set,
and write self-hosted woff2.

Why this exists
---------------
The site previously loaded Bitter and IBM Plex from fonts.googleapis.com. That
cost a DNS lookup, a TLS handshake and a round trip to a second origin before
the first byte of a font arrived, and it did so on the critical path — the CSS
that declares the faces is itself fetched from that origin, so nothing can even
start until it lands. Self-hosting removes both hops.

Google's own woff2 files are already split by subset, so re-hosting them would
have been reasonable. Subsetting properly is better: Google's `latin` slice
carries every character any Latin-script language might need, and this site sets
four languages plus Kyrgyz place names. Cutting to the range below takes the
Latin faces down by roughly two thirds.

The ranges are a policy, not a scrape
-------------------------------------
Subsetting to "the characters currently on the site" would be brittle: the first
new paragraph containing a character nobody thought about renders in a fallback,
and nothing would fail to warn you. So the ranges below are declared for the
languages the site supports and are stable against new content in them:

* LATIN   — ASCII, Latin-1 (German umlauts, French accents, ß), the Œœ and Ÿ
            that Latin-1 omits but French needs, typographic quotes and dashes,
            and the handful of symbols the survey idiom uses: degree, prime,
            times, number sign, currency.
* CYRILLIC— the Russian alphabet, plus Ө Ү Ң and their lowercase forms, which
            Kyrgyz place names need (Ысык-Көл, Соң-Көл, Кыргызстан) and the
            basic Cyrillic block does not contain.

Adding a language means extending a range here, not editing markup.

Running it
----------
    pip install fonttools brotli
    python3 scripts/subset-fonts.py

Sources are the upstream variable fonts from github.com/google/fonts (both
families are OFL 1.1; see public/fonts/OFL.txt). They are not committed — the
subset woff2 files in public/fonts are, the same way the gallery commits
prepared masters rather than camera originals.
"""

from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "fontsrc"
OUT = ROOT / "public" / "fonts"

# ASCII + Latin-1, then the pieces Latin-1 leaves out.
LATIN = (
    "U+0020-007E,"          # ASCII
    "U+00A0-00FF,"          # Latin-1: äöüßàâçéèêëîïôùûü ° × £ § etc.
    "U+0131,"               # dotless i
    "U+0152-0153,"          # Œ œ — French, absent from Latin-1
    "U+0178,"               # Ÿ — likewise
    "U+02C6,U+02DC,"        # modifier circumflex and tilde
    "U+2007-200B,"          # figure space, thin space, zero-width space
    "U+2013-2014,"          # en dash, em dash
    "U+2018-201A,U+201C-201E,"  # ‘ ’ ‚ “ ” „ — English, German and French quotes
    "U+2020-2021,U+2026,U+2030,"  # dagger, ellipsis, per mille
    "U+2032-2033,"          # prime, double prime — minutes and seconds of arc
    "U+2039-203A,"          # ‹ › French guillemets, single
    "U+00AB,U+00BB,"        # « » French guillemets
    "U+2044,U+2052,"        # fraction slash, commercial minus
    "U+20AC,"               # euro
    "U+2122,U+2190-2193,"   # trademark, arrows
    "U+2212,U+2248,U+2260,U+2264-2265,"  # minus, approx, not-equal, ≤ ≥
    "U+25CF,U+2713"         # bullet disc, check mark
)

# Russian, plus the three Kyrgyz letters the basic block lacks.
CYRILLIC = (
    "U+0400-045F,"          # Russian and the common Cyrillic accented forms
    "U+0490-0491,"          # Ґ ґ
    "U+04A2-04A3,"          # Ң ң — Kyrgyz
    "U+04AE-04AF,"          # Ү ү — Kyrgyz
    "U+04E8-04E9,"          # Ө ө — Kyrgyz
    "U+2116"                # № — used in Russian the way "No." is in English
)

# (source file, output stem, axis limits passed to varLib.instancer)
#
# The axis limits matter as much as the character range. IBM Plex Sans ships a
# width axis this site never varies, and carrying it means carrying a second set
# of deltas for every glyph; pinning wdth=100 discards them. The weight ranges
# are the weights the design system actually sets — Bitter at 600 and 700, Plex
# Sans at 400 to 600 — rather than each family's full range.
FACES = [
    ("Bitter[wght].ttf", "bitter-var", ["wght=400:700"]),
    ("IBMPlexSans[wdth,wght].ttf", "plex-sans-var", ["wdth=100", "wght=400:600"]),
    ("IBMPlexSans-Italic[wdth,wght].ttf", "plex-sans-var-italic", ["wdth=100", "wght=400:600"]),
    ("IBMPlexMono-Regular.ttf", "plex-mono-400", None),
    ("IBMPlexMono-SemiBold.ttf", "plex-mono-600", None),
]

RANGES = {"latin": LATIN, "cyrillic": CYRILLIC}

# The CSS this script writes. Generated rather than hand-kept, because a
# `unicode-range` that disagrees with what is actually in the file is silent:
# the browser either fetches a face it does not need or renders a fallback for
# text the face could have set, and nothing warns you either way.
CSS_FACES = [
    # (stem, css family, style, weight descriptor)
    ("bitter-var", "Bitter", "normal", "400 700"),
    ("plex-sans-var", "IBM Plex Sans", "normal", "400 600"),
    ("plex-sans-var-italic", "IBM Plex Sans", "italic", "400 600"),
    ("plex-mono-400", "IBM Plex Mono", "normal", "400"),
    ("plex-mono-600", "IBM Plex Mono", "normal", "600"),
]

CSS_HEADER = """/*
 * Self-hosted type. GENERATED by scripts/subset-fonts.py — do not edit.
 *
 * Every face is subset to the characters the four locales and Kyrgyz place
 * names need, and split into a Latin and a Cyrillic file so a German reader
 * never downloads Cyrillic and a Russian reader downloads both only because
 * the page genuinely mixes scripts. `unicode-range` is what makes that
 * decision, and it is generated from the same constants the subsetter cut the
 * files with.
 *
 * `font-display: optional` rather than `swap`, and that is load-bearing.
 *
 * With `swap` the browser paints the fallback and swaps when the font lands. A
 * metric-matched fallback makes that swap nearly free — but only nearly. Line
 * breaks are discrete: matching average advance width still leaves the odd
 * paragraph wrapping to one line fewer, and one line is 34 px of everything
 * below it moving. Measured on the German altitude page, that was CLS 0.19.
 *
 * `optional` removes the swap entirely. The browser uses the font if it is
 * available within the block period and otherwise keeps the fallback for that
 * page view, so a first paint is never re-laid-out. The font still downloads
 * and caches, so every later page uses it.
 *
 * Paired with the preloads in Head.astro, the font almost always wins that race
 * on the first page too — which is why those preloads exist despite costing
 * about 0.1 s of LCP. See docs/performance.md.
 */
"""


def write_css() -> None:
    lines = [CSS_HEADER]
    for stem, family, style, weight in CSS_FACES:
        for subset, unicodes in RANGES.items():
            lines.append(
                "@font-face {\n"
                f"  font-family: '{family}';\n"
                f"  font-style: {style};\n"
                f"  font-weight: {weight};\n"
                "  font-display: optional;\n"
                f"  src: url('/fonts/{stem}-{subset}.woff2') format('woff2');\n"
                f"  unicode-range: {unicodes};\n"
                "}\n"
            )
    target = ROOT / "src" / "styles" / "fonts.css"
    target.write_text("\n".join(lines))
    print(f"\n{target.stat().st_size:>8}  {target.relative_to(ROOT)}")


def main() -> None:
    if not SRC.is_dir():
        sys.exit(f"no source directory {SRC} — see the docstring for where the TTFs come from")
    OUT.mkdir(parents=True, exist_ok=True)

    work = Path(tempfile.mkdtemp(prefix="subset-fonts-"))
    total = 0
    for filename, stem, axes in FACES:
        source = SRC / filename
        if not source.exists():
            sys.exit(f"missing {source}")

        # Pin and clamp the variation axes first. fontTools.subset cannot do
        # this; varLib.instancer can, and doing it before subsetting means the
        # deltas for the discarded axes never reach the woff2.
        if axes:
            pinned = work / f"{stem}.ttf"
            subprocess.run(
                [sys.executable, "-m", "fontTools.varLib.instancer",
                 str(source), *axes, "-o", str(pinned)],
                check=True, stdout=subprocess.DEVNULL,
            )
            source = pinned

        for subset, unicodes in RANGES.items():
            target = OUT / f"{stem}-{subset}.woff2"
            cmd = [
                sys.executable, "-m", "fontTools.subset", str(source),
                f"--unicodes={unicodes}",
                "--flavor=woff2",
                f"--output-file={target}",
                # Keep the weight axis; drop the width axis we never vary, which
                # is most of what makes the Plex Sans variable file large.
                "--layout-features=kern,liga,calt,onum,tnum,frac,ccmp,locl,mark,mkmk",
                "--no-hinting",
                "--desubroutinize",
                "--name-IDs=1,2,3,4,6",
                "--drop-tables+=DSIG",
            ]
            subprocess.run(cmd, check=True)
            size = target.stat().st_size
            total += size
            print(f"{size:>8}  {target.name}")

    print(f"\n{total:>8}  total, {len(FACES) * len(RANGES)} files")
    write_css()


if __name__ == "__main__":
    main()
