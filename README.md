# Julehuset

Statisk adventskalender laget med Claude Design.

- `main`: arbeidsgrenen. Nettstedet ligger i `site/`.
- `.github/workflows/deploy.yml`: publiserer `site/` til GitHub Pages.
- `www`: den gamle publiseringsgrenen. Den brukes ikke lenger, men er beholdt som reserve.

Innholdet i `site/data/` er kryptert. Nøklene og tekstene ligger i den private zip-filen, som aldri skal committes (se `.gitignore`).

## Publisere endringer

Commit endringene i `site/` på `main` og push. Da publiseres nettstedet automatisk med GitHub Actions:

```bash
git push origin main
```

For å publisere på nytt uten en ny commit:

```bash
gh workflow run deploy.yml -R vnys/julekalender
```
