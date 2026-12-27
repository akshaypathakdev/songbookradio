import { useState } from "react";
import {
  createCategory,
  updateCategory,
} from "../../categories/services/categoryService.js";

function useCategorySubmission({ category, isEditing, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const submit = async (formData, resetForm) => {
    try {
      setLoading(true);
      setStatus(null);

      const response = isEditing
        ? await updateCategory(category._id, formData)
        : await createCategory(formData);

      if (!isEditing) {
        resetForm();
      }

      setStatus({
        type: "success",
        message:
          response.message ||
          (isEditing
            ? "Category updated successfully!"
            : "Category created successfully!"),
      });

      onSuccess?.(response);
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          (isEditing
            ? "Failed to update category. Please try again."
            : "Failed to create category. Please try again."),
      });
    } finally {
      setLoading(false);
    }
  };

  return { loading, status, setStatus, submit };
}

export default useCategorySubmission;
