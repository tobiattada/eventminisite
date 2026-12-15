# New site styles

- `app.css` — base stylesheet (carried over from the original site's compiled `app.css`). Brand colors are CSS variables in `:root` at the top.
- `custom.css` — your additions/overrides for this site.

Link both, in order:

```html
<link rel="stylesheet" href="app.css">
<link rel="stylesheet" href="custom.css">
```

No SCSS, CodeKit or build step needed.
