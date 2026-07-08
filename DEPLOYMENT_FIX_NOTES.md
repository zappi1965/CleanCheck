# Stage 15 Deployment Fix Notes

This is a full repository-root build intended for 1:1 replacement.

## Fixed

- Node.js changed from `20.x` to `24.x`.
- npm package-manager pin removed to avoid hosted-builder npm/Corepack conflicts.
- `package-lock.json` tarball URLs normalized from an internal build registry to `https://registry.npmjs.org/`.
- `.npmrc`, `vercel.json`, and `nixpacks.toml` explicitly use the public npm registry.
- Vercel install command uses public-registry `npm ci`.
- Railway/Nixpacks uses `nodejs_24`.
- `next start` binds to `${PORT:-3000}` for Railway.

## Required provider settings

Vercel:
- Root Directory must be the repository root, not a subfolder.
- Node.js Version should be 24.x.
- Trigger "Redeploy without Build Cache" after pushing this build.

Railway:
- Builder: Nixpacks.
- Start command: `npm run start:railway`.
- Set required Supabase environment variables before real production use.
