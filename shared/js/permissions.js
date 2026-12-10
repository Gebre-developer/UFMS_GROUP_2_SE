
/* =========================================
   UFMS ROLE-BASED PERMISSION MANAGEMENT
========================================= */

// 1. Define system roles
const USER_ROLES = {
    STUDENT: "student",
    FACULTY: "faculty",
    STAFF: "staff",
    ADMIN: "admin"
};


// 2. Define available permissions
const PERMISSIONS = {

    DASHBOARD_VIEW: "dashboard.view",

    REPORT_CREATE: "report.create",

    REQUEST_VIEW_OWN: "request.view.own",
    REQUEST_VIEW_ASSIGNED: "request.view.assigned",
    REQUEST_VIEW_ALL: "request.view.all",

    REQUEST_UPDATE_ASSIGNED: "request.update.assigned",

    BUILDINGS_VIEW: "buildings.view",
    BUILDINGS_MANAGE: "buildings.manage",

    TASK_ASSIGN: "tasks.assign",

    STAFF_VIEW: "staff.view",
    STAFF_MANAGE: "staff.manage",

    USERS_VIEW: "users.view",
    USERS_MANAGE: "users.manage",

    NOTIFICATIONS_VIEW: "notifications.view",

    SETTINGS_VIEW: "settings.view"
};


// 3. Assign permissions to each role
const ROLE_PERMISSIONS = {

    student: [
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.REPORT_CREATE,
        PERMISSIONS.REQUEST_VIEW_OWN,
        PERMISSIONS.NOTIFICATIONS_VIEW,
        PERMISSIONS.SETTINGS_VIEW
    ],

    faculty: [
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.REPORT_CREATE,
        PERMISSIONS.REQUEST_VIEW_OWN,
        PERMISSIONS.NOTIFICATIONS_VIEW,
        PERMISSIONS.SETTINGS_VIEW
    ],

    staff: [
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.REQUEST_VIEW_ASSIGNED,
        PERMISSIONS.REQUEST_UPDATE_ASSIGNED,
        PERMISSIONS.NOTIFICATIONS_VIEW,
        PERMISSIONS.SETTINGS_VIEW
    ],

    admin: [
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.REPORT_CREATE,
        PERMISSIONS.REQUEST_VIEW_ALL,
        PERMISSIONS.BUILDINGS_VIEW,
        PERMISSIONS.BUILDINGS_MANAGE,
        PERMISSIONS.TASK_ASSIGN,
        PERMISSIONS.STAFF_VIEW,
        PERMISSIONS.STAFF_MANAGE,
        PERMISSIONS.USERS_VIEW,
        PERMISSIONS.USERS_MANAGE,
        PERMISSIONS.NOTIFICATIONS_VIEW,
        PERMISSIONS.SETTINGS_VIEW
    ]

};


// 4. Define which permissions protect each page
const PAGE_PERMISSIONS = {

    dashboard: [
        PERMISSIONS.DASHBOARD_VIEW
    ],

    "report-problem": [
        PERMISSIONS.REPORT_CREATE
    ],

    "maintenance-requests": [
        PERMISSIONS.REQUEST_VIEW_OWN,
        PERMISSIONS.REQUEST_VIEW_ASSIGNED,
        PERMISSIONS.REQUEST_VIEW_ALL
    ],

    "request-details": [
        PERMISSIONS.REQUEST_VIEW_OWN,
        PERMISSIONS.REQUEST_VIEW_ASSIGNED,
        PERMISSIONS.REQUEST_VIEW_ALL
    ],

    "assign-tasks": [
        PERMISSIONS.TASK_ASSIGN
    ],

    buildings: [
        PERMISSIONS.BUILDINGS_VIEW
    ],

    "maintenance-staff": [
        PERMISSIONS.STAFF_VIEW
    ],

    "user-management": [
        PERMISSIONS.USERS_VIEW
    ],

    notifications: [
        PERMISSIONS.NOTIFICATIONS_VIEW
    ],

    settings: [
        PERMISSIONS.SETTINGS_VIEW
    ]

};


// 5. Check whether a role has a permission
function hasPermission(role, permission) {

    const permissions = ROLE_PERMISSIONS[role];

    if (!permissions) {
        return false;
    }

    return permissions.includes(permission);
}


// 6. Check whether a role can access a page
function canAccessPage(role, pageName) {

    const requiredPermissions = PAGE_PERMISSIONS[pageName];

    if (!requiredPermissions) {
        return false;
    }

    return requiredPermissions.some(permission =>
        hasPermission(role, permission)
    );

}


// 7. Get all permissions belonging to a role
function getRolePermissions(role) {

    return ROLE_PERMISSIONS[role] || [];

}
