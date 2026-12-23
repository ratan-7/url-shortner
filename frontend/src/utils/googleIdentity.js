let sdkPromise = null;
let initialized = false;
let credentialHandler = null;

export function loadGoogleIdentity() {
  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google.accounts.id);
  }

  if (sdkPromise) {
    return sdkPromise;
  }

  sdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      const identity = window.google?.accounts?.id;

      if (!identity) {
        sdkPromise = null;
        script.remove();
        reject(new Error("Google Identity is unavailable"));
        return;
      }

      resolve(identity);
    };

    script.onerror = () => {
      sdkPromise = null;
      script.remove();
      reject(new Error("Failed to load Google Identity"));
    };

    document.head.appendChild(script);
  });

  return sdkPromise;
}

export function initializeGoogleIdentity(identity) {
  if (initialized) return;

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId) {
    throw new Error("Google client ID is missing");
  }

  identity.initialize({
    client_id: clientId,
    callback: (response) => {
      credentialHandler?.(response);
    },
  });

  initialized = true;
}

export function setGoogleCredentialHandler(handler) {
  credentialHandler = handler;

  return () => {
    if (credentialHandler === handler) {
      credentialHandler = null;
    }
  };
}
