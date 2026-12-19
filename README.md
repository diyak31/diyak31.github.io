# diya kejriwal's website

This is a small, static personal website built with HTML, CSS, and JavaScript. The `dist/` directory contains the editable website and is also the directory served by the host.

## Preview locally

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:8765/`.

## Deployment

The website is served by GitHub Pages at [diyak31.github.io](https://diyak31.github.io/). The GitHub Actions workflow publishes the contents of `dist/` whenever a commit lands on `main`.

## Update the website

Edit the HTML, CSS, or JavaScript in `dist/`, then commit and push the changes to `main`:

```sh
git add dist
git commit -m "Update website"
git push origin main
```

GitHub Pages will deploy the new version automatically. Deployment progress is available in the repository's Actions tab.
