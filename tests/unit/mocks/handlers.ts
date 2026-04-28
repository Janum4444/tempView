import { http, graphql, HttpResponse } from 'msw'
import { requestHandlers } from './queryhandlers'
const domain = graphql.link(import.meta.env.VITE_ASURE_IDENTITY_DOMAIN)
export const handlers = [
  http.get(`${domain}/oauth2/token/.well-known/openid-configuration`, () => {
    return HttpResponse.json({
      issuer: 'https://api.identity.dev.asurehcm.com',
      authorization_endpoint: 'https://api.identity.dev.asurehcm.com/oauth2/authorize',
      token_endpoint: 'https://api.identity.dev.asurehcm.com/oauth2/token',
      userinfo_endpoint: 'https://api.identity.dev.asurehcm.com/oauth2/userinfo',
      jwks_uri: 'https://api.identity.dev.asurehcm.com/oauth2/jwks',
      response_types_supported: ['code'],
      subject_types_supported: ['public'],
      id_token_signing_alg_values_supported: ['RS256'],
      scopes_supported: ['openid', 'profile', 'email'],
    })
  }),
  http.post(`${domain}/oauth2/token`, async ({ request }) => {
    const body = (await request.json()) as Record<string, string>
    if (body.grant_type === 'client_credentials') {
      return HttpResponse.json({
        access_token: 'mock-access-token',
        token_type: 'Bearer',
        expires_in: 3600,
      })
    }
    // Handle authorization code grant type for OIDC callback
    if (body.grant_type === 'authorization_code') {
      return HttpResponse.json({
        access_token: 'mock-access-token',
        id_token: 'mock-id-token',
        refresh_token: 'mock-refresh-token',
        token_type: 'Bearer',
        expires_in: 3600,
        scope: 'openid profile',
      })
    }
    return HttpResponse.json({ error: 'unsupported_grant_type' }, { status: 400 })
  }),
  // Add handler for userinfo endpoint
  http.get(`${domain}/oauth2/userinfo`, () => {
    return HttpResponse.json({
      sub: 'mock-user-id',
      name: 'Mock User',
      email: 'mockuser@example.com',
      email_verified: true
    })
  }),
  ...requestHandlers,
]
