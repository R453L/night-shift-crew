import { readFileSync } from "node:fs";
import { existsSync } from "node:fs";

const port = process.env.PORT;
const key = process.env.API_KEY;
console.log(port, key ? "key set" : "no key", typeof readFileSync, typeof existsSync);
