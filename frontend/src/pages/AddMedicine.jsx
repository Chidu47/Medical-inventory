import {
  Card,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Button,
  Typography,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { useCreateMedicineMutation } from "../api/inventoryApi";

const { Title } = Typography;

/**
 * Add Medicine Page
 *
 * Form to add a new medicine to inventory
 *
 * Fields:
 * - Name, Manufacturer, Batch Number
 * - Expiry Date
 * - Price per tablet
 * - Tablets per strip, Strips per box
 */
const AddMedicine = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [createMedicine, { isLoading }] = useCreateMedicineMutation();

  /**
   * Handle form submission
   * Creates new medicine and navigates back to inventory
   */
  const handleSubmit = async (values) => {
    try {
      // Format the data for API
      const medicineData = {
        name: values.name,
        manufacturer: values.manufacturer,
        batchNumber: values.batchNumber,
        expiryDate: values.expiryDate.format("YYYY-MM-DD"),
        price: values.price,
        tabletsPerStrip: values.tabletsPerStrip,
        stripsPerBox: values.stripsPerBox,
      };

      await createMedicine(medicineData).unwrap();

      message.success("Medicine added successfully!");
      navigate("/inventory");
    } catch (error) {
      console.error("Failed to create medicine:", error);
      message.error(error?.data?.message || "Failed to add medicine");
    }
  };

  return (
    <div>
      <Title level={2}>Add New Medicine</Title>

      <Card style={{ maxWidth: 600, marginTop: 24 }}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {/* Medicine Name */}
          <Form.Item
            label="Medicine Name"
            name="name"
            rules={[{ required: true, message: "Please enter medicine name" }]}
          >
            <Input placeholder="e.g., Paracetamol" />
          </Form.Item>

          {/* Manufacturer */}
          <Form.Item
            label="Manufacturer"
            name="manufacturer"
            rules={[
              { required: true, message: "Please enter manufacturer name" },
            ]}
          >
            <Input placeholder="e.g., Sun Pharma" />
          </Form.Item>

          {/* Batch Number */}
          <Form.Item
            label="Batch Number"
            name="batchNumber"
            rules={[{ required: true, message: "Please enter batch number" }]}
          >
            <Input placeholder="e.g., BATCH001" />
          </Form.Item>

          {/* Expiry Date */}
          <Form.Item
            label="Expiry Date"
            name="expiryDate"
            rules={[{ required: true, message: "Please select expiry date" }]}
          >
            <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
          </Form.Item>

          {/* Price */}
          <Form.Item
            label="Price per Tablet (₹)"
            name="price"
            rules={[
              { required: true, message: "Please enter price" },
              { type: "number", min: 0, message: "Price must be positive" },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              placeholder="e.g., 5.50"
              precision={2}
              min={0}
            />
          </Form.Item>

          {/* Tablets per Strip */}
          <Form.Item
            label="Tablets per Strip"
            name="tabletsPerStrip"
            rules={[
              { required: true, message: "Please enter tablets per strip" },
              { type: "number", min: 1, message: "Must be at least 1" },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              placeholder="e.g., 10"
              min={1}
            />
          </Form.Item>

          {/* Strips per Box */}
          <Form.Item
            label="Strips per Box"
            name="stripsPerBox"
            rules={[
              { required: true, message: "Please enter strips per box" },
              { type: "number", min: 1, message: "Must be at least 1" },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              placeholder="e.g., 10"
              min={1}
            />
          </Form.Item>

          {/* Action Buttons */}
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              style={{ marginRight: 8 }}
            >
              Add Medicine
            </Button>
            <Button onClick={() => navigate("/inventory")}>Cancel</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default AddMedicine;
