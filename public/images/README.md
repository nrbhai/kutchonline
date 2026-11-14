# Image Assets

The site keeps image files under this directory and references them from HTML
and CSS using either:

- root-relative paths such as `/images/bhuj/bhuj1.webp`
- file-relative paths such as `../../images/bhuj/bhuj1.webp`

Use the repository-level checker after adding, moving, or renaming an image:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ./check-image-assets.ps1
```

The default check covers production pages and skips templates and test fixtures.
To include every HTML/CSS fixture as well:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ./check-image-assets.ps1 -IncludeFixtures
```

Keep filenames URL-safe where possible. If a filename contains spaces, encode
them in URLs, for example `Lake%20View.webp`.