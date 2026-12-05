# ಸಿದ್ದರಬೆಟ್ಟ ಆಯುರ್ವೇದ — Netlify Website

ಈ Repositoryಯನ್ನು GitHub ಮೂಲಕ Netlifyಗೆ Deploy ಮಾಡಲು ಬಳಸಲಾಗುತ್ತದೆ.

## ಫೈಲ್‌ಗಳ ಸ್ಥಳ

Repositoryಯ ಮುಖ್ಯ (root) ಫೋಲ್ಡರ್‌ನಲ್ಲಿ:

- `index.html`
- `package.json`
- `netlify.toml`
- `README.md`

Netlify Function ಈ ಸ್ಥಳದಲ್ಲಿರಬೇಕು:

```text
netlify/functions/availability.mjs
```

## Configuration

### `package.json`

ಈ Projectಗೆ ಬೇಕಾದ `@netlify/blobs` dependency ಅನ್ನು ಹೊಂದಿದೆ. Netlify Build ಸಮಯದಲ್ಲಿ dependency install ಆಗುತ್ತದೆ.

### `netlify.toml`

- `publish = "."` — Websiteಯ ಮುಖ್ಯ ಫೋಲ್ಡರ್ ಅನ್ನು publish ಮಾಡುತ್ತದೆ.
- `functions = "netlify/functions"` — Netlify Functions ಇರುವ ಫೋಲ್ಡರ್.
- `node_bundler = "esbuild"` — Function bundlingಗೆ esbuild ಬಳಸುತ್ತದೆ.

## Netlify Environment Variable

Admin password ಅನ್ನು GitHub ಕೋಡ್‌ನಲ್ಲಿ ಬರೆಯಬೇಡಿ. Netlifyಯಲ್ಲಿ Environment Variable ಆಗಿ ಹೊಂದಿಸಿ.

1. Netlify Dashboard ತೆರೆಯಿರಿ.
2. ನಿಮ್ಮ Siddarabetta Ayurveda Site ಆಯ್ಕೆಮಾಡಿ.
3. Site configuration / Project configuration ತೆರೆಯಿರಿ.
4. Environment variables ವಿಭಾಗಕ್ಕೆ ಹೋಗಿ.
5. `ADMIN_PASSWORD` ಎಂಬ Key ಸೇರಿಸಿ.
6. Value ಆಗಿ ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳ ಬಲವಾದ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.
7. Save ಮಾಡಿ.
8. ಹೊಸ Deploy ಪ್ರಾರಂಭಿಸಿ.

## GitHubಗೆ Upload ಮಾಡುವ ಕ್ರಮ

1. GitHubನಲ್ಲಿ Netlifyಗೆ ಸಂಪರ್ಕಿಸಿರುವ Repository ತೆರೆಯಿರಿ.
2. Root ಫೋಲ್ಡರ್‌ನಲ್ಲಿರುವ `package.json` ಅನ್ನು ಈ ಫೈಲ್‌ನಿಂದ ಬದಲಾಯಿಸಿ.
3. Root ಫೋಲ್ಡರ್‌ನಲ್ಲಿರುವ `netlify.toml` ಅನ್ನು ಈ ಫೈಲ್‌ನಿಂದ ಬದಲಾಯಿಸಿ.
4. Root ಫೋಲ್ಡರ್‌ಗೆ `README.md` ಸೇರಿಸಿ.
5. `netlify/functions/availability.mjs` ಸರಿಯಾದ ಸ್ಥಳದಲ್ಲಿದೆ ಎಂದು ಪರಿಶೀಲಿಸಿ.
6. Commit changes ಮಾಡಿ.
7. Netlifyಯ Deploys ವಿಭಾಗದಲ್ಲಿ Deploy ಯಶಸ್ವಿಯಾಗಿದೆಯೇ ಪರಿಶೀಲಿಸಿ.

## ಮುಖ್ಯ ಸೂಚನೆ

ಈ ಫೈಲ್‌ಗಳು GitHubಗೆ ಬಳಸುವ ಸರಿಯಾದ ಹೆಸರು ಮತ್ತು extension ಹೊಂದಿವೆ:

- `package.json`
- `netlify.toml`
- `README.md`

ಈ ಫೈಲ್‌ಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ; GitHub ಅಥವಾ Netlifyಗೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ Upload ಮಾಡಲಾಗಿಲ್ಲ. Deploy ಆದ ನಂತರ Live Website ಪರೀಕ್ಷಿಸಿ.
