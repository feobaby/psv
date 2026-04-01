import { Router } from "express";

import { verifyLicense } from "../controller/verify-license.js";

const router = new Router();

router.post("/verify-license", verifyLicense);

export default router;
