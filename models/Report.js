const { store } = require('../config/database');

class Report {
  // Generate a performance report
  static async generate(assessment_id) {
    const Assessment = require('./Assessment');
    
    const assessment = await Assessment.findById(assessment_id);
    if (!assessment) {
      throw new Error('Assessment not found');
    }
    
    const answers = await Assessment.getAnswers(assessment_id);
    
    let total_score = 0;
    const topic_scores = {};
    const question_review = [];
    
    for (const question of assessment.questions) {
      const answer = answers.find(a => a.question_id === question.id);
      const is_correct = answer && answer.selected_option === question.correct_option;
      
      if (is_correct) {
        total_score++;
      }
      
      const topic_id = question.topic_id;
      if (!topic_scores[topic_id]) {
        topic_scores[topic_id] = { correct: 0, total: 0, topic_name: question.topic_name };
      }
      topic_scores[topic_id].total++;
      if (is_correct) {
        topic_scores[topic_id].correct++;
      }
      
      question_review.push({
        question_id: question.id,
        question_text: question.question_text,
        selected_option: answer ? answer.selected_option : null,
        correct_option: question.correct_option,
        is_correct,
        explanation: question.explanation || '',
        topic_name: question.topic_name
      });
    }
    
    const total_questions = assessment.total_questions;
    const percentage_score = Math.round((total_score / total_questions) * 100);
    
    const topic_wise_performance = Object.values(topic_scores).map(ts => ({
      topic_name: ts.topic_name,
      correct_answers: ts.correct,
      total_questions: ts.total,
      percentage: Math.round((ts.correct / ts.total) * 100),
      mastery_level: ts.correct / ts.total >= 0.8 ? 'excellent' : 
                     ts.correct / ts.total >= 0.6 ? 'good' : 
                     ts.correct / ts.total >= 0.4 ? 'needs_improvement' : 'weak'
    }));
    
    const strong_areas = topic_wise_performance
      .filter(t => t.mastery_level === 'excellent' || t.mastery_level === 'good')
      .map(t => t.topic_name);
    
    const weak_areas = topic_wise_performance
      .filter(t => t.mastery_level === 'needs_improvement' || t.mastery_level === 'weak')
      .map(t => t.topic_name);
    
    let grade_letter = 'F';
    if (percentage_score >= 90) grade_letter = 'A+';
    else if (percentage_score >= 80) grade_letter = 'A';
    else if (percentage_score >= 70) grade_letter = 'B';
    else if (percentage_score >= 60) grade_letter = 'C';
    else if (percentage_score >= 50) grade_letter = 'D';
    
    const reportData = {
      student_id: assessment.student_id,
      assessment_id,
      grade_id: assessment.grade_id,
      total_score,
      total_questions,
      percentage_score,
      grade_letter,
      topic_wise_performance: JSON.stringify(topic_wise_performance),
      strong_areas: JSON.stringify(strong_areas),
      weak_areas: JSON.stringify(weak_areas),
      recommendations: JSON.stringify(weak_areas.map(area => `Focus on improving your skills in ${area}. Practice more questions from this topic.`)),
      question_review: JSON.stringify(question_review)
    };
    
    const report = store.create('reports', reportData);
    
    return {
      ...report,
      topic_wise_performance,
      strong_areas,
      weak_areas,
      recommendations: weak_areas.map(area => `Focus on improving your skills in ${area}. Practice more questions from this topic.`),
      question_review
    };
  }

  // Find report by ID
  static async findById(id) {
    const report = store.findById('reports', id);
    if (!report) return null;
    
    const reportData = { ...report };
    if (typeof reportData.topic_wise_performance === 'string') {
      reportData.topic_wise_performance = JSON.parse(reportData.topic_wise_performance);
    }
    if (typeof reportData.strong_areas === 'string') {
      reportData.strong_areas = JSON.parse(reportData.strong_areas);
    }
    if (typeof reportData.weak_areas === 'string') {
      reportData.weak_areas = JSON.parse(reportData.weak_areas);
    }
    if (typeof reportData.recommendations === 'string') {
      reportData.recommendations = JSON.parse(reportData.recommendations);
    }
    if (typeof reportData.question_review === 'string') {
      reportData.question_review = JSON.parse(reportData.question_review);
    }
    
    const grade = store.findById('grades', reportData.grade_id);
    reportData.grade_name = grade?.name;
    
    return reportData;
  }

  // Get reports by student
  static async findByStudentId(student_id) {
    const reports = store.find('reports', { student_id });
    
    return reports.map(report => {
      const reportData = { ...report };
      if (typeof reportData.topic_wise_performance === 'string') {
        reportData.topic_wise_performance = JSON.parse(reportData.topic_wise_performance);
      }
      if (typeof reportData.strong_areas === 'string') {
        reportData.strong_areas = JSON.parse(reportData.strong_areas);
      }
      if (typeof reportData.weak_areas === 'string') {
        reportData.weak_areas = JSON.parse(reportData.weak_areas);
      }
      const grade = store.findById('grades', reportData.grade_id);
      return { ...reportData, grade_name: grade?.name };
    });
  }

  // Get report by assessment
  static async findByAssessmentId(assessment_id) {
    const report = store.findOne('reports', { assessment_id });
    if (!report) return null;
    
    const reportData = { ...report };
    if (typeof reportData.topic_wise_performance === 'string') {
      reportData.topic_wise_performance = JSON.parse(reportData.topic_wise_performance);
    }
    if (typeof reportData.strong_areas === 'string') {
      reportData.strong_areas = JSON.parse(reportData.strong_areas);
    }
    if (typeof reportData.weak_areas === 'string') {
      reportData.weak_areas = JSON.parse(reportData.weak_areas);
    }
    if (typeof reportData.recommendations === 'string') {
      reportData.recommendations = JSON.parse(reportData.recommendations);
    }
    if (typeof reportData.question_review === 'string') {
      reportData.question_review = JSON.parse(reportData.question_review);
    }
    
    return reportData;
  }
}

module.exports = Report;
