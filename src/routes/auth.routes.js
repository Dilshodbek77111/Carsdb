const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { registerSchema, loginSchema, emailSchema, resetPasswordSchema, changePasswordSchema } = require('../validators/authValidator');
const protect = require('../middleware/authMiddleware');

router.post('/register', validate(registerSchema), authController.register);
router.get('/verify', authController.verifyEmail);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/forgot-password', validate(emailSchema), authController.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), authController.resetPassword);
router.post('/change-password', protect, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
