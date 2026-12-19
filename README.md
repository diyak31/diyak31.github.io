# diya kejriwal's website

This is a small, static personal website built with HTML, CSS, and JavaScript. The `dist/` directory contains the editable website and is also the directory served by the host.

## Preview locally

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:8765/`.

## Deploy on Cloudflare Pages

Create a Git-integrated Pages project connected to this repository and use these settings:

- Production branch: `main`
- Framework preset: None
- Build command: leave blank
- Build output directory: `dist`

Add the custom domain `diyakejriwal.com` in the project's Custom domains settings after registering the domain.

## Update the website

Edit the HTML, CSS, or JavaScript in `dist/`, then commit and push the changes to `main`:

```sh
git add dist
git commit -m "Update website"
git push origin main
```

Cloudflare Pages will deploy the new version automatically once the Git integration is configured.
