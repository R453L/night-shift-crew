// One agent step, run as an Omega governed command. Prints JSON findings.
import { checkDocsDrift, checkDependencies } from "./checks.js";
const [agent, root] = process.argv.slice(2);
const findings = agent === "docs-drift" ? checkDocsDrift(root) : await checkDependencies(root);
console.log(JSON.stringify({ agent, at: new Date().toISOString(), findings }));
