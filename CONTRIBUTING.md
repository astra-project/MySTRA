# Contributing to MySTRA

## Developing

```bash
npm ci
npm run build    # type-check + compile
npm run bundle   # bundle the single-file plugin → dist/mystra.mjs
npm test         # SDK boundary + plugin-emission + parser tests
npm run test:html  # build and check a stock MyST site (Node.js 22+)
```
