import { UserData } from "~types/data";

export type AuthContextType = {
  isAuthenticated: boolean;
  user: UserData | null;
  signIn: () => void;
  googleAuth: () => void;
  signOut: () => void;
};
