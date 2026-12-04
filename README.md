# TANISHK AI — AI Workspace

A neon-style responsive AI chat interface built for Cloudflare Pages + Workers AI.

## Preview
Open `public/index.html` in a browser to preview the interface. The AI endpoint will only work after deployment to Cloudflare Pages with the Workers AI binding configured.

## Deploy to Cloudflare Pages
1. Upload this project to a Git repository, or use the Cloudflare Pages direct-upload workflow that supports Pages Functions.
2. Set the build output directory to `public`.
3. Make sure the `functions/api/chat.js` file is included in the Pages project. For a Git-connected Pages project, keep the `functions` folder at the project root.
4. In Cloudflare dashboard, open the Pages project settings and add a Workers AI binding:
   - Variable name: `AI`
   - Resource: Workers AI
5. Redeploy the project.

The frontend calls `/api/chat`. The backend calls the Workers AI model `@cf/meta/llama-3.1-8b-instruct` using the server-side `AI` binding. Availability and usage are subject to Cloudflare account eligibility, quotas, and current model support.

## Files
- `public/index.html` — app structure
- `public/style.css` — neon responsive UI
- `public/app.js` — chat interface and browser history
- `functions/api/chat.js` — secure server-side AI endpoint
- `wrangler.toml` — Pages project configuration
