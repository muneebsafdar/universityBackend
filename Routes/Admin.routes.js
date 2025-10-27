import { Router } from "express";
import { authenticate } from "../Middlewares/authorization.middleware.js";
import { 
  get_departments, 
  get_instructors, 
  addCourse, 
  deleteCourse, 
  updateCourse, 
  get_Courses,
  get_All_Departments,
  add_Department,
  update_Department,
  delete_Department,
  get_All_instructors,
  add_Instructor,
  edit_Instructor,
  delete_Instructor,
  get_All_Students,
  add_Student,
  delete_Student,
  edit_Student,
  get_Admin_Details,
  update_Admin_Details
} from "../Controllers/admin.controller.js";
import { login_user } from "../Controllers/user.controller.js";

const adminRouter = Router();

//  Public route (no authentication required)
adminRouter.post("/login", login_user);



//  Protected routes (requires authentication)

// profile
adminRouter.get("/get_admin", authenticate, get_Admin_Details);
adminRouter.put('/update_admin', authenticate, update_Admin_Details);

// General
adminRouter.get("/departments", authenticate, get_departments);
adminRouter.get("/instructors", authenticate, get_instructors);

//courses
adminRouter.get("/courses", authenticate, get_Courses);
adminRouter.post("/addcourse", authenticate, addCourse);
adminRouter.delete("/deletecourse/:courseId", authenticate, deleteCourse);
adminRouter.put("/updatecourse/:courseId", authenticate, updateCourse);

// department
adminRouter.get("/get_all_departments",authenticate, get_All_Departments);
adminRouter.post("/add_department",authenticate, add_Department);
adminRouter.put("/update_department/:departmentId",authenticate, update_Department);
adminRouter.delete("/delete_department/:departmentId",authenticate, delete_Department);

// Instructor
adminRouter.get("/get_All_instructors",authenticate, get_All_instructors);
adminRouter.post("/add_instructor",authenticate, add_Instructor);
adminRouter.put('/edit_instructor/:id',authenticate, edit_Instructor);
adminRouter.delete("/delete_instructor/:instructorId",authenticate, delete_Instructor);

//student
adminRouter.get("/get_All_students",authenticate, get_All_Students);
adminRouter.post("/add_student",authenticate, add_Student);
adminRouter.put('/edit_student/:email',authenticate, edit_Student);
adminRouter.delete("/delete_student/:email",authenticate, delete_Student);

export default adminRouter;
