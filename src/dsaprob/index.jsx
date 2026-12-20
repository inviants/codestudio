/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import { Outlet, Route } from "react-router-dom";

import DSALayout from "./layouts/DSALayout";
import CodeStudioProvider from "./CodeStudioProvider";
import CodeStudioGuard from "../CodeStudio/Components/CodeStudioGuard";
import AuthLayout from "../Pages/auth/AuthLayout";

// Every page is code-split so the first load only downloads what it needs
// (the Monaco editor in particular is only fetched on the problem workspace).
const Login = lazy(() => import("../Pages/auth/Login"));
const Signup = lazy(() => import("../Pages/auth/Signup"));
const ForgotPassword = lazy(() => import("../Pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../Pages/auth/ResetPassword"));

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Problems = lazy(() => import("./pages/Problems"));
const ProblemWorkspace = lazy(() => import("./pages/ProblemWorkspace"));
const Submissions = lazy(() => import("./pages/Submissions"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const ProgrammingLanguages = lazy(() => import("./pages/ProgrammingLanguages"));
const Contests = lazy(() => import("./pages/Contests"));
const ContestDetail = lazy(() => import("./pages/ContestDetail"));
const Profile = lazy(() => import("./pages/profile"));
const NotFound = lazy(() => import("./pages/NotFound"));

export function getDSARoutes() {
  return (
    <Route
      path="/code-studio"
      element={
        <CodeStudioProvider>
          <Outlet />
        </CodeStudioProvider>
      }
    >
      {/* PUBLIC ROUTES - standalone layout, no app chrome */}
      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
      </Route>

      {/* PROTECTED ROUTES */}
      <Route element={<CodeStudioGuard />}>
        <Route element={<DSALayout />}>
          <Route index element={<Dashboard />} />

          <Route path="problems" element={<Problems />} />
          <Route path="problems/:slug" element={<ProblemWorkspace />} />
          <Route path="submissions" element={<Submissions />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="contests" element={<Contests />} />
          <Route path="contests/:slug" element={<ContestDetail />} />
          <Route path="programming-languages" element={<ProgrammingLanguages />} />
          <Route path="profile" element={<Profile />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Route>
  );
}
