
let accessToken: string | null = null;

type TokenListener = (token: string | null) => void;

const listeners = new Set<TokenListener>();

export const getAccessToken = () => accessToken;

export const setAccessToken = (token: string | null) => {
  accessToken = token;

  listeners.forEach((listener) => listener(token));
};

export const subscribeToToken = (listener: TokenListener) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};
