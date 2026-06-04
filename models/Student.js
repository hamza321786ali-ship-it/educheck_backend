const { store } = require('../config/database');

class Student {
  // Create a new student profile
  static async create(studentData) {
    const { user_id, grade, age, phone, parent_name, parent_email, address, school_name } = studentData;
    
    const student = store.create('students', {
      user_id,
      grade,
      age: age || null,
      phone: phone || null,
      parent_name: parent_name || null,
      parent_email: parent_email || null,
      address: address || null,
      school_name: school_name || null
    });
    
    return student;
  }

  // Find student by user ID
  static async findByUserId(user_id) {
    const student = store.findOne('students', { user_id });
    if (!student) return null;
    
    const user = store.findById('users', user_id);
    return { ...student, first_name: user?.first_name, last_name: user?.last_name, email: user?.email, status: user?.status };
  }

  // Find student by ID
  static async findById(id) {
    const student = store.findById('students', id);
    if (!student) return null;
    
    const user = store.findById('users', student.user_id);
    return { ...student, first_name: user?.first_name, last_name: user?.last_name, email: user?.email, status: user?.status };
  }

  // Get all students
  static async findAll(filters = {}) {
    const students = store.find('students', filters);
    
    return students.map(student => {
      const user = store.findById('users', student.user_id);
      return { ...student, first_name: user?.first_name, last_name: user?.last_name, email: user?.email, status: user?.status };
    });
  }

  // Update student
  static async update(id, studentData) {
    return store.update('students', id, studentData);
  }

  // Delete student
  static async delete(id) {
    const student = store.findById('students', id);
    if (student) {
      store.delete('users', student.user_id);
    }
    return store.delete('students', id);
  }
}

module.exports = Student;
