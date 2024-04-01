import React, { createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@chakra-ui/react";

import useAuthStore from "~store/AuthStore";

import { api, createErrorHandler, handleResponse } from "~api";
import {
  AuthContextType,
} from "~types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const auth = useProvideAuth();

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const useProvideAuth = (): AuthContextType => {
  const { isAuthenticated, user, login, logout } = useAuthStore();
  const toast = useToast();
  const navigate = useNavigate();
  const errorHandler = createErrorHandler(toast);

  const signIn = async () => {
    try {
      const { data } = await api.post("/auth/signin");
      login(data);
      navigate("/");
    } catch (error) {
      errorHandler(error);
    }
  };

  const googleAuth = async (): Promise<void> => {
    try {
      const { data } = await api.get("/auth/google");
      window.location.assign(data.url);
    } catch (error) {
      errorHandler(error);
    }
  }

  const getUserData = async (): Promise<void> => {
    try {
      const response = await api.get("/api/v1/user/me");
      const data = await handleResponse(response);
      console.debug(data);

      if (data) {
        login(data);
        navigate("/home");
      }
    } catch (error) {
      console.debug(error);
      navigate("/login");
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      const response = await api.post("/auth/logout");
      console.debug("Logging out...")
      if (response.status === 200 && isAuthenticated) {
        console.debug("Logging out...")
        logout();
        navigate("/login");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return {
    isAuthenticated,
    user,
    signIn,
    googleAuth,
    getUserData,
    signOut,
  };
};
