const STORAGE_KEY = "guestUrls";

const getGuestUrls = () => {
  try {
    const data = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]");

    if (!Array.isArray(data)) return [];

    return data.filter(
      (url) => url?.expiresAt && new Date(url.expiresAt).getTime() > Date.now(),
    );
  } catch {
    return [];
  }
};

const saveGuestUrl = (url) => {
  const urls = getGuestUrls();

  const updatedUrls = [url, ...urls.filter((item) => item.id !== url.id)];

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUrls));

  return updatedUrls;
};

const removeGuestUrl = (urlId) => {
  const urls = getGuestUrls();

  const updatedUrls = urls.filter((url) => url.id !== urlId);

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUrls));

  return updatedUrls;
};

export { getGuestUrls, saveGuestUrl, removeGuestUrl };
