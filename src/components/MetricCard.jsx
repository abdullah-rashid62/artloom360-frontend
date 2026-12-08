"use client";
import React from "react";
import { Icon } from "@iconify/react";
import { Card } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Bar, BarChart, ResponsiveContainer, XAxis, Tooltip } from "recharts";
import { cn } from "./cn";

const formatWeekday = (weekday) => {
  const day =
    {
      Mo: 1,
      Tu: 2,
      We: 3,
      Th: 4,
      Fr: 5,
      Sa: 6,
      Su: 0,
    }[weekday] ?? 0;

  return new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(
    new Date(2024, 0, day)
  );
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

const formatNumber = (value) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

const formatValue = (value, format) => {
  if (format === "currency") return formatCurrency(value);
  if (format === "number") return formatNumber(value);
  return value; // raw, no formatting
};

export default function MetricCard({
  title,
  value,
  change,
  changeType,
  trendChipPosition = "bottom",
  chartData,
  format = "currency", // "currency" | "number" | "none"
}) {
  const handleMouseEnter = React.useCallback(
    (itemIndex) => {
      const bars = document.querySelectorAll(
        `#chart-${title} .recharts-bar-rectangle`
      );
      bars.forEach((bar, i) => {
        if (i !== itemIndex) {
          const path = bar.querySelector("path");
          if (path) {
            path.setAttribute("fill", "hsl(var(--heroui-default-300))");
          }
        }
      });
    },
    [title]
  );

  const handleMouseLeave = React.useCallback(() => {
    const bars = document.querySelectorAll(
      `#chart-${title} .recharts-bar-rectangle`
    );
    bars.forEach((bar) => {
      const path = bar.querySelector("path");
      if (path) {
        path.setAttribute("fill", "hsl(var(--heroui-foreground))");
      }
    });
  }, [title]);

  const trendChip = (
    <Chip
      classNames={{ content: "font-medium" }}
      color={
        changeType === "positive"
          ? "success"
          : changeType === "neutral"
            ? "warning"
            : changeType === "negative"
              ? "danger"
              : "default"
      }
      radius="sm"
      size="sm"
      startContent={
        changeType === "positive" ? (
          <Icon height={16} icon="solar:arrow-right-up-linear" width={16} />
        ) : changeType === "neutral" ? (
          <Icon height={16} icon="solar:arrow-right-linear" width={16} />
        ) : (
          <Icon height={16} icon="solar:arrow-right-down-linear" width={16} />
        )
      }
      variant="flat"
    >
      <span>{change}</span>
    </Chip>
  );

  return (
    <Card className="dark:border-default-100 border border-transparent  px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* Text and Values */}
        <div className="flex flex-col justify-between gap-y-2">
          <dt className="text-default-500 flex items-center gap-x-2 text-base font-medium">
            {title}
            <div className="md:hidden">{trendChip}</div>
          </dt>
          <div className="flex gap-x-2 items-center">
            <dd className="text-default-700 text-3xl font-semibold">
              {typeof value === "number" ? formatValue(value, format) : value}
            </dd>
            <div
              className={cn("hidden md:block", {
                "self-start": trendChipPosition === "top",
                "self-end": trendChipPosition === "bottom",
              })}
            >
              {trendChip}
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="h-[100px] w-[160px] shrink-0">
          <ResponsiveContainer
            className="[&_.recharts-surface]:outline-hidden"
            height="100%"
            width="100%"
          >
            <BarChart
              accessibilityLayer
              barSize={12}
              data={chartData}
              id={`chart-${title}`}
              margin={{ top: 16, bottom: 4 }}
            >
              <XAxis
                axisLine={false}
                dataKey="weekday"
                style={{ fontSize: "var(--heroui-font-size-tiny)" }}
                tickLine={false}
              />
              <Tooltip
                content={({ label, payload }) => (
                  <div className="rounded-medium bg-background text-tiny shadow-small flex h-8 min-w-[80px] items-center gap-x-2 p-2">
                    <div className="bg-foreground h-2 w-2 rounded-xs" />
                    <span className="text-default-500">
                      {formatWeekday(label)}
                    </span>
                    <span className="text-default-700 font-medium">
                      {formatValue(payload?.[0]?.value ?? 0, format)}
                    </span>
                  </div>
                )}
                cursor={false}
              />
              <Bar
                background={{
                  fill: "hsl(var(--heroui-default-200))",
                  radius: 8,
                }}
                className="transition-colors"
                dataKey="value"
                fill="hsl(var(--heroui-foreground))"
                radius={8}
                onMouseEnter={(_, i) => handleMouseEnter(i)}
                onMouseLeave={() => handleMouseLeave()}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
