import { useEffect } from "react";

async function getUserLocation(): Promise<string> {
  try {
    const response = await fetch("https://ipinfo.io/json?token=597f3e0446335c");
    const data = await response.json();

    const { city, region, country } = data;

    const location = [city, region, country].filter(Boolean).join(", ");
    return location || "Unknown";
  } catch (error) {
    console.error("Error fetching location:", error);
    return "Unknown";
  }
}

function setCookie(name: string, value: string, days = 7) {
  const expires = new Date(Date.now() + days * 86400 * 1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; expires=${expires}; path=/`;
}

function getCookie(name: string): string | undefined {
  const matches = document.cookie.match(
    new RegExp(
      "(?:^|; )" + name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1") + "=([^;]*)"
    )
  );
  return matches ? decodeURIComponent(matches[1]) : undefined;
}

export function LocationCookie(): null {
  useEffect(() => {
    (async () => {
      if (!getCookie("userRegion")) {
        const region = await getUserLocation();
        setCookie("userRegion", region);
      }
    })();
  }, []);

  return null;
}
