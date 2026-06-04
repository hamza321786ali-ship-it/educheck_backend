const { store } = require('../config/database');

class Question {
  // Create a new question
  static async create(questionData) {
    const question = store.create('questions', {
      ...questionData,
      is_active: true
    });
    return question;
  }

  // Find question by ID
  static async findById(id) {
    const question = store.findById('questions', id);
    if (!question) return null;
    
    const topic = store.findById('topics', question.topic_id);
    const grade = store.findById('grades', question.grade_id);
    
    return {
      ...question,
      topic_name: topic?.name,
      grade_name: grade?.name
    };
  }

  // Get questions by grade
  static async findByGrade(gradeId, options = {}) {
    let questions = store.find('questions', { grade_id: gradeId, is_active: true });
    
    if (options.topic_id) {
      questions = questions.filter(q => q.topic_id === options.topic_id);
    }
    
    if (options.difficulty) {
      questions = questions.filter(q => q.difficulty_level === options.difficulty);
    }
    
    if (options.limit) {
      questions = questions.sort(() => 0.5 - Math.random()).slice(0, options.limit);
    }
    
    return questions.map(q => {
      const topic = store.findById('topics', q.topic_id);
      return { ...q, topic_name: topic?.name };
    });
  }

  // Get random questions for assessment
  static async getRandomQuestions(gradeId, topicIds = [], count = 5) {
    let questions = store.find('questions', { grade_id: gradeId, is_active: true });
    
    if (topicIds.length > 0) {
      questions = questions.filter(q => topicIds.includes(q.topic_id));
    }
    
    return questions
      .sort(() => 0.5 - Math.random())
      .slice(0, count)
      .map(q => {
        const topic = store.findById('topics', q.topic_id);
        return { ...q, topic_name: topic?.name };
      });
  }

  // Get all questions
  static async findAll(filters = {}) {
    let questions = store.find('questions', filters);
    
    return questions.map(q => {
      const topic = store.findById('topics', q.topic_id);
      const grade = store.findById('grades', q.grade_id);
      return { ...q, topic_name: topic?.name, grade_name: grade?.name };
    });
  }

  // Update question
  static async update(id, questionData) {
    return store.update('questions', id, questionData);
  }

  // Delete question (soft delete)
  static async delete(id) {
    return store.update('questions', id, { is_active: false });
  }
}

module.exports = Question;
