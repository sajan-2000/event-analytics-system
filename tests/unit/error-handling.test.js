jest.mock('../../db', () => ({ query: jest.fn() }));
const analyticsService = require('../../services/analytics.service');
const db = require('../../db');

describe('Service error handling', () => {
  beforeEach(() => jest.clearAllMocks());

  it('trackEvent forwards db errors', async () => {
    db.query.mockRejectedValueOnce(new Error('db timeout'));
    await expect(
      analyticsService.trackEvent({ event_type: 'page_view', user_id: 1 })
    ).rejects.toThrow('db timeout');
  });

  it('calculatePageViews forwards db errors', async () => {
    db.query.mockRejectedValueOnce(new Error('bad query'));
    await expect(analyticsService.calculatePageViews(1)).rejects.toThrow('bad query');
  });
});
