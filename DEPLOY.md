# Deployment

## Before replacing the live site

1. Back up the current repository or create a new branch.
2. Copy the contents of this folder into the repository root. Keep the repository's `.git` folder.
3. Run:

```bash
npm run check
```

## Publish

1. Commit and push to `master` or `main`.
2. Open **GitHub → Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. The included workflow validates and deploys the static site automatically.

The expected public URL is:

```text
https://osamaibrhim.github.io/OsamaIbrahim/
```

No build command, environment variables, external fonts, CMS, or paid services are required.
