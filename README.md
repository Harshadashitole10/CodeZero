# CodeZero Contract Guardrails

An interactive full stack prototype for reviewing the blast radius of an AI coding plan. Built with React, Tailwind CSS, Lucide, WebGL2, Vite, and Express.
  ## 🚀 Live Interactive Prototype
🔗 **[Launch CodeZero Guardrails Prototype]*  ( https://codezero-i2a5.onrender.com )              
## Run locally

Install Node.js 22 or newer and open this folder in VS Code.

```sh
npm install
npm run dev
```

Open http://localhost:5173. The API runs on port 3001. Stop both processes with Ctrl+C. If the API port is occupied, free port 3001 before starting the development server.

## Try the demo

1. Generate the default breaking plan. Select a graph node or affected file to inspect its diff.
2. Expand the plan, add an adapter, or approve an override. Execute the resulting simulation and open the execution log.
3. Select Safe demo and generate a logging plan.
4. Toggle the padlock beside a protected file to require approval for contract changes.
5. Reset Simulation clears the stored plan, locks, and logs. Product tour opens the scroll driven fibre experience.

## Production

```sh
npm install
npm run build
npm start
```

Open http://localhost:3001. The Express server serves the built frontend and API from the same origin.

For a hosting provider such as Render, use `npm install && npm run build` as the build command and `npm start` as the start command. Set PORT if required by the host. Set DATA_DIR to a writable persistent disk path if the provider supports one. Without persistent storage, state can be lost on redeploy. The app has no login and shares one simulation state among visitors. Add authentication and per-user storage before using it with private repositories or exposing real code.

## Git

```sh
git init
git add .
git commit -m "Add CodeZero contract guardrails prototype"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Create an empty repository on GitHub first and replace the URL. Connect that repository to your hosting provider to deploy. The included .gitignore excludes local state and installed packages.

## Implementation report

The workspace adapts the supplied warm gold palette, typography hierarchy, animated procedural fibres, and scroll driven presentation. The graph, explorer, diff, prompts, locks, approval dialogs, and execution log connect to the Express API. State is saved locally in .data/state.json.

The engine uses a fixed example graph and recognizes the two demo instruction families. It does not connect to Code0, an LLM, GitHub, or a real repository. Execution records simulated plan results and does not edit source repositories. The fibre animation uses WebGL line strips and a simplified scroll transition. Browsers without WebGL2 retain the interface on the dark background.

## Verification

Run `npm test` for engine tests and `npm run build` for the production build. Browser checks covered breaking plan generation, expansion and execution, locked override confirmation, adapter approval, safe execution, reset, and browser console errors.
