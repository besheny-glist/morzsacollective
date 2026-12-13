# MORZSA

Static website based on the MORZSA Figma storyboard. Six original SVG balloon letters, spring motion and pointer impulses, alternating opening announcement, and scroll reveal. No build step or runtime dependencies.

## Preview

Run `python3 -m http.server 4173` in this directory, then open http://localhost:4173.

## GitHub Pages

Publish this directory as its own repository, with `main` as the default branch. Select **GitHub Actions** in Settings → Pages. The included workflow deploys each push to `main`. Relative asset paths support project Pages URLs.

## Domain later

When `morzsacollective.eu` is registered and ready, configure it in the repository's Pages settings and set the DNS records specified by GitHub. There is deliberately no CNAME yet, so the test site stays on github.io.

## Design and motion

Source: https://www.figma.com/design/i8CMDmaUdGX8U3Ewt8GnQ6/morzsa?node-id=2001-55

`main.js` preserves the six original silhouettes and clips the unmodified combined letters SVG into the matching slots. `style.css` implements the supplied mobile storyboard as two rows, MOR / ZSA, alongside the single-row desktop composition. Reduced-motion preference and a pause control disable movement. No wheel or touch scrolling is intercepted. The information block uses the same selectable HTML text and locally hosted Inter font on desktop and mobile. The menu and exhibition views are implemented in assets/site.js. Headings use Stolzl Medium, body text uses Inter.
