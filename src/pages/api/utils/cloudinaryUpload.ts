// utils/cloudinaryUpload.ts

export const uploadImagesToCloudinary = async (files: File[]) => {
  const uploadUrl = "https://api.cloudinary.com/v1_1/dcaeydh7v/image/upload";
  const uploadPreset = "annonces_preset"; // ✅ Supprime les < > autour

  const urls: string[] = [];

  for (const file of files) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
      const res = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Erreur lors de l'upload d'une image`);
      }

      const data = await res.json();
      urls.push(data.secure_url);
    } catch (error) {
      console.error("Erreur d'upload Cloudinary :", error);
    }
  }

  return urls;
};
