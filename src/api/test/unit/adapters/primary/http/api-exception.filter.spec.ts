import { Logger, type ArgumentsHost } from '@nestjs/common';
import { ApiExceptionFilter } from '../../../../../src/adapters/primary/http/api-exception.filter.js';
import { InvalidThresholdError } from '../../../../../src/domain/value-objects/threshold.js';

function httpHost() {
  const response = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  const host = {
    switchToHttp: () => ({ getResponse: () => response }),
  } as unknown as ArgumentsHost;
  return { host, response };
}

describe('ApiExceptionFilter', () => {
  const logError = vi
    .spyOn(Logger.prototype, 'error')
    .mockImplementation(() => undefined);

  afterEach(() => {
    logError.mockClear();
  });

  it('answers a request error with its status and message, without logging it', () => {
    const { host, response } = httpHost();
    const error = new InvalidThresholdError();

    new ApiExceptionFilter().catch(error, host);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({ message: error.message });
    expect(logError).not.toHaveBeenCalled();
  });

  it('logs an unexpected error and answers a generic 500', () => {
    const { host, response } = httpHost();
    const error = new TypeError('x is undefined');

    new ApiExceptionFilter().catch(error, host);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      message: 'Internal server error',
    });
    expect(logError).toHaveBeenCalledWith(error);
  });
});
