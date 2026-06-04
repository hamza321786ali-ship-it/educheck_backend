const express = require('express');
const { 
  register, 
  login, 
  logout, 
  getMe, 
  updatePassword 
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { 
  registerValidation, 
  loginValidation, 
  checkValidation 
} = require('../middleware/validate');

const router = express.Router();

router.post('/register', registerValidation, checkValidation, register);
router.post('/login', loginValidation, checkValidation, login);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);

module.exports = router;
