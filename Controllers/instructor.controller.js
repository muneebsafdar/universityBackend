import { asyncHandler } from "../Utils/asyncHandler.js";
import { Student, Course, Department, Instructor, Enrollment, Login } from '../Models/database.model.js';
import { json } from "express";




export const get_instructor_Details = asyncHandler(async (req, res) => {
    try {
      const { email } = req.query;  // Get email from query parameters
  
      const admin = await Login.findOne({ email, role: 'instructor' });
      if (!admin) {
        return res.status(404).json({ message: 'instructor not found' });
      }
  
      res.status(200).json({ 
        data: { 
          email: admin.email, 
          password: admin.password,
          profilePic: admin.profilePic 
        } 
      });
    } catch (error) {
      console.error('Error fetching instructor details:', error);
      res.status(500).json({ message: 'Error fetching instructor details', error: error.message });
    }
  });


  export const update_instructor_Details = asyncHandler(async (req, res) => {
    console.log("Received body:", req.body); // Debugging
    try {
        const { email, newEmail, newPassword } = req.body;  // Get the current email from request body

        if (!email) {
            return res.status(400).json({ message: 'Email is required to update instructor details' });
        }

        const admin = await Login.findOne({ email, role: 'instructor' });
        if (!admin) {
            return res.status(404).json({ message: 'instructor not found' });
            console.log("a");
        }

        if (newEmail) admin.email = newEmail;
        if (newPassword) admin.password = newPassword; // Hash before saving in production
        console.log(newPassword);
        await admin.save();

        res.status(200).json({
            data: {
                email: admin.email,
                profilePic: admin.profilePic
            }
        });
    } catch (error) {
        console.error('Error updating instructor details:', error);
        res.status(500).json({ message: 'Error updating instructor details', error: error.message });
    }

});



export const getInstructorCourses = asyncHandler(async (req, res) => {
  try {
      const { email } = req.user; // Assuming authentication middleware adds `user` to `req`

      // Find the instructor ID using the provided email
      const instructor = await Instructor.findOne({ email });
      if (!instructor) {
          return res.status(404).json({ message: 'Instructor not found' });
      }

      // Fetch courses taught by the instructor
      const courses = await Course.find({ instructorId: instructor.instructorId });

      // Replace departmentId with department name
      const departmentIds = courses.map(course => course.departmentId);
      const departments = await Department.find({ departmentId: { $in: departmentIds } });

      // Create a department map for quick lookup
      const departmentMap = {};
      departments.forEach(dept => {
          departmentMap[dept.departmentId] = dept.name;
      });

      // Get student count for each course where completed is false
      const courseIds = courses.map(course => course.courseId);
      const enrollments = await Enrollment.aggregate([
          { $match: { courseId: { $in: courseIds }, completed: false } }, // Only count non-completed students
          { $group: { _id: "$courseId", studentCount: { $sum: 1 } } }
      ]);

      // Create a map for student count
      const studentCountMap = {};
      enrollments.forEach(enrollment => {
          studentCountMap[enrollment._id] = enrollment.studentCount;
      });

      // Format response
      const formattedCourses = courses.map(course => ({
          code: course.code,
          title: course.title,
          credits: course.credits,
          department: departmentMap[course.departmentId] || 'Unknown',
          totalStudents: studentCountMap[course.courseId] || 0 // Default to 0 if no active students
      }));

      res.json(formattedCourses);
  } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
  }
});

  





  // Get Departments
export const get_departments = asyncHandler(async (req, res) => {
    try {
        const departments = await Department.find({}, 'departmentId name');
        res.status(200).json(departments);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});




export const get_courses = asyncHandler(async (req, res) => {
    try {
        const { departmentId } = req.params;
        const { email } = req.user; // Assuming email is attached via authentication middleware

        // Find the instructor using the email
        const instructor = await Instructor.findOne({ email });
        if (!instructor) {
            return res.status(404).json({ message: 'Instructor not found' });
        }

        // Fetch only courses taught by the instructor in the given department
        const courses = await Course.find({ departmentId, instructorId: instructor.instructorId }, 'courseId title');
        
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});





export const get_student_course_details = asyncHandler(async (req, res) => {
  try {
      const { courseId, departmentId } = req.query;

      if (!courseId || !departmentId) {
          return res.status(400).json({ message: "Missing courseId or departmentId" });
      }

      // Find students enrolled in the given course where completed is false
      const enrollments = await Enrollment.find({ courseId, departmentId, completed: false });

      if (!enrollments.length) {
          return res.status(404).json({ message: "No active students found for this course and department." });
      }

      // Extract student registration numbers
      const studentRegistrationNumbers = enrollments.map(enrollment => enrollment.studentRegistrationNumber);

      // Fetch course details
      const course = await Course.findOne({ courseId, departmentId }).select("title credits");
      if (!course) {
          return res.status(404).json({ message: "Course not found." });
      }

      // Fetch department details
      const department = await Department.findOne({ departmentId }).select("name");
      if (!department) {
          return res.status(404).json({ message: "Department not found." });
      }

      res.status(200).json({
          data: {
              studentRegistrationNumbers,
              course: {
                  title: course.title,
                  credits: course.credits
              },
              department: {
                  name: department.name
              }
          }
      });
  } catch (error) {
      console.error("Error fetching student and course details:", error);
      res.status(500).json({ message: "Error fetching details", error: error.message });
  }
});







export const update_grade = asyncHandler(async (req, res) => {
  
  try {
      const { courseId, registrationNo, grade } = req.body; // Use req.body for POST requests
      if(grade!="None"){

      if (!courseId || !registrationNo || !grade) {
          return res.status(400).json({ message: "Missing courseId, registrationNo, or grade" });
      }

      // Find the enrollment record
      const enrollment = await Enrollment.findOne({ courseId, studentRegistrationNumber: registrationNo });

      if (!enrollment) {
          return res.status(404).json({ message: "Enrollment not found for this course and student." });
      }

      // Update the grade
      enrollment.grade = grade;
      enrollment.completed=true;
      await enrollment.save();
      

      res.status(200).json({
          message: "Grade updated successfully",
          updatedEnrollment: {
              registrationNo,
              courseId,
              grade
          }
      });}
      else{
        res.status(200).json({
          message: "Grade not updated"
      });
      }

  } catch (error) {
      console.error("Error updating grade:", error);
      res.status(500).json({ message: "Internal server error", error: error.message });
  }
});





export const update_grades_bulk = asyncHandler(async (req, res) => {
  try {
      const { grades } = req.body; // Expecting an array of student grades [{registrationNo, courseId, grade}]

      if (!grades || !grades.length) {
          return res.status(400).json({ message: "No grades provided" });
      }

      const bulkOperations = grades.map(({ registrationNo, courseId, grade }) => ({
          updateOne: {
              filter: { courseId, studentRegistrationNumber: registrationNo },
              update: { $set: { grade, completed: true } }
          }
      }));

      const result = await Enrollment.bulkWrite(bulkOperations);

      res.status(200).json({
          message: `${result.modifiedCount} grades updated successfully`
      });
  } catch (error) {
      console.error("Error updating grades:", error);
      res.status(500).json({ message: "Internal server error", error: error.message });
  }
});





//results

export const get_Students_Results = asyncHandler(async (req, res) => {
    try {
        const { departmentId, instructorId } = req.query;

        if (!departmentId || !instructorId) {
            return res.status(400).json({ message: 'departmentId and instructor email are required' });
        }

        // Find instructor ID using the provided email
        const instructor = await Instructor.findOne({ email: instructorId }, 'instructorId');
        if (!instructor) {
            return res.status(404).json({ message: 'Instructor not found' });
        }

        const instructorUniqueId = instructor.instructorId;

        // Find courses taught by the instructor in the given department
        const courses = await Course.find({ departmentId, instructorId: instructorUniqueId }, 'courseId code credits');
        if (!courses.length) {
            return res.status(404).json({ message: 'No courses found for this instructor in the department' });
        }

        const courseIds = courses.map(course => course.courseId);

        // Find enrollments that match both departmentId and the retrieved courseIds
        const enrollments = await Enrollment.find({ courseId: { $in: courseIds }, departmentId ,completed: true}).lean();

        if (!enrollments.length) {
            return res.status(404).json({ message: 'No enrollments found' });
        }

        // Get student details for the enrolled students
        const studentIds = enrollments.map(enrollment => enrollment.studentRegistrationNumber);
        const students = await Student.find({ registrationNumber: { $in: studentIds } }, 'registrationNumber name').lean();

        // Map student details and course details to the enrollments
        const results = enrollments.map(enrollment => {
            const student = students.find(s => s.registrationNumber === enrollment.studentRegistrationNumber);
            const course = courses.find(c => c.courseId === enrollment.courseId);

            return {
                studentRegistrationNumber: enrollment.studentRegistrationNumber,
                studentName: student?.name || 'N/A',
                courseCode: course?.code || 'N/A',
                credits: course?.credits || 'N/A',
                grade: enrollment.grade || 'N/A',
                department: departmentId
            };
        });

        res.status(200).json(results);
    } catch (error) {
        console.error('Error fetching student results:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

