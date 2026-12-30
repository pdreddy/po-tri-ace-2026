// Prints a fresh set of access codes as JSON, on one line, for TRIACE_ACCESS_CODES.
import { randomInt } from "node:crypto";
import { roles } from "../auth.js";
const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const block = () => Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join("");
const codes = Object.fromEntries(
  roles.map((r) => [
    r,
    [r, ...Array.from({ length: r === "ADMIN" ? 5 : 3 }, block)].join("-"),
  ]),
);
console.log(JSON.stringify(codes));
