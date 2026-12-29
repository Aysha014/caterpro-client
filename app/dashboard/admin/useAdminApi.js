"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function useAdminApi() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("caterpro_token");
    const savedUser = sessionStorage.getItem("caterpro_user");

    if (!token || !savedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(savedUser);

      if (user.role !== "admin") {
        router.replace("/dashboard");
        return;
      }

      setReady(true);
    } catch {
      router.replace("/login");
    }
  }, [router]);

  const request = useCallback(async (path, options = {}) => {
    const token = sessionStorage.getItem("caterpro_token");

    if (!token) {
      router.replace("/login");
      throw new Error("Your session has expired. Please log in again.");
    }

    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
      credentials: "include",
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.message || "Something went wrong.");
    }

    return result;
  }, [router]);

  return { request, ready };
}