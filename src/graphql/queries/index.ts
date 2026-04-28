import * as applications from './applications';
import * as groups from './groups';
import * as roles from './roles';
import * as tenants from './tenants';
import * as users from './users';
import * as security from './security';
import * as organizations from './organizations';

export const queries = {
  ...applications,
  ...groups,
  ...roles,
  ...tenants,
  ...users,
  ...security,
  ...organizations,
};
