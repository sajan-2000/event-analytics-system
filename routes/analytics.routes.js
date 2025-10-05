const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller.js');
const { validateTrackEvent, validateAnalyticsReport } = require('../utils/validation.js');


router.post('/track-event', validateTrackEvent, analyticsController.trackEvent);


router.get('/analytics-report/:userId', validateAnalyticsReport, analyticsController.getAnalyticsReport);

module.exports = router;
