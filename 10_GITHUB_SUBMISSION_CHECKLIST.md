# GitHub Submission Checklist

## Repository content

- [ ] README explains the project purpose, architecture, setup, and limitations.
- [ ] Source files are organized into backend, frontend, producer, and lakehouse folders.
- [ ] Documentation files describe setup, operations, tests, and architecture scope.
- [ ] No `.env` files, passwords, tokens, or private keys are committed.
- [ ] No virtual environment, `node_modules`, cache folders, or generated runtime data are committed.
- [ ] Sample data contains no real customer or personal information.

## Before pushing commits

```bash
git status
git diff --check
```

Review the staged file list before committing:

```bash
git add docs/submission_pack/
git diff --cached --name-only
git diff --cached --check
```

Commit the documentation as a separate, clearly named change:

```bash
git commit -m "Add project operations and submission documentation"
git push origin main
```

If your default branch is not `main`, replace `main` with the correct branch name. Only commit files you have reviewed and can explain during your project evaluation.
