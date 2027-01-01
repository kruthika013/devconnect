export function ErrorMessage({ children }) {
  return children ? <p className="alert error" role="alert">{children}</p> : null;
}

/** Shows a loading or error state, and renders its content only once data exists. */
export function Loader({ loading, error, children }) {
  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (loading) return <p className="muted">Loading…</p>;
  return children();
}
