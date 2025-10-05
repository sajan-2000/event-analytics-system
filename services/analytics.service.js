
const db = require('../db.js');

// Tracking a new event
const trackEvent = async (eventData) => {
  try {
    const { event_type, user_id, page_url } = eventData;
    
    const query = `
      INSERT INTO track_event (event_type, user_id, page_url, timestamp)
      VALUES (?, ?, ?, NOW())
    `;
    
    const [result] = await db.query(query, [event_type, user_id, page_url]);
    
    const [createdEvent] = await db.query(
      'SELECT * FROM track_event WHERE id = ?',
      [result.insertId]
    );
    
    return createdEvent[0];
  } catch (error) {
    console.error('Error in trackEvent:', error);
    throw error;
  }
};


// Calculating total page views for user in last 7 days
const calculatePageViews = async (userId) => {
  try {
    const [result] = await db.query(`
      SELECT COUNT(*) as total_page_views
      FROM track_event
      WHERE user_id = ? 
        AND event_type = 'page_view'
        AND timestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)
    `, [userId]);
    
    return result[0].total_page_views;
  } catch (error) {
    console.error('Error in calculatePageViews:', error);
    throw error;
  }
};



// Finding most clicked button across all users in last 24 hours
const findMostClickedButton = async () => {
  try {
    const [result] = await db.query(`
      SELECT page_url, COUNT(*) as clicks
      FROM track_event
      WHERE event_type = 'button_click'
        AND timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
        AND page_url IS NOT NULL
      GROUP BY page_url
      ORDER BY clicks DESC
      LIMIT 1
    `);
    
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error in findMostClickedButton:', error);
    throw error;
  }
};




// Calculating average time spent on each page for the user
const calculateAvgTimeOnPage = async (userId) => {
  try {
    const [result] = await db.query(`
      SELECT 
        page_url,
        COUNT(*) as visit_count,
        ROUND(AVG(time_spent_seconds)) as avg_time_spent_seconds,
        ROUND(AVG(time_spent_seconds) / 60, 2) as avg_time_spent_minutes
      FROM (
        SELECT 
          page_url,
          CASE 
            WHEN TIMESTAMPDIFF(SECOND, timestamp, 
                 LEAD(timestamp) OVER (ORDER BY timestamp)) BETWEEN 1 AND 1800
            THEN TIMESTAMPDIFF(SECOND, timestamp, 
                 LEAD(timestamp) OVER (ORDER BY timestamp))
            ELSE NULL 
          END as time_spent_seconds
        FROM track_event
        WHERE user_id = ? 
          AND event_type = 'page_view'
          AND page_url IS NOT NULL
          AND timestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      ) t
      WHERE time_spent_seconds IS NOT NULL
      GROUP BY page_url
      ORDER BY avg_time_spent_seconds DESC
    `, [userId]);
    
    return result;
  } catch (error) {
    console.error('Error in calculateAvgTimeOnPage:', error);
    throw error;
  }
};



// Getting analytics report for a specific user
const getAnalyticsReport = async (userId) => {
  try {
    const [totalPageViews, mostClickedButton, averagePageTimes] = await Promise.all([
      calculatePageViews(userId),
      findMostClickedButton(),
      calculateAvgTimeOnPage(userId)
    ]);
    
    return {
      total_page_views: totalPageViews,
      most_clicked_button: mostClickedButton,
      average_page_times: averagePageTimes
    };
  } catch (error) {
    console.error('Error in getAnalyticsReport:', error);
    throw error;
  }
};

module.exports = {
  trackEvent,
  calculatePageViews,
  findMostClickedButton,
  calculateAvgTimeOnPage,
  getAnalyticsReport
};
