import { describe, expect, it } from 'vitest';
import { Cloudflare } from '../../src/worker/cloudflare/client';
import { ensureSupportOnlyRouting, verifySupportOnlyRouting, TVK_SUPPORT_ADDRESS } from '../../src/worker/cloudflare/email-routing';
import { useFakeApis } from '../helpers/fake';

describe('TVK support-only Email Routing', () => {
  it('creates exactly one literal rule for the support address', async () => {
    const fake = useFakeApis();
    const cf = new Cloudflare('test-cf-token', 'https://cf.test/client/v4');

    const rule = await ensureSupportOnlyRouting(cf, 'zone_example', 'openinbox');

    expect(rule.matchers).toEqual([{ type: 'literal', field: 'to', value: TVK_SUPPORT_ADDRESS }]);
    expect(rule.actions).toEqual([{ type: 'worker', value: ['openinbox'] }]);
    expect(fake.state.rules.zone_example).toHaveLength(1);
    await verifySupportOnlyRouting(cf, 'zone_example', 'openinbox');
  });

  it('disables catch-all before setting up the support address', async () => {
    const fake = useFakeApis();
    fake.state.catchAll.zone_example = {
      id: 'catch_all',
      name: 'Existing catch-all',
      enabled: true,
      matchers: [{ type: 'all' }],
      actions: [{ type: 'drop' }],
    };
    const cf = new Cloudflare('test-cf-token', 'https://cf.test/client/v4');

    await ensureSupportOnlyRouting(cf, 'zone_example', 'openinbox');

    expect(fake.state.catchAll.zone_example.enabled).toBe(false);
    await verifySupportOnlyRouting(cf, 'zone_example', 'openinbox');
  });

  it('rejects a support-address literal matcher on a field other than recipient', async () => {
    const fake = useFakeApis();
    fake.state.rules.zone_example = [{
      id: 'wrong-field',
      name: 'Wrong matcher field',
      enabled: true,
      matchers: [{ type: 'literal', field: 'from', value: TVK_SUPPORT_ADDRESS }],
      actions: [{ type: 'worker', value: ['openinbox'] }],
    }];
    const cf = new Cloudflare('test-cf-token', 'https://cf.test/client/v4');

    await expect(ensureSupportOnlyRouting(cf, 'zone_example', 'openinbox')).rejects.toThrow(/Other active Email Routing rules/);
    expect(fake.state.rules.zone_example).toHaveLength(1);
  });

  it('refuses active wildcard rules that could receive other addresses', async () => {
    const fake = useFakeApis();
    fake.state.rules.zone_example = [{
      id: 'wildcard-rule',
      name: 'Catch everything',
      enabled: true,
      matchers: [{ type: 'all' }],
      actions: [{ type: 'drop' }],
    }];
    const cf = new Cloudflare('test-cf-token', 'https://cf.test/client/v4');

    await expect(ensureSupportOnlyRouting(cf, 'zone_example', 'openinbox')).rejects.toThrow(/Other active Email Routing rules/);
    expect(fake.state.rules.zone_example).toHaveLength(1);
  });

  it('refuses to take over another active address rule', async () => {
    const fake = useFakeApis();
    fake.state.rules.zone_example = [{
      id: 'other-rule',
      name: 'Existing address',
      enabled: true,
      matchers: [{ type: 'literal', field: 'to', value: 'someone@example.com' }],
      actions: [{ type: 'drop' }],
    }];
    const cf = new Cloudflare('test-cf-token', 'https://cf.test/client/v4');

    await expect(ensureSupportOnlyRouting(cf, 'zone_example', 'openinbox')).rejects.toThrow(/Other active Email Routing rules/);
    expect(fake.state.rules.zone_example).toHaveLength(1);
  });
});
