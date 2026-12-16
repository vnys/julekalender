# Julehuset (julekalender)

Static advent calendar, made with Claude Design and hosted on GitHub Pages at
https://julekalender.nystad.net. Each person (Jardar, Eik, Olve, Ravn, Marina) has a
personal link whose `#key` decrypts their own file in `data/`.

## Repo layout

- `main`: the working branch. The website lives in `site/`.
- `www`: the website at the root. GitHub Pages builds from the root of this branch.
  Never edit `www` by hand: it is generated from `site/` with `git subtree`.
- `site/.nojekyll` stops GitHub Pages from building the site with Jekyll. Keep it.
- `site/CNAME` holds the custom domain `julekalender.nystad.net`. Keep it.
- `julekalender-site.zip` is the original export from Claude Design.

## Never commit

- `julekalender-private-do-not-upload.zip`, `julehuset-private.json`, `lenker.txt`,
  or anything in `private/`. They hold the decryption keys and the personal links.
  `.gitignore` covers the zip and `private/`, but check `git status` anyway.
- Update zips (`julekalender-update-*.zip`). Unpack them, don't commit them.

## Repo and account

- The repo is `vnys/julekalender` on the user's **private** GitHub account `vnys`,
  not a work account. Remote: `git@github.com:vnys/julekalender.git`.
- On a work machine, check before pushing:
  - `gh auth status` shows `vnys` as the active account (`gh auth switch` if not).
  - `ssh -T git@github.com` greets `vnys`. If it greets a work account, the SSH key
    in use belongs to the wrong account: ask the user, don't change SSH config.
- Commits are signed with the user's SSH key. If a commit hangs, it is waiting
  for the key passphrase: run the commit in the user's terminal so they can type
  it, or ask them to `ssh-add` the key first. Never turn signing off.
- The user chose to commit with their normal git identity. Don't change
  `user.email`.

## First time on a new machine

```bash
git clone git@github.com:vnys/julekalender.git
cd julekalender
git fetch origin www
```

## Daily update routine

The user gets a zip from Claude Design (e.g. `julekalender-update-17.zip`), usually
with new `data/*.bin` files and sometimes `app.js` and `style.css`.

1. Unzip it into a **new, empty temporary folder**, outside the repo. Treat it as
   untrusted.
2. List the contents. Stop and ask if it contains `julehuset-private.json`,
   `lenker.txt` or anything unexpected. The `.bin` files are encrypted, so `file`
   may report nonsense types for them; that is normal.
3. Copy only what the zip contains over the same paths under `site/`
   (`app.js` → `site/app.js`, `data/x.bin` → `site/data/x.bin`). Show the diff for
   any code or CSS change. Add or change nothing else.
4. Stage only those files (`git add site/...`, never `git add -A`), check
   `git status`, then commit on `main`. End the message with the attribution line.
5. Push `main`: `git push origin main`.
6. Publish to the website by updating `www` from `site/`:

   ```bash
   git subtree push --prefix site origin www
   ```

7. Check the deployment:

   ```bash
   gh run list -R vnys/julekalender -L 1
   gh run watch <run-id> -R vnys/julekalender --exit-status
   ```

   Then compare each live file with the repo, e.g.
   `curl -s https://julekalender.nystad.net/data/<name>.bin | shasum` against
   `shasum site/data/<name>.bin`.

8. Tell the user what changed, the commit id, and that the deploy succeeded.
   Leave the update zip in place; it stays uncommitted.
