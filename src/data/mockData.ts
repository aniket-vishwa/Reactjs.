// api.ts (or services/api.ts)

import { Service, Therapist, Location } from '../types'; // Adjust the path as needed

// const BASE_URL = 'https://reflectwithinapi.datavoice.co.in';
const BASE_URL = 'http://localhost:8080'; // Your FastAPI backend URL

interface ApiResponse<T> {
  data: T;
  // You might want to add more fields like 'message', 'statusCode', etc.
}

/**
 * Fetches and returns all locations.
 * This function effectively replaces your static 'locations' array.
 * @returns A promise that resolves to an array of Location objects.
 */
export const fetchAllLocations = async (): Promise<Location[]> => {
  try {
    const response = await fetch(`${BASE_URL}/locations`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result: ApiResponse<Location[]> = await response.json();
    return result.data;
  } catch (error) {
    console.error("Error fetching locations:", error);
    throw error;
  }
};

/**
 * Fetches and returns all services.
 * This function effectively replaces your static 'services' array.
 * @returns A promise that resolves to an array of Service objects.
 */
export const fetchAllServices = async (): Promise<Service[]> => {
  try {
    const response = await fetch(`${BASE_URL}/services`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result: ApiResponse<Service[]> = await response.json();
    return result.data;
  } catch (error) {
    console.error("Error fetching services:", error);
    throw error;
  }
};

/**
 * Fetches therapists, optionally filtered by service ID.
 * This function effectively replaces how you would access a filtered list of therapists.
 * @param serviceId - Optional. The ID of the service to filter therapists by.
 * @returns A promise that resolves to an array of Therapist objects.
 */
export const fetchTherapists = async (serviceId?: string): Promise<Therapist[]> => {
  try {
    let url = `${BASE_URL}/therapists`;
    if (serviceId) {
      url += `?service_id=${serviceId}`;
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result: ApiResponse<Therapist[]> = await response.json();
    return result.data;
  } catch (error) {
    console.error("Error fetching therapists:", error);
    throw error;
  }
};

/**
 * Fetches a single therapist by ID, optionally filtered by service ID.
 * This function replaces accessing a specific therapist from your static array.
 * @param therapistId - The ID of the therapist to fetch.
 * @param serviceId - Optional. The ID of the service to filter the therapist by.
 * @returns A promise that resolves to a single Therapist object, or null if not found.
 */
export const fetchTherapistById = async (therapistId: string, serviceId?: string): Promise<Therapist | null> => {
  try {
    let url = `${BASE_URL}/therapists/${therapistId}`;
    if (serviceId) {
      url += `?service_id=${serviceId}`;
    }
    const response = await fetch(url);
    if (response.status === 404) {
      return null; // Therapist not found
    }
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result: ApiResponse<Therapist> = await response.json();
    return result.data;
  } catch (error) {
    console.error(`Error fetching therapist with ID ${therapistId}:`, error);
    throw error;
  }
};

// If your API introduces an endpoint for time slots, you would add a similar function:
/*
export const fetchTimeSlots = async (params?: { therapistId?: string; locationId?: string; date?: string }): Promise<TimeSlot[]> => {
  try {
    const url = new URL(`${BASE_URL}/timeSlots`);
    if (params?.therapistId) url.searchParams.append('therapist_id', params.therapistId);
    if (params?.locationId) url.searchParams.append('location_id', params.locationId);
    if (params?.date) url.searchParams.append('date', params.date);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result: ApiResponse<TimeSlot[]> = await response.json();
    return result.data;
  } catch (error) {
    console.error("Error fetching time slots:", error);
    throw error;
  }
};
*/