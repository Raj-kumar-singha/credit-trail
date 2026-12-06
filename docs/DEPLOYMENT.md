# Deployment checklist

## One-month contest route
1. Commit the generated `package-lock.json` after local `npm install`.
2. Run `npm run test`, `npm run typecheck`, `npm run build` on your development machine.
3. Deploy through a supported Next.js host using the GitHub repository; make sure HTTPS is active and no auth blocks the demo.
4. Add a GitHub Actions deploy step only after CI is consistently green.
5. Test the website in a private browser window on a 360px-wide mobile screen and desktop.
6. Verify localStorage, JSON export/reimport, print, source links, unsupported-state refusal and no secrets in deployment.

## Oracle VM option
The user may have a small Oracle Cloud VM. Do not run large Next.js builds on a 1 GB host. Build in CI or a stronger machine, deploy the reproducible output and supervise a server process with PM2 and an HTTPS Nginx reverse proxy. This starter has no server database or secret API. Configure strict service permissions and pin dependencies.

**Not deployed in this archive.** Deploy before the contest submission and document the actual URL, checks and screenshot.
