// Uncomment the code below and write your tests
import { readFileAsynchronously, doStuffByTimeout, doStuffByInterval } from '.';
import * as fspromises from 'fs/promises';
import * as path from 'path';
import fs from 'fs';

jest.mock('fs/promises');
jest.mock('path');
jest.mock('fs');

describe('doStuffByTimeout', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('should set timeout with provided callback and timeout', () => {
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    const cb = jest.fn();

    doStuffByTimeout(cb, 1000);

    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
  });

  test('should call callback only after timeout', () => {
    const cb = jest.fn();

    doStuffByTimeout(cb, 1000);

    jest.advanceTimersByTime(999);
    expect(cb).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(cb).toHaveBeenCalledTimes(1);
  });
});

describe('doStuffByInterval', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('should set interval with provided callback and timeout', () => {
    const setIntervalSpy = jest.spyOn(global, 'setInterval');
    const cb = jest.fn();

    doStuffByInterval(cb, 500);

    expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 500);
  });

  test('should call callback multiple times after multiple intervals', () => {
    const cb = jest.fn();

    doStuffByInterval(cb, 1000);

    jest.advanceTimersByTime(3000);
    expect(cb).toHaveBeenCalledTimes(3);
  });
});

describe('readFileAsynchronously', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('should call join with pathToFile', async () => {
    const joinSpy = jest.spyOn(path, 'join');

    await readFileAsynchronously('some-file.txt');

    expect(joinSpy).toHaveBeenCalledWith(expect.any(String), 'some-file.txt');
  });

  test('should return null if file does not exist', async () => {
    const joinSpy = jest.spyOn(path, 'join');
    const readSpy = jest.spyOn(fspromises, 'readFile');
    
    const result = await readFileAsynchronously('missing.txt');

    expect(joinSpy).toHaveBeenCalledWith(expect.any(String), 'missing.txt');
    expect(result).toBeNull();
    expect(readSpy).not.toHaveBeenCalled();
  });

  test('should return file content if file exists', async () => {
    const fakeContent = 'file contents';
    jest.spyOn(fspromises, 'readFile').mockResolvedValue(Buffer.from(fakeContent));
    const joinSpy = jest.spyOn(path, 'join');
    jest.spyOn(fs, 'existsSync').mockReturnValue(true);

    const result = await readFileAsynchronously('exists.txt');

    expect(joinSpy).toHaveBeenCalledWith(expect.any(String), 'exists.txt');
    expect(result).toBe(fakeContent);
  });
});
