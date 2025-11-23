import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
import { LoadingProvider } from "./contexts/LoadingContext";
import AdminMain from "./layouts/admin/Main";
import Main from "./layouts/user/Main";
import {
  AdminLogin,
  ChangePassword,
  UserManagement,
  BasicInformation,
  NewUser,
  Acting,
  Member,
  Dashboard,
  DeskDetail,
  DeskForm,
  DeskList,
  OperationLog,
} from "./pages/admin";
import Error from "./pages/Error";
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
        { 
          path: "user_namangement",
          element: <UserManagement /> ,
          children: [
          { index: true, element: <Navigate to="basic_information" replace /> }, // default to account
          { path: "basic_information", element: <BasicInformation /> },
          { path: "new_user", element: <NewUser /> },
          { path: "acting", element: <Acting /> },
          { path: "member", element: <Member /> },
        ],
        },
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
