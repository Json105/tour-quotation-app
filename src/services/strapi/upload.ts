import Cookies from "js-cookie";

/**
 * 上傳單一檔案到 Strapi Media Library
 * @param file - 要上傳的檔案
 * @returns Strapi Media Library 的檔案物件陣列
 * @throws 如果上傳失敗，則拋出錯誤
 */
export async function uploadFile(file: File): Promise<any[]> {
  const formData = new FormData();
  formData.append("files", file);

  const token = Cookies.get("auth_token");
  if (!token) {
    throw new Error("未找到認證權杖，請先登入。");
  }

  const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_MEDIA_URL;

  const res = await fetch(`${strapiUrl}/api/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error?.message || "檔案上傳失敗");
  }

  return res.json();
}

/**
 * 從 Strapi Media Library 刪除一個檔案
 * @param fileId - 要刪除的檔案 ID
 * @returns Strapi Media Library 的已刪除檔案物件
 * @throws 如果刪除失敗，則拋出錯誤
 */
export async function deleteFile(fileId: string): Promise<any> {
  const token = Cookies.get("auth_token");
  if (!token) {
    throw new Error("未找到認證權杖，請先登入。");
  }

  const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_MEDIA_URL;

  const res = await fetch(`${strapiUrl}/api/upload/files/${fileId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error?.message || "檔案刪除失敗");
  }

  return res.json();
}
