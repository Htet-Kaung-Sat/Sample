import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { Toaster } from "sonner";
import { LoadingProvider } from "./contexts/LoadingContext";
import AdminMain from "./layouts/admin/Main";
import OperatorMain from "./layouts/operator/Main";
import Main from "./layouts/user/Main";
import {
  AccountInformation,
  AdminLogin,
  Agent,
  BasicInformation,
  BootReport,
  ChangePassword,
  CodeLookup,
  DailyReport,
  Dashboard,
  DeskDetail,
  DeskForm,
  DeskList,
  InfoUpdate,
  Member,
  ModifyStatus,
  NewUser,
  NickName,
  OnlinePlayer,
  OperationLog,
  PersonnelManagement,
  PlayerLoginLog,
  RedLimitConfiguration,
  ScannerDetail,
  ScannerForm,
  ScannerList,
  SubAccount,
  SubAccountForm,
  SummaryReport,
  TabletopReport,
  TopUp,
  UserChangePassword,
  UserManagement,
  UserSearch,
  UserUpdateLayout,
} from "./pages/admin";
import Error from "./pages/Error";
import { OperatorHome, OperatorLogin } from "./pages/operator";
import { Home, Login } from "./pages/user";

function App() {
  const router = createBrowserRouter([
    {
      path: "/login",
      element: <Login />,
    },
    {
      path: "/",
      element: <Main />,
      errorElement: <Error />,
      children: [{ index: true, element: <Home /> }],
    },
    {
      path: "/operator/login",
      element: <OperatorLogin />,
    },
    {
      path: "/operator",
      element: <OperatorMain />,
      errorElement: <Error />,
      children: [{ index: true, element: <OperatorHome /> }],
    },
    {
      path: "/admin/login",
      element: <AdminLogin />,
    },
    {
      path: "/admin",
      element: (
        <LoadingProvider>
          <AdminMain />
        </LoadingProvider>
      ),
      children: [
        { index: true, element: <Dashboard /> },
        { path: "change_password", element: <ChangePassword /> },
        { path: "sub_account", element: <SubAccount /> },
        { path: "sub_account/sub_account_create", element: <SubAccountForm /> },
        {
          path: "sub_account/:id/sub_account_edit",
          element: <SubAccountForm />,
        },
        {
          path: "user_management",
          element: <UserManagement />,
          children: [
            {
              index: true,
              element: <Navigate to="basic_information" replace />,
            },
            { path: "basic_information", element: <BasicInformation /> },
            { path: "new_user", element: <NewUser /> },
            { path: "agent", element: <Agent /> },
            { path: "member", element: <Member /> },
          ],
        },
        {
          path: "user_management/member/:id",
          element: <UserUpdateLayout />,
          children: [
            { path: "topup", element: <TopUp /> },
            { path: "modify_status", element: <ModifyStatus /> },
            { path: "change_password", element: <UserChangePassword /> },
            {
              path: "bet_limit_config",
              element: <RedLimitConfiguration />,
            },
            { path: "change_name", element: <NickName /> },
            { path: "update_info", element: <InfoUpdate /> },
          ],
        },
        {
          path: "user_management/agent/:id",
          element: <UserUpdateLayout />,
          children: [
            { path: "topup", element: <TopUp /> },
            { path: "modify_status", element: <ModifyStatus /> },
            { path: "change_password", element: <UserChangePassword /> },
            {
              path: "bet_limit_config",
              element: <RedLimitConfiguration />,
            },
            { path: "change_name", element: <NickName /> },
            { path: "update_info", element: <InfoUpdate /> },
          ],
        },
        {
          path: "user_search",
          element: <UserSearch />,
        },
        { path: "user_search/agent/:id/topup", element: <TopUp /> },
        {
          path: "user_search/agent/:id/modify_status",
          element: <ModifyStatus />,
        },
        {
          path: "user_search/agent/:id/change_password",
          element: <UserChangePassword />,
        },
        {
          path: "user_search/agent/:id/bet_limit_config",
          element: <RedLimitConfiguration />,
        },
        { path: "user_search/agent/:id/change_name", element: <NickName /> },
        { path: "user_search/agent/:id/update_info", element: <InfoUpdate /> },
        { path: "user_search/member/:id/topup", element: <TopUp /> },
        {
          path: "user_search/member/:id/modify_status",
          element: <ModifyStatus />,
        },
        {
          path: "user_search/member/:id/change_password",
          element: <UserChangePassword />,
        },
        {
          path: "user_search/member/:id/bet_limit_config",
          element: <RedLimitConfiguration />,
        },
        { path: "user_search/member/:id/change_name", element: <NickName /> },
        { path: "user_search/member/:id/update_info", element: <InfoUpdate /> },
        { path: "player_login_log", element: <PlayerLoginLog /> },
        { path: "account_information", element: <AccountInformation /> },
        { path: "online_player", element: <OnlinePlayer /> },
        { path: "personnel_management", element: <PersonnelManagement /> },
        { path: "code_lookup", element: <CodeLookup /> },
        { path: "summary_report", element: <SummaryReport /> },
        { path: "tabletop_report", element: <TabletopReport /> },
        { path: "boot_report", element: <BootReport /> },
        { path: "daily_report", element: <DailyReport /> },
        { path: "desks", element: <DeskList /> },
        { path: "desks/create", element: <DeskForm /> },
        { path: "desks/edit/:id", element: <DeskForm /> },
        { path: "desks/:id", element: <DeskDetail /> },
        { path: "scanners", element: <ScannerList /> },
        { path: "scanners/create", element: <ScannerForm /> },
        { path: "scanners/edit/:id", element: <ScannerForm /> },
        { path: "scanners/:id", element: <ScannerDetail /> },
        { path: "operation_log", element: <OperationLog /> },
      ],
    },
  ]);

  return (
    <div>
      <Toaster position="top-right" richColors closeButton />
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
