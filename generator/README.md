# Generator source

The site is plain static HTML generated from these files.

    cd generator
    cp base_part.css v6_part.css ..        # then: cat base_part.css v6_part.css > styles.css
    SITE_BASE="https://<user>.github.io/<repo>/" OUT_DIR=.. python3 gen.py

Files: common.py (shared layout), pg_*.py (pages), gen.py (writer, label and heading fixes).
Do not run build_css.py. News is read at runtime from a Google Sheet by `sheet-news.js` (sheet id and gid at the top of that file). Guide for editors: docs/content-guide-ar.md.
