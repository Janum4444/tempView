export enum ApplicationSteps {
  ORGANIZATIONS = 0,
  EXCLUSIONS = 1,
  ADDITIONAL_INFO = 2,
  ROLES = 3,
  SUMMARY = 4,
}

export enum AdditionalUserInformation {
  GlobalAdmin = 'Global Admin',
  SuperAdmin = 'Super Admin',
  ServiceBureauAdmin = 'Service Bureau Admin',
  PayrollRightsGranted = 'Payroll Rights Granted',
  CompanyRightsGranted = 'Company Rights Granted',
  EmployeeRightsGranted = 'Employee Rights Granted',
  MGRUSERYN = 'Ent. Manager',
  PODSUSERYN = 'PODS Admin',
  BANKINGUSERYN = 'Banking User',
  INVOICEUSERYN = 'Invoice User',
  active = 'Active',
  department = 'Department',
  securityLevel = 'Security Level',
  stereotype = 'User Type',
}

export enum GroupType {
  Organization = 'ORGANIZATION',
  User = 'USER',
}
