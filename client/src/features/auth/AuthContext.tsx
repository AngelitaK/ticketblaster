import React, { createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@chakra-ui/react";

import useAuthStore from "~store/AuthStore";

import { api, createErrorHandler } from "~api";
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

  const googleAuth = async () => {
    try {
      const { data } = await api.get("/auth/google");
      window.location.assign(data.url);
    } catch (error) {
      errorHandler(error);
    }
  }

  const signOut = async () => {
    try {
      await api.post("/auth/signout");
      logout();
      navigate("/signin");
    } catch (error) {
      errorHandler(error);
    }
  };

  return {
    isAuthenticated,
    user,
    signIn,
    googleAuth,
    signOut,
  };
};
