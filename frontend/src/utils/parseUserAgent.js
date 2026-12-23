function parseUserAgent(userAgent) {
  if (!userAgent) {
    return {
      browser: "Unknown",
      os: "Unknown",
      device: "Unknown",
    };
  }

  const ua = userAgent.toLowerCase();

  let browser = "Unknown";
  let os = "Unknown";
  let device = "Unknown";

  if (/bot|crawler|spider|slurp|headlesschrome/.test(ua)) {
    device = "Bot";
  } else if (/ipad|tablet/.test(ua)) {
    device = "Tablet";
  } else if (/android/.test(ua) && !/mobile/.test(ua)) {
    device = "Tablet";
  } else if (/mobile|iphone|ipod|android/.test(ua)) {
    device = "Mobile";
  } else if (/windows|macintosh|linux|x11|cros/.test(ua)) {
    device = "Desktop";
  }

  if (/instagram/.test(ua)) {
    browser = "Instagram";
  } else if (/fban|fbav/.test(ua)) {
    browser = "Facebook";
  } else if (/edg\/|edga\/|edgios\//.test(ua)) {
    browser = "Edge";
  } else if (/opr\/|opera/.test(ua)) {
    browser = "Opera";
  } else if (/samsungbrowser/.test(ua)) {
    browser = "Samsung Internet";
  } else if (/firefox|fxios/.test(ua)) {
    browser = "Firefox";
  } else if (/chrome|crios/.test(ua)) {
    browser = "Chrome";
  } else if (/safari/.test(ua)) {
    browser = "Safari";
  } else if (/curl/.test(ua)) {
    browser = "cURL";
  } else if (/postmanruntime/.test(ua)) {
    browser = "Postman";
  }

  if (/windows/.test(ua)) {
    os = "Windows";
  } else if (/iphone|ipad|ipod/.test(ua)) {
    os = "iOS";
  } else if (/android/.test(ua)) {
    os = "Android";
  } else if (/cros/.test(ua)) {
    os = "ChromeOS";
  } else if (/macintosh|mac os x/.test(ua)) {
    os = "macOS";
  } else if (/linux|x11/.test(ua)) {
    os = "Linux";
  }

  return {
    browser,
    os,
    device,
  };
}

export default parseUserAgent;
