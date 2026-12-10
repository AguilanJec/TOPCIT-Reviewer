# TOPCIT Reviewer

A static practice app with 400 original questions. The Bank breakdown tab shows actual counts across the four modules, including format, difficulty, language, and diagram mode.

## Run locally

Use Node.js 22.

```sh
npm ci
npm run dev
```

Python and SQLite load from bundled assets on demand. Programming drafts, practice attempts, and mock exams are saved in the current browser. Before starting a mock exam, choose the question count, modules, and an optional format or programming language. Written responses use the worked answer and a three-criterion self-scoring rubric.

## Verify

The bank verifier uses Python 3.9 or newer and a JDK 17 or newer, available on the PATH. Set `REVIEWER_PYTHON` if the local Python executable has a different name.

```sh
npm run verify
npx playwright install chromium
npm run build
npm run test:e2e
```

## Vercel

1. Open [Vercel’s New Project page](https://vercel.com/new/import), connect GitHub, and import `AguilanJec/TOPCIT-Reviewer`. If the repository is missing, grant Vercel's GitHub app access to it.
2. Keep the root directory at the repository root and select **Vite**. The project uses Node.js **22.x**, `npm run build`, and the `dist` output directory. Leave the install command at its default. Leave environment variables blank.
3. Click **Deploy**. When the deployment is ready, open the production URL, start a Python function exercise, and click **Run sample tests** to confirm the Python assets load.
4. Push future production updates to `main`. The connected Vercel project uses that branch for production deployments.

The install step stages the bundled WebAssembly runtime files. The Vercel configuration serves those files and sets the Python sandbox headers.
