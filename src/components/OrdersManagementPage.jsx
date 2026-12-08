import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Input,
  Select,
  SelectItem,
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Pagination,
} from "@heroui/react";
import {
  Search,
  Filter,
  ShoppingCart,
  Eye,
  Calendar,
  User,
  Mail,
  Phone,
  MapPin,
  Package,
  DollarSign,
  Clock,
  ChevronDown,
  RefreshCw,
  Download,
} from "lucide-react";

import { api } from "../api/client";

const statusConfig = {
  pending: { color: "warning", label: "Pending" },
  confirmed: { color: "primary", label: "Confirmed" },
  shipped: { color: "secondary", label: "Shipped" },
  delivered: { color: "success", label: "Delivered" },
  cancelled: { color: "danger", label: "Cancelled" },
};

const OrdersManagementPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(new Set(["all"]));
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const { isOpen, onOpen, onClose } = useDisclosure();

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      // Adjust this endpoint to match your actual API
      const { data } = await api.get("/orders");
      setOrders(data.orders || data || []);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      alert("Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Filter and sort orders
  const filteredOrders = useMemo(() => {
    let result = [...orders];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (order) =>
          order.order_id.toLowerCase().includes(query) ||
          order.buyer_name.toLowerCase().includes(query) ||
          order.buyer_email?.toLowerCase().includes(query) ||
          order.buyer_phone?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (!statusFilter.has("all")) {
      result = result.filter((order) => statusFilter.has(order.status));
    }

    // Sort
    result.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];

      if (sortBy === "created_at" || sortBy === "updated_at") {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      } else if (sortBy === "total_amount") {
        aVal = parseFloat(aVal);
        bVal = parseFloat(bVal);
      }

      if (sortOrder === "asc") {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    return result;
  }, [orders, searchQuery, statusFilter, sortBy, sortOrder]);

  // Pagination
  const paginatedOrders = useMemo(() => {
    const itemsPerPage = 10;
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    setTotalPages(Math.ceil(filteredOrders.length / itemsPerPage));
    return filteredOrders.slice(start, end);
  }, [filteredOrders, page]);

  // Handle order detail view
  const handleViewOrder = useCallback(
    (order) => {
      setSelectedOrder(order);
      onOpen();
    },
    [onOpen]
  );

  // Handle status update
  const handleStatusUpdate = async (newStatus) => {
    if (!selectedOrder) return;

    try {
      setUpdatingStatus(true);
      // Adjust endpoint to match your API
      const { data } = await api.patch(`/orders/${selectedOrder.order_id}`, {
        status: newStatus,
      });

      // Update local state
      setOrders((prev) =>
        prev.map((order) =>
          order.order_id === selectedOrder.order_id
            ? {
                ...order,
                status: newStatus,
                updated_at: new Date().toISOString(),
              }
            : order
        )
      );

      setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      alert("Order status updated successfully!");
    } catch (err) {
      console.error("Failed to update status:", err);
      alert("Failed to update order status. Please try again.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Export orders (basic CSV)
  const handleExport = () => {
    const csvContent = [
      ["Order ID", "Buyer Name", "Email", "Phone", "Status", "Total", "Date"],
      ...filteredOrders.map((order) => [
        order.order_id,
        order.buyer_name,
        order.buyer_email || "",
        order.buyer_phone || "",
        order.status,
        `${order.total_amount} ${order.currency}`,
        new Date(order.created_at).toLocaleDateString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount, currency) => {
    return `${parseFloat(amount).toLocaleString()} ${currency}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-8 h-8 text-blue-500" />
            <h1 className="text-3xl font-bold text-white">Orders Management</h1>
          </div>
          <div className="flex gap-3">
            <Button
              color="primary"
              variant="bordered"
              startContent={<RefreshCw className="w-4 h-4" />}
              onClick={fetchOrders}
            >
              Refresh
            </Button>
            <Button
              color="primary"
              startContent={<Download className="w-4 h-4" />}
              onClick={handleExport}
            >
              Export CSV
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardBody className="flex flex-row items-center gap-4">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <ShoppingCart className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Total Orders</p>
                <p className="text-2xl font-bold text-white">{orders.length}</p>
              </div>
            </CardBody>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardBody className="flex flex-row items-center gap-4">
              <div className="p-3 bg-yellow-500/20 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-500" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Pending</p>
                <p className="text-2xl font-bold text-white">
                  {orders.filter((o) => o.status === "pending").length}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardBody className="flex flex-row items-center gap-4">
              <div className="p-3 bg-green-500/20 rounded-lg">
                <Package className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Delivered</p>
                <p className="text-2xl font-bold text-white">
                  {orders.filter((o) => o.status === "delivered").length}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardBody className="flex flex-row items-center gap-4">
              <div className="p-3 bg-purple-500/20 rounded-lg">
                <DollarSign className="w-6 h-6 text-purple-500" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Total Revenue</p>
                <p className="text-2xl font-bold text-white">
                  {orders
                    .reduce((sum, o) => sum + parseFloat(o.total_amount), 0)
                    .toLocaleString()}
                </p>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input
                placeholder="Search orders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                startContent={<Search className="w-4 h-4 text-gray-400" />}
                classNames={{
                  input: "bg-zinc-800",
                  inputWrapper: "bg-zinc-800 border-zinc-700",
                }}
              />

              <Select
                label="Status"
                selectedKeys={statusFilter}
                onSelectionChange={setStatusFilter}
                selectionMode="multiple"
                startContent={<Filter className="w-4 h-4 text-gray-400" />}
                classNames={{
                  trigger: "bg-zinc-800 border-zinc-700",
                }}
              >
                <SelectItem key="all">All Statuses</SelectItem>
                <SelectItem key="pending">Pending</SelectItem>
                <SelectItem key="confirmed">Confirmed</SelectItem>
                <SelectItem key="shipped">Shipped</SelectItem>
                <SelectItem key="delivered">Delivered</SelectItem>
                <SelectItem key="cancelled">Cancelled</SelectItem>
              </Select>

              <Select
                label="Sort By"
                selectedKeys={new Set([sortBy])}
                onSelectionChange={(keys) => setSortBy(Array.from(keys)[0])}
                classNames={{
                  trigger: "bg-zinc-800 border-zinc-700",
                }}
              >
                <SelectItem key="created_at">Date Created</SelectItem>
                <SelectItem key="updated_at">Date Updated</SelectItem>
                <SelectItem key="total_amount">Total Amount</SelectItem>
                <SelectItem key="buyer_name">Buyer Name</SelectItem>
              </Select>

              <Select
                label="Order"
                selectedKeys={new Set([sortOrder])}
                onSelectionChange={(keys) => setSortOrder(Array.from(keys)[0])}
                classNames={{
                  trigger: "bg-zinc-800 border-zinc-700",
                }}
              >
                <SelectItem key="desc">Descending</SelectItem>
                <SelectItem key="asc">Ascending</SelectItem>
              </Select>
            </div>
          </CardBody>
        </Card>

        {/* Orders Table */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardBody className="p-0">
            <Table
              aria-label="Orders table"
              classNames={{
                wrapper: "bg-zinc-900",
                th: "bg-zinc-800 text-gray-300",
                td: "text-gray-200",
              }}
            >
              <TableHeader>
                <TableColumn>ORDER ID</TableColumn>
                <TableColumn>BUYER</TableColumn>
                <TableColumn>CONTACT</TableColumn>
                <TableColumn>AMOUNT</TableColumn>
                <TableColumn>STATUS</TableColumn>
                <TableColumn>DATE</TableColumn>
                <TableColumn>ACTIONS</TableColumn>
              </TableHeader>
              <TableBody emptyContent="No orders found">
                {paginatedOrders.map((order) => (
                  <TableRow key={order.order_id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span className="font-mono text-sm">
                          {order.order_id.slice(0, 8)}...
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span>{order.buyer_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-sm">
                        {order.buyer_email && (
                          <div className="flex items-center gap-1 text-gray-400">
                            <Mail className="w-3 h-3" />
                            <span className="truncate max-w-[150px]">
                              {order.buyer_email}
                            </span>
                          </div>
                        )}
                        {order.buyer_phone && (
                          <div className="flex items-center gap-1 text-gray-400">
                            <Phone className="w-3 h-3" />
                            <span>{order.buyer_phone}</span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 font-semibold">
                        <DollarSign className="w-4 h-4 text-green-500" />
                        {formatCurrency(order.total_amount, order.currency)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Chip
                        color={statusConfig[order.status]?.color || "default"}
                        size="sm"
                        variant="flat"
                      >
                        {statusConfig[order.status]?.label || order.status}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-gray-400">
                        <Calendar className="w-3 h-3" />
                        {formatDate(order.created_at)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        color="primary"
                        variant="flat"
                        startContent={<Eye className="w-4 h-4" />}
                        onClick={() => handleViewOrder(order)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center py-4 border-t border-zinc-800">
                <Pagination
                  total={totalPages}
                  page={page}
                  onChange={setPage}
                  color="primary"
                  showControls
                />
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Order Detail Modal */}
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size="3xl"
        scrollBehavior="inside"
        classNames={{
          base: "bg-zinc-900 border border-zinc-800",
          header: "border-b border-zinc-800",
          body: "py-6",
          footer: "border-t border-zinc-800",
        }}
      >
        <ModalContent>
          {selectedOrder && (
            <>
              <ModalHeader>
                <div className="flex items-center justify-between w-full pr-6">
                  <div className="flex items-center gap-3">
                    <Package className="w-6 h-6 text-blue-500" />
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        Order Details
                      </h3>
                      <p className="text-sm text-gray-400 font-mono">
                        {selectedOrder.order_id}
                      </p>
                    </div>
                  </div>
                  <Chip
                    color={
                      statusConfig[selectedOrder.status]?.color || "default"
                    }
                    size="lg"
                    variant="flat"
                  >
                    {statusConfig[selectedOrder.status]?.label ||
                      selectedOrder.status}
                  </Chip>
                </div>
              </ModalHeader>

              <ModalBody>
                <div className="space-y-6">
                  {/* Buyer Information */}
                  <Card className="bg-zinc-800 border-zinc-700">
                    <CardHeader>
                      <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                        <User className="w-5 h-5 text-blue-500" />
                        Buyer Information
                      </h4>
                    </CardHeader>
                    <CardBody className="space-y-3">
                      <div className="flex items-start gap-3">
                        <User className="w-4 h-4 text-gray-400 mt-1" />
                        <div>
                          <p className="text-sm text-gray-400">Name</p>
                          <p className="text-white font-medium">
                            {selectedOrder.buyer_name}
                          </p>
                        </div>
                      </div>

                      {selectedOrder.buyer_email && (
                        <div className="flex items-start gap-3">
                          <Mail className="w-4 h-4 text-gray-400 mt-1" />
                          <div>
                            <p className="text-sm text-gray-400">Email</p>
                            <p className="text-white">
                              {selectedOrder.buyer_email}
                            </p>
                          </div>
                        </div>
                      )}

                      {selectedOrder.buyer_phone && (
                        <div className="flex items-start gap-3">
                          <Phone className="w-4 h-4 text-gray-400 mt-1" />
                          <div>
                            <p className="text-sm text-gray-400">Phone</p>
                            <p className="text-white">
                              {selectedOrder.buyer_phone}
                            </p>
                          </div>
                        </div>
                      )}

                      {selectedOrder.buyer_address && (
                        <div className="flex items-start gap-3">
                          <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                          <div>
                            <p className="text-sm text-gray-400">Address</p>
                            <p className="text-white">
                              {selectedOrder.buyer_address}
                            </p>
                          </div>
                        </div>
                      )}
                    </CardBody>
                  </Card>

                  {/* Order Items */}
                  <Card className="bg-zinc-800 border-zinc-700">
                    <CardHeader>
                      <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Package className="w-5 h-5 text-purple-500" />
                        Order Items
                      </h4>
                    </CardHeader>
                    <CardBody>
                      {selectedOrder?.items?.map((item) => (
                        <div
                          key={item.order_item_id}
                          className="border-b border-zinc-800 py-3 flex gap-3"
                        >
                          {/* Thumbnail */}
                          {item.product?.thumbnail_url && (
                            <img
                              src={item.product.thumbnail_url}
                              alt={item.product.title}
                              className="w-16 h-16 rounded object-cover"
                            />
                          )}

                          <div className="flex-1">
                            <div className="flex justify-between">
                              <h4 className="font-medium text-white">
                                {item.product?.title ||
                                  "Artwork " + item.target_id}
                              </h4>
                              <span className="text-sm text-gray-400">
                                {item.quantity} × {item.price}{" "}
                                {selectedOrder.currency}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              Source:{" "}
                              {item.source
                                ? item.source.source_type === "website"
                                  ? `Website – ${item.source.label}`
                                  : `Exhibition – ${item.source.label}`
                                : "Unknown"}
                            </p>
                            {item.source?.url && (
                              <a
                                href={item.source.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-blue-400 hover:underline"
                              >
                                Open source page
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </CardBody>
                  </Card>

                  {/* Order Summary */}
                  <Card className="bg-zinc-800 border-zinc-700">
                    <CardBody className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Total Amount</span>
                        <span className="text-2xl font-bold text-white">
                          {formatCurrency(
                            selectedOrder.total_amount,
                            selectedOrder.currency
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400">Created</span>
                        <span className="text-white">
                          {formatDate(selectedOrder.created_at)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400">Last Updated</span>
                        <span className="text-white">
                          {formatDate(selectedOrder.updated_at)}
                        </span>
                      </div>
                    </CardBody>
                  </Card>
                </div>
              </ModalBody>

              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  Close
                </Button>
                <Dropdown>
                  <DropdownTrigger>
                    <Button
                      color="primary"
                      endContent={<ChevronDown className="w-4 h-4" />}
                      isLoading={updatingStatus}
                    >
                      Update Status
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label="Update order status"
                    onAction={(key) => handleStatusUpdate(key)}
                  >
                    <DropdownItem key="pending">Pending</DropdownItem>
                    <DropdownItem key="confirmed">Confirmed</DropdownItem>
                    <DropdownItem key="shipped">Shipped</DropdownItem>
                    <DropdownItem key="delivered">Delivered</DropdownItem>
                    <DropdownItem key="cancelled" className="text-danger">
                      Cancelled
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default OrdersManagementPage;
