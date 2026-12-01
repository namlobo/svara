export interface GeolocationResult {
  latitude: number;
  longitude: number;
}

export interface ManualLocationFields {
  street: string;
  area: string;
  landmark: string;
  city: string;
}

export function formatManualLocation(fields: ManualLocationFields): string {
  const parts = [
    fields.street.trim(),
    fields.landmark.trim(),
    fields.area.trim(),
    fields.city.trim(),
  ].filter(Boolean);

  return parts.join(', ');
}

export function isGeolocationSupported(): boolean {
  return typeof navigator !== 'undefined' && 'geolocation' in navigator;
}

export function requestCurrentLocation(): Promise<GeolocationResult> {
  return new Promise((resolve, reject) => {
    if (!isGeolocationSupported()) {
      reject(
        new Error(
          'Geolocation is not supported in this browser. Please enter the location manually.'
        )
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(
            new Error(
              'Location permission was denied. You can still enter the street, area, and landmark manually.'
            )
          );
          return;
        }
        if (error.code === error.POSITION_UNAVAILABLE) {
          reject(
            new Error(
              'GPS coordinates are currently unavailable. Please enter the location manually.'
            )
          );
          return;
        }
        if (error.code === error.TIMEOUT) {
          reject(
            new Error(
              'Location request timed out. Please try again or enter the location manually.'
            )
          );
          return;
        }
        reject(new Error('Could not detect your location. Please enter it manually.'));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
}
