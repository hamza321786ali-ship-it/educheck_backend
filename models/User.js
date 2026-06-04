const { store } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  // Create a new user
  static async create(userData) {
    const { first_name, last_name, email, password, role = 'student' } = userData;
    
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const user = store.create('users', {
      first_name,
      last_name,
      email,
      password: hashedPassword,
      role,
      status: 'active'
    });
    
    return user;
  }

  // Find user by email
  static async findByEmail(email) {
    return store.findOne('users', { email });
  }

  // Find user by ID
  static async findById(id) {
    return store.findById('users', id);
  }

  // Get all users
  static async findAll(filters = {}) {
    return store.find('users', filters);
  }

  // Update user
  static async update(id, userData) {
    const updateData = { ...userData };
    
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 12);
    }
    
    return store.update('users', id, updateData);
  }

  // Delete user
  static async delete(id) {
    return store.delete('users', id);
  }

  // Verify password
  static async comparePassword(candidatePassword, hashedPassword) {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  }
}

module.exports = User;
