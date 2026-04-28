import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import RoleListTableRecordRow from '../../src/components/tables/RoleListTableRecordRow.vue'
import { IonRow, IonCol, IonButton, IonIcon } from '@ionic/vue'

describe('RoleListTableRecordRow.vue', () => {
  let wrapper: any

  const role = {
    id: 1,
    name: 'Admin',
    app: 'App A',
    org: 'Org X',
  }

  const columns = [
    { id: 1, field: 'name', displayName: 'Name' },
    { id: 2, field: 'app', displayName: 'App' },
    { id: 3, field: 'org', displayName: 'Org' },
  ]

  beforeEach(() => {
    wrapper = mount(RoleListTableRecordRow, {
      props: {
        role,
        columns,
      },
      global: {
        components: { IonRow, IonCol, IonButton, IonIcon },
      },
    })
  })

  it('renders columns with role data correctly', () => {
    const cols = wrapper.findAll('ion-col')
    // Filter out action column
    const dataCols = cols.filter((col) => !col.classes().includes('actions-column'))

    columns.forEach((col, index) => {
      expect(dataCols[index].text()).toContain(role[col.field])
    })
  })

  it('emits "view" event with role when row is clicked', async () => {
    await wrapper.findComponent(IonRow).trigger('click')
    expect(wrapper.emitted('view')).toBeTruthy()
    expect(wrapper.emitted('view')[0]).toEqual([role])
  })

  it('emits "view" event with role when ion-icon is clicked', async () => {
    const icon = wrapper.find('ion-icon[role="button"]')
    await icon.trigger('click')
    expect(wrapper.emitted('view')).toBeTruthy()
    expect(wrapper.emitted('view')[0]).toEqual([role])
  })

  it('does not emit "edit" when ion-icon is clicked', async () => {
    const icon = wrapper.find('ion-icon[role="button"]')
    await icon.trigger('click')
    expect(wrapper.emitted('edit')).toBeFalsy()
  })

  it('does not emit "edit" or "view" events before interaction', () => {
    expect(wrapper.emitted('edit')).toBeFalsy()
    expect(wrapper.emitted('view')).toBeFalsy()
  })

  it('renders action button with correct icon', () => {
    const ionIcon = wrapper.findComponent(IonIcon)
    expect(ionIcon.exists()).toBe(true)
    expect(ionIcon.props('icon')).toBeDefined()
  })

  it('handles empty columns array gracefully', async () => {
    await wrapper.setProps({ columns: [] })
    expect(wrapper.findAll('ion-col').length).toBe(1) // Only action column should exist
    expect(wrapper.text()).not.toContain(role.name)
  })

  it('handles role fields with empty strings', async () => {
    await wrapper.setProps({
      role: { id: 2, name: '', app: '', org: '' },
    })
    const dataCols = wrapper
      .findAll('ion-col')
      .filter((col) => !col.classes().includes('actions-column'))
    // Component should display empty strings for empty values
    dataCols.forEach((col) => {
      expect(col.text()).toBe('')
    })
  })

  it('sets the id attribute on ion-row correctly', () => {
    const ionRow = wrapper.find('ion-row')
    expect(ionRow.attributes('id')).toBe(`hover-trigger-${role.id}`)
  })
})
