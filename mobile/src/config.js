// Backend address used for both REST and Socket.io.
// Android emulator (Android Studio on Windows) reaches the WSL backend over the
// LAN IP, so we use the machine's local IP instead of "localhost".
export const BACKEND_URL = 'http://192.168.18.12:3000';
