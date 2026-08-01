const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const predictionController = require('../controllers/predictionController');
const vitalsController = require('../controllers/vitalsController');
const appointmentsController = require('../controllers/appointmentsController');
const profileController = require('../controllers/profileController');
const medicationsController = require('../controllers/medicationsController');
const aiAssistantController = require('../controllers/aiAssistantController');
const auth = require('../middleware/auth');

// Auth Routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', auth, authController.getMe);

// Dashboard
router.get('/dashboard/stats', auth, profileController.getDashboardStats);

// Profile Routes
router.get('/profile', auth, profileController.getProfile);
router.put('/profile', auth, profileController.updateProfile);

// Prediction Routes
router.post('/predict/symptoms', auth, predictionController.checkSymptoms);
router.get('/predict/history', auth, predictionController.getHistory);
router.get('/predict/:id', auth, predictionController.getCheckById);

// Vitals Routes
router.post('/vitals', auth, vitalsController.addVitals);
router.get('/vitals', auth, vitalsController.getVitals);
router.get('/vitals/latest', auth, vitalsController.getLatestVitals);

// Appointments Routes
router.post('/appointments', auth, appointmentsController.createAppointment);
router.get('/appointments', auth, appointmentsController.getAppointments);
router.get('/appointments/last', auth, appointmentsController.getLastAppointment);
router.put('/appointments/:id', auth, appointmentsController.updateAppointment);
router.delete('/appointments/:id', auth, appointmentsController.deleteAppointment);

// AI Assistant Routes
router.post('/ai/chat', auth, aiAssistantController.handleChat);

// Medications Routes
router.get('/medications', auth, medicationsController.getMedications);
router.post('/medications', auth, medicationsController.addMedication);
router.delete('/medications/:id', auth, medicationsController.deleteMedication);

module.exports = router;
