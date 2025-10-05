
const trackEventSchema = `
CREATE TABLE IF NOT EXISTS track_event (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_type ENUM('page_view', 'button_click') NOT NULL,
  user_id INT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  page_url VARCHAR(500)
);`;

const performanceIndexes = [
        'CREATE INDEX idx_user_timestamp ON track_event(user_id, timestamp)',
        
        'CREATE INDEX idx_event_timestamp ON track_event(event_type, timestamp)'
];

module.exports = {
  trackEventSchema,
  performanceIndexes
};
