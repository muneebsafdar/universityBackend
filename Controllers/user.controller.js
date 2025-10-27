import { asyncHandler } from "../Utils/asyncHandler.js";
import jwt from 'jsonwebtoken'; // For generating tokens (optional)

import { Student, Course, Department, Instructor, Enrollment, Login } from '../Models/database.model.js';




const login_user = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Check if both email and password are provided
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  // Find user by email
  const user = await Login.findOne({ email });

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  // Compare passwords
  
  if (password!==user.password) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  // Generate JWT token (optional, for secure sessions)
  const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role }, 
    'asim', 
    { expiresIn: '1h' }
  );

  // Send response with token and user info (excluding password)
  res.status(200).json({
    message: 'Login successful!',
    token,
    user: {
      email: user.email,
      department: user.department,
      role: user.role
    }
  });
});





const see_courses = asyncHandler(async (req, res) => {
  const userEmail = req.user.email; // Get authenticated user's email

  // Fetch student details including department
  const student = await Student.findOne({ email: userEmail });
  if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
  }

  // Fetch department details
  const department = await Department.findOne({ departmentId: student.departmentId });
  if (!department) {
      return res.status(404).json({ message: 'Department not found.' });
  }

  // Fetch enrollments (both registered and completed)
  const enrollments = await Enrollment.find({ studentRegistrationNumber: student.registrationNumber });

  // Separate registered (ongoing) and completed courses
  const registeredCourseIds = [];
  const completedCourseIds = [];

  enrollments.forEach(enrollment => {
      if (enrollment.completed) {
          completedCourseIds.push(enrollment.courseId);
      } else {
          registeredCourseIds.push(enrollment.courseId);
      }
  });

  // Fetch course details for **registered but not completed** courses
  const registeredCourses = await Promise.all(
      registeredCourseIds.map(async (courseId) => {
          const course = await Course.findOne({ courseId });
          if (!course) return null;

          // Fetch instructor details
          const instructor = await Instructor.findOne({ instructorId: course.instructorId });

          return {
              courseId: course.courseId,
              title: course.title,
              code: course.code,
              credits: course.credits,
              instructor: instructor ? {
                  id: instructor.instructorId,
                  name: instructor.name,
                  email: instructor.email
              } : null,
              enrollmentDate: enrollments.find(e => e.courseId === courseId).enrollmentDate,
              grade: enrollments.find(e => e.courseId === courseId).grade || 'Not Graded'
          };
      })
  );

  // Remove null values (in case a course was deleted)
  const filteredRegisteredCourses = registeredCourses.filter(course => course !== null);

  // Fetch **truly available courses** (not in registered **or** completed courses)
  const availableCourses = await Course.find({
      departmentId: student.departmentId,
      courseId: { $nin: [...registeredCourseIds, ...completedCourseIds] } // ✅ Exclude both registered & completed
  });

  // Fetch instructor details for available courses
  const formattedAvailableCourses = await Promise.all(
      availableCourses.map(async (course) => {
          const instructor = await Instructor.findOne({ instructorId: course.instructorId });

          return {
              courseId: course.courseId,
              title: course.title,
              code: course.code,
              credits: course.credits,
              instructor: instructor ? {
                  id: instructor.instructorId,
                  name: instructor.name,
                  email: instructor.email
              } : null
          };
      })
  );

  // Send response
  res.status(200).json({
      success: true,
      registeredCourses: filteredRegisteredCourses, // ✅ No completed courses
      availableCourses: formattedAvailableCourses // ✅ No registered or completed courses
  });
});

export default see_courses;






const register_course = asyncHandler(async (req, res) => {
  const userEmail = req.user.email;
  const { courseId } = req.body;

  if (!courseId) {
    return res.status(400).json({ message: 'Course ID is required.' });
  }

  // Fetch student details using email
  const student = await Student.findOne({ email: userEmail });
  if (!student) {
    return res.status(404).json({ message: 'Student not found.' });
  }

  // Fetch course manually (NO populate, since courseId is a custom ID)
  const course = await Course.findOne({ courseId });
  if (!course) {
    return res.status(404).json({ message: 'Course not found.' });
  }

  // Fetch instructor manually using instructorId
  const instructor = await Instructor.findOne({ instructorId: course.instructorId });

  const dep = await Department.findOne({ departmentId: course.departmentId });


  // Check if student is already enrolled in this course
  const existingEnrollment = await Enrollment.findOne({
    studentRegistrationNumber: student.registrationNumber,
    courseId: course.courseId, // Using custom courseId, not MongoDB ObjectId
  });

  if (existingEnrollment) {
    return res.status(400).json({ message: 'You are already registered for this course.' });
  }

  // Create new enrollment
  const newEnrollment = new Enrollment({
    studentRegistrationNumber: student.registrationNumber,
    departmentId: dep.departmentId,
    courseId: course.courseId, // Storing custom ID
    enrollmentDate: new Date(),
  });

  await newEnrollment.save();

  res.status(201).json({
    success: true,
    message: `Successfully registered for ${course.title}!`,
    enrollment: {
      courseId: course.courseId,
      title: course.title,
      code: course.code,
      credits: course.credits,
      instructor: instructor
        ? {
            id: instructor.instructorId,
            name: instructor.name,
            email: instructor.email,
          }
        : null,
      enrollmentDate: newEnrollment.enrollmentDate,
      grade: 'Not Graded',
    },
  });
});





const profile = asyncHandler(async (req, res) => {
  const useremail = req.user.email;

  // Find student using email
  const student = await Student.findOne({ email: useremail });

  if (!student) {
    return res.status(404).json({ message: 'Student not found.' });
  }

  // Manually fetch department details using departmentId
  const department = await Department.findOne({ departmentId: student.departmentId });

  res.status(200).json({
    fullName: student.name,
    registration_no: student.registrationNumber,
    gender: student.gender,
    phoneNo: student.phoneNo,
    address: student.address,
    cnic: student.cnic,
    department: department ? department.name : 'Unknown', // Safely handle missing department
    email: student.email
  });
});







const dmc = asyncHandler(async (req, res) => {
  const userEmail = req.user.email; // Extract email from JWT token

  // Find the student using email
  const student = await Student.findOne({ email: userEmail });

  if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
  }

  // Fetch only completed enrollments
  const completedEnrollments = await Enrollment.find({
      studentRegistrationNumber: student.registrationNumber,
      completed: true // ✅ Only completed courses
  });

  // Manually fetch course details
  const completedCourses = await Promise.all(
      completedEnrollments.map(async (enrollment) => {
          const course = await Course.findOne({ courseId: enrollment.courseId }); // Manual lookup
          if (!course) return null; // Skip if course not found

          return {
              courseId: course.courseId,
              title: course.title,
              code: course.code,
              credits: course.credits,
              grade: enrollment.grade || 'Not Graded'
          };
      })
  );

  // Remove null values in case of deleted courses
  const filteredCompletedCourses = completedCourses.filter(course => course !== null);

  res.status(200).json({
      success: true,
      completedCourses: filteredCompletedCourses
  });
});



export {login_user, see_courses,register_course, profile, dmc };
