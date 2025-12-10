import { NavLink, useLocation } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Outlet } from "react-router-dom";
import { UserManagementProvider } from "@/contexts/UserManagementContext";

const UserManagement = () => {
  const location = useLocation();
  // decide active tab by last segment (account | password)
  const last = location.pathname.split("/").pop() || "basic_information";

  return (
    <div>
      <Tabs value={last} className="w-full">
        <TabsList className="w-full flex justify-between">
          <TabsTrigger
            asChild
            value="basic_information"
            className="flex-1 text-center"
          >
            <NavLink
              to="basic_information"
              className="block text-center w-full"
            >
              基本信息
            </NavLink>
          </TabsTrigger>
          <TabsTrigger asChild value="new_user" className="flex-1 text-center">
            <NavLink to="new_user" className="block text-center w-full">
              新增用户
            </NavLink>
          </TabsTrigger>
          <TabsTrigger asChild value="acting" className="flex-1 text-center">
            <NavLink to="acting" className="block text-center w-full">
              代理
            </NavLink>
          </TabsTrigger>
          <TabsTrigger asChild value="member" className="flex-1 text-center">
            <NavLink to="member" className="block text-center w-full">
              会员
            </NavLink>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="basic_information" />
        <TabsContent value="new_user" />
        <TabsContent value="acting" />
        <TabsContent value="member" />
      </Tabs>

      <div>
        <UserManagementProvider>
          <Outlet />
        </UserManagementProvider>
      </div>
    </div>
  );
};

export default UserManagement;
