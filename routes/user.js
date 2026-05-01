import express from "express";

import { login, logout, signup } from "../controllers/users.js";
import { saveRedirectUrl, validateLogin, validateSignup } from "../middleware.js";
import wrapAsync from "../utils/wrapAsync.js";

const router = express.Router();

router.post("/signup", validateSignup, wrapAsync(signup));
router.post("/login", validateLogin, saveRedirectUrl, login);
router.post("/logout", logout);

export default router;
