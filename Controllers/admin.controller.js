import { Course, Department, Instructor,Student ,Login, Enrollment} from '../Models/database.model.js';
import { asyncHandler } from "../Utils/asyncHandler.js";




// Get Departments
export const get_departments = asyncHandler(async (req, res) => {
    try {
        const departments = await Department.find({}, 'departmentId name');
        res.status(200).json(departments);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});



// Get Instructors
export const get_instructors = asyncHandler(async (req, res) => {
    try {
        const instructors = await Instructor.find({}, 'instructorId name');
        res.status(200).json(instructors);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});




//addcourse
export const addCourse = asyncHandler(async (req, res) => {
    const { courseId, courseCode, title, creditHours, departmentId, instructorId } = req.body;
    console.log(req.body);

    // Validate required fields
    if (!courseId || !courseCode || !title || !creditHours || !departmentId || !instructorId) {
        return res.status(400).json({ message: "All fields are required." });
    }

    try {
        // Check if the course ID already exists
        const existingCourse = await Course.findOne({ courseId });
        if (existingCourse) {
            return res.status(400).json({ message: "Course with this ID already exists." });
        }

        const existingCourse_code = await Course.findOne({ code:courseCode });
        if (existingCourse_code) {
            return res.status(400).json({ message: "Course with this code already exists." });
        }

        // Validate departmentId exists
        const departmentExists = await Department.findOne({ departmentId });
        if (!departmentExists) {
            return res.status(400).json({ message: "Invalid department ID." });
        }

        // Validate instructorId exists
        const instructorExists = await Instructor.findOne({ instructorId });
        if (!instructorExists) {
            return res.status(400).json({ message: "Invalid instructor ID." });
        }

        // Create and save the new course
        const newCourse = new Course({
            courseId,
            title,
            code: courseCode, // Fix: Match schema field
            credits: Number(creditHours), // Fix: Match schema field
            departmentId,
            instructorId
        });

        await newCourse.save();
        res.status(201).json(newCourse);
    } catch (error) {
        console.error("Error adding course:", error);
        res.status(500).json({ message: "Server error while adding course." });
    }
});





// Delete Course
export const deleteCourse = asyncHandler(async (req, res) => {
    const { courseId } = req.params;
  
    try {

        const check_enrollment = await Enrollment.findOne({ courseId: courseId, completed: false });
        if (check_enrollment) {
            return res.status(404).json({ message: "could not be deleted,registered by students" });
        }

        const deletedCourse = await Course.findOneAndDelete({ courseId });
        if (!deletedCourse) {
            return res.status(404).json({ message: 'Course not found' });
        }


        res.status(200).json({ message: 'Course deleted successfully', deletedCourse });
    } catch (error) {
        console.error('Error deleting course:', error);
        res.status(500).json({ message: 'Server error while deleting course' });
    }
});




// Update Course
export const updateCourse = asyncHandler(async (req, res) => {
    const { courseId } = req.params;
    const updatedData = req.body;

    try {
        const updatedCourse = await Course.findOneAndUpdate(
            { courseId },
            updatedData,
            { new: true }
        );

        if (!updatedCourse) {
            return res.status(404).json({ message: 'Course not found' });
        }

        res.status(200).json({ message: 'Course updated successfully', updatedCourse });
    } catch (error) {
        console.error('Error updating course:', error);
        res.status(500).json({ message: 'Server error while updating course' });
    }
});





// Get All Courses (Populated)
export const get_Courses = asyncHandler(async (req, res) => {
    try {
        // Fetch all courses
        const courses = await Course.find();

        // Fetch all departments and instructors
        const departments = await Department.find({}, 'departmentId name');
        const instructors = await Instructor.find({}, 'instructorId name');

        // Create lookup maps
        const departmentMap = Object.fromEntries(departments.map(dept => [dept.departmentId, dept.name]));
        const instructorMap = Object.fromEntries(instructors.map(instr => [instr.instructorId, instr.name]));

        // Merge course data with department and instructor names
        const formattedCourses = courses.map(course => ({
            courseId: course.courseId,
            title: course.title,
            code: course.code,
            credits: course.credits,
            departmentId: course.departmentId,
            departmentName: departmentMap[course.departmentId] || "Unknown Department",
            instructorId: course.instructorId,
            instructorName: instructorMap[course.instructorId] || "Unknown Instructor"
        }));

        res.status(200).json(formattedCourses);
    } catch (error) {
        console.error("Error fetching courses:", error);
        res.status(500).json({ message: "Error fetching courses", error: error.message });
    }
});




//get deparments
export const get_All_Departments = asyncHandler(async (req, res) => {
    try {
        // Fetch all departments
        const departments = await Department.find();

        // Iterate over each department and count students
        const formattedDepartments = await Promise.all(
            departments.map(async (dept) => {
                const studentCount = await Student.countDocuments({ departmentId: dept.departmentId });

                return {
                    departmentId: dept.departmentId,
                    name: dept.name,
                    hod: dept.head || "Unknown HOD",
                    location: dept.location || "Unknown Location",
                    totalStudents: studentCount
                };
            })
        );

        res.status(200).json(formattedDepartments);
    } catch (error) {
        console.error("Error fetching departments:", error);
        res.status(500).json({ message: "Error fetching departments", error: error.message });
    }
});




//add deparment
export const add_Department = asyncHandler(async (req, res) => {
    try {
        const { departmentId, name, hod, location } = req.body;

        // Check if the department already exists
        const existingDepartment = await Department.findOne({ departmentId });
        if (existingDepartment) {
            return res.status(400).json({ message: "Department with this ID already exists." });
        }
        const existingDepartmentname = await Department.findOne({ name });
        if (existingDepartmentname) {
            return res.status(400).json({ message: "Department with this ID already exists." });
        }

        // Create a new department
        const newDepartment = new Department({
            departmentId,
            name,
            head: hod,  // Mapping 'hod' from frontend to 'head' in schema
            location
        });

        // Save to the database
        const savedDepartment = await newDepartment.save();

        // Respond with the formatted data
        res.status(201).json({
            departmentId: savedDepartment.departmentId,
            name: savedDepartment.name,
            hod: savedDepartment.head,
            location: savedDepartment.location
        });

    } catch (error) {
        console.error("Error adding department:", error);
        res.status(500).json({ message: "Error adding department", error: error.message });
    }
});




//updatedepartment
export const update_Department = asyncHandler(async (req, res) => {
    try {
        const { departmentId } = req.params;
        const { name, hod, location } = req.body;

        // Find and update the department
        const updatedDepartment = await Department.findOneAndUpdate(
            { departmentId },
            { name, head: hod, location },  // Mapping 'hod' from frontend to 'head' in schema
            { new: true } // Return the updated document
        );

        if (!updatedDepartment) {
            return res.status(404).json({ message: "Department not found." });
        }

        // Respond with updated department data
        res.status(200).json({
            departmentId: updatedDepartment.departmentId,
            name: updatedDepartment.name,
            hod: updatedDepartment.head,
            location: updatedDepartment.location
        });

    } catch (error) {
        console.error("Error updating department:", error);
        res.status(500).json({ message: "Error updating department", error: error.message });
    }
});





//delete department
export const delete_Department = asyncHandler(async (req, res) => {

    try {
        const { departmentId } = req.params;

        // Find and delete the department
        const department = await Department.findOne({ departmentId });

        if (!department) {
            return res.status(404).json({ message: "Department not found." });
        }

        const students=await Student.findOne({departmentId});
        if(students)  return res.status(404).json({ message: "could not perform this operation,student enrolled init." });

        const instructor=await Instructor.findOne({departmentId});
        if(instructor)  return res.status(404).json({ message: "could not perform this operation,Instructor enrolled init." });

        
        const course=await Course.findOne({departmentId});
        if(course)  return res.status(404).json({ message: "could not perform this operation,courses enrolled init." });



        const deletedDepartment = await Department.findOneAndDelete({ departmentId });
        res.status(200).json({ message: "Department deleted successfully." });

    } catch (error) {
        console.error("Error deleting department:", error);
        res.status(500).json({ message: "Error deleting department", error: error.message });
    }
});



//get instructors
export const get_All_instructors = asyncHandler(async (req, res) => {
    try {
        // Fetch all instructors
        const instructors = await Instructor.find();

        // Fetch all departments
        const departments = await Department.find({}, 'departmentId name');

        // Fetch login credentials for instructors
        const logins = await Login.find({ role: 'instructor' }, 'email password');

        // Create lookup maps
        const departmentMap = Object.fromEntries(departments.map(dept => [dept.departmentId, dept.name]));
        const loginMap = Object.fromEntries(logins.map(login => [login.email, login.password]));

        // Format instructor data for frontend
        const formattedInstructors = instructors.map(instructor => ({
            instructorId: instructor.instructorId,
            name: instructor.name,
            email: instructor.email,
            phoneNo: instructor.phoneNo,
            departmentId: instructor.departmentId,
            departmentName: departmentMap[instructor.departmentId] || "Unknown Department",
            password: loginMap[instructor.email] || "Password Not Found" // Attach password
        }));

        res.status(200).json(formattedInstructors);
    } catch (error) {
        console.error("Error fetching instructors:", error);
        res.status(500).json({ message: "Error fetching instructors", error: error.message });
    }
});




//delete instructor
export const delete_Instructor = asyncHandler(async (req, res) => {
    console.log("Received params:", req.params); // Debugging

    const { instructorId } = req.params;
    
    if (!instructorId) {
        return res.status(400).json({ message: "Instructor ID is required" });
    }

    // Find the instructor to get their email
    const instructor = await Instructor.findOne({ instructorId });
    if (!instructor) {
        return res.status(404).json({ message: "Instructor not found" });
    }


    const course = await Course.findOne({ instructorId });
    if (course) {
        return res.status(404).json({ message: "Instructor currelty teaching a course" });
    }



    // Delete the instructor
    await Instructor.findOneAndDelete({ instructorId });

    // Delete the login entry associated with the instructor
    await Login.findOneAndDelete({ email: instructor.email });

    res.status(200).json({ message: "Instructor and associated login deleted successfully" });
});




//add instructor
export const add_Instructor = asyncHandler(async (req, res) => {
    try {
        console.log("Received Data:", req.body); // Debugging

        const { instructorId, name, email, phoneNo, departmentId, password } = req.body;

        // Check if the instructor already exists
        const existingInstructor = await Instructor.findOne({ instructorId });
        const existingEmail = await Instructor.findOne({ email });
        if (existingInstructor || existingEmail) {
            return res.status(400).json({ message: "Instructor ID or Email already exists" });
        }
        

        // Check if the email is already registered in the login schema
        const existingLogin = await Login.findOne({ email });
        if (existingLogin) {
            return res.status(400).json({ message: "Email is already registered" });
        }

        // Validate department existence
        const department = await Department.findOne({ departmentId });
        if (!department) {
            return res.status(400).json({ message: "Invalid department ID" });
        }

        // Create and save new instructor
        const newInstructor = new Instructor({
            instructorId,
            name,
            email,
            phoneNo,  
            departmentId,
        });
        await newInstructor.save();

        // Create and save login credentials for the instructor
        const newLogin = new Login({
            email,
            password, // Ensure password is properly hashed on the frontend before sending
            departmentId,
            role: "instructor", // Assign instructor role
        });
        await newLogin.save();

        res.status(201).json({ message: "Instructor added successfully", instructor: newInstructor });
    } catch (error) {
        console.error("Error adding instructor:", error);
        res.status(500).json({ message: "Error adding instructor", error: error.message });
    }
});





//edit instructor
export const edit_Instructor = asyncHandler(async (req, res) => {
    try {
        const { id } = req.params; // Get instructorId from URL
        const { name, email, phoneNo, departmentId } = req.body;

        // Check if the instructor exists
        const instructor = await Instructor.findOne({ instructorId: id });
        if (!instructor) {
            return res.status(404).json({ message: "Instructor not found" });
        }

        // Check if the departmentId exists
        const departmentExists = await Department.findOne({ departmentId });
        if (!departmentExists) {
            return res.status(400).json({ message: "Invalid department ID" });
        }

        // Check if email is being updated and ensure uniqueness
        if (email && email !== instructor.email) {
            const existingLogin = await Login.findOne({ email });
            if (existingLogin) {
                return res.status(400).json({ message: "Email is already in use" });
            }
        }

        // Update the instructor
        instructor.name = name || instructor.name;
        instructor.email = email || instructor.email;
        instructor.phoneNo = phoneNo || instructor.phoneNo;
        instructor.departmentId = departmentId || instructor.departmentId;
        await instructor.save();

        // Update the login credentials
        const login = await Login.findOne({ email: instructor.email });
        if (login) {
            login.email = email || login.email;
            login.departmentId = departmentId || login.departmentId;
            await login.save();
        }
        

        res.status(200).json({ message: "Instructor updated successfully", instructor });
    } catch (error) {
        console.error("Error updating instructor:", error);
        res.status(500).json({ message: "Error updating instructor", error: error.message });
    }
});








// Add new student
export const add_Student = asyncHandler(async (req, res) => {
    try {
        const { name, gender, registrationNumber, phoneNo, address, cnic, email, departmentId, password } = req.body;

        // Check if student already exists by email
        const existingStudent = await Student.findOne({ email });
        if (existingStudent) {
            return res.status(400).json({ message: "Email already exists" });
        }

        // Check if student already exists by registration number
        const existingRegNumber = await Student.findOne({ registrationNumber });
        if (existingRegNumber) {
            return res.status(400).json({ message: "Registration number already exists" });
        }

        // Validate department ID
        const department = await Department.findOne({ departmentId });
        if (!department) {
            return res.status(400).json({ message: "Invalid department ID" });
        }

        // Create new student entry
        const newStudent = new Student({
            name,
            gender,
            registrationNumber,
            phoneNo,
            address,
            cnic,
            email,
            departmentId,
        });

        await newStudent.save();

        // Create corresponding login entry
        const newLogin = new Login({
            email,
            password,
            departmentId,
            role: 'student'
        });
        console.log(email,password,departmentId);

        await newLogin.save();

        res.status(201).json({ message: "Student added successfully", student: newStudent });
    } catch (error) {
        console.error("Error adding student:", error);
        res.status(500).json({ message: "Error adding student", error: error.message });
    }
});




// Edit student
export const edit_Student = asyncHandler(async (req, res) => {
    try {
        const { email } = req.params;
        const { name, gender, phoneNo, address, cnic, registrationNumber, departmentId, password } = req.body;

        const student = await Student.findOne({ email });
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        const departmentExists = await Department.findOne({ departmentId });
        if (!departmentExists) {
            return res.status(400).json({ message: "Invalid department ID" });
        }

        student.name = name || student.name;
        student.gender = gender || student.gender;
        student.phoneNo = phoneNo || student.phoneNo;
        student.address = address || student.address;
        student.cnic = cnic || student.cnic;
        student.registrationNumber = registrationNumber || student.registrationNumber;
        student.departmentId = departmentId || student.departmentId;

        await student.save();

        // Update corresponding login entry
        const login = await Login.findOne({ email });
        if (login) {
            login.password = password || login.password;
            login.departmentId = departmentId || login.departmentId;
            await login.save();
        }

        res.status(200).json({ message: "Student updated successfully", student });
    } catch (error) {
        console.error("Error updating student:", error);
        res.status(500).json({ message: "Error updating student", error: error.message });
    }
});




// Delete student
export const delete_Student = asyncHandler(async (req, res) => {
    try {
        const { email } = req.params;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const deletedStudent = await Student.findOneAndDelete({ email });
        const deletedLogin = await Login.findOneAndDelete({ email });

        if (!deletedStudent) {
            return res.status(404).json({ message: "Student not found" });
        }

        // const deletedenrollments = await Enrollment.findallanddelete({ email });


        res.status(200).json({ message: "Student and login deleted successfully" });
    } catch (error) {
        console.error("Error deleting student:", error);
        res.status(500).json({ message: "Error deleting student", error: error.message });
    }
});



// Get all students
export const get_All_Students = asyncHandler(async (req, res) => {
    try {
        const students = await Student.find();
        const logins = await Login.find({ role: 'student' }, 'email password');
        const departments = await Department.find({}, 'departmentId name');

        const departmentMap = Object.fromEntries(departments.map(dept => [dept.departmentId, dept.name]));
        const loginMap = Object.fromEntries(logins.map(login => [login.email, login.password]));

        const formattedStudents = students.map(student => ({
            name: student.name,
            gender: student.gender,
            registrationNumber: student.registrationNumber,
            phoneNo: student.phoneNo,
            address: student.address,
            cnic: student.cnic,
            email: student.email,
            password: loginMap[student.email] || "",
            departmentId: student.departmentId,
            departmentName: departmentMap[student.departmentId] || "Unknown Department"
        }));

        res.status(200).json(formattedStudents);
    } catch (error) {
        console.error("Error fetching students:", error);
        res.status(500).json({ message: "Error fetching students", error: error.message });
    }
});


//admin deatails
export const get_Admin_Details = asyncHandler(async (req, res) => {
    try {
      const { email } = req.query;  // Get email from query parameters
  
      const admin = await Login.findOne({ email, role: 'admin' });
      if (!admin) {
        return res.status(404).json({ message: 'Admin not found' });
      }
  
      res.status(200).json({ 
        data: { 
          email: admin.email, 
          password: admin.password,
          profilePic: admin.profilePic 
        } 
      });
    } catch (error) {
      console.error('Error fetching admin details:', error);
      res.status(500).json({ message: 'Error fetching admin details', error: error.message });
    }
  });


  export const update_Admin_Details = asyncHandler(async (req, res) => {
    console.log("Received body:", req.body); // Debugging
    try {
        const { email, newEmail, newPassword } = req.body;  // Get the current email from request body

        if (!email) {
            return res.status(400).json({ message: 'Email is required to update admin details' });
        }

        const admin = await Login.findOne({ email, role: 'admin' });
        if (!admin) {
            return res.status(404).json({ message: 'Admin not found' });
        }

        if (newEmail) admin.email = newEmail;
        if (newPassword) admin.password = newPassword; // Hash before saving in production

        await admin.save();

        res.status(200).json({
            data: {
                email: admin.email,
                profilePic: admin.profilePic
            }
        });
    } catch (error) {
        console.error('Error updating admin details:', error);
        res.status(500).json({ message: 'Error updating admin details', error: error.message });
    }

});
