// src/utils/fileValidation.js

const MAX_IMAGE_SIZE = 20 * 1024 * 1024; // 20MB

export const validateImageFile = (file) => {

  if (!file.type.startsWith("image/")) {
    return {
      valid: false,
      error: "type"
    };
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return {
      valid: false,
      error: "size"
    };
  }

  return {
    valid: true
  };
};


export const validateImages = (files) => {

  const validFiles = [];
  const errors = [];

  for (const file of files) {

    const validation = validateImageFile(file);

    if (!validation.valid) {
      errors.push({
        file,
        error: validation.error
      });
      continue;
    }

    validFiles.push(file);
  }

  return {
    validFiles,
    errors
  };

};