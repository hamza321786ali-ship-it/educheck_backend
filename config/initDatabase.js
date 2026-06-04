const { pool } = require('./database');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initDatabase() {
  try {
    console.log('🔧 Initializing database...');

    // 1. Create tables
    await createTables();
    
    // 2. Insert initial data
    await insertInitialData();
    
    console.log('✅ Database initialized successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

async function createTables() {
  const connection = await pool.getConnection();
  
  try {
    // Users Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('student', 'admin', 'teacher') DEFAULT 'student',
        status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Students Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNIQUE NOT NULL,
        grade INT NOT NULL CHECK (grade BETWEEN 1 AND 8),
        age INT,
        phone VARCHAR(20),
        parent_name VARCHAR(200),
        parent_email VARCHAR(255),
        address TEXT,
        school_name VARCHAR(200),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_grade (grade)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Grades Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS grades (
        id INT AUTO_INCREMENT PRIMARY KEY,
        grade_level INT UNIQUE NOT NULL CHECK (grade_level BETWEEN 1 AND 8),
        name VARCHAR(50) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Topics Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS topics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        subject ENUM('Mathematics', 'Science', 'English') DEFAULT 'Mathematics',
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_subject (subject)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Grade-Topics Mapping
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS grade_topics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        grade_id INT NOT NULL,
        topic_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (grade_id) REFERENCES grades(id) ON DELETE CASCADE,
        FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE,
        UNIQUE KEY unique_grade_topic (grade_id, topic_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Questions Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS questions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        topic_id INT NOT NULL,
        grade_id INT NOT NULL,
        question_text TEXT NOT NULL,
        option_a VARCHAR(500),
        option_b VARCHAR(500),
        option_c VARCHAR(500),
        option_d VARCHAR(500),
        correct_option ENUM('a', 'b', 'c', 'd') NOT NULL,
        difficulty_level ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
        explanation TEXT,
        created_by INT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE,
        FOREIGN KEY (grade_id) REFERENCES grades(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_grade (grade_id),
        INDEX idx_topic (topic_id),
        INDEX idx_difficulty (difficulty_level)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Assessments Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS assessments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        grade_id INT NOT NULL,
        total_questions INT NOT NULL,
        correct_answers INT DEFAULT 0,
        score_percentage DECIMAL(5,2),
        status ENUM('in_progress', 'completed', 'abandoned') DEFAULT 'in_progress',
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP NULL,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (grade_id) REFERENCES grades(id) ON DELETE CASCADE,
        INDEX idx_student (student_id),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Assessment Answers Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS assessment_answers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        assessment_id INT NOT NULL,
        question_id INT NOT NULL,
        student_answer ENUM('a', 'b', 'c', 'd'),
        is_correct BOOLEAN,
        time_taken INT,
        answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE,
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
        INDEX idx_assessment (assessment_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Reports Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        assessment_id INT NOT NULL,
        student_id INT NOT NULL,
        overall_score DECIMAL(5,2),
        grade_letter VARCHAR(5),
        strong_topics JSON,
        weak_topics JSON,
        topic_breakdown JSON,
        recommendations TEXT,
        generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        INDEX idx_student (student_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Payments Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        stripe_payment_id VARCHAR(255),
        amount DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'usd',
        status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
        description TEXT,
        payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_stripe_id (stripe_payment_id),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Subscriptions Table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        plan_name VARCHAR(100) NOT NULL,
        stripe_subscription_id VARCHAR(255),
        price DECIMAL(10,2),
        start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        end_date TIMESTAMP NULL,
        is_active BOOLEAN DEFAULT TRUE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user (user_id),
        INDEX idx_active (is_active)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log('✅ All tables created successfully!');
  } finally {
    connection.release();
  }
}

async function insertInitialData() {
  const connection = await pool.getConnection();
  
  try {
    // Insert Grades
    for (let i = 1; i <= 8; i++) {
      await connection.execute(
        'INSERT IGNORE INTO grades (grade_level, name, description) VALUES (?, ?, ?)',
        [i, `Grade ${i}`, `Curriculum for Grade ${i} students`]
      );
    }

    // Insert Topics
    const topics = [
      ['Addition', 'Mathematics', 'Basic and advanced addition operations'],
      ['Subtraction', 'Mathematics', 'Basic and advanced subtraction operations'],
      ['Multiplication', 'Mathematics', 'Multiplication tables and operations'],
      ['Division', 'Mathematics', 'Division operations and concepts'],
      ['Fractions', 'Mathematics', 'Understanding and operating with fractions'],
      ['Decimals', 'Mathematics', 'Decimal number operations'],
      ['Geometry', 'Mathematics', 'Shapes, angles, and measurements'],
      ['Algebra', 'Mathematics', 'Variables, equations, and expressions'],
      ['Statistics', 'Mathematics', 'Data analysis and probability'],
      ['Number Sense', 'Mathematics', 'Understanding numbers and their relationships']
    ];

    for (const [name, subject, desc] of topics) {
      await connection.execute(
        'INSERT IGNORE INTO topics (name, subject, description) VALUES (?, ?, ?)',
        [name, subject, desc]
      );
    }

    // Create Admin User
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@educheck.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'SecurePass123!';
    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    await connection.execute(
      'INSERT IGNORE INTO users (first_name, last_name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      ['Admin', 'User', adminEmail, hashedPassword, 'admin']
    );

    console.log('✅ Initial data inserted successfully!');
  } finally {
    connection.release();
  }
}

// Run initialization if called directly
if (require.main === module) {
  initDatabase();
}

module.exports = initDatabase;
