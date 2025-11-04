// Uncomment the code below and write your tests
import axios from 'axios';
import { throttledGetDataFromApi } from './index';

jest.mock('axios');
jest.mock('lodash', () => ({
  ...jest.requireActual('lodash'),
  throttle: jest.fn(fn => fn)
}));

let getMock: any;

describe('throttledGetDataFromApi', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    getMock = jest.fn((path) => Promise.resolve({ data: `received data from ${path}` }));
    jest.spyOn(axios, 'create').mockReturnValue({get: getMock} as unknown as jest.Mocked<any>);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should create instance with provided base url', async () => {
    const baseUrl = 'https://jsonplaceholder.typicode.com';

    throttledGetDataFromApi(baseUrl);

    expect(axios.create).toHaveBeenCalledWith(expect.objectContaining({
      baseURL: baseUrl
    }));
  });

  test('should perform request to correct provided url', async () => {
    const baseUrl = 'https://jsonplaceholder.typicode.com';

    throttledGetDataFromApi(baseUrl);

    expect(getMock).toHaveBeenCalledWith(baseUrl);
  });

  test('should return response data', async () => {
    const baseUrl = 'https://jsonplaceholder.typicode.com';

    const result = await throttledGetDataFromApi(baseUrl);

    expect(result).toEqual(`received data from ${baseUrl}`);
  });
});
