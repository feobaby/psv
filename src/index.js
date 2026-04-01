import express from "express";
import dotenv from "dotenv";
import { BrowserbaseClient } from "./orchestration/browserbase/browserbase-client.js";
import router from "./routes/index.js";

dotenv.config();

const app = express();
app.use(express.json());

// app.locals.browserbase = new BrowserbaseClient(process.env.BROWSERBASE_API_KEY);

app.use("/api/v1", router);

app.listen(3000, () => console.log("PSV agent running on port 3000"));
