# Observability - Elastic APM Integration

This directory contains the Elastic APM (Application Performance Monitoring) integration for the Asure Identity Authentication Client.

## Overview

The APM integration provides real-time monitoring and performance analysis by sending telemetry data to the Observe platform using Elastic APM RUM (Real User Monitoring).

## Files

- `apm.ts` - Main APM configuration and initialization logic
- `init.ts` - APM initialization module that should be imported first
- `README.md` - This documentation file

## Configuration

The APM integration is configured using environment variables:

- `VITE_APP_OBSERVE_TOKEN` - Authentication token for the Observe platform
- `VITE_APP_APM_SERVER_URL` - Observe platform server URL
- `VITE_APP_APM_SERVICE_NAME` - Service name for identification

These variables are configured in the environment files:

- `.env.development`
- `.env.staging`
- `.env.production`
- `.env.sandbox`

## How It Works

1. **Initialization**: APM is initialized as early as possible in the application lifecycle via `src/index.tsx`
2. **Environment Detection**: The system automatically detects the environment based on hostname
3. **Telemetry Collection**: APM automatically captures:
   - Page load times
   - API request/response times
   - JavaScript errors
   - User interactions
   - Custom metrics and labels

## Verification

### Browser Console

Open the browser developer tools and check the console for:

- "APM initialized successfully for environment: [environment]"

### Network Tab

In the browser developer tools Network tab, look for requests to:

- `https://171524495981.collect.observeinc.com/v1/http/rum`

### Observe Platform

Log into the Observe platform to view the telemetry data being sent from the application.

## Development Testing

To verify APM integration is working:

- Check browser console for "APM initialized successfully" message
- Monitor Network tab for requests to the Observe platform
- Verify telemetry data appears in the Observe dashboard

## Usage Examples

### Setting User Context

```typescript
import { setAPMUserContext } from './observability/apm';

setAPMUserContext({
  id: 'user-123',
  username: 'john.doe',
  email: 'john.doe@example.com'
});
```

### Adding Custom Labels

```typescript
import { addAPMLabels } from './observability/apm';

addAPMLabels({
  feature: 'login',
  userType: 'employee',
  tenantId: 'tenant-123'
});
```

### Capturing Custom Errors

```typescript
import { captureAPMError } from './observability/apm';

try {
  // Some operation
} catch (error) {
  captureAPMError(error as Error, {
    context: 'login-process',
    step: 'authentication'
  });
}
```

## Environment Configuration

### Development

- Environment: `development`
- Service Name: `asure-identity-auth-client`
- Log Level: `warn`

### Staging

- Environment: `staging`
- Service Name: `asure-identity-auth-client`
- Log Level: `warn`

### Production

- Environment: `production`
- Service Name: `asure-identity-auth-client`
- Log Level: `error`

## Troubleshooting

### APM Not Initializing

1. Check that all required environment variables are set
2. Verify the Observe token is correct
3. Check browser console for initialization errors

### No Data in Observe Platform

1. Verify network requests are being sent to the Observe URL
2. Check that the authentication token is valid
3. Ensure the service name matches the expected value

### TypeScript Errors

1. Ensure `@elastic/apm-rum` package is installed
2. Check that all imports are correct
3. Verify TypeScript configuration allows dynamic imports
