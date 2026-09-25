type OrientationListener = (event: DeviceOrientationEvent) => void;

type PermissionOrientationEvent = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

const listeners = new Set<OrientationListener>();
let started = false;
let permissionGranted = false;
let permissionPending = false;

const dispatchOrientation = (event: DeviceOrientationEvent) => {
  if (event.alpha === null && event.beta === null && event.gamma === null) return;
  permissionGranted = true;
  document.removeEventListener('click', requestPermission, true);
  listeners.forEach((listener) => listener(event));
};

const requestPermission = () => {
  if (permissionGranted || permissionPending) return;
  const orientationEvent = window.DeviceOrientationEvent as PermissionOrientationEvent;
  if (typeof orientationEvent.requestPermission !== 'function') return;

  permissionPending = true;
  // Safari requires requestPermission() to run directly inside a click handler.
  void orientationEvent.requestPermission().then((result) => {
    if (result === 'granted') {
      permissionGranted = true;
      document.removeEventListener('click', requestPermission, true);
    }
  }).catch(() => {
    // A later tap can retry if the browser did not accept this gesture.
  }).finally(() => {
    permissionPending = false;
  });
};

export const subscribeDeviceOrientation = (listener: OrientationListener) => {
  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return () => {};

  listeners.add(listener);
  if (!started) {
    started = true;
    const orientationEvent = window.DeviceOrientationEvent as PermissionOrientationEvent;
    window.addEventListener('deviceorientation', dispatchOrientation);
    if (!permissionGranted && typeof orientationEvent.requestPermission === 'function') {
      document.addEventListener('click', requestPermission, true);
    }
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener('deviceorientation', dispatchOrientation);
      document.removeEventListener('click', requestPermission, true);
      started = false;
    }
  };
};
