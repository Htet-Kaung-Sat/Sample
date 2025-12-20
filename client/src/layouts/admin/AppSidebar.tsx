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
import { cn } from "@/lib/utils";
import { NavLink, useLocation } from "react-router-dom";

const sidebarItems = [
  {
    title: "管理权限",
    url: "#",
    items: [
      {
        title: "修改密码",
        url: "change_password",
      },
      {
        title: "子帐号",
        url: "sub_accounts",
      },
    ],
  },
  {
    title: "人员管理",
    url: "#",
    items: [
      {
        title: "用户管理",
        url: "user_management",
      },
      {
        title: "用户搜索",
        url: "user_search",
      },
      {
        title: "玩家登录日誌",
        url: "player_login_log",
      },
      {
        title: "帐户信息",
        url: "account_information",
      },
      {
        title: "在线玩家",
        url: "online_player",
      },
      {
        title: "人员管理",
        url: "personnel_management",
      },
    ],
  },
  {
    title: "报表管理",
    url: "#",
    items: [
      {
        title: "压码查询",
        url: "code_lookup",
      },
      {
        title: "汇总报表",
        url: "summary_report",
      },
      {
        title: "台面报表",
        url: "tabletop_report",
      },
      {
        title: "靴报表",
        url: "boot_report",
      },
      {
        title: "每日报表",
        url: "daily_report",
      },
    ],
  },
  {
    title: "系统管理",
    url: "#",
    items: [
      {
        title: "操作日志",
        url: "operation_log",
      },
    ],
  },
  {
    title: "在线客服",
    url: "customer_service",
  },
  {
    title: "Game Management",
    url: "#",
    items: [
      {
        title: "Game Desk",
        url: "desks",
      },
    ],
  },
];

export function AppSidebar() {
  const location = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="text-white admin-sidebar">
        <div className="flex flex-col items-center">
          <div className="px-18 py-2">
            <NavLink to="/admin">
              <TypographyH3 className="text-[#D8B87A]">新金宝</TypographyH3>
            </NavLink>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="text-white">
        <SidebarGroupContent>
          <SidebarMenu>
            {sidebarItems.map((item) => {
              const isCollapsibleActive = item.items?.some((subItem) =>
                location.pathname.startsWith(subItem.url)
              );

              return item.items ? (
                <Collapsible
                  key={item.title}
                  asChild
                  className="group/collapsible"
                  defaultOpen={isCollapsibleActive}
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger
                      asChild
                      className="cursor-pointer text-[#FBEBC6] text-xl py-6"
                    >
                      <SidebarMenuButton tooltip={item.title}>
                        <span>{item.title}</span>
                        <Icons.chevronRight
                          className={cn(
                            "ml-auto transition-transform duration-200",
                            "group-data-[state=open]/collapsible:rotate-90"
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
                                  isActive ||
                                  location.pathname.startsWith(subItem.url)
                                    ? "active"
                                    : ""
                                }
                                end={false}
                              >
                                <span>{subItem.title}</span>
                              </NavLink>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ) : (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className="text-[#FBEBC6] text-xl py-6"
                  >
                    <NavLink to={item.url} end>
                      <span>{item.title}</span>
                    </NavLink>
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
