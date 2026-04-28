import * as tenants from './tenants';
import * as applications from './applications';
import * as roles from './roles';
import * as organizations from './organizations';

export const mutations = {
  ...tenants,
  ...applications,
  ...roles,
  ...organizations,
};