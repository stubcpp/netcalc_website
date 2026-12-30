# netcalc.org

Website for NetCalc — a verifiable, deterministic math coprocessor for AI agents, over MCP.

Static site: plain HTML, CSS and vanilla JavaScript, no build step, no npm, no external CDNs or fonts.
Hosted on Cloudflare Pages (build output directory: `public`).

## Local preview

```bash
npx wrangler dev
```

Links between pages have no `.html`, the same as the addresses given to search engines, so a plain file server does not open them.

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

The page descriptions for search engines and for link previews also mention the test period, each text twice:
`grep -rnE '(description|og:description)" content' public`.

The figures under "Network now" and on the pricing page come from the network and change by themselves.

## Page about data

`privacy.html`, `uk/privacy.html` and `zh/privacy.html` describe what the network really stores. When the storage times,
the logs or the hosting change, correct all three pages and their date.

## Files for catalogues of AI tools

- `public/.well-known/ai-catalog.json` tells catalogues such as PulseMCP which MCP servers we have. It points to `public/mcp/server-card.json`, the description of our server.
- `public/_headers` gives both files the content types from the AI Catalog specification.
- When the record in the MCP registry changes (`deploy/mcp-registry/server.json` in the netcalc repository), change the description and the version here too. The version must be the same in both files.
