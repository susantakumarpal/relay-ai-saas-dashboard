import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
const generate = () => randomBytes(32).toString("hex");
const password = randomBytes(15).toString("base64url");
writeFileSync(
  ".env.local",
  "DESK_PASSWORD=" +
    password +
    "\nVIEWER_PASSWORD=" +
    randomBytes(15).toString("base64url") +
    "\nSESSION_SECRET=" +
    generate() +
    "\nGEMINI_API_KEY=\nGEMINI_MODEL=gemini-3.1-flash-lite\nDESK_STORAGE=local\nLOCAL_DEMO=1\n",
  { flag: "wx", mode: 0o600 },
);
console.log("Local desk password (keep private):", password);
