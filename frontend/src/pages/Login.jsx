import { Card, Form, Input, Button, Typography, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useLoginMutation } from "../api/authApi";
import { setCredentials } from "../store/slices/authSlice";

const { Title, Text } = Typography;

/**
 * Login Page
 *
 * Features:
 * - Email and password authentication
 * - RTK Query mutation for login
 * - Auto-redirect on success
 * - Error handling with user feedback
 */
const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  /**
   * Handle login form submission
   *
   * On success:
   * 1. Store token and user in Redux
   * 2. Token is auto-saved to localStorage by authSlice
   * 3. Redirect to dashboard
   */
  const handleLogin = async (values) => {
    try {
      const result = await login(values).unwrap();

      // Store credentials in Redux (and localStorage)
      dispatch(
        setCredentials({
          token: result.token,
          user: result.user,
        })
      );

      message.success("Login successful!");
      navigate("/");
    } catch (error) {
      console.error("Login failed:", error);
      message.error(
        error?.data?.message || "Login failed. Please check your credentials."
      );
    }
  };

  return (
    <Card
      style={{
        width: 400,
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 8 }}>
          Medical Management System
        </Title>
        <Text type="secondary">Sign in to your account</Text>
      </div>

      {/* Login Form */}
      <Form
        name="login"
        onFinish={handleLogin}
        autoComplete="off"
        layout="vertical"
      >
        <Form.Item
          name="email"
          rules={[
            { required: true, message: "Please enter your email" },
            { type: "email", message: "Please enter a valid email" },
          ]}
        >
          <Input prefix={<UserOutlined />} placeholder="Email" size="large" />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[{ required: true, message: "Please enter your password" }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Password"
            size="large"
          />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={isLoading}
          >
            Sign In
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default Login;
