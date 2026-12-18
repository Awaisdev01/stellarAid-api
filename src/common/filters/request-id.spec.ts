import type { Request, Response } from 'express';
import { getRequestId } from './request-id';

function pair(
  headers: Record<string, string | undefined>,
  outgoing?: string,
): { request: Request; response: Response } {
  return {
    request: { headers } as unknown as Request,
    response: {
      getHeader: (name: string) => (outgoing === undefined ? undefined : outgoing),
    } as unknown as Response,
  };
}

describe('getRequestId', () => {
  it('prefers the incoming x-request-id header', () => {
    const { request, response } = pair({ 'x-request-id': 'client-123' }, 'server-456');
    expect(getRequestId(request, response)).toBe('client-123');
  });

  it('falls back to the outgoing X-Request-Id header', () => {
    const { request, response } = pair({}, 'server-456');
    expect(getRequestId(request, response)).toBe('server-456');
  });

  it('returns undefined when neither side carries an id', () => {
    const { request, response } = pair({});
    expect(getRequestId(request, response)).toBeUndefined();
  });

  it('ignores an empty incoming header instead of passing it through', () => {
    const { request, response } = pair({ 'x-request-id': '' }, 'server-456');
    expect(getRequestId(request, response)).toBe('server-456');
  });

  it('ignores a non-string incoming value', () => {
    const request = { headers: { 'x-request-id': ['a', 'b'] } } as unknown as Request;
    const response = { getHeader: () => undefined } as unknown as Response;
    expect(getRequestId(request, response)).toBeUndefined();
  });
});
