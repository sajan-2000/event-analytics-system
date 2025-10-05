// Minimal validation tests
const { validateTrackEvent, validateAnalyticsReport } = require('../../utils/validation');

describe('Validation', () => {
  let req, res, next;

  beforeEach(() => {
    req = { body: {}, params: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
    next = jest.fn();
  });

  describe('validateTrackEvent', () => {
    it('passes with valid payload', () => {
      req.body = { event_type: 'page_view', user_id: 1, page_url: 'u' };
      validateTrackEvent(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('rejects missing user_id', () => {
      req.body = { event_type: 'page_view' };
      validateTrackEvent(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('validateAnalyticsReport', () => {
    it('sets numeric userId and calls next', () => {
      req.params = { userId: '123' };
      validateAnalyticsReport(req, res, next);
      expect(req.userId).toBe(123);
      expect(next).toHaveBeenCalled();
    });

    it('rejects invalid userId', () => {
      req.params = { userId: 'abc' };
      validateAnalyticsReport(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
    });
  });
});
