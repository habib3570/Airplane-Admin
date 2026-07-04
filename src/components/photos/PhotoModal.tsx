import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAirportPhotos,
  uploadAirportPhotos,
  deleteAirportPhoto,
  getFlightPhotos,
  uploadFlightPhotos,
  deleteFlightPhoto,
} from "../../api/photos.api";
import { useToast } from "../../hooks/useToast";
import { getErrorMessage } from "../../lib/errors";

interface PhotoModalProps {
  id: string;
  name: string;
  type: "airport" | "flight";
  onClose: () => void;
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace("/api/v1", "") ?? "";

export default function PhotoModal({
  id,
  name,
  type,
  onClose,
}: PhotoModalProps) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const queryKey = [type + "-photos", id];

  const { data: photos, isLoading } = useQuery({
    queryKey,
    queryFn: () =>
      type === "airport" ? getAirportPhotos(id) : getFlightPhotos(id),
  });

  const uploadMutation = useMutation({
    mutationFn: (files: File[]) =>
      type === "airport"
        ? uploadAirportPhotos(id, files)
        : uploadFlightPhotos(id, files),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.success("Photos uploaded successfully.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (photoId: string) =>
      type === "airport"
        ? deleteAirportPhoto(id, photoId)
        : deleteFlightPhoto(id, photoId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.success("Photo deleted.");
    },
    onError: (err: unknown) => toast.error(getErrorMessage(err)),
  });

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const validFiles = Array.from(files).filter((f) =>
      ["image/jpeg", "image/png", "image/webp"].includes(f.type)
    );
    if (validFiles.length === 0) {
      toast.error("Only JPG, PNG, WEBP files are allowed.");
      return;
    }
    const oversized = validFiles.find((f) => f.size > 5 * 1024 * 1024);
    if (oversized) {
      toast.error("Each file must be under 5MB.");
      return;
    }
    uploadMutation.mutate(validFiles);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="card w-full max-w-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-navy-900">
              Photos — {name}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              JPG, PNG, WEBP — max 5MB each
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileRef.current?.click()}
            className={
              "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed py-8 transition-all duration-150 " +
              (dragOver
                ? "border-navy-500 bg-navy-50"
                : "border-gray-300 bg-gray-50 hover:border-navy-400 hover:bg-navy-50")
            }
          >
            <span className="text-3xl mb-2">📸</span>
            <p className="text-sm font-medium text-gray-700">
              {uploadMutation.isPending
                ? "Uploading..."
                : "Click or drag & drop to upload"}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Multiple files supported
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>

          {isLoading ? (
            <div className="flex h-24 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-4 border-navy-200 border-t-navy-700" />
            </div>
          ) : photos && photos.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-3">
                Uploaded Photos ({photos.length})
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative overflow-hidden rounded-lg border border-gray-200"
                  >
                    <img
                      src={BASE_URL + photo.filePath}
                      alt="photo"
                      className="h-32 w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://placehold.co/200x128?text=No+Image";
                      }}
                    />
                    {photo.isPrimary && (
                      <span className="absolute top-2 left-2 rounded-full bg-navy-700 px-2 py-0.5 text-xs font-medium text-white">
                        Primary
                      </span>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                      <button
                        onClick={() => deleteMutation.mutate(photo.id)}
                        disabled={deleteMutation.isPending}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-16 items-center justify-center text-sm text-gray-400">
              No photos uploaded yet.
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 px-6 py-4 flex justify-end">
          <button onClick={onClose} className="btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}