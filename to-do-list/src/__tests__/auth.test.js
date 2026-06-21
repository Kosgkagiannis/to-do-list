jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(),
  isEnrolledAsync: jest.fn(),
  authenticateAsync: jest.fn(),
}));

const LocalAuthentication = require('expo-local-authentication');
const { authenticate, isBiometricAvailable } = require('../utils/auth');

describe('auth utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('authenticate returns true when biometrics succeed', async () => {
    LocalAuthentication.hasHardwareAsync.mockResolvedValue(true);
    LocalAuthentication.isEnrolledAsync.mockResolvedValue(true);
    LocalAuthentication.authenticateAsync.mockResolvedValue({ success: true });
    const result = await authenticate();
    expect(result).toBe(true);
  });

  test('authenticate returns false when biometrics fail', async () => {
    LocalAuthentication.hasHardwareAsync.mockResolvedValue(true);
    LocalAuthentication.isEnrolledAsync.mockResolvedValue(true);
    LocalAuthentication.authenticateAsync.mockResolvedValue({ success: false });
    const result = await authenticate();
    expect(result).toBe(false);
  });

});