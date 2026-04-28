import { createRouter, createWebHistory } from '@ionic/vue-router'
import { RouteRecordRaw } from 'vue-router'
import { authGuard } from '@/guards/auth'
import { UserFeatureFlags } from '@/common/FeatureFlags'
import { Userpilot } from 'userpilot'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/home',
    name: 'Home',
    meta: { authRequired: true },
    component: () => import('../views/UserList.vue'),
    props: (route) => ({ organizationId: route.query.organizationId }), // Pass query param as prop
  },
  {
    path: '/callback',
    name: 'Callback',
    meta: { authRequired: false },
    component: () => import('../views/CallbackPage.vue'),
  },
  {
    path: '/signin',
    name: 'SignIn',
    meta: { authRequired: false },
    component: () => import('../views/SignInPage.vue'),
  },
  {
    path: '/signout',
    name: 'SignOut',
    meta: { authRequired: false },
    component: () => import('../views/SignOutPage.vue'),
  },
  {
    path: '/basicprofilepassword',
    name: 'BasicProfilePassword',
    meta: { authRequired: true },
    component: () => import('../components/cards/BasicProfile/PasswordSection.vue'),
  },
  {
    path: '/basicprofileuser',
    name: 'BasicProfileUser',
    meta: { authRequired: true },
    component: () => import('../components/cards/BasicProfile/UserProfile.vue'),
  },
  {
    path: '/organizations',
    name: 'Organizations',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.OrganizationPage },
    component: () => import('../views/OrganizationList.vue'),
  },
  {
    path: '/organizations/:id',
    name: 'OrganizationDetail',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.OrganizationPage },
    component: () => import('../views/OrganizationDetailPage.vue'),
  },
  {
    path: '/applications',
    name: 'Applications',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.ApplicationPage },
    component: () => import('../views/ApplicationList.vue'),
  },
  {
    path: '/applications/:id',
    name: 'ApplicationDetail',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.ApplicationPage },
    component: () => import('../views/ApplicationDetailPage.vue'),
  },
  {
    path: '/',
    redirect: { name: 'Home' },
  },
  {
    path: '/summary',
    name: 'Summary',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.ApplicationPage },
    component: () => import('../components/summary/ApplicationSummary.vue'),
  },
  {
    path: '/roles',
    name: 'Roles',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.RolePage },
    component: () => import('../views/RolePage.vue'),
  },
  {
    path: '/tenants',
    name: 'Tenants',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.TenantPage },
    component: () => import('../views/TenantsListPage.vue'),
  },
  {
    path: '/tenants/:id',
    name: 'TenantDetailPage',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.TenantPage },
    component: () => import('../views/TenantDetailPage.vue'),
  },
  {
    path: '/user/:id',
    name: 'UserDetailPage',
    meta: { authRequired: true },
    component: () => import('../views/UserDetailPage.vue'),
  },
  {
    path: '/user/create',
    name: 'UserCreatePage',
    meta: { authRequired: true },
    component: () => import('../views/UserCreatePage.vue'),
  },
  {
    path: '/user/:id/edit',
    name: 'UserEditPage',
    meta: { authRequired: true },
    component: () => import('../views/UserEditPage.vue'),
  },
  {
    path: '/audit',
    name: 'AuditPage',
    meta: { authRequired: true },
    component: () => import('../views/AuditPage.vue'),
  },
  {
    path: '/jit',
    name: 'Jit',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.JitPage },
    component: () => import('../views/JitListPage.vue'),
  },
  {
    path: '/',
    redirect: { name: 'Home' },
  },
  {
    path: '/myaccount',
    name: 'MyAccount',
    meta: { authRequired: true },
    component: () => import('../views/MyAccountPage.vue'),
  },
  {
    path: '/account-security',
    name: 'Account_Security',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.SecurityPage },
    component: () => import('../views/AccountSecurityPage.vue'),
  },
  {
    path: '/groups',
    name: 'Groups',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.GroupPage },
    component: () => import('../views/GroupListPage.vue'),
  },
  {
    path: '/groups/:id',
    name: 'GroupDetail',
    meta: { authRequired: true, featureFlag: UserFeatureFlags.GroupPage },
    component: () => import('../views/GroupDetailPage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})
router.beforeEach(authGuard)
router.afterEach(() => {
  if (typeof Userpilot !== 'undefined') {
    Userpilot.reload()
  }
})
export default router
