import { useState } from "react";
import {
  Layout,
  Menu,
  Avatar,
  Dropdown,
  Typography,
  Space,
  Button,
} from "antd";
import {
  DashboardOutlined,
  MedicineBoxOutlined,
  FileTextOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  logout,
  selectCurrentUser,
  selectCurrentRole,
} from "../store/slices/authSlice";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

/**
 * Protected Layout
 *
 * Main application layout with:
 * - Collapsible sidebar navigation
 * - Header with user info and logout
 * - Content area for page rendering
 * - Role-based menu visibility
 */
const ProtectedLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);
  const userRole = useSelector(selectCurrentRole);

  /**
   * Handle user logout
   * Clears auth state and redirects to login
   */
  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  /**
   * Sidebar menu items
   * Users menu is only visible to ADMIN role
   */
  const menuItems = [
    {
      key: "/",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "/inventory",
      icon: <MedicineBoxOutlined />,
      label: "Inventory",
    },
    {
      key: "/invoices",
      icon: <FileTextOutlined />,
      label: "Invoices",
    },
    // Only show Users menu to ADMIN
    ...(userRole === "ADMIN"
      ? [
          {
            key: "/users",
            icon: <UserOutlined />,
            label: "Users",
          },
        ]
      : []),
  ];

  /**
   * User dropdown menu
   */
  const userMenuItems = [
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{
          overflow: "auto",
          height: "100vh",
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        {/* Logo */}
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: collapsed ? 16 : 20,
            fontWeight: "bold",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          {collapsed ? "MMS" : "Medical MS"}
        </div>

        {/* Navigation Menu */}
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ marginTop: 8 }}
        />
      </Sider>

      {/* Main Layout */}
      <Layout
        style={{ marginLeft: collapsed ? 80 : 200, transition: "all 0.2s" }}
      >
        {/* Header */}
        <Header
          style={{
            padding: "0 24px",
            background: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 1px 4px rgba(0,21,41,.08)",
          }}
        >
          {/* Collapse Toggle */}
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16 }}
          />

          {/* User Info */}
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space style={{ cursor: "pointer" }}>
              <Avatar icon={<UserOutlined />} />
              <Space direction="vertical" size={0}>
                <Text strong>{currentUser?.name || "User"}</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {userRole || "USER"}
                </Text>
              </Space>
            </Space>
          </Dropdown>
        </Header>

        {/* Content Area */}
        <Content
          style={{
            margin: "24px 16px",
            padding: 24,
            minHeight: 280,
            background: "#fff",
            borderRadius: 8,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default ProtectedLayout;
