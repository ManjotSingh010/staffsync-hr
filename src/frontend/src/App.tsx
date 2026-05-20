import { RouterProvider, createRouter } from "@tanstack/react-router";
import {
  Outlet,
  createRootRoute,
  createRoute,
  redirect,
} from "@tanstack/react-router";
import { Toaster } from "sonner";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import EmployeeRegisterPage from "./pages/EmployeeRegisterPage";
import LoginPage from "./pages/LoginPage";
import OrgRegisterPage from "./pages/OrgRegisterPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import SetupPage from "./pages/SetupPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AttendancePage from "./pages/admin/AttendancePage";
import EmployeesPage from "./pages/admin/EmployeesPage";
import LeavesPage from "./pages/admin/LeavesPage";
import PayrollPage from "./pages/admin/PayrollPage";
import EmployeeDashboardPage from "./pages/employee/EmployeeDashboardPage";
import MyAttendancePage from "./pages/employee/MyAttendancePage";
import MyLeavesPage from "./pages/employee/MyLeavesPage";
import MySalaryPage from "./pages/employee/MySalaryPage";

// Root route
const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster richColors position="top-right" />
    </>
  ),
});

// Public routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const setupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/setup",
  component: SetupPage,
});

const orgRegisterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/org-register",
  component: OrgRegisterPage,
});

const employeeRegisterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/employee-register",
  component: EmployeeRegisterPage,
});

// Admin protected routes
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: () => (
    <ProtectedRoute requiredRole="admin">
      <Layout>
        <Outlet />
      </Layout>
    </ProtectedRoute>
  ),
});

const adminIndexRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/",
  component: AdminDashboardPage,
});

const adminEmployeesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/employees",
  component: EmployeesPage,
});

const adminAttendanceRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/attendance",
  component: AttendancePage,
});

const adminLeavesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/leaves",
  component: LeavesPage,
});

const adminPayrollRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/payroll",
  component: PayrollPage,
});

// Employee protected routes
const employeeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/employee",
  component: () => (
    <ProtectedRoute requiredRole="employee">
      <Layout>
        <Outlet />
      </Layout>
    </ProtectedRoute>
  ),
});

const employeeIndexRoute = createRoute({
  getParentRoute: () => employeeRoute,
  path: "/",
  component: EmployeeDashboardPage,
});

const employeeAttendanceRoute = createRoute({
  getParentRoute: () => employeeRoute,
  path: "/attendance",
  component: MyAttendancePage,
});

const employeeLeavesRoute = createRoute({
  getParentRoute: () => employeeRoute,
  path: "/leaves",
  component: MyLeavesPage,
});

const employeeSalaryRoute = createRoute({
  getParentRoute: () => employeeRoute,
  path: "/salary",
  component: MySalaryPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  setupRoute,
  orgRegisterRoute,
  employeeRegisterRoute,
  adminRoute.addChildren([
    adminIndexRoute,
    adminEmployeesRoute,
    adminAttendanceRoute,
    adminLeavesRoute,
    adminPayrollRoute,
  ]),
  employeeRoute.addChildren([
    employeeIndexRoute,
    employeeAttendanceRoute,
    employeeLeavesRoute,
    employeeSalaryRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
