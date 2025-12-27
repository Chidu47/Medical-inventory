import { useState } from "react";
import {
  Table,
  Button,
  Typography,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  message,
} from "antd";
import { PlusOutlined, UserOutlined } from "@ant-design/icons";
import { useGetCurrentUserQuery, useCreateUserMutation } from "../api/usersApi";

const { Title } = Typography;

/**
 * Users Page (ADMIN Only)
 *
 * Features:
 * - Display current user info
 * - Create new users
 * - Role management
 */
const Users = () => {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [form] = Form.useForm();

  // RTK Query hooks
  const { data: currentUser, isLoading } = useGetCurrentUserQuery();
  const [createUser, { isLoading: creating }] = useCreateUserMutation();

  /**
   * Handle create user form submission
   */
  const handleCreateUser = async (values) => {
    try {
      await createUser(values).unwrap();

      message.success("User created successfully!");
      setCreateModalOpen(false);
      form.resetFields();
    } catch (error) {
      console.error("Failed to create user:", error);
      message.error(error?.data?.message || "Failed to create user");
    }
  };

  /**
   * Mock users table (since backend doesn't have getAllUsers endpoint)
   * In production, you would fetch all users from an endpoint
   */
  const users = currentUser ? [currentUser] : [];

  /**
   * Table columns
   */
  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role) => (
        <Tag color={role === "ADMIN" ? "red" : "blue"}>{role}</Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive) => (
        <Tag color={isActive ? "green" : "red"}>
          {isActive ? "Active" : "Inactive"}
        </Tag>
      ),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleDateString(),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Title level={2}>User Management</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalOpen(true)}
        >
          Create New User
        </Button>
      </div>

      {/* Users Table */}
      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={isLoading}
        pagination={false}
      />

      {/* Create User Modal */}
      <Modal
        title="Create New User"
        open={createModalOpen}
        onCancel={() => {
          setCreateModalOpen(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateUser}>
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: "Please enter name" }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Enter name" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Please enter valid email" },
            ]}
          >
            <Input placeholder="Enter email" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, message: "Please enter password" },
              { min: 6, message: "Password must be at least 6 characters" },
            ]}
          >
            <Input.Password placeholder="Enter password" />
          </Form.Item>

          <Form.Item
            label="Role"
            name="role"
            rules={[{ required: true, message: "Please select role" }]}
          >
            <Select placeholder="Select role">
              <Select.Option value="USER">User</Select.Option>
              <Select.Option value="ADMIN">Admin</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={creating} block>
              Create User
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Users;
