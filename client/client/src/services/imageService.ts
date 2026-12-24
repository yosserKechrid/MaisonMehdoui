
import api from "./api";

export interface UploadedImage {
  url: string;
  path: string;
}

export const uploadProductImages = async (
  files: File[]
): Promise<UploadedImage[]> => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("images", file, file.name);
  });

  // Vérifier le contenu réel du FormData
  for (const [key, value] of formData.entries()) {
    console.log("FormData :", key, value);
  }

  const response = await api.post("/upload", formData, {
    headers: {
      "Content-Type": undefined,
    },
  });

  return response.data.images;
};
