export const expandRoles = (roles: any[]) => {
  const expandedRoles: any[] = []
  const AHR_CLIENT_ID = (import.meta as any).env?.VITE_APP_AHR_CLIENT_ID

  roles.forEach((role) => {
    const applications =
      role.applications && role.applications.length > 0
        ? role.applications
        : role.application
          ? [role.application]
          : [null]
    const tenants = role.tenants && role.tenants.length > 0 ? role.tenants : [null]
    const organizations =
      role.organizations && role.organizations.length > 0 ? role.organizations : [null]
    const groups = role.groups && role.groups.length > 0 ? role.groups : []

    applications.forEach((application) => {
      tenants.forEach((tenant) => {
        // If role has groups, keep as single role with group array
        if (groups.length > 0) {
          const { applications, tenants, organizations, ...rest } = role
          const exists = expandedRoles.some(
            (r) => r.id === rest.id && r.application?.id === application?.id
          )
          if (!exists) {
            expandedRoles.push({
              ...rest,
              application,
              tenant,
              organization: null, // No organization when using groups
              groups: groups, // Keep all groups in the array
              selected: false,
            })
          }
          return
        }

        // Special-case AHR: do not duplicate across all organizations.
        const appClientId = application?.clientId || null
        if (appClientId && appClientId === AHR_CLIENT_ID) {
          // derive prefix from displayName or name (before " - ")
          const nameSource = (role.displayName || role.name || '').toString()
          const prefix = nameSource.split(' - ')[0].trim()
          let matchedOrg = null
          if (prefix) {
            const token = prefix.toLowerCase()
            matchedOrg = organizations.find((org) => {
              if (!org) return false
              const n = (org.name || '').toString().toLowerCase()
              const d = (org.displayName || '').toString().toLowerCase()
              const desc = (org.description || '').toString().toLowerCase()
              return n == token || d == token || desc == token
            })
          }
          const singleOrg = matchedOrg || role.organization || organizations[0] || null
          const {
            applications: a,
            tenants: t,
            organizations: o,
            groups: g,
            ...rest
          } = role

          // build organization object with formatted displayName "displayName - description"
          let orgForPush: any = null
          if (singleOrg) {
            if (typeof singleOrg === 'object') {
              const baseDisplay = singleOrg.displayName || singleOrg.name || ''
              const descr = singleOrg.description || ''
              const formattedDisplay =
                descr && descr !== baseDisplay ? `${baseDisplay} - ${descr}` : baseDisplay
              orgForPush = { ...singleOrg, displayName: formattedDisplay }
            } else {
              orgForPush = singleOrg
            }
          }

          const exists = expandedRoles.some(
            (r) =>
              r.id === rest.id &&
              (r.organization?.id ?? r.organization) === (orgForPush?.id ?? orgForPush)
          )
          if (!exists) {
            expandedRoles.push({
              ...rest,
              application,
              tenant,
              organization: orgForPush,
              groups: [], // no groups when using organizations
              selected: false,
            })
          }
          return
        }

        // Original logic for organizations (non-AHR)
        organizations.forEach((organization) => {
          const {
            applications: a,
            tenants: t,
            organizations: o,
            groups: g,
            ...rest
          } = role
          const orgId = organization?.id ?? organization
          const exists = expandedRoles.some(
            (r) => r.id === rest.id && (r.organization?.id ?? r.organization) === orgId
          )
          if (!exists) {
            expandedRoles.push({
              ...rest,
              application,
              tenant,
              organization,
              groups: [], // No groups when using organizations
              selected: false,
            })
          }
        })
      })
    })
  })
  return expandedRoles
}
