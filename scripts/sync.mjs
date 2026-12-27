// Writes again what the site takes from Serenity: the JSON Schema of the config and the facts of
// each rule. It runs the serenity of the PATH, or the one in $SERENITY.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const serenity = (...args) => execFileSync(process.env.SERENITY ?? "serenity", args, { encoding: "utf8" });

writeFileSync("public/schema.json", serenity("schema"));
writeFileSync("src/data/rules.json", JSON.stringify(JSON.parse(serenity("explain", "-f", "json")).rules, null, 2) + "\n");
