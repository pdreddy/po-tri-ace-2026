// build/api.js is produced by npm run build:netlify.
import handler from "../../build/api.js";
export default (req, context) => handler(req, context);
export const config = { path: "/api/*" };
