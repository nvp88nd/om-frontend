import { useAuth } from '@/contexts/AuthContext';
import { Result, Spin } from 'antd';
import type { ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

type GuardProps = {
    children: ReactElement;
    allowedRoles?: string[];
};

const AccessDenied = () => (
    <Result
        status="403"
        title="403"
        subTitle="Bạn không có quyền truy cập trang này."
    />
);

export const RequireAuth = ({ children, allowedRoles }: GuardProps) => {
    const { isAuthenticated, isLoading, user } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-[40vh] flex items-center justify-center">
                <Spin size="large" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    if (allowedRoles && allowedRoles.length > 0) {
        const roleCode = String(user?.role?.code || '');
        if (!allowedRoles.includes(roleCode)) {
            return <AccessDenied />;
        }
    }

    return children;
};
