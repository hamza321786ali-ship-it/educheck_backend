const { store } = require('../config/database');

class Topic {
  // Get all topics
  static async findAll() {
    return store.find('topics');
  }

  // Get topic by ID
  static async findById(id) {
    return store.findById('topics', id);
  }

  // Get topics by subject
  static async findBySubject(subject) {
    return store.find('topics', { subject });
  }

  // Get topics by grade
  static async findByGradeId(gradeId) {
    const gradeTopics = store.find('grade_topics', { grade_id: gradeId });
    return gradeTopics.map(gt => store.findById('topics', gt.topic_id)).filter(Boolean);
  }

  // Create topic
  static async create(topicData) {
    return store.create('topics', topicData);
  }

  // Update topic
  static async update(id, topicData) {
    return store.update('topics', id, topicData);
  }

  // Delete topic
  static async delete(id) {
    return store.delete('topics', id);
  }

  // Add topic to grade
  static async addToGrade(gradeId, topicId) {
    const exists = store.findOne('grade_topics', { grade_id: gradeId, topic_id: topicId });
    if (exists) return exists;
    
    return store.create('grade_topics', {
      grade_id: gradeId,
      topic_id: topicId
    });
  }

  // Remove topic from grade
  static async removeFromGrade(gradeId, topicId) {
    const gt = store.findOne('grade_topics', { grade_id: gradeId, topic_id: topicId });
    if (gt) {
      return store.delete('grade_topics', gt.id);
    }
    return false;
  }
}

module.exports = Topic;
