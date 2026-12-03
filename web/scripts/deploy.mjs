// Builds the site and publishes web/dist to the gh-pages branch.
// Then set the repository's Pages source to: Deploy from a branch → gh-pages → / (root).
import { execFileSync, execSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const web = fileURLToPath(new URL("..", import.meta.url));
const dist = fileURLToPath(new URL("../dist", import.meta.url));
const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

execSync("npm run build", { cwd: web, stdio: "inherit" });
writeFileSync(new URL("../dist/.nojekyll", import.meta.url), "");

const remote = git(web, "remote", "get-url", "origin");
const name = git(web, "config", "user.name");
const email = git(web, "config", "user.email");
// A throwaway repository holding only the built files; gh-pages is replaced on every deploy.
git(dist, "init", "-q", "-b", "gh-pages");
git(dist, "add", "-A");
git(dist, "-c", `user.name=${name}`, "-c", `user.email=${email}`, "commit", "-q", "-m", "Deploy site");
git(dist, "push", "-q", "--force", remote, "gh-pages");
rmSync(new URL("../dist/.git", import.meta.url), { recursive: true, force: true });
console.log("Published to the gh-pages branch.");
