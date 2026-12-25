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

## When the network starts to charge

Everything that is true only during the test period carries the attribute `data-test-period`. List it:

```bash
grep -rn "data-test-period" public
```

The sentence about fees is the same everywhere, so one replacement per language is enough:

- `No fees are charged during the test period`
- `Плата в тестовий період не нараховується`
- `测试期间不收费`

The page descriptions for search engines also mention devnet: `grep -rn "devnet" public --include=*.html | grep description`.

The figures under "Network now" and on the pricing page come from the network and change by themselves.
