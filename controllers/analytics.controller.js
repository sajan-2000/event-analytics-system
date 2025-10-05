const analyticsService = require('../services/analytics.service.js');


const trackEvent = async (req, res) => {
  try {
    const { event_type, user_id, page_url } = req.body;
    
    const trackedEvent = await analyticsService.trackEvent({
      event_type,
      user_id,
      page_url
    });
    
    res.status(201).json({
      success: true,
      data: {
        event_id: trackedEvent.id,
        event_type: trackedEvent.event_type,
        user_id: trackedEvent.user_id,
        page_url: trackedEvent.page_url,
        timestamp: trackedEvent.timestamp 
      },
      message: 'Event tracked successfully'
    });
  } catch (error) {
    console.error('Error in trackEvent controller:', error);
    res.status(500).json({
      success: false,
      data: null,
      message: 'Failed to track event'
    });
  }
};



const getAnalyticsReport = async (req, res) => {
  try {
    const userId = req.userId;
    
    const analyticsReport = await analyticsService.getAnalyticsReport(userId);
    
    res.status(200).json({
      success: true,
      data: analyticsReport,
      message: 'Analytics report generated successfully'
    });
  } catch (error) {
    console.error('Error in getAnalyticsReport controller:', error);
    res.status(500).json({
      success: false,
      data: null,
      message: 'Failed to generate analytics report'
    });
  }
};

module.exports = {
  trackEvent,
  getAnalyticsReport
};
