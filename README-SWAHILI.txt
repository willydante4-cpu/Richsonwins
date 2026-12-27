RICHSONWINS INTEGRATED SITE

Files in this package:
- index.html: original RICHSONWINS homepage with car visual and Forex AI Scanner
- app.js and style.css: original scanner frontend and design
- functions/api/scan.js: Cloudflare Pages Function for Twelve Data analysis
- deriv.html: Deriv public live-digit display page

Cloudflare Pages setup:
1. Keep the existing GitHub repository and its other files. Do not delete or replace the repository.
2. Copy/merge these files into the repository root, preserving existing files such as any other functions and assets.
3. Ensure the Twelve Data secret is configured in Cloudflare Pages as TWELVEDATA_API_KEY (not committed to GitHub).
4. Commit the merged files to the existing main branch to trigger deployment.

Deriv page shows public live tick digits only. It does not connect a private account or execute trades. The strategy, stake and risk fields are display settings only. Live digit frequency is not a prediction.
