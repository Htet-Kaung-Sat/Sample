import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Icons } from "@/components/ui/icons";
import {
  Sidebar,
  SidebarContent,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { TypographyH3 } from "@/components/ui/typographyH3";
import { useLoading } from "@/contexts/LoadingContext";
import { cn } from "@/lib/utils";
import { User } from "@/types/User";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation } from "react-router-dom";

const allMenus = [
  {
    title: "permission_management",
    url: "#",
    items: [
      {
        title: "change_password",
        url: "change_password",
      },
      {
        title: "sub_account",
        url: "sub_account",
      },
    ],
  },
  {
    title: "personnel_management1",
    url: "#",
    items: [
      {
        title: "user_management",
        url: "user_management",
      },
      {
        title: "user_search",
        url: "user_search",
      },
      {
        title: "player_login_log",
        url: "player_login_log",
      },
      {
        title: "account_information",
        url: "account_information",
      },
      {
        title: "online_player",
        url: "online_player",
      },
      {
        title: "personnel_management",
        url: "personnel_management",
      },
    ],
  },
  {
    title: "report_management",
    url: "#",
    items: [
      {
        title: "code_lookup",
        url: "code_lookup",
      },
      {
        title: "summary_report",
        url: "summary_report",
      },
      {
        title: "tabletop_report",
        url: "tabletop_report",
      },
      {
        title: "boot_report",
        url: "boot_report",
      },
      {
        title: "daily_report",
        url: "daily_report",
      },
    ],
  },
  {
    title: "system_management",
    url: "#",
    items: [
      {
        title: "operation_log",
        url: "operation_log",
      },
    ],
  },
  {
    title: "customer_service",
    url: "https://vue.livelyhelp.chat/chatWindow.aspx?siteId=60001848&planId=5502914e-0660-491a-b46c-47c4f9c2c2ba#",
    isExternal: true,
  },
  {
    title: "game_management",
    url: "#",
    items: [
      {
        title: "desks",
        url: "desks",
      },
      {
        title: "scanners",
        url: "scanners",
      },
    ],
  },
];

export function AppSidebar() {
  const location = useLocation();
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = useMemo(
    () => (stored ? JSON.parse(stored) : null),
    [stored]
  );
  const { permission } = useLoading();
  const { t } = useTranslation();
  const [openSection, setOpenSection] = useState<string | null>(() => {
    const activeGroup = allMenus.find((group) =>
      group.items?.some((sub) => location.pathname.includes(sub.url))
    );
    return activeGroup ? activeGroup.title : null;
  });
  useEffect(() => {
    if (!location.pathname.includes("user_management")) {
      localStorage.removeItem("upperUserAccount");
    }
  }, [location.pathname]);

  const sidebarItems = useMemo(() => {
    if (String(loginUser?.role) === "agent") {
      return allMenus;
    }
    if (permission && permission.trim() !== "") {
      const allowedPaths = [
        ...permission.split("|"),
        "customer_service",
        "desks",
      ];

      return allMenus
        .map((group) => {
          if (group.items) {
            const filteredSubItems = group.items.filter((subItem) =>
              allowedPaths.includes(subItem.url)
            );
            return { ...group, items: filteredSubItems };
          }
          return allowedPaths.includes(group.url) ? group : null;
        })
        .filter(
          (group) => group !== null && (!group.items || group.items.length > 0)
        );
    }
    return [
      {
        title: "customer_service",
        url: "https://vue.livelyhelp.chat/chatWindow.aspx?siteId=60001848&planId=5502914e-0660-491a-b46c-47c4f9c2c2ba#",
        isExternal: true,
      },
      {
        title: "game_management",
        url: "#",
        items: [
          { title: "desks", url: "desks" },
          { title: "scanners", url: "scanners" },
        ],
      },
    ];
  }, [permission]);

  return (
    <Sidebar>
      <SidebarHeader className="text-white admin-sidebar">
        <div className="flex flex-col items-center">
          <div className="py-2">
            <NavLink to="/admin" onClick={() => setOpenSection(null)}>
              <TypographyH3 className="text-[#D8B87A]">
                {t("dashboard")}
              </TypographyH3>
            </NavLink>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="text-white">
        <SidebarGroupContent>
          <SidebarMenu>
            {sidebarItems.map((item) => {
              const isOpen = openSection === item?.title;

              return item?.items ? (
                <Collapsible
                  key={item.title}
                  asChild
                  className="group/collapsible"
                  open={isOpen}
                  onOpenChange={(open) => {
                    setOpenSection(open ? item.title : null);
                  }}
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger
                      asChild
                      className="cursor-pointer text-[#FBEBC6] text-xl py-6"
                    >
                      <SidebarMenuButton tooltip={item.title}>
                        <span>{t(item.title)}</span>
                        <Icons.chevronRight
                          className={cn(
                            "ml-auto transition-transform duration-200",
                            isOpen ? "rotate-90" : ""
                          )}
                        />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton
                              asChild
                              className="text-[#FBEBC6] py-5"
                            >
                              <NavLink
                                to={subItem.url}
                                className={({ isActive }) =>
                                  isActive ? "active" : ""
                                }
                              >
                                <span>{t(subItem.title)}</span>
                              </NavLink>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ) : (
                <SidebarMenuItem key={item?.title}>
                  <SidebarMenuButton
                    asChild
                    className="text-[#FBEBC6] text-xl py-6"
                    onClick={() => setOpenSection(null)}
                  >
                    {item?.isExternal ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{t(String(item?.title))}</span>
                      </a>
                    ) : (
                      <NavLink to={item?.url ?? "#"} end>
                        <span>{t(String(item?.title))}</span>
                      </NavLink>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarContent>
    </Sidebar>
  );
}
