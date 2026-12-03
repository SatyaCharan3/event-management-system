import express from "express";
import { signup, login } from "../controllers/authcontroller.js";

const router = express.Router();

// User Registration
router.post("/signup", signup);

// User Login
router.post("/login", login);

export default router;
