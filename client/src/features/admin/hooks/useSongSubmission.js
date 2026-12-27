import { useState } from "react";
import {
  createSong,
  updateSong,
} from "../../songs/services/songService.js";

function useSongSubmission({ isEditing, song, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const submit = async (formData, resetForm) => {
    try {
      setLoading(true);
      setStatus(null);

      const data = isEditing
        ? await updateSong(song._id, formData)
        : await createSong(formData);

      if (!isEditing) {
        resetForm();
      }

      setStatus({
        type: "success",
        message:
          data.message ||
          (isEditing
            ? "Song updated successfully!"
            : "Song uploaded successfully!"),
      });

      onSuccess?.(data);
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          (isEditing
            ? "Failed to update song. Please try again."
            : "Failed to upload song. Please try again."),
      });
    } finally {
      setLoading(false);
    }
  };

  return { loading, status, setStatus, submit };
}

export default useSongSubmission;
