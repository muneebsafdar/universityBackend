
// Assuming the ERD has entities like Student, Course, Department, Enrollment, Instructor, and Login

import mongoose from 'mongoose';
const { Schema } = mongoose;

// 1. Department Schema
const DepartmentSchema = new Schema({
  departmentId: { type: String, required: true, unique: true }, // Custom ID
  name: { type: String, required: true },
  head: { type: String },
  location: { type: String }
});

export const Department = mongoose.model('Department', DepartmentSchema);

// 2. Course Schema
const CourseSchema = new Schema({
  courseId: { type: String, required: true, unique: true }, // Custom ID
  title: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  credits: { type: Number, required: true },
  departmentId: { type: String, ref: 'Department', required: true }, // Referencing custom ID
  instructorId: { type: String, ref: 'Instructor', required: true }, // Referencing custom ID
});

export const Course = mongoose.model('Course', CourseSchema);

// 3. Student Schema
const StudentSchema = new Schema({
  name: { type: String, required: true },  // Full name: Asim Rao
  gender: { type: String, required: true },
  registrationNumber: { type: String, required: true, unique: true },  // Registration No
  phoneNo: { type: String, required: true },
  address: { type: String, required: true },
  cnic: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  departmentId: { type: String, ref: 'Department', required: true }, 
});


export const Student = mongoose.model('Student', StudentSchema);

// 4. Instructor Schema
const InstructorSchema = new Schema({
  instructorId: { type: String, required: true, unique: true }, // Custom ID
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phoneNo: { type: String, required: true }, // Added phone number field
  departmentId: { type: String, ref: 'Department', required: true }, // Referencing custom ID
});


export const Instructor = mongoose.model('Instructor', InstructorSchema);

// 5. Enrollment Schema (for many-to-many relation between Student and Course)
const EnrollmentSchema = new Schema({
  studentRegistrationNumber: { type: String, ref: 'Student', required: true }, // Referencing registration number
  courseId: { type: String, ref: 'Course', required: true },
  departmentId: { type: String, ref: 'Department', required: true },
  enrollmentDate: { type: Date, default: Date.now },
  grade: { type: String },
  completed: { type: Boolean, default: false } // New field to track course completion
});


export const Enrollment = mongoose.model('Enrollment', EnrollmentSchema);

// 6. Login Schema
const LoginSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  // departmentId: { type: String, ref: 'Department', required: true }, // Referencing custom ID
  role: { type: String, enum: ['student', 'instructor', 'admin'], required: true } // Role-based access
});

export const Login = mongoose.model('Login', LoginSchema);
//