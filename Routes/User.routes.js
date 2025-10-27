import { Router } from "express";
import { login_user, see_courses, register_course, profile, dmc } from "../Controllers/user.controller.js";
import { authenticate } from "../Middlewares/authorization.middleware.js";

const studentRouter = Router();

// Public route (no authentication required)
studentRouter.route("/login").post(login_user);

// Protected routes (authentication required)
studentRouter.route("/display_course").get(authenticate, see_courses);
studentRouter.route("/register_courses").post(authenticate, register_course);
studentRouter.route("/profile").get(authenticate, profile);
studentRouter.route("/dmc").get(authenticate, dmc);

// Example of adding a logout route if needed
// studentRouter.route("/logout").post(authenticate, logout);

export default studentRouter;
