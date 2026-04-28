export interface AsureApplication {
  name: string
  id: string
  description: string
  icon: string
  url: string
  subtitle: string
  registered?: boolean
  inProcessing?: boolean
  actions?: Array<{
    name: string
    action: () => void
  }>
}

// Application icon map with absolute paths that will work after build
export const APPLICATION_ICONS = {
  // Use relative paths that will work when deployed
  CENTRAL: 'asure_central.svg',
  HIRECLICK: 'asure_hireclick.svg',
  HR: 'asure_hr.svg',
  TIME_ATTENDANCE: 'asure_tlm.svg',
  TREASURY: 'asure_treasury.svg',
  PAYROLL: 'asure_payroll.svg',
  COMPLIANCE: 'asure_compliance.svg',
  BENEFITS: 'asure_benefits.svg',
  TAX: '/asure_tax.svg',
  DOCUMENTS: 'asure_documents.svg',
  INTEGRATION: 'asure_integration.svg',
  CLIENT_LIFECYCLE: 'asure_client.svg',
  USER_MANAGEMENT: 'asure_id.svg',
  ACCOUNT_SETTINGS: 'asure_account.svg',
  ONBOARDING: 'asure_onboarding.svg',
  MY_ASURE: 'asure_my_asure.svg',
}

// Ensure the assets path can be configured at runtime
let assetsBasePath = './assets/svg/asure-central/'

// Function to set the base path for assets (can be used by consumers of the library)
export function setAssetsBasePath(path: string): void {
  // Ensure path ends with a slash
  assetsBasePath = path.endsWith('/') ? path : path + '/'
}

// Get the full path for an asset
export function getAssetPath(assetName: string): string {
  // If assetName already includes a protocol or starts with /, return as is
  if (assetName.match(/^(https?:\/\/|\/)/)) {
    return assetName
  }
  // Otherwise, prepend the base path
  return `${assetsBasePath}${assetName.replace(/^\.?\/?assets\//, '')}`
}
export const IconMap = {
  'db1a1ccf-4047-4dc9-9b55-eb6adc1dc151': 'asure_hireclick',
  'c93ad691-8f00-44bd-aa21-e0bd4ae3bccd': 'asure_hr',
  '7a782301-4305-4daf-bec0-7c9027317ab6': 'asure_tlm',
  '52b27b17-8646-40cb-b7d5-3c855fe2a040': 'asure_tlm',
  'c32370bf-fce4-4989-b348-9a9619c508b4': 'asure_treasury',
  '671e7a3a-4ac7-4ea2-8171-edd362a1339b': 'asure_compliance',
  '6809ac4c-fda3-438e-9ae2-f297c4c2856d': 'asure_payroll',
  'ac37ea79-d0ae-4691-a169-09bdeb606af8': 'asure_payroll',
  'f8b3e127-8b96-450e-96ce-97b4c59b5e85': 'asure_taxportal',
  '1185942d-994f-4b51-9d85-c8d5c5da710a': 'asure_documents',
  '362a0ef8-a349-4514-b7b4-6ac3ee84068a': 'asure_integration',
  '6d133451-77fc-4551-9277-2ca88c8c08dc': 'asure_client',
  'ca4b7cbc-0b81-4eb8-8531-ca89f29a6268': 'asure_id',
  'account-settings': 'asure_account',
  'employee-self-service': 'my_asure',
  '9c940ffb-f259-4447-b969-9041273b2002': 'asure_tax',
  '36f1b682-372e-4860-a341-4b52476129f5': 'asure_client',
  '2db4cba9-e25b-42d6-aa68-bdc588da227d': 'asure_treasury',
  '1dab86dc-604d-41da-bc78-1dd301b523cf': 'asure_integration',
  '1da39d8c-70b9-4420-9039-696fb53a8385': 'asure_id',
  '5498bf7d-c566-44b9-957b-ce8fae684d97': 'asure_tax',
  'f4ee7bc3-fd97-4054-bb78-869995ee075a': 'asure_tlm',
  '30d7e13b-3dc0-4948-924b-b81c875c749b': 'asure_payroll',
  'f0486fa0-c89b-415b-82b1-a92f9bdb0cf4': 'asure_taxportal',
  '265160f6-782d-4d7e-9bb9-4891b52e85df': 'my_asure',
  'e0a00c3e-da10-4fed-8526-d74bfa5d96c6': 'asure_tax',
  '8ef35b34-eebe-40f9-aa64-7ae7436f15d7': 'asure_account',
  'e0ae7068-d576-4cda-8c21-941a597fceaa': 'asure_payroll',
  'd2a449d6-1381-4623-acd6-a7427b85c643': 'asure_payroll',
  '95965884-2421-40d0-9b5b-98d89478d016': 'asure_hireclick',
  '5d9a0b82-9435-47be-8567-2724b026bc5c': 'my_asure',
  'ba3ad4c8-e738-4f89-ac93-d68c1a37b4e8': 'asure_taxportal',
  'c311ab9b-1135-4359-bcd5-93de918eaefb': 'asure_id',
  '902f418a-3ffc-4f10-aea4-069123af9bd1': 'asure_documents',
  '32531973-2263-4b91-ae21-44c2a8ee98d1': 'asure_taxportal',
  'c6e6796f-186b-4f57-8253-3124143b4e15': 'asure_client',
  'a5642a0a-ffb6-40e1-a636-ef3a7ee8caf7': 'asure_integration',
  'c231dde2-b1d7-457e-a5d5-b54e7f80bbba': 'asure_payroll',
  '20c61e73-870b-492e-8fb7-34a1f4e93581': 'asure_payroll',
  '3dc59aa4-9822-43a8-ac95-614c6c64d4ad': 'asure_integration',
  '8432ee21-b2ca-4d08-b921-3b5f048778ef': 'asure_hr',
  '2d5d28a6-534e-4e53-bd99-9ced91d13d4b': 'asure_treasury',
  '14e6160b-31e7-419b-b722-2938d765f941': 'asure_tax',
  '6e20d572-aa9c-4a57-9bfb-191ec67d17e7': 'asure_tlm',
  '5f29bd54-05b9-499c-965d-bb30a4ad76cd': 'asure_hireclick',
  '2bab669b-578b-4f0e-a41a-ca25b28352f7': 'asure_payroll',
  '55abc544-2ee2-4762-b05f-b996cdfa0d2e': 'asure_documents',
  'e5ab8b7e-e7dd-4ab6-91d8-d1c1db18b4a2': 'asure_payroll',
  '4c0b39db-8014-46d6-920d-8282e214bfe2': 'asure_integration',
  '4646a07c-28f3-456d-9e98-d66b98e73a29': 'my_asure',
}

// Pre-defined application data using the asset path function
export const ASURE_APPLICATIONS: AsureApplication[] = [
  {
    name: 'Asure Compliance',
    id: '',
    subtitle: 'Regulatory Risk Management',
    description:
      'Navigate complex regulations with Asure Compliance. Monitor changing laws, maintain required documentation, and receive timely alerts about upcoming deadlines—helping your business stay compliant while minimizing potential penalties and legal exposure.',
    icon: 'asure_compliance',
    url: import.meta.env.VITE_APP_COMPLIANCE_BASE_URL,
  },
  {
    name: 'Asure Benefits',
    id: '',
    subtitle: 'Total Rewards Administration',
    description:
      'Enhance your employee experience with Asure Benefits. Administer health plans, retirement offerings, and additional perks from a centralized platform—allowing you to attract and retain talent with competitive benefits packages while simplifying enrollment and administration.',
    icon: 'asure_benefits',
    url: import.meta.env.VITE_APP_BENEFITS_BASE_URL,
  },
  {
    name: 'Account Settings',
    id: 'ca4b7cbc-0b81-4eb8-8531-ca89f29a6268',
    subtitle: 'Up-to-Date Details',
    description:
      'Access your Account Settings to manage key details like e-mail and phone number. Keep your information accurate and up to date to ensure smooth, secure payroll and HR operations.',
    icon: 'asure_account',
    url: `/accountSettings`,
  },
  {
    name: 'Employee Self Service',
    id: '265160f6-782d-4d7e-9bb9-4891b52e85df',
    subtitle: 'Empower Your Team',
    description:
      'Asure Employee Self-Service (ESS) gives employees secure access to their pay stubs, tax forms, benefits, and personal info—all in one place. Empower your team to manage their own data anytime, from any device.',
    icon: 'my_asure',
    url: '/employee/home',
  },
]

// Helper function to get an application by name
export function getApplicationByName(name: string): AsureApplication | undefined {
  return ASURE_APPLICATIONS.find((app) => app.name === name)
}

// Helper function to get icon by application key
export function getIconByKey(key: keyof typeof APPLICATION_ICONS): string {
  return APPLICATION_ICONS[key]
}

// Update exclusionLevel to be a string instead of an array
export interface Application {
  id: string
  name: string
  displayName: string
  description: string
  clientId: string
  callbackUrls: string[]
  createdAt: string
  updatedAt: string
  classification: string
  exclusionLevel: string // Changed from array to string
}

// Define application-specific configurations using clientId as the key
export const APPLICATION_CONFIGS = {
  [import.meta.env.VITE_APP_HIRECLICK_CLIENT_ID]: {
    classificationFilter: ['company'],
    allowExclusions: false,
    exclusionLevel: null,
  },
  [import.meta.env.VITE_APP_AHR_CLIENT_ID]: {
    classificationFilter: ['tenant', 'virtualTenant', 'company'],
    allowExclusions: true,
    exclusionLevel: 'company',
  },
  [import.meta.env.VITE_APP_EVOLUTION_CLIENT_ID]: {
    classificationFilter: ['tenant', 'virtualTenant', 'client'],
    allowExclusions: true,
    exclusionLevel: 'any',
  },
  [import.meta.env.VITE_APP_MMHCM_CLIENT_ID]: {
    classificationFilter: ['tenant', 'virtualTenant'],
    allowExclusions: true,
    exclusionLevel: 'client',
  },
  [import.meta.env.VITE_APP_DOCUMENTS_CLIENT_ID]: {
    classificationFilter: ['virtualTenant', 'company'],
    allowExclusions: false,
    exclusionLevel: null,
  },
}

// Helper function to get application configuration by clientId
export function getApplicationConfig(clientId: string) {
  return APPLICATION_CONFIGS[clientId] || null
}
