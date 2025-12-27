import { Provider } from "react-redux";
import { ConfigProvider } from "antd";
import { store } from "./store";
import AppRoutes from "./routes";

/**
 * Main App Component
 *
 * Wraps the application with:
 * - Redux Provider for state management
 * - Ant Design ConfigProvider for theming
 * - React Router for navigation
 */
function App() {
  return (
    <Provider store={store}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: "#1890ff",
            borderRadius: 6,
          },
        }}
      >
        <AppRoutes />
      </ConfigProvider>
    </Provider>
  );
}

export default App;
