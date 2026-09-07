"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import { useAppDispatch } from "@/store/hooks";
import { getMe } from "@/features/auth/authSlice";

interface ReduxProviderProps {
  children: React.ReactNode;
}

const ReduxProviderContent = ({
  children,
}: ReduxProviderProps) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(getMe());
  }, [dispatch]);

  return <>{children}</>;
};

const ReduxProvider = ({ children }: ReduxProviderProps) => {
  return (
    <Provider store={store}>
      <ReduxProviderContent>{children}</ReduxProviderContent>
    </Provider>
  );
};

export default ReduxProvider;