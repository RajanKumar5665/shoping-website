import { useEffect, useLayoutEffect } from "react";
import { useAuth, useClerk } from "@clerk/react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import apiClient from "@/lib/apiClient";
import { checkAuth, sessionEnded } from "@/store/auth-slice";

export default function ClerkSession() {
  const { isLoaded, sessionId, getToken } = useAuth();
  const { signOut } = useClerk();
  const dispatch = useDispatch();

  useLayoutEffect(() => {
    const interceptor = apiClient.interceptors.request.use(async config => {
      if (sessionId && !/^\/api\/(admin|manage|product|features)\//.test(config.url) && new URL(config.url, new URL(config.baseURL, location.origin)).origin === new URL(config.baseURL, location.origin).origin) {
        const token = await getToken();
        if (token) config.headers.set("Authorization", "Bearer " + token);
      }
      return config;
    });
    return () => apiClient.interceptors.request.eject(interceptor);
  }, [sessionId, getToken]);

  useEffect(() => {
    if (!isLoaded) return;
    if (!sessionId) {
      dispatch(sessionEnded());
      return;
    }
    const request = dispatch(checkAuth());
    request.then(result => {
      if (checkAuth.rejected.match(result) && !result.meta.aborted) {
        toast.error(result.payload || "Could not load your account", {
          duration: Infinity,
          action: { label: "Sign out", onClick: () => signOut() },
        });
      }
    });
    return () => request.abort();
  }, [dispatch, isLoaded, sessionId, signOut]);
  return null;
}
