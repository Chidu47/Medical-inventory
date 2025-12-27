import { Row, Col, Card, Statistic, Typography, Spin, Alert } from "antd";
import {
  MedicineBoxOutlined,
  FileTextOutlined,
  DollarOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { useGetMedicinesQuery } from "../api/inventoryApi";
import { useGetInvoicesQuery } from "../api/invoiceApi";

const { Title } = Typography;

/**
 * Dashboard Page
 *
 * Displays key metrics:
 * - Total medicines in inventory
 * - Total invoices created
 * - Low stock warnings
 * - Revenue statistics
 *
 * Uses RTK Query to fetch data with automatic caching
 */
const Dashboard = () => {
  // Fetch data using RTK Query hooks
  const {
    data: medicines,
    isLoading: medicinesLoading,
    error: medicinesError,
  } = useGetMedicinesQuery();
  const {
    data: invoices,
    isLoading: invoicesLoading,
    error: invoicesError,
  } = useGetInvoicesQuery();

  // Calculate statistics
  const totalMedicines = medicines?.length || 0;
  const totalInvoices = invoices?.length || 0;

  // Calculate low stock items (less than 100 tablets)
  const lowStockCount =
    medicines?.filter((med) => med.totalTablets < 100).length || 0;

  // Calculate total revenue from invoices
  const totalRevenue =
    invoices?.reduce((sum, invoice) => sum + (invoice.totalAmount || 0), 0) ||
    0;

  // Loading state
  if (medicinesLoading || invoicesLoading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <Spin size="large" />
      </div>
    );
  }

  // Error state
  if (medicinesError || invoicesError) {
    return (
      <Alert
        message="Error Loading Dashboard"
        description="Failed to load dashboard data. Please try again."
        type="error"
        showIcon
      />
    );
  }

  return (
    <div>
      <Title level={2}>Dashboard</Title>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        {/* Total Medicines */}
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Medicines"
              value={totalMedicines}
              prefix={<MedicineBoxOutlined />}
              valueStyle={{ color: "#3f8600" }}
            />
          </Card>
        </Col>

        {/* Total Invoices */}
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Invoices"
              value={totalInvoices}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>

        {/* Low Stock Alert */}
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Low Stock Items"
              value={lowStockCount}
              prefix={<WarningOutlined />}
              valueStyle={{ color: lowStockCount > 0 ? "#cf1322" : "#3f8600" }}
            />
          </Card>
        </Col>

        {/* Total Revenue */}
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Revenue"
              value={totalRevenue}
              prefix={<DollarOutlined />}
              precision={2}
              valueStyle={{ color: "#722ed1" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Low Stock Warning */}
      {lowStockCount > 0 && (
        <Alert
          message="Low Stock Warning"
          description={`${lowStockCount} medicine(s) have low stock (less than 100 tablets). Please restock soon.`}
          type="warning"
          showIcon
          style={{ marginTop: 24 }}
        />
      )}
    </div>
  );
};

export default Dashboard;
