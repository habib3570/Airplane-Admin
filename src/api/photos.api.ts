import { apiClient } from "./client";

export interface PhotoDto {
  id: string;
  filePath: string;
  isPrimary: boolean;
  displayOrder: number;
}

export async function getAirportPhotos(
  airportId: string
): Promise<PhotoDto[]> {
  const { data } = await apiClient.get<PhotoDto[]>(
    `/airports/${airportId}/photos`
  );
  return data;
}

export async function uploadAirportPhotos(
  airportId: string,
  files: File[]
): Promise<PhotoDto[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  const { data } = await apiClient.post<PhotoDto[]>(
    `/airports/${airportId}/photos`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
      },
    }
  );
  return data;
}

export async function deleteAirportPhoto(
  airportId: string,
  photoId: string
): Promise<void> {
  await apiClient.delete(`/airports/${airportId}/photos/${photoId}`);
}

export async function getFlightPhotos(
  flightId: string
): Promise<PhotoDto[]> {
  const { data } = await apiClient.get<PhotoDto[]>(
    `/flights/${flightId}/photos`
  );
  return data;
}

export async function uploadFlightPhotos(
  flightId: string,
  files: File[]
): Promise<PhotoDto[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  const { data } = await apiClient.post<PhotoDto[]>(
    `/flights/${flightId}/photos`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
      },
    }
  );
  return data;
}

export async function deleteFlightPhoto(
  flightId: string,
  photoId: string
): Promise<void> {
  await apiClient.delete(`/flights/${flightId}/photos/${photoId}`);
}