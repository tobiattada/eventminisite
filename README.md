# New site styles

- `css/styles.css` — base stylesheet (carried over from the original site's compiled `app.css`). Brand colors are CSS variables in `:root` at the top.
- `css/custom.css` — your additions/overrides for this site.

Link both, in order:

```html
<link rel="stylesheet" href="css/styles.css">
<link rel="stylesheet" href="css/custom.css">
```

No SCSS, CodeKit or build step needed.
