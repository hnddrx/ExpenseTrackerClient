type AuthenticationListener = (token: string | null) => void;

const authenticationListeners = new Set<AuthenticationListener>();

export function publishAuthenticationChange(token: string | null) {
  for (const listener of [...authenticationListeners]) {
    listener(token);
  }
}

export function subscribeToAuthenticationChanges(
  listener: AuthenticationListener
) {
  authenticationListeners.add(listener);

  return () => {
    authenticationListeners.delete(listener);
  };
}
