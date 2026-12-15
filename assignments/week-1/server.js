import dotenv from "dotenv";
import { app } from "./shared/app.js";
import { services } from "./shared/services.js";
dotenv.config({ path: [".env", "../.env"], quiet: true });
const port = Number(process.env.PORT || 3000);
app(services(process.env)).listen(port, "127.0.0.1", () =>
  console.log("Listening on", port),
);
