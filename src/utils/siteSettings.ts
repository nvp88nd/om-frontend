export interface AdminSystemSettings {
    maintenanceMode: boolean;
    allowSellerRegistration: boolean;
    allowUserRegistration: boolean;
    productReviewSlaHours: number;
    complaintSlaHours: number;
    withdrawalSlaHours: number;
    autoLockTooManyViolations: boolean;
    violationThreshold: number;
    maxBannerCount: number;
    defaultVoucherVisibility: 'PUBLIC' | 'PRIVATE';
    emailAlertsEnabled: boolean;
    lowWalletAlertThreshold: number;
}

export const ADMIN_SYSTEM_SETTINGS_STORAGE_KEY = 'admin-system-settings-v1';

export const defaultAdminSystemSettings: AdminSystemSettings = {
    maintenanceMode: false,
    allowSellerRegistration: true,
    allowUserRegistration: true,
    productReviewSlaHours: 24,
    complaintSlaHours: 48,
    withdrawalSlaHours: 72,
    autoLockTooManyViolations: true,
    violationThreshold: 5,
    maxBannerCount: 12,
    defaultVoucherVisibility: 'PUBLIC',
    emailAlertsEnabled: true,
    lowWalletAlertThreshold: 100000,
};

export const readAdminSystemSettings = (): AdminSystemSettings => {
    const raw = localStorage.getItem(ADMIN_SYSTEM_SETTINGS_STORAGE_KEY);
    if (!raw) {
        return defaultAdminSystemSettings;
    }

    try {
        const parsed = JSON.parse(raw) as Partial<AdminSystemSettings>;
        return { ...defaultAdminSystemSettings, ...parsed };
    } catch {
        return defaultAdminSystemSettings;
    }
};

export const getBannerDisplayLimit = () => {
    const settings = readAdminSystemSettings();
    const limit = Number(settings.maxBannerCount || defaultAdminSystemSettings.maxBannerCount);
    return Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : defaultAdminSystemSettings.maxBannerCount;
};
