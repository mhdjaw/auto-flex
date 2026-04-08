// hooks/useUser.ts
import { useEffect, useState } from "react";

export default function useUser() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userFromStorage = localStorage.getItem("user");
    if (userFromStorage) {
      setUser(JSON.parse(userFromStorage));
    }
  }, []);

  return user;
}
