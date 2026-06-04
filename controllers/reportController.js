const Report = require('../models/Report');
const Student = require('../models/Student');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all reports (admin)
// @route   GET /api/reports
// @access  Private/Admin
exports.getAllReports = asyncHandler(async (req, res, next) => {
  const { student_id } = req.query;
  const reports = await Report.findAll({ student_id });

  res.status(200).json({
    success: true,
    count: reports.length,
    data: reports
  });
});

// @desc    Get report by ID
// @route   GET /api/reports/:id
// @access  Private
exports.getReport = asyncHandler(async (req, res, next) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    return next(new ErrorResponse('Report not found', 404));
  }

  // Check authorization
  const student = await Student.findByUserId(req.user.id);
  if (req.user.role !== 'admin' && (!student || report.student_id !== student.id)) {
    return next(new ErrorResponse('Not authorized to access this report', 403));
  }

  res.status(200).json({
    success: true,
    data: report
  });
});

// @desc    Get report by assessment ID
// @route   GET /api/reports/assessment/:assessmentId
// @access  Private
exports.getReportByAssessment = asyncHandler(async (req, res, next) => {
  const report = await Report.findByAssessmentId(req.params.assessmentId);

  if (!report) {
    return next(new ErrorResponse('Report not found for this assessment', 404));
  }

  const student = await Student.findByUserId(req.user.id);
  if (req.user.role !== 'admin' && (!student || report.student_id !== student.id)) {
    return next(new ErrorResponse('Not authorized to access this report', 403));
  }

  res.status(200).json({
    success: true,
    data: report
  });
});

// @desc    Get my reports (student)
// @route   GET /api/reports/me
// @access  Private
exports.getMyReports = asyncHandler(async (req, res, next) => {
  const student = await Student.findByUserId(req.user.id);
  if (!student) {
    return next(new ErrorResponse('Student profile not found', 404));
  }

  const reports = await Report.findByStudentId(student.id);

  res.status(200).json({
    success: true,
    count: reports.length,
    data: reports
  });
});

// @desc    Get student's reports (admin or parent)
// @route   GET /api/reports/student/:studentId
// @access  Private/Admin
exports.getStudentReports = asyncHandler(async (req, res, next) => {
  const reports = await Report.findByStudentId(req.params.studentId);

  res.status(200).json({
    success: true,
    count: reports.length,
    data: reports
  });
});

// @desc    Export report as PDF (placeholder - you would integrate with a PDF library like Puppeteer)
// @route   GET /api/reports/:id/export
// @access  Private
exports.exportReport = asyncHandler(async (req, res, next) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    return next(new ErrorResponse('Report not found', 404));
  }

  const student = await Student.findByUserId(req.user.id);
  if (req.user.role !== 'admin' && (!student || report.student_id !== student.id)) {
    return next(new ErrorResponse('Not authorized to access this report', 403));
  }

  // For now, just return the report data
  // In production, you would generate a PDF using a library like Puppeteer or PDFKit
  res.status(200).json({
    success: true,
    message: 'Report export initiated (PDF generation would require additional setup)',
    data: report
  });
});
