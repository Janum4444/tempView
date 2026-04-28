# Goal Description

The current process for managing user roles in `UserAccessDetail.vue` is cumbersome. While removing roles involves selecting checkboxes and clicking a button, adding or modifying roles opens the `UserSetupModal`. This modal is a multi-step wizard designed for user setup, making simple role additions feel like a "heavy process."

The objective is to simplify this process, allowing users to add, update, and remove roles with minimal clicks and friction.

## Current Implementation Summary
1. **Viewing:** Roles are fetched and displayed in a data grid.
2. **Removing:** Checkboxes are used to select roles, followed by clicking "Remove Roles" and confirming a prompt.
3. **Adding/Managing:** Clicking "Manage Access" opens `UserSetupModal`, a wizard starting at the applications step. The user has to navigate through this wizard, modify the state, and finish the setup to update roles. This is robust but not optimized for quick, one-off role changes.

---

## Proposed Approaches

### Approach 1: Quick Add/Edit Slide-over Panel (Recommended)
Instead of opening the heavy `UserSetupModal`, we introduce a lightweight "Quick Manage Role" slide-over panel or focused simple modal. 
- **Adding:** A new "Add Role" button triggers the panel. The panel only contains cascaded dropdowns (Application -> Organization -> Tenant -> Role). The user selects the combination and clicks "Assign".
- **Removing:** Replace the checkbox-based removal with a 1-click "Trash" icon action on each row in the data grid. We can optionally show a lightweight confirmation popup or use a toast notification with an "Undo" button to keep clicks minimal.

### Approach 2: Inline Data Grid Editing
Transform the current read-only data grid into an editable grid.
- **Adding:** A persistent empty row at the top or bottom of the grid with dropdowns for Application, Organization, Tenant, and Role. Once filled, an "Add" button saves it to the user's profile.
- **Removing:** A trash can icon at the end of each row for quick removal.
- **Pros:** Zero modal context switching. Extremely fast for power users.
- **Cons:** Can be complex to implement cleanly if the cascaded dropdowns have a lot of data or take time to load.

### Approach 3: Application-Grouped Multiselect Cards
Redesign the `UserAccessDetail.vue` UI to group roles by Application.
- Under each Application card, display a multiselect dropdown or a list of toggles for all available roles within that organization/tenant.
- **Adding/Removing:** The user simply toggles the role on or off.
- **Saving:** Changes can either be auto-saved instantly or collected and saved with a single "Save Changes" floating action button.
- **Pros:** Most visual and easiest to understand at a glance.
- **Cons:** Requires a significant UI redesign of the current table view.

---

## Recommended Implementation Plan (Based on Approach 1)

Approach 1 is the most balanced. It keeps the current, well-understood table view but drastically cuts down the clicks for adding and removing roles.

### 1. Simplify Role Removal (1-Click Action)
- **UI Change:** Add an `Actions` column to the `UserAccessDetail.vue` data grid. Add a "Trash/Remove" icon button for each role.
- **Logic Change:** When clicked, it bypasses the checkbox selection. We can use `alertController` for a quick confirmation (1 click + 1 confirm click) and then immediately call the backend update logic currently found in `removeRoles()`.
- **Remove Old UI:** Deprecate the checkbox column and the main "Remove Roles" button if desired, cleaning up the UI.

### 2. Create `QuickAddRoleModal.vue`
- **UI:** A small modal containing 4 `CustomSelect` components:
  1. Select Application
  2. Select Organization (filtered by selected app)
  3. Select Tenant (filtered by selected org)
  4. Select Role (filtered by previous selections)
- **Action:** A single "Assign Role" button.
- **Logic Change:** Upon clicking "Assign Role", the component directly updates the user context via `userCreationStore.updateUserWithUserContext(...)` without routing the user through the multi-step `UserSetupModal`.

### 3. Update `UserAccessDetail.vue`
- Change the "Manage Access" button to "Add Role" (or keep Manage Access and add "Quick Add Role").
- Wire the button to open the new `QuickAddRoleModal.vue`.
- Upon modal dismissal, trigger `prepareUser()` to refresh the grid.

## User Review Required

> [!IMPORTANT]  
> Please review the three approaches above. Approach 1 (Slide-over/Simple Modal + 1-Click Delete) is recommended as it provides the best balance of minimal clicks without overcomplicating the table UI. Do you agree with this direction, or would you prefer Approach 2 (Inline editing) or Approach 3 (Toggles)?

## Open Questions

1. **Role Constraints:** Can a user be assigned multiple roles per Application/Organization/Tenant, or just one? (This affects how the dropdowns in the quick-add modal should behave).
2. **Confirmation Prompts:** For the fastest experience, would you prefer removing the confirmation dialog when deleting a role, perhaps using a toast notification instead, or is an "Are you sure?" confirmation mandatory for safety?
3. **Legacy Apps:** The current code has heavy handling for "Legacy Role SymLinks". Does the new Quick Add process need to support assigning legacy roles, or only modern application roles?
