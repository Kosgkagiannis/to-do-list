import * as LocalAuthentication from 'expo-local-authentication';


 //check if the device supports biometric authentication

export async function isBiometricAvailable() {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  if (!compatible) return false;
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return enrolled;
}


 //prompt the user to authenticate using their device's biometric method.

export async function authenticate() {
  const available = await isBiometricAvailable();

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Authenticate to access your TODO list',
    disableDeviceFallback: false,
  });

  return result.success;
}