import { Outlet } from "react-router-dom";

function CodeStudioGuard() {
  // Temporary: Allow everyone to access Code Studio
  // No login required
  // No admin approval required
  // No Supabase access verification

  return <Outlet />;
}

export default CodeStudioGuard;