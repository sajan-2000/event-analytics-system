jest.mock('../../db', () => ({
  query: jest.fn()
}));

const analyticsService = require('../../services/analytics.service');
const db = require('../../db');

describe('Analytics Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('trackEvent', () => {
    it('creates event and returns created row', async () => {
      const eventData = { event_type: 'page_view', user_id: 123, page_url: 'https://example.com/page1' };
      const mockInsert = [{ insertId: 1 }];
      const mockRow = [[{ id: 1, event_type: 'page_view', user_id: 123, page_url: 'https://example.com/page1', timestamp: '2024-01-15T10:30:00.000Z' }]];
      db.query.mockResolvedValueOnce(mockInsert).mockResolvedValueOnce(mockRow);

      const result = await analyticsService.trackEvent(eventData);

      expect(db.query).toHaveBeenCalledTimes(2);
      expect(result).toEqual(mockRow[0][0]);
    });

    it('propagates database error', async () => {
      const eventData = { event_type: 'page_view', user_id: 123, page_url: 'https://example.com/page1' };
      db.query.mockRejectedValueOnce(new Error('db failed'));

      await expect(analyticsService.trackEvent(eventData)).rejects.toThrow('db failed');
    });
  });

  describe('calculatePageViews', () => {
    it('returns aggregated count', async () => {
      db.query.mockResolvedValueOnce([[{ total_page_views: 15 }]]);
      await expect(analyticsService.calculatePageViews(123)).resolves.toBe(15);
    });

    it('handles db error', async () => {
      db.query.mockRejectedValueOnce(new Error('query error'));
      await expect(analyticsService.calculatePageViews(123)).rejects.toThrow('query error');
    });
  });

  describe('findMostClickedButton', () => {
    it('returns top button or null', async () => {
      db.query.mockResolvedValueOnce([[{ page_url: 'https://example.com/button', clicks: 10 }]]);
      await expect(analyticsService.findMostClickedButton()).resolves.toEqual({ page_url: 'https://example.com/button', clicks: 10 });

      db.query.mockResolvedValueOnce([[]]);
      await expect(analyticsService.findMostClickedButton()).resolves.toBeNull();
    });
  });

  describe('calculateAvgTimeOnPage', () => {
    it('returns rows or empty list', async () => {
      const rows = [{ page_url: 'https://example.com/page1', visit_count: 2, avg_time_spent_seconds: 60, avg_time_spent_minutes: 1 }];
      db.query.mockResolvedValueOnce([rows]);
      await expect(analyticsService.calculateAvgTimeOnPage(123)).resolves.toEqual(rows);

      db.query.mockResolvedValueOnce([[]]);
      await expect(analyticsService.calculateAvgTimeOnPage(123)).resolves.toEqual([]);
    });
  });

  describe('getAnalyticsReport', () => {
    it('composes report from three queries', async () => {
      db.query
        .mockResolvedValueOnce([[{ total_page_views: 15 }]])
        .mockResolvedValueOnce([[{ page_url: 'https://example.com/button', clicks: 3 }]])
        .mockResolvedValueOnce([[{ page_url: 'https://example.com/page1', visit_count: 2, avg_time_spent_seconds: 60, avg_time_spent_minutes: 1 }]]);

      const res = await analyticsService.getAnalyticsReport(123);
      expect(res).toEqual({
        total_page_views: 15,
        most_clicked_button: { page_url: 'https://example.com/button', clicks: 3 },
        average_page_times: [{ page_url: 'https://example.com/page1', visit_count: 2, avg_time_spent_seconds: 60, avg_time_spent_minutes: 1 }]
      });
    });

    it('bubbles up errors', async () => {
      db.query.mockRejectedValueOnce(new Error('calc error'));
      await expect(analyticsService.getAnalyticsReport(123)).rejects.toThrow('calc error');
    });
  });
});
