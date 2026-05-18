import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import Navbar from "../layouts/tailwind/layout/Navbar";
import PageContainer from "../layouts/tailwind/layout/PageContainer";
import NotFoundPage from "./NotFound";
import { UserInfo } from "../services/dataTypes";
import BudgetManagementPage from "../modules/budget-managemant/pages/budget-management";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { fetchUserPermissions, setAccessTokenFromHost, setClientSlugFromHost, setUserInfoFromHost } from "../modules/settings/services/actions";

// Layout for authenticated routes
function AuthenticatedLayout() {
  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='flex overflow-y-clip'>
        <Navbar position='sidebar' />
        <div className='flex-grow w-[85%]'>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

// TODO: USerinfo type check
function Router(props: { pageContainer?: boolean; PageContainer?: typeof PageContainer; accessToken?: string; userInfo?: UserInfo, clientSlug?: string }) {
    const dispatch = useDispatch();

  useEffect(() => {
    if (props.accessToken) {
      dispatch(setAccessTokenFromHost(props.accessToken));
      // dispatch(setAccessTokenFromHost("EyeahX5ow5JgeH7r7xEpcuZJvfVDbY"));
      dispatch(fetchUserPermissions());
    }
  }, []);

  useEffect(() => {
    if (props.userInfo) dispatch(setUserInfoFromHost(props.userInfo));
    if (props.clientSlug) dispatch(setClientSlugFromHost(props.clientSlug))
  }, [props.userInfo, props.clientSlug]);

  return (
    <Routes>
      <Route element={<AuthenticatedLayout />}>
        <Route
          path='/budget-management/*'
          element={
            <BudgetManagementPage />
          }
        />
        <Route path='/' element={<Navigate to='/budget-management' replace />} />
        <Route path='*' element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default Router;
