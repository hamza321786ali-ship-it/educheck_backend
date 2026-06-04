// Initial data for our database
const bcrypt = require('bcryptjs');

const initialData = {
  users: [
    {
      id: 1,
      first_name: 'Admin',
      last_name: 'User',
      email: 'admin@educheck.com',
      password: bcrypt.hashSync('SecurePass123!', 12),
      role: 'admin',
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  students: [],
  grades: [
    { id: 1, grade_level: 1, name: 'Grade 1', description: 'Curriculum for Grade 1 students' },
    { id: 2, grade_level: 2, name: 'Grade 2', description: 'Curriculum for Grade 2 students' },
    { id: 3, grade_level: 3, name: 'Grade 3', description: 'Curriculum for Grade 3 students' },
    { id: 4, grade_level: 4, name: 'Grade 4', description: 'Curriculum for Grade 4 students' },
    { id: 5, grade_level: 5, name: 'Grade 5', description: 'Curriculum for Grade 5 students' },
    { id: 6, grade_level: 6, name: 'Grade 6', description: 'Curriculum for Grade 6 students' },
    { id: 7, grade_level: 7, name: 'Grade 7', description: 'Curriculum for Grade 7 students' },
    { id: 8, grade_level: 8, name: 'Grade 8', description: 'Curriculum for Grade 8 students' }
  ],
  topics: [
    { id: 1, name: 'Addition', subject: 'Mathematics', description: 'Basic and advanced addition operations' },
    { id: 2, name: 'Subtraction', subject: 'Mathematics', description: 'Basic and advanced subtraction operations' },
    { id: 3, name: 'Multiplication', subject: 'Mathematics', description: 'Multiplication tables and operations' },
    { id: 4, name: 'Division', subject: 'Mathematics', description: 'Division operations and concepts' },
    { id: 5, name: 'Fractions', subject: 'Mathematics', description: 'Understanding and operating with fractions' },
    { id: 6, name: 'Decimals', subject: 'Mathematics', description: 'Decimal number operations' },
    { id: 7, name: 'Geometry', subject: 'Mathematics', description: 'Shapes, angles, and measurements' },
    { id: 8, name: 'Algebra', subject: 'Mathematics', description: 'Variables, equations, and expressions' },
    { id: 9, name: 'Statistics', subject: 'Mathematics', description: 'Data analysis and probability' },
    { id: 10, name: 'Number Sense', subject: 'Mathematics', description: 'Understanding numbers and their relationships' }
  ],
  grade_topics: [],
  questions: [
    { id: 1, topic_id: 1, grade_id: 1, question_text: 'What is 2 + 3?', option_a: '4', option_b: '5', option_c: '6', option_d: '7', correct_option: 'b', difficulty_level: 'easy', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() },
    { id: 2, topic_id: 2, grade_id: 1, question_text: 'What is 5 - 2?', option_a: '2', option_b: '3', option_c: '4', option_d: '5', correct_option: 'b', difficulty_level: 'easy', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() },
    { id: 3, topic_id: 10, grade_id: 1, question_text: 'Which number comes after 9?', option_a: '8', option_b: '10', option_c: '11', option_d: '12', correct_option: 'b', difficulty_level: 'easy', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() },
    { id: 4, topic_id: 1, grade_id: 1, question_text: 'What is 1 + 1?', option_a: '1', option_b: '2', option_c: '3', option_d: '4', correct_option: 'b', difficulty_level: 'easy', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() },
    { id: 5, topic_id: 10, grade_id: 1, question_text: 'Which is bigger: 5 or 8?', option_a: '5', option_b: '8', option_c: 'Both equal', option_d: 'None', correct_option: 'b', difficulty_level: 'easy', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() },
    { id: 6, topic_id: 1, grade_id: 2, question_text: 'What is 7 + 5?', option_a: '11', option_b: '12', option_c: '13', option_d: '14', correct_option: 'b', difficulty_level: 'easy', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() },
    { id: 7, topic_id: 2, grade_id: 2, question_text: 'What is 10 - 4?', option_a: '5', option_b: '6', option_c: '7', option_d: '8', correct_option: 'b', difficulty_level: 'easy', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() },
    { id: 8, topic_id: 3, grade_id: 2, question_text: 'What is 3 x 2?', option_a: '5', option_b: '6', option_c: '7', option_d: '8', correct_option: 'b', difficulty_level: 'easy', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() },
    { id: 9, topic_id: 4, grade_id: 3, question_text: 'What is 36 ÷ 4?', option_a: '7', option_b: '8', option_c: '9', option_d: '10', correct_option: 'c', difficulty_level: 'medium', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() },
    { id: 10, topic_id: 5, grade_id: 3, question_text: 'What is 1/2 of 10?', option_a: '3', option_b: '4', option_c: '5', option_d: '6', correct_option: 'c', difficulty_level: 'medium', explanation: '', created_by: 1, is_active: true, created_at: new Date().toISOString() }
  ],
  assessments: [],
  assessment_answers: [],
  reports: [],
  payments: [],
  subscriptions: []
};

// Add grade-topic relationships
for (let gradeId = 1; gradeId <= 8; gradeId++) {
  for (let topicId = 1; topicId <= 10; topicId++) {
    initialData.grade_topics.push({ id: initialData.grade_topics.length + 1, grade_id: gradeId, topic_id: topicId });
  }
}

module.exports = initialData;
