const { store } = require('../config/database');

class Grade {
  // Get all grades
  static async findAll() {
    return store.find('grades');
  }

  // Get grade by ID
  static async findById(id) {
    return store.findById('grades', id);
  }

  // Get grade by level
  static async findByLevel(grade_level) {
    return store.findOne('grades', { grade_level });
  }

  // Create grade
  static async create(gradeData) {
    return store.create('grades', gradeData);
  }

  // Update grade
  static async update(id, gradeData) {
    return store.update('grades', id, gradeData);
  }

  // Delete grade
  static async delete(id) {
    return store.delete('grades', id);
  }
}

module.exports = Grade;
