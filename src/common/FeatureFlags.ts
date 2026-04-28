import RolePage from '@/views/RolePage.vue'

export enum FeatureFlags {
  EmbedUserpilot = 'asure_identity_embedUserPilot_frontend',
}

export enum UserFeatureFlags {
  ApplicationPage = 'asure_identity_application_page_access',
  GroupPage = 'asure_identity_group_page_access',
  RolePage = 'asure_identity_role_page_access',
  OrganizationPage = 'asure_identity_organization_page_access',
  SecurityPage = 'asure_identity_security_page_access',
  JitPage = 'asure_identity_jit_page_access',
  TenantPage = 'asure_identity_tenant_page_access',
  PhoneEdit = 'asure_identity_phone_edit_access',
  RevokeSession = 'asure_identity_show_revoke_session',
  ShowRemoveRoles = 'asure_identity_show_removeRoles',
}
