# netcalc.org

Website for NetCalc — a verifiable, deterministic math coprocessor for AI agents, over MCP.

Static site: plain HTML, CSS and vanilla JavaScript, no build step, no npm, no external CDNs or fonts.
Hosted on Cloudflare Pages (build output directory: `public`).

## Local preview

```bash
cd public && python3 -m http.server 8000
```

Then open <http://localhost:8000>.

The site brief and task log are in [`netcalc-site.md`](netcalc-site.md) (not published).
