import { http, graphql, HttpResponse } from 'msw'
const domain = graphql.link(import.meta.env.VITE_ASURE_IDENTITY_DOMAIN)
// Define the base URL for all handlers
const baseUrl = 'https://api.identity.dev.asurehcm.com'

// Create handlers for different test scenarios
export const requestHandlers = [
  // Handler for ALL GraphQL operations (named and anonymous)
  graphql.operation(({ query, variables }) => {
    // Check the query content to determine what to return
    const queryStr = query.toString()

    // If query contains "testQuery", return test item data
    if (queryStr.includes('testQuery')) {
      if (variables && variables.id === '123') {
        return HttpResponse.json({
          data: { testQuery: { id: '123', name: 'Test Item' } },
        } as any)
      }
      return HttpResponse.json({
        data: { testQuery: { id: 'default', name: 'Default Test Item' } },
      } as any)
    }

    // Default response for other queries
    return HttpResponse.json({ data: {} } as any)
  }),

  // Handle specific HTTP error case
  http.post(`${baseUrl}/graphql`, ({ request }) => {
    // Extract special header to determine if this is the error test
    const testType = request.headers.get('x-test-type')

    if (testType === 'network-error') {
      return HttpResponse.error()
    }

    if (testType === 'graphql-error') {
      return HttpResponse.json({
        errors: {
          message: 'Field "nonExistentField" does not exist',
        },
      } as any)
    }

    if (testType === 'http-error') {
      return new HttpResponse(null, { status: 500 })
    }

    // Default case - normal successful response
    return HttpResponse.json({ data: {} } as any)
  }),
  // create an graphql error handler for testing
  graphql.query('errorTest', () => {
    return HttpResponse.json({
      errors: [{ message: 'GraphQL error occurred' }],
    } as any)
  })
]
