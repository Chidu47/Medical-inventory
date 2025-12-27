/**
 * Public Layout
 *
 * Minimal layout for public pages (login)
 * Centers content with a clean, simple design
 */
const PublicLayout = ({ children }) => {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      {children}
    </div>
  );
};

export default PublicLayout;
