import { useState } from "react";
import {
  Table,
  Button,
  Typography,
  Space,
  Tag,
  Modal,
  Form,
  InputNumber,
  message,
  Drawer,
} from "antd";
import { PlusOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useGetMedicinesQuery, useAddStockMutation } from "../api/inventoryApi";

const { Title, Text } = Typography;

/**
 * Inventory Page
 *
 * Features:
 * - Display all medicines in a table
 * - Show stock levels with color coding
 * - Add stock modal with box/strip/tablet inputs
 * - Navigate to add new medicine
 *
 * Stock is converted: boxes → strips → tablets before sending to API
 */
const Inventory = () => {
  const navigate = useNavigate();
  const [addStockModal, setAddStockModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [form] = Form.useForm();

  // RTK Query hooks
  const { data: medicines, isLoading } = useGetMedicinesQuery();
  const [addStock, { isLoading: addingStock }] = useAddStockMutation();

  /**
   * Open add stock modal for a medicine
   */
  const handleAddStock = (medicine) => {
    setSelectedMedicine(medicine);
    setAddStockModal(true);
    form.resetFields();
  };

  /**
   * Submit stock addition
   * Converts boxes and strips to tablets before API call
   */
  const handleStockSubmit = async (values) => {
    try {
      await addStock({
        medicineId: selectedMedicine.id,
        boxes: values.boxes || 0,
        strips: values.strips || 0,
        tablets: values.tablets || 0,
      }).unwrap();

      message.success("Stock added successfully!");
      setAddStockModal(false);
      form.resetFields();
    } catch (error) {
      console.error("Failed to add stock:", error);
      message.error(error?.data?.message || "Failed to add stock");
    }
  };

  /**
   * Calculate total tablets from box/strip/tablet input
   * For display purposes only
   */
  const calculateTotalTablets = () => {
    const boxes = form.getFieldValue("boxes") || 0;
    const strips = form.getFieldValue("strips") || 0;
    const tablets = form.getFieldValue("tablets") || 0;

    if (!selectedMedicine) return 0;

    const tabletsFromBoxes =
      boxes * selectedMedicine.stripsPerBox * selectedMedicine.tabletsPerStrip;
    const tabletsFromStrips = strips * selectedMedicine.tabletsPerStrip;

    return tabletsFromBoxes + tabletsFromStrips + tablets;
  };

  /**
   * Table columns configuration
   */
  const columns = [
    {
      title: "Medicine Name",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: "Manufacturer",
      dataIndex: "manufacturer",
      key: "manufacturer",
    },
    {
      title: "Batch Number",
      dataIndex: "batchNumber",
      key: "batchNumber",
    },
    {
      title: "Expiry Date",
      dataIndex: "expiryDate",
      key: "expiryDate",
      render: (date) => new Date(date)?.toLocaleDateString(),
      sorter: (a, b) => new Date(a.expiryDate) - new Date(b.expiryDate),
    },
    {
      title: "Price (₹)",
      dataIndex: "pricePerTablet",
      key: "pricePerTablet",
      render: (price) => `₹${+price}`,
      // sorter: (a, b) => a.price - b.price,
    },
    {
      title: "Stock (Tablets)",
      dataIndex: "totalTablets",
      key: "totalTablets",
      render: (stock) => {
        let color = "green";
        if (stock < 50) color = "red";
        else if (stock < 100) color = "orange";

        return <Tag color={color}>{stock}</Tag>;
      },
      sorter: (a, b) => a.totalTablets - b.totalTablets,
    },
    {
      title: "Configuration",
      key: "config",
      render: (_, record) => (
        <Text type="secondary" style={{ fontSize: 12 }}>
          {record.tabletsPerStrip} tabs/strip, {record.stripsPerBox} strips/box
        </Text>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Button
          type="link"
          icon={<PlusCircleOutlined />}
          onClick={() => handleAddStock(record)}
        >
          Add Stock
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
        <Title level={2}>Inventory Management</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate("/inventory/add")}
        >
          Add New Medicine
        </Button>
      </div>

      {/* Medicines Table */}
      <Table
        columns={columns}
        dataSource={medicines}
        rowKey="id"
        loading={isLoading}
        pagination={{ pageSize: 10 }}
      />

      {/* Add Stock Modal */}
      <Modal
        title={`Add Stock - ${selectedMedicine?.name}`}
        open={addStockModal}
        onCancel={() => setAddStockModal(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleStockSubmit}>
          <Form.Item label="Boxes" name="boxes" initialValue={0}>
            <InputNumber
              min={0}
              style={{ width: "100%" }}
              placeholder="Number of boxes"
            />
          </Form.Item>

          <Form.Item label="Strips" name="strips" initialValue={0}>
            <InputNumber
              min={0}
              style={{ width: "100%" }}
              placeholder="Number of strips"
            />
          </Form.Item>

          <Form.Item label="Tablets" name="tablets" initialValue={0}>
            <InputNumber
              min={0}
              style={{ width: "100%" }}
              placeholder="Number of tablets"
            />
          </Form.Item>

          {/* Display calculated total */}
          <div
            style={{
              marginBottom: 16,
              padding: 12,
              background: "#f0f2f5",
              borderRadius: 4,
            }}
          >
            <Text strong>Total Tablets to Add: </Text>
            <Text type="success" style={{ fontSize: 16 }}>
              {calculateTotalTablets()}
            </Text>
          </div>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={addingStock}>
                Add Stock
              </Button>
              <Button onClick={() => setAddStockModal(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Inventory;
