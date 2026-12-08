import {
  Card,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Image,
  CardBody,
  CardFooter,
  Spinner,
  useDisclosure,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Tabs,
  Tab,
  Select,
  SelectItem,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import ArtCard from "./ArtCard";
import { artworkData } from "./artworkData";

const metricsData = [
  {
    title: "Total View Count",
    value: 11800,
    change: 2,
    icon: "solar:eye-bold",
    color: "primary",
    chartData: [
      { name: "Mon", value: 1600 },
      { name: "Tue", value: 1500 },
      { name: "Wed", value: 1700 },
      { name: "Thu", value: 1800 },
      { name: "Fri", value: 2000 },
      { name: "Sat", value: 1600 },
      { name: "Sun", value: 1600 },
    ],
  },
  {
    title: "Likes",
    value: 7600,
    change: 9,
    icon: "solar:heart-bold",
    color: "danger",
    chartData: [
      { name: "Mon", value: 1000 },
      { name: "Tue", value: 1100 },
      { name: "Wed", value: 950 },
      { name: "Thu", value: 1200 },
      { name: "Fri", value: 1400 },
      { name: "Sat", value: 1050 },
      { name: "Sun", value: 900 },
    ],
  },
  {
    title: "Avg. Watch Time",
    value: "7.5m",
    change: -3,
    icon: "solar:clock-circle-bold",
    color: "warning",
    chartData: [
      { name: "Mon", value: 6.2 },
      { name: "Tue", value: 7.8 },
      { name: "Wed", value: 8.1 },
      { name: "Thu", value: 7.6 },
      { name: "Fri", value: 8.3 },
      { name: "Sat", value: 7.0 },
      { name: "Sun", value: 7.1 },
    ],
  },
  {
    title: "Total Revenue",
    value: "$45,200",
    change: 12,
    icon: "solar:dollar-bold",
    color: "success",
    chartData: [
      { name: "Mon", value: 6000 },
      { name: "Tue", value: 5200 },
      { name: "Wed", value: 7000 },
      { name: "Thu", value: 6400 },
      { name: "Fri", value: 8000 },
      { name: "Sat", value: 7200 },
      { name: "Sun", value: 5400 },
    ],
  },
  {
    title: "New Orders",
    value: 320,
    change: 5,
    icon: "solar:cart-large-bold",
    color: "secondary",
    chartData: [
      { name: "Mon", value: 40 },
      { name: "Tue", value: 38 },
      { name: "Wed", value: 52 },
      { name: "Thu", value: 47 },
      { name: "Fri", value: 60 },
      { name: "Sat", value: 55 },
      { name: "Sun", value: 38 },
    ],
  },
];

const weeklyRevenueData = [
  { name: "Week 1", revenue: 32000, orders: 245 },
  { name: "Week 2", revenue: 38000, orders: 280 },
  { name: "Week 3", revenue: 35000, orders: 265 },
  { name: "Week 4", revenue: 45200, orders: 320 },
];

const topCategoriesData = [
  { name: "Abstract Art", value: 35, color: "#0ea5e9" },
  { name: "Portraits", value: 25, color: "#8b5cf6" },
  { name: "Landscapes", value: 20, color: "#ec4899" },
  { name: "Digital Art", value: 12, color: "#f59e0b" },
  { name: "Others", value: 8, color: "#6b7280" },
];

const engagementTrendData = [
  { month: "Jan", views: 8500, likes: 5200 },
  { month: "Feb", views: 9200, likes: 5800 },
  { month: "Mar", views: 10100, likes: 6400 },
  { month: "Apr", views: 10800, likes: 6900 },
  { month: "May", views: 11200, likes: 7200 },
  { month: "Jun", views: 11800, likes: 7600 },
];

// Custom Metric Card Component with Mini Chart
function CustomMetricCard({ title, value, change, icon, color, chartData }) {
  const isPositive = change > 0;
  const isNeutral = change === 0;

  const colorClasses = {
    primary: {
      bg: "bg-primary-50 dark:bg-primary-900/20",
      text: "text-primary",
      chart: "#0ea5e9",
    },
    danger: {
      bg: "bg-danger-50 dark:bg-danger-900/20",
      text: "text-danger",
      chart: "#f43f5e",
    },
    warning: {
      bg: "bg-warning-50 dark:bg-warning-900/20",
      text: "text-warning",
      chart: "#f59e0b",
    },
    success: {
      bg: "bg-success-50 dark:bg-success-900/20",
      text: "text-success",
      chart: "#22c55e",
    },
    secondary: {
      bg: "bg-secondary-50 dark:bg-secondary-900/20",
      text: "text-secondary",
      chart: "#a855f7",
    },
  };

  return (
    <Card className="shadow-md hover:shadow-xl transition-all duration-300 border-none">
      <CardBody className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className={`p-3 rounded-xl ${colorClasses[color].bg}`}>
            <Icon icon={icon} width={24} className={colorClasses[color].text} />
          </div>
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
              isPositive
                ? "bg-success-50 dark:bg-success-900/20 text-success"
                : isNeutral
                  ? "bg-default-100 dark:bg-default-800 text-default-600"
                  : "bg-danger-50 dark:bg-danger-900/20 text-danger"
            }`}
          >
            <Icon
              icon={
                isPositive
                  ? "solar:alt-arrow-up-bold"
                  : isNeutral
                    ? "solar:minus-circle-bold"
                    : "solar:alt-arrow-down-bold"
              }
              width={14}
            />
            <span>{Math.abs(change)}%</span>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            {title}
          </p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {value.toLocaleString ? value.toLocaleString() : value}
          </p>
        </div>

        {/* Mini Sparkline Chart */}
        <div className="h-12 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient
                  id={`gradient-${color}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={colorClasses[color].chart}
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor={colorClasses[color].chart}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke={colorClasses[color].chart}
                strokeWidth={2}
                fill={`url(#gradient-${color})`}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  );
}

// Custom Tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        <p className="font-semibold text-gray-900 dark:text-white mb-1">
          {label}
        </p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {entry.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const [timeRange, setTimeRange] = useState("7d");
  const [selectedView, setSelectedView] = useState("overview");

  function getRandomUniqueItems(arr, n) {
    const shuffled = [...arr].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, n);
  }

  const randomArtworks = getRandomUniqueItems(artworkData.artworks, 3);

  const handleSave = (formData) => {
    console.log("Artwork saved:", formData);
  };

  const handleExportReport = (analytics, artwork) => {
    console.log("Exporting report for:", artwork.title, analytics);
  };

  const handleExportReviews = (reviews, artwork) => {
    console.log("Exporting reviews for:", artwork.title, reviews);
  };

  const handleLoadMoreReviews = () => {
    console.log("Loading more reviews...");
  };

  return (
    <div className="min-h-screen ">
      {/* Header Section */}
      <div>
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Welcome back! Here's your performance overview
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Select
                size="sm"
                label="Time Range"
                selectedKeys={[timeRange]}
                onChange={(e) => setTimeRange(e.target.value)}
                className="w-36"
              >
                <SelectItem key="24h" value="24h">
                  Last 24 Hours
                </SelectItem>
                <SelectItem key="7d" value="7d">
                  Last 7 Days
                </SelectItem>
                <SelectItem key="30d" value="30d">
                  Last 30 Days
                </SelectItem>
                <SelectItem key="90d" value="90d">
                  Last 90 Days
                </SelectItem>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
        {/* Quick Stats Overview with Mini Charts */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Icon
                  icon="solar:chart-2-bold"
                  className="text-primary"
                  width={28}
                />
                Key Metrics
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Track your most important performance indicators
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {metricsData.map((item, i) => (
              <div key={i} className="transform transition-all hover:scale-105">
                <CustomMetricCard {...item} />
              </div>
            ))}
          </div>
        </section>

        {/* Analytics Charts Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue & Orders Trend */}
          <Card className="shadow-lg border-none">
            <CardBody className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Revenue & Orders
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Monthly performance
                  </p>
                </div>
                <Icon
                  icon="solar:chart-bold"
                  className="text-primary"
                  width={24}
                />
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                  />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar
                    dataKey="revenue"
                    fill="#22c55e"
                    radius={[8, 8, 0, 0]}
                    name="Revenue"
                  />
                  <Bar
                    dataKey="orders"
                    fill="#8b5cf6"
                    radius={[8, 8, 0, 0]}
                    name="Orders"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          {/* Top Categories Pie Chart */}
          <Card className="shadow-lg border-none">
            <CardBody className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Top Categories
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Sales distribution
                  </p>
                </div>
                <Icon
                  icon="solar:pie-chart-bold"
                  className="text-primary"
                  width={24}
                />
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={topCategoriesData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {topCategoriesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        </section>

        {/* Engagement Trend - Full Width */}
        <section>
          <Card className="shadow-lg border-none">
            <CardBody className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Engagement Trend
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Views and likes over time
                  </p>
                </div>
                <Icon
                  icon="solar:graph-up-bold"
                  className="text-primary"
                  width={24}
                />
              </div>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={engagementTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                  />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="views"
                    stroke="#0ea5e9"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                    name="Views"
                  />
                  <Line
                    type="monotone"
                    dataKey="likes"
                    stroke="#f43f5e"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                    name="Likes"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        </section>

        {/* Tabbed Artwork Sections */}
        <section>
          <Card className="shadow-lg">
            <CardBody className="p-6">
              <Tabs
                selectedKey={selectedView}
                onSelectionChange={setSelectedView}
                variant="underlined"
                color="primary"
                size="lg"
                classNames={{
                  tabList: "gap-6",
                  cursor: "w-full bg-primary",
                  tab: "max-w-fit px-0 h-12",
                }}
              >
                <Tab
                  key="overview"
                  title={
                    <div className="flex items-center gap-2">
                      <Icon icon="solar:home-2-bold" width={20} />
                      <span className="font-semibold">Overview</span>
                    </div>
                  }
                >
                  <div className="space-y-8 mt-6">
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Icon
                          icon="solar:medal-star-bold"
                          className="text-warning"
                          width={24}
                        />
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                          Top Sold Artwork
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {randomArtworks.map((item) => (
                          <ArtCard
                            key={item.id}
                            artworkData={item.artwork}
                            analyticsData={item.analytics}
                            reviewsData={item.reviews}
                            onSave={handleSave}
                            onExportReport={handleExportReport}
                            onExportReviews={handleExportReviews}
                            onLoadMoreReviews={handleLoadMoreReviews}
                            isEditable={true}
                            showAnalytics={true}
                            showReviews={true}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </Tab>

                <Tab
                  key="sold"
                  title={
                    <div className="flex items-center gap-2">
                      <Icon icon="solar:medal-star-bold" width={20} />
                      <span className="font-semibold">Top Sold</span>
                    </div>
                  }
                >
                  <div className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {randomArtworks.map((item) => (
                        <ArtCard
                          key={item.id}
                          artworkData={item.artwork}
                          analyticsData={item.analytics}
                          reviewsData={item.reviews}
                          onSave={handleSave}
                          onExportReport={handleExportReport}
                          onExportReviews={handleExportReviews}
                          onLoadMoreReviews={handleLoadMoreReviews}
                          isEditable={true}
                          showAnalytics={true}
                          showReviews={true}
                        />
                      ))}
                    </div>
                  </div>
                </Tab>

                <Tab
                  key="liked"
                  title={
                    <div className="flex items-center gap-2">
                      <Icon icon="solar:heart-bold" width={20} />
                      <span className="font-semibold">Top Liked</span>
                    </div>
                  }
                >
                  <div className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {randomArtworks.map((item) => (
                        <ArtCard
                          key={item.id}
                          artworkData={item.artwork}
                          analyticsData={item.analytics}
                          reviewsData={item.reviews}
                          onSave={handleSave}
                          onExportReport={handleExportReport}
                          onExportReviews={handleExportReviews}
                          onLoadMoreReviews={handleLoadMoreReviews}
                          isEditable={true}
                          showAnalytics={true}
                          showReviews={true}
                        />
                      ))}
                    </div>
                  </div>
                </Tab>

                <Tab
                  key="watched"
                  title={
                    <div className="flex items-center gap-2">
                      <Icon icon="solar:eye-bold" width={20} />
                      <span className="font-semibold">Most Watched</span>
                    </div>
                  }
                >
                  <div className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {randomArtworks.map((item) => (
                        <ArtCard
                          key={item.id}
                          artworkData={item.artwork}
                          analyticsData={item.analytics}
                          reviewsData={item.reviews}
                          onSave={handleSave}
                          onExportReport={handleExportReport}
                          onExportReviews={handleExportReviews}
                          onLoadMoreReviews={handleLoadMoreReviews}
                          isEditable={true}
                          showAnalytics={true}
                          showReviews={true}
                        />
                      ))}
                    </div>
                  </div>
                </Tab>
              </Tabs>
            </CardBody>
          </Card>
        </section>

        {/* Quick Actions */}
        <section>
          <Card className="bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border-none shadow-lg">
            <CardBody className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    Ready to grow your audience?
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Upload new artwork or analyze your performance in detail
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    color="primary"
                    size="lg"
                    startContent={<Icon icon="solar:upload-bold" width={20} />}
                  >
                    Upload Artwork
                  </Button>
                  <Button
                    color="default"
                    variant="bordered"
                    size="lg"
                    startContent={<Icon icon="solar:chart-2-bold" width={20} />}
                  >
                    View Analytics
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </section>
      </div>
    </div>
  );
}
