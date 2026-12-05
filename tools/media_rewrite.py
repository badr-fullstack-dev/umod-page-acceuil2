#!/usr/bin/env python3
"""
Stage 2 of the Cloudinary -> self-hosted media migration.

Repoints every <img> at the local assets/img/ files produced by
media_fetch.py, and adds the attributes an image needs to load fast without
shifting the layout or being announced twice to a screen reader.

Rules applied, per image:

  loading      eager  for the header logo (first .logo-img in the document) and
                      the hero image — both are in the first viewport
               lazy   for everything else, including the 18 header submenu icons
                      (they sit inside a hidden dropdown but are still fetched)
  decoding     async  everywhere
  fetchpriority high on the hero only
  width/height       the real pixel size of the shipped WebP, so the browser
                      reserves space before the image arrives (kills CLS)
                      CSS still controls the rendered size
  alt=""             on the 18 submenu icons and the duplicated partner-logo
                      marquee copy. Both currently repeat text that is already
                      visible, so a screen reader says "Combles Combles".

DRY RUN by default. Pass --apply to write files.

    python tools/media_rewrite.py
    python tools/media_rewrite.py --apply
"""

import argparse
import html
import json
import os
import re
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "tools", "media-manifest.json")
BACKUP_SUFFIX = ".premedia.bak"

IMG_TAG_RE = re.compile(r"<img\b[^>]*>", re.IGNORECASE)
SRC_RE = re.compile(r"""(\ssrc=["'])([^"']*)(["'])""", re.IGNORECASE)
CLOUDINARY_RE = re.compile(r"https://res\.cloudinary\.com/\S*?/image/upload/[^\"'\s]*")


def load_manifest():
    with open(MANIFEST, encoding="utf-8") as fh:
        return json.load(fh)


def dims(rel_path):
    """Real pixel size of the file we ship, used for the width/height hint."""
    with Image.open(os.path.join(ROOT, rel_path)) as im:
        return im.size


def set_attr(tag, name, value):
    """Replace the attribute if present, otherwise insert it before the closing >."""
    pattern = re.compile(r"""(\s%s=)(["'])[^"']*\2""" % re.escape(name), re.IGNORECASE)
    if pattern.search(tag):
        return pattern.sub(lambda m: f'{m.group(1)}{m.group(2)}{value}{m.group(2)}', tag)
    return tag[:-1].rstrip() + f' {name}="{value}"' + (" />" if tag.rstrip().endswith("/>") else ">")


def get_attr(tag, name):
    m = re.search(r"""\s%s=["']([^"']*)["']""" % re.escape(name), tag, re.IGNORECASE)
    return m.group(1) if m else ""


def has_attr(tag, name):
    return re.search(r"""\s%s=["']""" % re.escape(name), tag, re.IGNORECASE) is not None


def classes_of(tag):
    return set(get_attr(tag, "class").split())


def rewrite_html(path, manifest, stats):
    with open(path, encoding="utf-8") as fh:
        src = fh.read()
    original = src

    # Track the first .logo-img in the document: that is the header logo and
    # must not be lazy-loaded. Every later one (footer, certificate badges) can be.
    seen_logo = [False]
    # Partner logos: each URL appears twice in the marquee. The second copy is
    # purely visual, so it gets alt="" + aria-hidden.
    seen_company = {}

    def repl(match):
        tag = match.group(0)
        src_m = SRC_RE.search(tag)
        if not src_m:
            return tag
        url = src_m.group(2)
        if "res.cloudinary.com" not in url:
            return tag  # already local, leave it alone
        entry = manifest.get(url)
        if not entry:
            stats["unmapped"].add(url)
            return tag

        rel = entry["file"]

        # Rewrite the src
        tag = tag[: src_m.start(2)] + rel + tag[src_m.end(2):]

        cls = classes_of(tag)
        is_submenu = "submenu-icon" in cls
        is_hero = "hero-main-image" in cls
        is_header_logo = False
        if "logo-img" in cls and not seen_logo[0]:
            seen_logo[0] = True
            is_header_logo = True

        # loading / decoding / fetchpriority
        if is_hero or is_header_logo:
            tag = set_attr(tag, "loading", "eager")
        else:
            tag = set_attr(tag, "loading", "lazy")

        if not has_attr(tag, "decoding"):
            tag = set_attr(tag, "decoding", "async")

        if is_hero:
            tag = set_attr(tag, "fetchpriority", "high")

        # width / height — intrinsic pixels of the shipped file
        try:
            w, h = dims(rel)
            tag = set_attr(tag, "width", w)
            tag = set_attr(tag, "height", h)
        except Exception as exc:  # noqa: BLE001
            stats["errors"].append(f"{rel}: {exc}")

        # Decorative images: nav icons duplicate the adjacent link text
        if is_submenu:
            tag = set_attr(tag, "alt", "")
            stats["nav_icons"] += 1

        # Decorative: duplicated partner-logo marquee copy
        if "company-logo" in cls:
            n = seen_company.get(url, 0)
            seen_company[url] = n + 1
            if n >= 1:
                tag = set_attr(tag, "alt", "")
                tag = set_attr(tag, "aria-hidden", "true")
                stats["dup_logos"] += 1

        stats["rewritten"] += 1
        return tag

    src = IMG_TAG_RE.sub(repl, src)

    if src != original:
        stats["files"].append(os.path.basename(path))
        if stats["apply"]:
            bak = path + BACKUP_SUFFIX
            if not os.path.exists(bak):
                with open(bak, "w", encoding="utf-8") as fh:
                    fh.write(original)
            with open(path, "w", encoding="utf-8", newline="") as fh:
                fh.write(src)
    return src


def rewrite_js(path, manifest, stats):
    """Gallery image arrays in main.js are plain URL strings, no attributes."""
    with open(path, encoding="utf-8") as fh:
        src = fh.read()
    original = src

    def repl(url):
        entry = manifest.get(url)
        if not entry:
            stats["unmapped"].add(url)
            return url
        stats["js_urls"] += 1
        return entry["file"]

    # Only replace URLs that appear inside quotes (string literals)
    src = re.sub(r"""["'](https://res\.cloudinary\.com/[^"']*/image/upload/[^"']*)["']""",
                 lambda m: '"' + repl(m.group(1)) + '"', src)

    if src != original and stats["apply"]:
        bak = path + BACKUP_SUFFIX
        if not os.path.exists(bak):
            with open(bak, "w", encoding="utf-8") as fh:
                fh.write(original)
        with open(path, "w", encoding="utf-8", newline="") as fh:
            fh.write(src)
    return src


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()

    manifest = load_manifest()
    stats = {
        "apply": args.apply,
        "rewritten": 0,
        "js_urls": 0,
        "nav_icons": 0,
        "dup_logos": 0,
        "files": [],
        "unmapped": set(),
        "errors": [],
    }

    print(f"Manifest entries: {len(manifest)}")
    print(f"Mode: {'APPLY' if args.apply else 'DRY RUN'}\n")

    html_files = sorted(f for f in os.listdir(ROOT) if f.endswith(".html"))
    for name in html_files:
        rewrite_html(os.path.join(ROOT, name), manifest, stats)

    js_path = os.path.join(ROOT, "main.js")
    if os.path.exists(js_path):
        rewrite_js(js_path, manifest, stats)

    print(f"img tags rewritten:     {stats['rewritten']}")
    print(f"main.js URLs rewritten: {stats['js_urls']}")
    print(f"nav icons made decorative: {stats['nav_icons']}")
    print(f"duplicate partner logos hidden: {stats['dup_logos']}")
    print(f"files changed:          {len(stats['files'])}")
    if stats["unmapped"]:
        print(f"\nUNMAPPED (still on Cloudinary): {len(stats['unmapped'])}")
        for u in sorted(stats["unmapped"]):
            print("  " + u)
    if stats["errors"]:
        print("\nERRORS:")
        for e in stats["errors"]:
            print("  " + e)
    if not args.apply:
        print("\nNo files written. Re-run with --apply.")


if __name__ == "__main__":
    main()
