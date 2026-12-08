// PlacementInspector.jsx
import React from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  Card,
  CardBody,
  Button,
  Input,
  Slider,
  Divider,
  Chip,
  Tooltip,
  Tabs,
  Tab,
  Switch,
} from "@heroui/react";
import {
  Info,
  Trash2,
  Move,
  Maximize2,
  Frame,
  Palette,
  X,
  Copy,
  RotateCw,
} from "lucide-react";

export default function PlacementInspector({
  isOpen,
  onClose,
  placement,
  onChange,
  onDelete,
}) {
  if (!placement && !isOpen) {
    return null;
  }

  const [x, y, z] = placement?.position || [0, 0, 0];
  const [rx, ry, rz] = placement?.rotation || [0, 0, 0];

  const handleNumberChange = (field) => (e) => {
    if (!placement) return;
    let value = e.target.value;
    if (value === "") {
      onChange({ ...placement, [field]: "" });
      return;
    }
    const num = parseFloat(value);
    if (isNaN(num)) return;
    onChange({ ...placement, [field]: num });
  };
  const handlePositionChange = (axis, value) => {
    if (!placement) return;

    // Allow temporary empty input
    if (value === "") {
      // Optional: you can skip updating here, or store empty if you want
      return;
    }

    const num = parseFloat(value);
    if (isNaN(num)) return;

    const [px, py, pz] = placement.position || [0, 0, 0];
    const newPosition = [px, py, pz];

    if (axis === "x") newPosition[0] = num;
    if (axis === "y") newPosition[1] = num;
    if (axis === "z") newPosition[2] = num;

    onChange({
      ...placement,
      position: newPosition,
    });
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      placement="right"
      size="sm"
      className="bg-background"
      backdrop="transparent"
    >
      <DrawerContent>
        {(onClose) => (
          <>
            <DrawerHeader className="flex flex-col gap-1 border-b border-divider">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary-50">
                    <Frame className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      Artwork Inspector
                    </h2>
                    <p className="text-xs text-default-500 font-normal">
                      Adjust placement and appearance
                    </p>
                  </div>
                </div>
              </div>
            </DrawerHeader>

            <DrawerBody className="pt-4">
              {!placement ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="p-4 rounded-full bg-default-100 mb-4">
                    <Info className="w-12 h-12 text-default-400" />
                  </div>
                  <p className="text-lg font-semibold text-default-600 mb-2">
                    No Artwork Selected
                  </p>
                  <p className="text-sm text-default-400 max-w-xs">
                    Click on an artwork in the gallery to view and edit its
                    properties here
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Tabbed Settings */}
                  <Tabs
                    aria-label="Artwork settings"
                    color="primary"
                    variant="underlined"
                  >
                    {/* Position & Transform Tab */}
                    <Tab
                      key="transform"
                      title={
                        <div className="flex items-center gap-2">
                          <Move className="w-4 h-4" />
                          <span>Transform</span>
                        </div>
                      }
                    >
                      <div className="py-4 space-y-6">
                        {/* Position Section */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-3">
                            <Move className="w-4 h-4 text-primary" />
                            <h4 className="text-sm font-bold text-foreground">
                              Position (meters)
                            </h4>
                          </div>

                          <div className="grid grid-cols-3 gap-3">
                            <AxisControl
                              label="X"
                              value={x.toFixed(2)}
                              color="danger"
                            />
                            <AxisControl
                              label="Y"
                              value={y.toFixed(2)}
                              color="success"
                            />
                            <AxisControl
                              label="Z"
                              value={z.toFixed(2)}
                              color="primary"
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <Input
                              label="X"
                              type="number"
                              size="sm"
                              step="0.1"
                              value={x.toFixed(2)}
                              onChange={(e) =>
                                handlePositionChange("x", e.target.value)
                              }
                              variant="outlined"
                              labelPlacement="outside"
                            />
                            <Input
                              label="Y"
                              type="number"
                              size="sm"
                              step="0.1"
                              value={y.toFixed(2)}
                              onChange={(e) =>
                                handlePositionChange("y", e.target.value)
                              }
                              variant="outlined"
                              labelPlacement="outside"
                            />
                            <Input
                              label="Z"
                              type="number"
                              size="sm"
                              step="0.1"
                              value={z.toFixed(2)}
                              onChange={(e) =>
                                handlePositionChange("z", e.target.value)
                              }
                              variant="outlined"
                              labelPlacement="outside"
                            />
                          </div>
                        </div>

                        <Divider />

                        {/* Dimensions Section */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-3">
                            <Maximize2 className="w-4 h-4 text-primary" />
                            <h4 className="text-sm font-bold text-foreground">
                              Dimensions (meters)
                            </h4>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <Input
                              label="Width"
                              type="number"
                              size="sm"
                              step="0.1"
                              value={placement.width}
                              onChange={handleNumberChange("width")}
                              variant="bordered"
                              labelPlacement="outside"
                              startContent={
                                <span className="text-default-400 text-xs">
                                  W
                                </span>
                              }
                            />
                            <Input
                              label="Height"
                              type="number"
                              size="sm"
                              step="0.1"
                              value={placement.height}
                              onChange={handleNumberChange("height")}
                              variant="bordered"
                              labelPlacement="outside"
                              startContent={
                                <span className="text-default-400 text-xs">
                                  H
                                </span>
                              }
                            />
                          </div>
                        </div>

                        {/* Keyboard Shortcuts Card */}
                        <Card className="bg-primary-50/50 border-1 border-primary-100">
                          <CardBody className="p-3">
                            <div className="flex items-start gap-2 mb-2">
                              <div className="p-1 rounded bg-primary-100">
                                <Info className="w-3 h-3 text-primary" />
                              </div>
                              <p className="text-xs font-semibold text-primary">
                                Keyboard Shortcuts
                              </p>
                            </div>
                            <p className="text-xs text-default-600 mb-2">
                              Use arrow keys to nudge the artwork while
                              selected:
                            </p>
                            <div className="flex gap-1.5 flex-wrap">
                              <Chip size="sm" variant="flat" color="primary">
                                ↑ Up
                              </Chip>
                              <Chip size="sm" variant="flat" color="primary">
                                ↓ Down
                              </Chip>
                              <Chip size="sm" variant="flat" color="primary">
                                ← Left
                              </Chip>
                              <Chip size="sm" variant="flat" color="primary">
                                → Right
                              </Chip>
                            </div>
                          </CardBody>
                        </Card>
                      </div>
                    </Tab>

                    {/* Frame & Style Tab */}
                    <Tab
                      key="frame"
                      title={
                        <div className="flex items-center gap-2">
                          <Frame className="w-4 h-4" />
                          <span>Frame</span>
                        </div>
                      }
                    >
                      <div className="py-4 space-y-6">
                        {/* Frame Settings */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-3">
                            <Frame className="w-4 h-4 text-primary" />
                            <h4 className="text-sm font-bold text-foreground">
                              Frame Properties
                            </h4>
                          </div>

                          <Slider
                            label="Border Width"
                            size="sm"
                            step={0.01}
                            minValue={0}
                            maxValue={0.2}
                            value={placement.frameBorder ?? 0.05}
                            onChange={(val) =>
                              onChange({ ...placement, frameBorder: val })
                            }
                            className="max-w-full"
                            showTooltip={true}
                            tooltipProps={{
                              content: `${(placement.frameBorder ?? 0.05).toFixed(2)}m`,
                            }}
                            marks={[
                              { value: 0, label: "0" },
                              { value: 0.1, label: "0.1" },
                              { value: 0.2, label: "0.2m" },
                            ]}
                          />
                          <br />
                          <Slider
                            label="Frame Depth"
                            size="sm"
                            step={0.01}
                            minValue={0.01}
                            maxValue={0.1}
                            value={placement.frameDepth ?? 0.03}
                            onChange={(val) =>
                              onChange({ ...placement, frameDepth: val })
                            }
                            className="max-w-full"
                            showTooltip={true}
                            tooltipProps={{
                              content: `${(placement.frameDepth ?? 0.03).toFixed(2)}m`,
                            }}
                            marks={[
                              { value: 0.01, label: "0.01" },
                              { value: 0.05, label: "0.05" },
                              { value: 0.1, label: "0.1m" },
                            ]}
                          />
                        </div>

                        <Divider />

                        {/* Color Section */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-3">
                            <Palette className="w-4 h-4 text-primary" />
                            <h4 className="text-sm font-bold text-foreground">
                              Frame Color
                            </h4>
                          </div>

                          <div className="flex gap-3">
                            <Tooltip content="Pick a color">
                              <div className="relative">
                                <input
                                  type="color"
                                  value={placement.frameColor ?? "#ffffff"}
                                  onChange={(e) =>
                                    onChange({
                                      ...placement,
                                      frameColor: e.target.value,
                                    })
                                  }
                                  className="w-16 h-16 rounded-xl cursor-pointer border-3 border-default-300 shadow-lg"
                                />
                                <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-background border-2 border-default-300">
                                  <Palette className="w-3 h-3 text-primary" />
                                </div>
                              </div>
                            </Tooltip>

                            <div className="flex-1 space-y-2">
                              <Input
                                label="Hex Color"
                                size="sm"
                                value={placement.frameColor ?? "#ffffff"}
                                onChange={(e) =>
                                  onChange({
                                    ...placement,
                                    frameColor: e.target.value,
                                  })
                                }
                                variant="bordered"
                                labelPlacement="outside"
                                placeholder="#ffffff"
                                startContent={
                                  <span className="text-default-400">#</span>
                                }
                              />

                              {/* Preset Colors */}
                              <div className="flex gap-2">
                                {[
                                  "#ffffff",
                                  "#000000",
                                  "#8B4513",
                                  "#FFD700",
                                  "#C0C0C0",
                                ].map((color) => (
                                  <Tooltip
                                    key={color}
                                    content={color}
                                    size="sm"
                                  >
                                    <button
                                      onClick={() =>
                                        onChange({
                                          ...placement,
                                          frameColor: color,
                                        })
                                      }
                                      className={`w-8 h-8 rounded-lg border-2 transition-all hover:scale-110 ${
                                        placement.frameColor === color
                                          ? "border-primary ring-2 ring-primary ring-offset-2"
                                          : "border-default-300"
                                      }`}
                                      style={{ backgroundColor: color }}
                                    />
                                  </Tooltip>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Tab>
                  </Tabs>
                </div>
              )}
            </DrawerBody>

            {placement && (
              <DrawerFooter className="border-t border-divider">
                <Button
                  color="default"
                  variant="flat"
                  onPress={onClose}
                  className="flex-1"
                >
                  Close
                </Button>
                <Button
                  color="danger"
                  variant="flat"
                  onPress={onDelete}
                  startContent={<Trash2 className="w-4 h-4" />}
                  className="flex-1"
                >
                  Delete Artwork
                </Button>
              </DrawerFooter>
            )}
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}

// Helper component for axis display
function AxisControl({ label, value, color }) {
  const colorClasses = {
    danger: "bg-danger-50 border-danger-200 text-danger",
    success: "bg-success-50 border-success-200 text-success",
    primary: "bg-primary-50 border-primary-200 text-primary",
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-default-500">{label}</span>
        <Chip size="sm" variant="flat" color={color}>
          {label}
        </Chip>
      </div>
      <div
        className={`px-3 py-2.5 rounded-lg border-2 text-center ${colorClasses[color]}`}
      >
        <span className="text-base font-mono font-bold">{value}</span>
      </div>
    </div>
  );
}
