const { store } = require('../config/database');

class Assessment {
  // Start a new assessment
  static async start(student_id, grade_id) {
    const Question = require('./Question');
    
    const questions = await Question.getRandomQuestions(grade_id, [], 5);
    const question_ids = questions.map(q => q.id);
    
    const assessment = store.create('assessments', {
      student_id,
      grade_id,
      question_ids: JSON.stringify(question_ids),
      status: 'in_progress',
      current_question: 1,
      total_questions: questions.length
    });
    
    return {
      ...assessment,
      questions
    };
  }

  // Find assessment by ID
  static async findById(id) {
    const assessment = store.findById('assessments', id);
    if (!assessment) return null;
    
    if (typeof assessment.question_ids === 'string') {
      assessment.question_ids = JSON.parse(assessment.question_ids);
    }
    
    const Question = require('./Question');
    const questions = [];
    
    for (const qid of assessment.question_ids) {
      const q = store.findById('questions', qid);
      if (q) {
        const topic = store.findById('topics', q.topic_id);
        questions.push({ ...q, topic_name: topic?.name });
      }
    }
    
    const student = store.findOne('students', { id: assessment.student_id });
    const user = student ? store.findById('users', student.user_id) : null;
    const grade = store.findById('grades', assessment.grade_id);
    
    return {
      ...assessment,
      questions,
      student: { ...student, first_name: user?.first_name, last_name: user?.last_name, email: user?.email },
      grade_name: grade?.name
    };
  }

  // Get assessments by student
  static async findByStudentId(student_id) {
    const assessments = store.find('assessments', { student_id });
    
    return assessments.map(assessment => {
      if (typeof assessment.question_ids === 'string') {
        assessment.question_ids = JSON.parse(assessment.question_ids);
      }
      
      const grade = store.findById('grades', assessment.grade_id);
      return { ...assessment, grade_name: grade?.name };
    });
  }

  // Update assessment
  static async update(id, assessmentData) {
    return store.update('assessments', id, assessmentData);
  }

  // Save answer
  static async saveAnswer(assessment_id, question_id, selected_option) {
    const answer = store.create('assessment_answers', {
      assessment_id,
      question_id,
      selected_option
    });
    
    return answer;
  }

  // Get assessment answers
  static async getAnswers(assessment_id) {
    return store.find('assessment_answers', { assessment_id });
  }

  // Complete assessment
  static async complete(id) {
    const assessment = store.update('assessments', id, {
      status: 'completed',
      completed_at: new Date().toISOString()
    });
    
    // Generate report
    const Report = require('./Report');
    const report = await Report.generate(id);
    
    return { assessment, report };
  }
}

module.exports = Assessment;
