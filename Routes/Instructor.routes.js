import { Router } from "express";
import { login_user, see_courses, register_course, profile, dmc } from "../Controllers/user.controller.js";
import { authenticate } from "../Middlewares/authorization.middleware.js";

import { get_instructor_Details,
         update_instructor_Details,
         get_departments,
         get_courses,
         getInstructorCourses,
         get_student_course_details,
         update_grade,
         update_grades_bulk,
         get_Students_Results
 } from "../Controllers/instructor.controller.js";

 
const InstructorRouter = Router();


// Public route (no authentication required)
InstructorRouter.route("/login").post(login_user);



// Protected routes (authentication required)
//profile
InstructorRouter.route("/get_instructor_profile").get(authenticate, get_instructor_Details);
InstructorRouter.route("/update_instructor_profile").put(authenticate, update_instructor_Details);


//currentcourses
InstructorRouter.route("/current_courses").get(authenticate, getInstructorCourses);


//Grades
InstructorRouter.route("/get_course/:departmentId").get(authenticate, get_courses);
InstructorRouter.route("/get_departments").get(authenticate, get_departments);
InstructorRouter.route("/get_students").get(authenticate, get_student_course_details);
InstructorRouter.route("/update_student_grade").put(authenticate, update_grade);
InstructorRouter.route("/update_students_grades").put(authenticate, update_grades_bulk);
InstructorRouter.route("/get_students_results").get(authenticate, get_Students_Results)





export default InstructorRouter;
