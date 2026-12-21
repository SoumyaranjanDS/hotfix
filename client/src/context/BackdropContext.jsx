import { createContext, useContext, useState } from 'react';

const BackdropContext = createContext({
  washState: 'idle',
  setWashState: () => {},
});

export function BackdropProvider({ children }) {
  const [washState, setWashState] = useState('idle');
  return (
    <BackdropContext.Provider value={{ washState, setWashState }}>
      {children}
    </BackdropContext.Provider>
  );
}

export function useBackdrop() {
  return useContext(BackdropContext);
}
