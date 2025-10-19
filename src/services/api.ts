import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CurrentWeatherDTO {
  name: string;
  weather: { main: string; description: string; icon: string }[];
  main: { temp: number; feels_like: number; humidity: number };
  wind?: { speed?: number };
  coord?: { lat: number; lon: number };
}

export interface ForecastDTO {
  list: Array<{ dt: number; main: { temp: number }; weather: { icon: string; description: string }[] }>;
}

export interface GeocodeDTO { name: string; lat: number; lon: number; country: string; state?: string }

export function currentByCity(http: HttpClient, baseUrl: string, apiKey: string, city: string): Observable<CurrentWeatherDTO> {
  const url = `${baseUrl}/weather`;
  const params = { q: city, units: 'metric', lang: 'es', appid: apiKey } as const;
  return http.get<CurrentWeatherDTO>(url, { params });
}

export function currentByCoords(http: HttpClient, baseUrl: string, apiKey: string, lat: number, lon: number): Observable<CurrentWeatherDTO> {
  const url = `${baseUrl}/weather`;
  const params = { lat, lon, units: 'metric', lang: 'es', appid: apiKey } as any;
  return http.get<CurrentWeatherDTO>(url, { params });
}

export function forecastByCoords(http: HttpClient, baseUrl: string, apiKey: string, lat: number, lon: number): Observable<ForecastDTO> {
  const url = `${baseUrl}/forecast`;
  const params = { lat, lon, units: 'metric', lang: 'es', appid: apiKey } as any;
  return http.get<ForecastDTO>(url, { params });
}

export function geocodeCity(http: HttpClient, apiKey: string, query: string, limit = 1): Observable<GeocodeDTO[]> {
  const url = `https://api.openweathermap.org/geo/1.0/direct`;
  const params = { q: query, limit, appid: apiKey } as any;
  return http.get<GeocodeDTO[]>(url, { params });
}
