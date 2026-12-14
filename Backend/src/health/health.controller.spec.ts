import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns a healthy status payload', () => {
    const controller = new HealthController();

    const result = controller.getHealth();

    expect(result).toMatchObject({
      status: 'ok',
      service: 'nutriagent-api',
    });
    expect(result).toHaveProperty('timestamp');
    expect(result).toHaveProperty('uptime');
  });
});
