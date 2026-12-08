"use client";

import { Accordion, AccordionItem } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { Listbox, Tooltip, ListboxItem, ListboxSection } from "@heroui/react";
import { Icon } from "@iconify/react";
import { cn } from "@heroui/react";

export let SidebarItemType = /*#__PURE__*/ (function (SidebarItemType) {
  SidebarItemType["Nest"] = "nest";

  return SidebarItemType;
})({});

export const Sidebar = React.forwardRef(
  (
    {
      items,
      isCompact,
      defaultSelectedKey,
      onSelect,
      hideEndContent,
      sectionClasses: sectionClassesProp = {},
      itemClasses: itemClassesProp = {},
      iconClassName,
      classNames,
      className,
      selected,
      setSelected,
      ...props
    },
    ref
  ) => {
    // const [selected, setSelected] = React.useState(defaultSelectedKey);
    const createCharacterSelected = ![
      "dashboard",
      "plans",
      "profile_settings",
      "support",
    ].includes(selected);

    const sideBarKeys = [
      "dashboard",
      "artworks",
      "experiences",
      "orders",
      "portfolio",
    ];

    const sectionClasses = {
      ...sectionClassesProp,
      base: cn(sectionClassesProp?.base, "w-full", {
        "p-0 max-w-[44px]": isCompact,
      }),
      group: cn(sectionClassesProp?.group, {
        "flex flex-col gap-1": isCompact,
      }),
      heading: cn(sectionClassesProp?.heading, {
        hidden: isCompact,
      }),
    };

    const itemClasses = {
      ...itemClassesProp,
      base: cn(itemClassesProp?.base, {
        "h-11 gap-0 p-0": isCompact,
      }),
    };

    useEffect(() => {
      console.log(selected, "selected");
    }, [selected]);

    const renderItem = React.useCallback(
      (item) => {
        const isNestType =
          item.items &&
          item.items.length > 0 &&
          item?.type === SidebarItemType.Nest;

        if (isNestType) {
          return renderNestItem(item);
        }

        return (
          <ListboxItem
            {...item}
            key={item.key}
            className={cn(
              " flex group gap-2 items-center justify-between subpixel-antialiased cursor-pointer tap-highlight-transparent outline-none data-[focus-visible=true]:z-10 data-[focus-visible=true]:outline-none data-[hover=true]:transition-colors  data-[selectable=true]:focus:bg-transparent  data-[hover=true]:bg-transparent[data-hover=true] data-[selectable=true]:focus:bg-transparent:focus[data-selectable=true] data-[selected=true]:bg-transparent[data-selected=true]"
            )}
            classNames={{
              title:
                "text-default-500 group-data-[selected=true]:text-foreground",
            }}
            endContent={!isCompact && !hideEndContent ? item.endContent : null}
            startContent={
              !isCompact
                ? item.icon && (
                    <Icon
                      className={cn(
                        "text-default-500 group-data-[selected=true]:text-foreground",
                        iconClassName
                      )}
                      icon={item.icon}
                      width={24}
                    />
                  )
                : null
            }
            textValue={item.title}
            title={
              !isCompact
                ? // <span className="text-small font-medium text-default-500 group-data-[selected=true]:text-foreground">
                  item.title
                : // </span>
                  null
            }
          >
            {isCompact && (
              <Tooltip content={item.title} placement="right">
                <div className="flex w-full items-center justify-center">
                  {item.icon && (
                    <Icon
                      className={cn(
                        "text-default-500 group-data-[selected=true]:text-foreground",
                        iconClassName
                      )}
                      icon={item.icon}
                      width={24}
                    />
                  )}
                </div>
              </Tooltip>
            )}
          </ListboxItem>
        );
      },
      [isCompact, hideEndContent, iconClassName, selected]
    );

    const renderItemCompact = React.useCallback(
      (item) => {
        const isNestType =
          item.items &&
          item.items.length > 0 &&
          item?.type === SidebarItemType.Nest;

        if (isNestType) {
          return renderNestItem(item);
        }
        return (
          <ListboxItem
            {...item}
            className={cn(
              " flex group gap-2 items-center justify-between subpixel-antialiased cursor-pointer tap-highlight-transparent outline-none data-[focus-visible=true]:z-10 data-[focus-visible=true]:outline-none data-[hover=true]:transition-colors  data-[selectable=true]:focus:bg-transparent  data-[hover=true]:bg-transparent[data-hover=true] data-[selectable=true]:focus:bg-transparent:focus[data-selectable=true] data-[selected=true]:bg-transparent[data-selected=true]"
            )}
            key={item.key}
            endContent={!isCompact && !hideEndContent ? item.endContent : null}
            startContent={
              !isCompact &&
              item.icon && (
                <Icon icon={item.icon} className={iconClassName} width={24} />
              )
            }
            title={!isCompact ? item.title : null}
          >
            {isCompact && (
              <Tooltip content={item.title} placement="right">
                <div className="flex w-full items-center justify-center">
                  {item.icon && (
                    <Icon
                      className={cn(
                        "text-default-500 group-data-[selected=true]:text-foreground",
                        iconClassName
                      )}
                      icon={item.icon}
                      width={24}
                    />
                  )}
                </div>
              </Tooltip>
            )}
          </ListboxItem>
        );
      },
      [isCompact, hideEndContent, iconClassName, selected]
    );

    const renderNestItem = React.useCallback(
      (item) => {
        const isNestType =
          item.items &&
          item.items.length > 0 &&
          item?.type === SidebarItemType.Nest;

        if (isNestType) delete item.href;

        return (
          <ListboxItem
            {...item}
            key={item.key}
            className={cn(
              " flex group gap-2 items-center justify-between subpixel-antialiased cursor-pointer tap-highlight-transparent outline-none data-[focus-visible=true]:z-10 data-[focus-visible=true]:outline-none data-[hover=true]:transition-colors  data-[selectable=true]:focus:bg-transparent  data-[hover=true]:bg-transparent[data-hover=true] data-[selectable=true]:focus:bg-transparent:focus[data-selectable=true] data-[selected=true]:bg-transparent[data-selected=true]"
            )}
            classNames={{
              base: cn(
                { "h-auto p-0": !isCompact && isNestType },
                { "inline-block": isCompact && isNestType }
              ),
            }}
            endContent={
              isCompact || isNestType || hideEndContent
                ? null
                : (item.endContent ?? null)
            }
            startContent={
              isCompact || isNestType
                ? null
                : item.icon && (
                    <Icon
                      className={cn(
                        "text-default-500 group-data-[selected=true]:text-foreground",
                        iconClassName
                      )}
                      icon={item.icon}
                      width={24}
                    />
                  )
            }
            title={!isCompact && !isNestType ? item.title : null}
          >
            {isCompact ? (
              <Tooltip content={item.title} placement="right">
                <div className="flex w-full items-center justify-center">
                  {item.items?.length > 0 ? (
                    <Listbox
                      disabledKeys={
                        // selected === "identity"
                        // // item !== undefined
                        // ||
                        sideBarKeys.includes(selected) ? [] : sideBarKeys
                      }
                      hideSelectedIcon={true}
                      aria-label="sub navigation"
                      className="m-0 p-0"
                      classNames={
                        {
                          // list: "pl-4",
                        }
                      }
                      variant="flat"
                      selectionMode="single"
                      selectedKeys={[selected]}
                      onSelectionChange={(keys) => {
                        const key = Array.from(keys)[0];
                        if (!key) return;
                        setSelected(key);
                        onSelect?.(key);
                      }}
                    >
                      {item.items.map(renderItemCompact)}
                    </Listbox>
                  ) : (
                    renderItemCompact(item)
                  )}
                </div>
              </Tooltip>
            ) : (
              <Accordion
                className="p-0"
                selectionBehavior="toggle"
                itemClasses={{
                  indicator: `text-small font-medium ${createCharacterSelected ? " text-foreground" : "text-default-500"}`,
                }}
              >
                <AccordionItem
                  isDisabled={
                    // selected === "identity" ||
                    sideBarKeys.includes(selected) ? false : true
                  }
                  key={item.key}
                  // aria-label={item.title}
                  classNames={{
                    heading: "pr-3",
                    trigger: "p-0",
                    content: "py-0 pl-4",
                  }}
                  title={
                    item.icon ? (
                      <div className="flex h-11 items-center gap-2 px-2 py-1.5">
                        <Icon
                          className={cn(
                            `${createCharacterSelected ? " text-foreground" : "text-default-500"} `,
                            iconClassName
                          )}
                          icon={item.icon}
                          width={24}
                        />
                        <span
                          className={`text-small font-medium ${createCharacterSelected ? " text-foreground" : "text-default-500"}`}
                          // onPress={() => {
                          //   [
                          //     "dashboard",
                          //     "plans",
                          //     "profile_settings",
                          //     "support",
                          //   ].includes(selected)
                          //     ? setCreateCharacterSelected(false)
                          //     :
                          //   // setCreateCharacterSelected(
                          //   //   !createCharacterSelected
                          //   // );
                          // }}
                        >
                          {item.title}
                        </span>
                      </div>
                    ) : (
                      (item.startContent ?? null)
                    )
                  }
                >
                  {item.items?.length > 0 ? (
                    <Listbox
                      hideSelectedIcon={true}
                      aria-label="sub navigation"
                      className="mt-0.5"
                      classNames={{
                        list: "border-l border-default-200 pl-4",
                      }}
                      variant="flat"
                      selectionMode="single"
                      selectedKeys={[selected]}
                      onSelectionChange={(keys) => {
                        const key = Array.from(keys)[0];
                        if (!key) return;
                        setSelected(key);
                        onSelect?.(key);
                      }}
                    >
                      {item.items.map(renderItem)}
                    </Listbox>
                  ) : (
                    renderItem(item)
                  )}
                </AccordionItem>
              </Accordion>
            )}
          </ListboxItem>
        );
      },
      [isCompact, hideEndContent, iconClassName, selected]
    );

    return (
      <Listbox
        key={isCompact ? "compact" : "default"}
        aria-label="Main navigation"
        ref={ref}
        hideSelectedIcon
        as="nav"
        className={cn("list-none", className)}
        classNames={{
          ...classNames,
          list: cn("items-center", classNames?.list),
        }}
        color="default"
        itemClasses={{
          ...itemClasses,
          base: cn(
            "px-3 min-h-11 rounded-large h-[44px] data-[selected=true]:bg-default-100",
            itemClasses?.base
          ),
          title: cn(
            "text-small font-medium text-default-500 group-data-[selected=true]:text-foreground",
            itemClasses?.title
          ),
        }}
        selectedKeys={[selected]}
        selectionMode="single"
        variant="flat"
        onSelectionChange={(keys) => {
          const key = Array.from(keys)[0];
          if (!key) return;
          setSelected(key);
          onSelect?.(key);
        }}
        {...props}
      >
        {items.map((item) =>
          item.items &&
          item.items.length > 0 &&
          item?.type === SidebarItemType.Nest ? (
            renderNestItem(item)
          ) : item.items && item.items.length > 0 ? (
            <ListboxSection
              key={item.key}
              classNames={sectionClasses}
              showDivider={isCompact}
              title={item.title}
            >
              {item.items.map(renderItem)}
            </ListboxSection>
          ) : (
            renderItem(item)
          )
        )}
      </Listbox>
    );
  }
);

Sidebar.displayName = "Sidebar";

export default Sidebar;
