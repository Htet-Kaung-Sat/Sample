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
  AdminLogin,
  Dashboard,
  ChangePassword,
  SubAccount,
  UserManagement,
  BasicInformation,
  NewUser,
  Acting,
  /* MemberLayout, */
  Member,
  TopUp,
  /* MemberModifyStatus,
  MemberChangePassword, */
  MemberRedLimitConfiguration,
  /* MemberNickName, */
  UserSearch,
  PlayerLoginLog,
  AccountInformation,
  OnlinePlayer,
  PersonnelManagement,
  CodeLookup,
  SummaryReport,
  TabletopReport,
  BootReport,
  DailyReport,
  DeskDetail,
  DeskForm,
  DeskList,
  OperationLog,
  SubAccountForm,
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
            }, // default to account
            { path: "basic_information", element: <BasicInformation /> },
            { path: "new_user", element: <NewUser /> },
            { path: "acting", element: <Acting /> },
            { path: "member", element: <Member /> },
          ],
        },
        {
          path: "member",
          /* element: <MemberLayout />, */
          children: [
            { path: "topup", element: <TopUp /> },
            /* { path: "modify_status", element: <MemberModifyStatus /> },
            { path: "user_change_password", element: <MemberChangePassword /> }, */
            {
              path: "red_limit_config",
              element: <MemberRedLimitConfiguration />,
            },
            /* { path: "update_nickname", element: <MemberNickName /> }, */
          ],
        },
        { path: "user_search", element: <UserSearch /> },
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
