import { useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  message,
  Table,
  Select,
  InputNumber,
  Space,
} from "antd";
import { MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useGetMedicinesQuery } from "../api/inventoryApi";
import { useCreateInvoiceMutation } from "../api/invoiceApi";

const { Title, Text } = Typography;

/**
 * Create Invoice Page
 *
 * Features:
 * - Customer information form
 * - Dynamic medicine item selection
 * - Real-time total calculation
 * - Stock validation
 */
const CreateInvoice = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [items, setItems] = useState([]);

  // RTK Query hooks
  const { data: medicines, isLoading: medicinesLoading } =
    useGetMedicinesQuery();
  const [createInvoice, { isLoading: creating }] = useCreateInvoiceMutation();

  /**
   * Add new item row
   */
  const handleAddItem = () => {
    setItems([...items, { id: Date.now(), medicineId: null, quantity: 1 }]);
  };

  /**
   * Remove item row
   */
  const handleRemoveItem = (id) => {
    setItems(items.filter((item) => item.id !== id));
  };

  /**
   * Update item
   */
  const handleItemChange = (id, field, value) => {
    setItems(
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  /**
   * Calculate total amount
   */
  const calculateTotal = () => {
    return items.reduce((total, item) => {
      const medicine = medicines?.find((m) => m.id === item.medicineId);
      if (medicine && item.quantity) {
        return +total + +medicine.pricePerTablet * item.quantity;
      }
      return total;
    }, 0);
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (values) => {
    // Validate items
    if (items.length === 0) {
      message.error("Please add at least one item");
      return;
    }

    const invalidItems = items.filter(
      (item) => !item.medicineId || !item.quantity
    );
    if (invalidItems.length > 0) {
      message.error("Please fill all item details");
      return;
    }

    try {
      const invoiceData = {
        customerName: values.customerName,
        customerPhone: values.customerPhone,
        items: items.map((item) => ({
          medicineId: item.medicineId,
          quantity: item.quantity,
        })),
      };

      await createInvoice(invoiceData).unwrap();

      message.success("Invoice created successfully!");
      navigate("/invoices");
    } catch (error) {
      console.error("Failed to create invoice:", error);
      message.error(error?.data?.message || "Failed to create invoice");
    }
  };

  /**
   * Item table columns
   */
  const itemColumns = [
    {
      title: "Medicine",
      key: "medicine",
      width: "40%",
      render: (_, record) => (
        <Select
          style={{ width: "100%" }}
          placeholder="Select medicine"
          value={record.medicineId}
          onChange={(value) => handleItemChange(record.id, "medicineId", value)}
          loading={medicinesLoading}
          showSearch
          filterOption={(input, option) =>
            option.label.toLowerCase().includes(input.toLowerCase())
          }
          options={medicines?.map((med) => ({
            value: med.id,
            label: `${med.name} (Stock: ${med.totalTablets})`,
          }))}
        />
      ),
    },
    {
      title: "Quantity (Tablets)",
      key: "quantity",
      width: "25%",
      render: (_, record) => (
        <InputNumber
          min={1}
          value={record.quantity}
          onChange={(value) => handleItemChange(record.id, "quantity", value)}
          style={{ width: "100%" }}
        />
      ),
    },
    {
      title: "Price",
      key: "price",
      width: "20%",
      render: (_, record) => {
        const medicine = medicines?.find((m) => m.id === record.medicineId);
        return medicine ? `₹${medicine?.pricePerTablet}` : "-";
      },
    },
    {
      title: "Subtotal",
      key: "subtotal",
      width: "20%",
      render: (_, record) => {
        const medicine = medicines?.find((m) => m.id === record.medicineId);
        if (medicine && record.quantity) {
          return `₹${(medicine.pricePerTablet * record.quantity).toFixed(2)}`;
        }
        return "-";
      },
    },
    {
      title: "",
      key: "action",
      width: "5%",
      render: (_, record) => (
        <Button
          type="text"
          danger
          icon={<MinusCircleOutlined />}
          onClick={() => handleRemoveItem(record.id)}
        />
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>Create Invoice</Title>

      <Card style={{ marginTop: 24 }}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {/* Customer Information */}
          <Title level={4}>Customer Information</Title>

          <Form.Item
            label="Customer Name"
            name="customerName"
            rules={[{ required: true, message: "Please enter customer name" }]}
          >
            <Input placeholder="Enter customer name" />
          </Form.Item>

          <Form.Item
            label="Customer Phone"
            name="customerPhone"
            rules={[
              { required: true, message: "Please enter customer phone" },
              {
                pattern: /^[0-9]{10}$/,
                message: "Please enter valid 10-digit phone number",
              },
            ]}
          >
            <Input placeholder="Enter 10-digit phone number" maxLength={10} />
          </Form.Item>

          {/* Items Section */}
          <div style={{ marginTop: 32 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <Title level={4} style={{ margin: 0 }}>
                Items
              </Title>
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={handleAddItem}
              >
                Add Item
              </Button>
            </div>

            <Table
              columns={itemColumns}
              dataSource={items}
              rowKey="id"
              pagination={false}
              locale={{
                emptyText: 'No items added. Click "Add Item" to start.',
              }}
            />
          </div>

          {/* Total */}
          {items.length > 0 && (
            <div
              style={{
                marginTop: 24,
                padding: 16,
                background: "#f0f2f5",
                borderRadius: 4,
                textAlign: "right",
              }}
            >
              <Text strong style={{ fontSize: 18 }}>
                Total Amount:
              </Text>
              <Text
                strong
                style={{ fontSize: 24, color: "#1890ff", marginLeft: 16 }}
              >
                ₹{calculateTotal().toFixed(2)}
              </Text>
            </div>
          )}

          {/* Action Buttons */}
          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={creating}>
                Create Invoice
              </Button>
              <Button onClick={() => navigate("/invoices")}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default CreateInvoice;
