import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  clearAuth,
  getRole,
  getToken,
  isAuthenticated,
  setAuth,
} from "@/api/client";
import { authApi } from "@/api/services";
import type {
  ClinicLogin,
  ClinicOut,
  DoctorLogin,
  DoctorOut,
  DoctorRegister,
  TokenResponse,
  UserRole,
} from "@/api/types";

interface AuthContextValue {
  role: UserRole | null;
  isLoggedIn: boolean;
  doctor: DoctorOut | null;
  clinic: ClinicOut | null;
  isLoading: boolean;
  loginDoctor: (creds: DoctorLogin) => Promise<void>;
  registerDoctor: (data: DoctorRegister) => Promise<void>;
  loginClinic: (creds: ClinicLogin) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [role, setRole] = useState<UserRole | null>(getRole);
  const [doctor, setDoctor] = useState<DoctorOut | null>(null);
  const [clinic, setClinic] = useState<ClinicOut | null>(null);
  const [isLoading, setIsLoading] = useState(isAuthenticated());

  const refreshProfile = useCallback(async () => {
    const currentRole = getRole();
    if (!getToken() || !currentRole) {
      setDoctor(null);
      setClinic(null);
      setRole(null);
      return;
    }
    setRole(currentRole);
    if (currentRole === "doctor") {
      const profile = await authApi.meDoctor();
      setDoctor(profile);
      setClinic(null);
    } else {
      const profile = await authApi.meClinic();
      setClinic(profile);
      setDoctor(null);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated()) {
      setIsLoading(false);
      return;
    }
    refreshProfile()
      .catch(() => {
        clearAuth();
        setRole(null);
        setDoctor(null);
        setClinic(null);
      })
      .finally(() => setIsLoading(false));
  }, [refreshProfile]);

  const handleAuth = useCallback(
    async (token: TokenResponse) => {
      setAuth(token);
      setRole(token.role);
      if (token.role === "doctor") {
        const profile = await authApi.meDoctor();
        setDoctor(profile);
        setClinic(null);
        navigate("/doctor/dashboard", { replace: true });
      } else {
        const profile = await authApi.meClinic();
        setClinic(profile);
        setDoctor(null);
        navigate("/clinic/dashboard", { replace: true });
      }
    },
    [navigate]
  );

  const loginDoctor = useCallback(
    async (creds: DoctorLogin) => {
      const token = await authApi.doctorLogin(creds);
      await handleAuth(token);
    },
    [handleAuth]
  );

  const registerDoctor = useCallback(
    async (data: DoctorRegister) => {
      const token = await authApi.doctorRegister(data);
      await handleAuth(token);
    },
    [handleAuth]
  );

  const loginClinic = useCallback(
    async (creds: ClinicLogin) => {
      const token = await authApi.clinicLogin(creds);
      await handleAuth(token);
    },
    [handleAuth]
  );

  const logout = useCallback(() => {
    const wasRole = getRole();
    clearAuth();
    setRole(null);
    setDoctor(null);
    setClinic(null);
    navigate(
      wasRole === "clinic" ? "/clinic/login" : "/doctor/login",
      { replace: true }
    );
  }, [navigate]);

  const value = useMemo(
    () => ({
      role,
      isLoggedIn: Boolean(getToken()),
      doctor,
      clinic,
      isLoading,
      loginDoctor,
      registerDoctor,
      loginClinic,
      logout,
      refreshProfile,
    }),
    [
      role,
      doctor,
      clinic,
      isLoading,
      loginDoctor,
      registerDoctor,
      loginClinic,
      logout,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
