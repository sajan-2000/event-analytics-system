jest.mock('../../services/analytics.service', () => ({
  trackEvent: jest.fn(),
  getAnalyticsReport: jest.fn()
}));

const analyticsController = require('../../controllers/analytics.controller');
const analyticsService = require('../../services/analytics.service');

describe('Analytics Controller', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {}, params: {}, userId: null };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
    jest.clearAllMocks();
  });

  describe('trackEvent', () => {
    it('returns 201 with created event', async () => {
      req.body = { event_type: 'page_view', user_id: 1, page_url: 'u' };
      analyticsService.trackEvent.mockResolvedValue({ id: 1, event_type: 'page_view', user_id: 1, page_url: 'u', timestamp: 't' });

      await analyticsController.trackEvent(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: { event_id: 1, event_type: 'page_view', user_id: 1, page_url: 'u', timestamp: 't' },
        message: 'Event tracked successfully'
      });
    });

    it('returns 500 on service error', async () => {
      req.body = { event_type: 'page_view', user_id: 1 };
      analyticsService.trackEvent.mockRejectedValue(new Error('boom'));

      const spy = jest.spyOn(console, 'error').mockImplementation();
      await analyticsController.trackEvent(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ success: false, data: null, message: 'Failed to track event' });
      spy.mockRestore();
    });
  });

  describe('getAnalyticsReport', () => {
    it('returns 200 with report', async () => {
      req.userId = 1;
      const report = { total_page_views: 1, most_clicked_button: null, average_page_times: [] };
      analyticsService.getAnalyticsReport.mockResolvedValue(report);

      await analyticsController.getAnalyticsReport(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ success: true, data: report, message: 'Analytics report generated successfully' });
    });

    it('returns 500 on error', async () => {
      req.userId = 1;
      analyticsService.getAnalyticsReport.mockRejectedValue(new Error('calc'));
      const spy = jest.spyOn(console, 'error').mockImplementation();
      await analyticsController.getAnalyticsReport(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ success: false, data: null, message: 'Failed to generate analytics report' });
      spy.mockRestore();
    });
  });
});
