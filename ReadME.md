# niravraval.com

Hugo site with the [Blowfish](https://blowfish.page/) theme, hosted on GitHub Pages.

- Needs Hugo 0.169.0 or later (the deploy workflow uses the version set in `.github/workflows/hugo.yml`).
- After cloning or switching branches, get the theme with `git submodule update --init`.
- Preview with `hugo server`.
- Post covers come from `cover.image` in the front matter, with the file in `static/Images`.
- Add `showTableOfContents: false` to a post to hide its table of contents.
