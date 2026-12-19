# Contributing

This repository uses a **fork-based workflow**. Work in your own fork and open a pull request into `ntk15509/claude-web-client:main`. Do not commit directly to `main`.

## 1. Create your fork

On GitHub, open https://github.com/ntk15509/claude-web-client and select **Fork → Create fork** under your own GitHub account.

Clone your fork:

```bash
git clone https://github.com/YOUR_USERNAME/claude-web-client.git
cd claude-web-client
```

Add the original repository as `upstream`:

```bash
git remote add upstream https://github.com/ntk15509/claude-web-client.git
git remote -v
```

You should see:
- `origin`: your personal fork.
- `upstream`: `ntk15509/claude-web-client`, the source repository.

## 2. Sync your fork before starting work

Update your local `main` from the source repository, then push that update to your fork:

```bash
git switch main
git fetch upstream
git merge --ff-only upstream/main
git push origin main
```

If `git merge --ff-only` refuses because your fork's `main` has diverged, stop and inspect the differences before choosing a recovery. Do not force-push or reset shared work blindly.

## 3. Create a feature branch

Always branch from the updated `main`:

```bash
git switch main
git switch -c feature/short-description
```

Suggested prefixes:
- `feature/` — new features.
- `fix/` — bug fixes.
- `refactor/` — code restructuring.
- `docs/` — documentation.

## 4. Develop and push

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Before opening a pull request, run the production build:

```bash
npm run build
```

Commit and push your feature branch to your fork:

```bash
git add .
git commit -m "feat: describe the change"
git push -u origin feature/short-description
```

Never commit API keys, access tokens, passwords, Supabase service-role keys, private configuration files, or user data. Check `git diff` and `git status` before committing.

## 5. Open a pull request

On GitHub, create a pull request with:

- **Base repository:** `ntk15509/claude-web-client`
- **Base branch:** `main`
- **Head repository:** your fork
- **Compare branch:** your `feature/...` branch

Describe what changed, why it changed, and how it was tested. Keep the pull request focused on one task. The maintainer will review it and merge it into `main`.

## 6. Sync an existing feature branch

When `upstream/main` receives new commits:

```bash
git switch main
git fetch upstream
git merge --ff-only upstream/main
git push origin main

git switch feature/short-description
git merge main
git push origin feature/short-description
```

Resolve any merge conflicts carefully, test again, and push the updated feature branch.

## Important

- Do not push directly to the source repository's `main`.
- Do not use force-push unless the maintainer explicitly asks you to.
- Do not include unrelated formatting or generated files in a pull request.
- A pull request is not merged until the maintainer has reviewed and merged it.
