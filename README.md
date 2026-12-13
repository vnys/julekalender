# Julehuset

Statisk adventskalender laget med Claude Design.

- `main`: arbeidsgrenen. Nettstedet ligger i `site/`.
- `www`: nettstedet i rota, publisert med GitHub Pages (`.nojekyll` slår av Jekyll).

Innholdet i `site/data/` er kryptert. Nøklene og tekstene ligger i den private zip-filen, som aldri skal committes (se `.gitignore`).

## Publisere endringer

Commit endringene i `site/` på `main`, og oppdater `www` med:

```bash
git subtree push --prefix site origin www
```
