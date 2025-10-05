const validateTrackEvent = (req, res, next) => {
  const { event_type, user_id } = req.body;
  
  if (!event_type) {
    return res.status(400).json({
      success: false,
      message: 'event_type is required'
    });
  }
  
  if (user_id === undefined || user_id === null) {
    return res.status(400).json({
      success: false,
      message: 'user_id is required'
    });
  }
  
  // Validate event_type
  const validEventTypes = ['page_view', 'button_click'];
  if (!validEventTypes.includes(event_type)) {
    return res.status(400).json({
      success: false,
      message: `event_type must be one of: ${validEventTypes.join(', ')}`
    });
  }
  
  // Validate user_id is positive integer
  if (!Number.isInteger(user_id) || user_id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'user_id must be a positive integer'
    });
  }
  
  next();
};

const validateAnalyticsReport = (req, res, next) => {
  const { userId } = req.params; 

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'userId parameter is required'
    });
  }
  
  const userIdNumber = parseInt(userId, 10);
  
  // Validate userId is a positive integer
  if (isNaN(userIdNumber) || userIdNumber <= 0) {
    return res.status(400).json({
      success: false,
      message: 'userId must be a positive integer'
    });
  }
  
  req.userId = userIdNumber;
  
  next();
};

module.exports = {
  validateTrackEvent,
  validateAnalyticsReport
};
