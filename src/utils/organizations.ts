/**
 * Organization Utility Class
 * Provides helper methods for working with organization hierarchies
 */
class OrganizationUtils {

  /**
   * Extract tenant ID from an organization ID (handles colon-separated IDs)
   * @param {string} id - The organization ID
   * @returns {string} - The extracted tenant ID
   */
  static extractTenantId(id) {
    if (!id) return null;
    return id.includes(':') ? id.split(':')[1] : id;
  }

  /**
   * Check if an organization is a virtual tenant or region
   * @param {Object} org - The organization object
   * @returns {boolean}
   */
  static isVirtualTenantOrRegion(org) {
    return org && (org.classification === 'virtualTenant' || org.classification === 'region');
  }

  /**
   * Check if an organization matches any of the specified classifications
   * @param {Object} org - The organization object
   * @param {string[]} classifications - Array of classifications to check
   * @returns {boolean}
   */
  static hasClassification(org, classifications) {
    return org && classifications.includes(org.classification);
  }

  /**
   * Find an organization by ID in a collection
   * @param {Object[]} organizations - Array of organization objects
   * @param {string} orgId - The organization ID to find
   * @returns {Object|null} - The found organization or null
   */
  static findOrgById(organizations, orgId) {
    if (!organizations || !orgId) return null;
    return organizations.find(org => org.id === orgId) || null;
  }

  /**
   * Find the first parent with specified classifications
   * @param {Object} org - The organization object
   * @param {string[]} classifications - Array of classifications to look for
   * @returns {Object|null} - The found parent or null
   */
  static findParentByClassification(org, classifications = ['virtualTenant', 'region']) {
    if (!org || !org.parents || !Array.isArray(org.parents)) return null;

    return org.parents.find(parent =>
      this.hasClassification(parent, classifications)
    ) || null;
  }

  /**
   * Get all ancestors of an organization with specified classifications
   * @param {Object} org - The organization object
   * @param {string[]} classifications - Array of classifications to look for
   * @returns {Object[]} - Array of matching ancestors
   */
  static getAncestorsByClassification(org, classifications = ['virtualTenant', 'region']) {
    if (!org || !org.parents || !Array.isArray(org.parents)) return [];

    return org.parents.filter(parent =>
      this.hasClassification(parent, classifications)
    );
  }

  /**
   * Find virtual tenant ID for a given organization
   * First checks if the org itself is a virtual tenant, then checks parents
   * @param {Object} org - The organization object
   * @returns {string|null} - The virtual tenant ID or null
   */
  static getVirtualTenantId(org) {
    if (!org) return null;

    // Check if the org itself is a virtual tenant
    if (this.isVirtualTenantOrRegion(org)) {
      return this.extractTenantId(org.id);
    }

    // Check parents for virtual tenant
    const virtualTenantParent = this.findParentByClassification(org);
    if (virtualTenantParent) {
      return this.extractTenantId(virtualTenantParent.id);
    }

    return null;
  }

  /**
   * Find virtual tenant ID for a role by searching through app organizations
   * @param {Object[]} appOrganizations - Array of app organization objects
   * @param {string} roleOrgId - The role's organization ID
   * @returns {string|null} - The virtual tenant ID or null
   */
  static findVirtualTenantForRole(appOrganizations, roleOrgId) {
    if (!appOrganizations || !roleOrgId) return null;

    // Try exact match first
    const exactMatch = this.findOrgById(appOrganizations, roleOrgId);
    if (exactMatch) {
      const tenantId = this.getVirtualTenantId(exactMatch);
      if (tenantId) return tenantId;
    }

    // Try partial match - find orgs where roleOrgId contains the org.id
    for (const org of appOrganizations) {
      if (roleOrgId.includes(org.id)) {
        const tenantId = this.getVirtualTenantId(org);
        if (tenantId) return tenantId;
      }
    }

    return null;
  }

  /**
   * Build a flattened hierarchy map for quick lookups
   * @param {Object[]} organizations - Array of organization objects
   * @returns {Map} - Map of org.id -> { org, virtualTenantId, parents }
   */
  static buildHierarchyMap(organizations) {
    if (!organizations) return new Map();

    const hierarchyMap = new Map();

    organizations.forEach(org => {
      const virtualTenantId = this.getVirtualTenantId(org);
      const virtualTenantParents = this.getAncestorsByClassification(org);

      hierarchyMap.set(org.id, {
        org,
        virtualTenantId,
        virtualTenantParents,
        isVirtualTenant: this.isVirtualTenantOrRegion(org)
      });
    });

    return hierarchyMap;
  }

  /**
   * Get organization path (chain of parent names/ids)
   * @param {Object} org - The organization object
   * @param {string} property - Property to extract ('id' or 'name')
   * @returns {string[]} - Array of parent values leading to this org
   */
  static getOrganizationPath(org, property = 'id') {
    if (!org) return [];

    const path = [org[property]];

    if (org.parents && Array.isArray(org.parents)) {
      org.parents.forEach(parent => {
        if (parent[property]) {
          path.unshift(parent[property]);
        }
      });
    }

    return path.filter(Boolean);
  }

  /**
   * Check if one organization is an ancestor of another
   * @param {Object} potentialAncestor - The potential ancestor organization
   * @param {Object} descendant - The descendant organization
   * @returns {boolean}
   */
  static isAncestorOf(potentialAncestor, descendant) {
    if (!potentialAncestor || !descendant || !descendant.parents) return false;

    return descendant.parents.some(parent =>
      parent.id === potentialAncestor.id ||
      this.isAncestorOf(potentialAncestor, parent)
    );
  }

  /**
   * Check if an organization is a root node (has no parents)
   * @param {Object} org - The organization object
   * @returns {boolean}
   */
  static isRootNode(org) {
    return !org || !org.parents || org.parents.length === 0;
  }

  /**
   * Build a proper parent chain for an organization (without circular references)
   * @param {Object} parentOrg - The parent organization
   * @param {Object[]} existingParents - Existing parent chain
   * @returns {Object[]} - Updated parent chain
   */
  static buildParentChain(parentOrg, existingParents = []) {
    return [
      ...existingParents,
      {
        id: parentOrg.id,
        name: parentOrg.displayName || parentOrg.name,
        classification: parentOrg.classification,
        description: parentOrg.description
      }
    ];
  }

  /**
   * Recursively search for an organization in a tree structure
   * @param {Object[]} tree - The organization tree
   * @param {string} targetId - The ID to search for
   * @returns {Object|null} - Found organization or null
   */
  static findInTree(tree, targetId) {
    if (!Array.isArray(tree)) return null;

    for (const node of tree) {
      if (node.id === targetId) {
        return node;
      }
      if (node.children && Array.isArray(node.children) && node.children.length > 0) {
        const found = this.findInTree(node.children, targetId);
        if (found) return found;
      }
    }
    return null;
  }

  /**
   * Remove UI-specific fields from organization tree
   * @param {Object[]} tree - The organization tree
   * @param {string[]} fieldsToRemove - Fields to strip out
   * @returns {Object[]} - Cleaned tree
   */
  static cleanTreeData(tree, fieldsToRemove = ['hasSelectedDescendant', 'selected', 'expanded']) {
    if (!Array.isArray(tree)) return [];

    return tree.map((org) => {
      const cleaned = { ...org };
      fieldsToRemove.forEach(field => delete cleaned[field]);

      if (org.children && org.children.length > 0) {
        cleaned.children = this.cleanTreeData(org.children, fieldsToRemove);
      }

      return cleaned;
    });
  }
}

// Export for use in other modules
export default OrganizationUtils;