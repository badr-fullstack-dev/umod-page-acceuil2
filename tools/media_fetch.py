#!/usr/bin/env python3
"""
Stage 1 of the Cloudinary -> self-hosted media migration.

Downloads every image the site references from Cloudinary, resizes each one to
the size it is actually displayed at, and writes a single optimized WebP into
assets/img/.

Why one WebP and no <picture> fallback: WebP is universally supported in 2026,
supports alpha (which many of these cut-out logos need), and 600+ <picture>
elements would bloat every page for a benefit almost no visitor receives.

Filenames are derived from the Cloudinary public_id with its random suffix
stripped, so assets/img/pompe-a-chaleur.webp is readable and can be replaced
later without touching HTML.

DRY RUN by default. Pass --apply to write files.

    python tools/media_fetch.py
    python tools/media_fetch.py --apply
"""

import argparse
import json
import os
import re
import sys
from urllib.parse import urlparse

import requests
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "assets", "img")
MANIFEST = os.path.join(ROOT, "tools", "media-manifest.json")

# Longest edge we ever ship. Nothing on the site renders wider than this.
MAX_LONG_EDGE = 1600

# ---------------------------------------------------------------------------
# Sizing rules: how large is this image actually drawn on screen?
# Each value is the max size we export, in physical pixels at 2x density.
# ---------------------------------------------------------------------------

# Matched against the img's own class, then against its ancestors' classes.
SIZE_RULES = {
    # 18 nav dropdown icons: .submenu-icon { width:36px; height:36px }
    "submenu-icon": 72,
    # Header logo: .logo-img { height: 75px; width: auto }
    "logo-img": 150,
    # Footer logo: .footer-logo img { height: 80px }
    "logo-image": 160,
    # Chatbot logo: .umod-logo-img { height: 32px }
    "umod-logo-img": 64,
    # Partner logos: .company-logo { width:180px; height:80px; object-fit:contain }
    "company-logo": 360,
    # .modern-review-avatar { 70x70 }
    "modern-review-avatar": 140,
    # .card-icon is 40x40, but .comparison-card .card-icon img is 70x70
    "card-icon": 140,
    # .feature-icon { 28x28 }
    "feature-icon": 56,
    # .service-icon { 48x48 } flex container; the img inherits max-width:100%
    "service-icon": 96,
    # Gallery fills an 80%-wide x 500px box; object-fit:cover
    "gallery-image": MAX_LONG_EDGE,
    # Hero fills a full-width container, container height 500px
    "hero-main-image": 1400,
}

# Inline style overrides (some logos skip the class and set height directly)
INLINE_HEIGHT_RE = re.compile(r"height\s*:\s*(\d+)px")

# ---------------------------------------------------------------------------
# Filename helpers
# ---------------------------------------------------------------------------

CLOUDINARY_SUFFIX_RE = re.compile(r"_[a-z0-9]{6}$")


def strip_suffix(public_id: str) -> str:
    """Cloudinary appends a random 6-char suffix: Pompes-a-chaleur_qlk5u7."""
    return CLOUDINARY_SUFFIX_RE.sub("", public_id)


def to_slug(name: str) -> str:
    """ASCII-safe, lowercase, hyphenated filename."""
    import unicodedata

    n = unicodedata.normalize("NFD", name)
    n = "".join(c for c in n if unicodedata.category(c) != "Mn")
    n = n.lower()
    n = re.sub(r"[^a-z0-9]+", "-", n).strip("-")
    return (n[:80] or "image")


# ---------------------------------------------------------------------------
# Collect every Cloudinary image reference from the site
# ---------------------------------------------------------------------------

IMG_TAG_RE = re.compile(r"<img\b[^>]*>", re.IGNORECASE)
SRC_RE = re.compile(r"""\ssrc=["']([^"']*res\.cloudinary\.com[^"']*)["']""", re.IGNORECASE)
CLASS_RE = re.compile(r"""\sclass=["']([^"']*)["']""", re.IGNORECASE)
STYLE_RE = re.compile(r"""\sstyle=["']([^"']*)["']""", re.IGNORECASE)
BARE_URL_RE = re.compile(r"""["'](https://res\.cloudinary\.com[^"']*/image/upload/[^"']*)["']""")


def collect():
    """
    Returns {url: {"classes": set, "inline_height": int|None, "parents": set}}

    Parent classes are recovered by scanning backwards from each <img> for the
    nearest enclosing class attributes, which is how we size the 39 images that
    carry no class of their own.
    """
    files = [f for f in os.listdir(ROOT) if f.endswith((".html", ".js"))]
    found = {}

    for filename in files:
        with open(os.path.join(ROOT, filename), encoding="utf-8", errors="replace") as fh:
            src = fh.read()

        for tag_match in IMG_TAG_RE.finditer(src):
            tag = tag_match.group(0)
            src_m = SRC_RE.search(tag)
            if not src_m:
                continue
            url = src_m.group(1)

            entry = found.setdefault(url, {"classes": set(), "inline_height": None, "parents": set()})

            cls_m = CLASS_RE.search(tag)
            if cls_m:
                for c in cls_m.group(1).split():
                    entry["classes"].add(c)

            style_m = STYLE_RE.search(tag)
            if style_m:
                hm = INLINE_HEIGHT_RE.search(style_m.group(1))
                if hm:
                    entry["inline_height"] = max(entry["inline_height"] or 0, int(hm.group(1)))

            # Walk back for ancestor classes (bounded window keeps this cheap)
            window = src[max(0, tag_match.start() - 700):tag_match.start()]
            for p in re.findall(r"""\sclass=["']([^"']*)["']""", window)[-3:]:
                for c in p.split():
                    entry["parents"].add(c)

        for bare in BARE_URL_RE.finditer(src):
            found.setdefault(bare.group(1), {"classes": set(), "inline_height": None, "parents": set()})

    return found


# ---------------------------------------------------------------------------
# Decide export size
# ---------------------------------------------------------------------------

def export_size(entry):
    """Return (max_px, rule_name). max_px is the longest edge, or None for no resize."""
    own = entry["classes"]
    parents = entry["parents"]

    # 1. Inline height wins when present (e.g. style="height:90px;width:auto")
    if entry["inline_height"]:
        return entry["inline_height"] * 2, f"inline-height:{entry['inline_height']}px"

    # 2. Direct class match. When a URL is used under several classes, take the
    #    largest so the image is never blurry in its biggest placement.
    matched = [(SIZE_RULES[c], c) for c in own if c in SIZE_RULES]
    if matched:
        size, name = max(matched)
        return size, name

    # 3. Ancestor class match (covers the classless icons inside cards/avatars)
    from_parents = [(SIZE_RULES[c], c) for c in parents if c in SIZE_RULES]
    if from_parents:
        size, name = max(from_parents)
        return size, f"parent:{name}"

    # 4. Unknown: cap at the site maximum rather than shipping originals
    return MAX_LONG_EDGE, "fallback"


# ---------------------------------------------------------------------------
# Download + re-encode
# ---------------------------------------------------------------------------

def download(session, url, retries=3):
    last = None
    for _ in range(retries):
        try:
            r = session.get(url, timeout=60)
            if r.status_code == 200 and r.content:
                return r.content
            last = f"HTTP {r.status_code}"
        except Exception as exc:  # noqa: BLE001 - report and retry
            last = str(exc)
    raise RuntimeError(last or "download failed")


def resize_to(img, max_px):
    """Scale so the longest edge is at most max_px. Never upscales."""
    w, h = img.size
    long_edge = max(w, h)
    if long_edge <= max_px:
        return img, False
    scale = max_px / long_edge
    return img.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS), True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true", help="actually download and write files")
    args = ap.parse_args()

    images = collect()
    print(f"Referenced Cloudinary images: {len(images)}")
    print(f"Mode: {'APPLY (writing files)' if args.apply else 'DRY RUN (no files written)'}\n")

    manifest = {}
    used = {}
    failures = []
    before_total = after_total = 0

    if args.apply:
        os.makedirs(OUT_DIR, exist_ok=True)
    session = requests.Session()
    session.headers["User-Agent"] = "umod-media-migrate/1.0"

    for url, entry in sorted(images.items()):
        path = urlparse(url).path
        m = re.search(r"/upload/(?:v\d+/)?(.+?)(\.[a-z0-9]+)?$", path, re.IGNORECASE)
        public_id = m.group(1) if m else os.path.basename(path)
        ext = (m.group(2) if m and m.group(2) else os.path.splitext(public_id)[1]) or ".jpg"

        max_px, rule = export_size(entry)

        base = to_slug(strip_suffix(public_id) or public_id)
        name = base
        if base in used and used[base] != public_id:
            name = f"{base}-{len(used)}"
        used[base] = public_id

        rel = f"assets/img/{name}.webp"
        manifest[url] = {"file": rel, "rule": rule, "max_px": max_px, "source": public_id + ext}

        if not args.apply:
            print(f"  {rule:<24} {max_px:>5}px  ->  {rel}")
            continue

        try:
            raw = download(session, url)
            before_total += len(raw)

            from io import BytesIO

            img = Image.open(BytesIO(raw))
            img.load()

            # Honour EXIF rotation for phone photos
            try:
                from PIL import ImageOps

                img = ImageOps.exif_transpose(img)
            except Exception:  # noqa: BLE001
                pass

            has_alpha = img.mode in ("RGBA", "LA", "PA") or (
                img.mode == "P" and "transparency" in img.info
            )
            if has_alpha:
                img = img.convert("RGBA")
            else:
                img = img.convert("RGB")

            img, _ = resize_to(img, max_px)
            out_path = os.path.join(ROOT, rel)

            # Quality ladder: a few source JPEGs are already well compressed at
            # their display size, so WebP at q82 can come out slightly larger.
            # Step down until we beat the original, then take the best result.
            best = None
            for q in (82, 76, 70, 64):
                buf = BytesIO()
                img.save(buf, "WEBP", quality=q, method=6)
                data = buf.getvalue()
                if best is None or len(data) < len(best):
                    best = data
                if len(data) < len(raw):
                    break

            with open(out_path, "wb") as fh:
                fh.write(best)

            after_total += len(best)
            saved = (1 - len(best) / len(raw)) * 100
            alpha = "A" if has_alpha else " "
            print(
                f"  {rule:<24} {len(raw)/1048576:6.2f}MB -> "
                f"{len(best)/1024:6.0f}KB  {alpha} {saved:5.1f}%  {rel}"
            )
        except Exception as exc:  # noqa: BLE001
            failures.append((url, str(exc)))
            print(f"  FAILED {rule:<24} {url}\n         {exc}", file=sys.stderr)

    if args.apply:
        with open(MANIFEST, "w", encoding="utf-8") as fh:
            json.dump(manifest, fh, indent=1)
        print(f"\nManifest: {MANIFEST}")
        print(f"Originals downloaded: {before_total/1048576:.1f} MB")
        print(f"WebP written:         {after_total/1048576:.2f} MB")
        if before_total:
            print(f"Reduction:            {100 - after_total/before_total*100:.2f}%")
        if failures:
            print(f"\n{len(failures)} failure(s) — these stay on Cloudinary:")
            for url, err in failures:
                print(f"  {url}  ({err})")


if __name__ == "__main__":
    main()
