import { useState } from "react";
import {
  Table,
  Button,
  Typography,
  Tag,
  Drawer,
  Descriptions,
  List,
} from "antd";
import { PlusOutlined, EyeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useGetInvoicesQuery, useGetInvoiceByIdQuery } from "../api/invoiceApi";

const { Title, Text } = Typography;

/**
 * Invoices Page
 *
 * Features:
 * - Display all invoices in a table
 * - View invoice details in a drawer
 * - Navigate to create new invoice
 */
const Invoices = () => {
  const navigate = useNavigate();
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // RTK Query hooks
  const { data: invoices, isLoading } = useGetInvoicesQuery();
  const { data: invoiceDetails, isLoading: detailsLoading } =
    useGetInvoiceByIdQuery(selectedInvoiceId, { skip: !selectedInvoiceId });

  /**
   * Open invoice details drawer
   */
  const handleViewInvoice = (invoiceId) => {
    setSelectedInvoiceId(invoiceId);
    setDrawerOpen(true);
  };

  /**
   * Close drawer
   */
  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedInvoiceId(null);
  };

  /**
   * Table columns configuration
   */
  const columns = [
    {
      title: "Invoice #",
      dataIndex: "invoiceNumber",
      key: "invoiceNumber",
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
    },
    {
      title: "Customer Phone",
      dataIndex: "customerPhone",
      key: "customerPhone",
    },
    {
      title: "Total Amount (₹)",
      dataIndex: "totalAmount",
      key: "totalAmount",
      render: (amount) => `₹${+amount}`,
      sorter: (a, b) => a.totalAmount - b.totalAmount,
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleString(),
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    },
    {
      title: "Created By",
      dataIndex: ["user", "name"],
      key: "user",
      render: (name) => <Tag color="blue">{name}</Tag>,
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewInvoice(record.id)}
        >
          View Details
        </Button>
      ),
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
        <Title level={2}>Invoices</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate("/invoices/create")}
        >
          Create Invoice
        </Button>
      </div>

      {/* Invoices Table */}
      <Table
        columns={columns}
        dataSource={invoices}
        rowKey="id"
        loading={isLoading}
        pagination={{ pageSize: 10 }}
      />

      {/* Invoice Details Drawer */}
      <Drawer
        title="Invoice Details"
        placement="right"
        width={600}
        onClose={handleCloseDrawer}
        open={drawerOpen}
        loading={detailsLoading}
      >
        {invoiceDetails && (
          <div>
            {/* Invoice Information */}
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Invoice Number">
                <Text strong>{invoiceDetails.invoiceNumber}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Customer Name">
                {invoiceDetails.customerName}
              </Descriptions.Item>
              <Descriptions.Item label="Customer Phone">
                {invoiceDetails.customerPhone}
              </Descriptions.Item>
              <Descriptions.Item label="Date">
                {new Date(invoiceDetails.createdAt).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="Created By">
                {invoiceDetails.user?.name}
              </Descriptions.Item>
              <Descriptions.Item label="Total Amount">
                <Text strong style={{ fontSize: 16, color: "#1890ff" }}>
                  ₹{+invoiceDetails.totalAmount}
                </Text>
              </Descriptions.Item>
            </Descriptions>

            {/* Invoice Items */}
            <Title level={5} style={{ marginTop: 24, marginBottom: 16 }}>
              Items
            </Title>
            <List
              bordered
              dataSource={invoiceDetails.items}
              renderItem={(item) => (
                <List.Item>
                  <div style={{ width: "100%" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 8,
                      }}
                    >
                      <Text strong>{item.medicine?.name}</Text>
                      <Text>₹{item.subtotal.toFixed(2)}</Text>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text type="secondary">
                        Quantity: {item.quantity} tablets
                      </Text>
                      <Text type="secondary">
                        Price: ₹{item.price.toFixed(2)}/tablet
                      </Text>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default Invoices;
