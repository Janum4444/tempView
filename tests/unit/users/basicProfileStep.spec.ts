import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import BasicProfileStep from '../../../src/components/modals/user/BasicProfileStep.vue'
import PasswordSection from '../../../src/components/cards/BasicProfile/PasswordSection.vue'
import UserProfile from '../../../src/components/cards/BasicProfile/UserProfile.vue'

describe('BasicProfileStep.vue', () => {
  let wrapper: any

  beforeEach(() => {
    wrapper = mount(BasicProfileStep)
  })

  it('renders PasswordSection and UserProfile components', () => {
    expect(wrapper.findComponent(PasswordSection).exists()).toBe(true)
    expect(wrapper.findComponent(UserProfile).exists()).toBe(true)
  })

  // it('emits sectionComplete when PasswordSection emits sectionComplete', async () => {
  //   const passwordSection = wrapper.findComponent(PasswordSection)
  //   await passwordSection.vm.$emit('sectionComplete', true)

  //   expect(wrapper.emitted('sectionComplete')).toBeTruthy()
  //   expect(wrapper.emitted('sectionComplete')[0]).toEqual([
  //     { section: 'password', status: true },
  //   ])
  // })

  // it('emits sectionComplete when UserProfile emits sectionComplete', async () => {
  //   const userProfile = wrapper.findComponent(UserProfile)
  //   await userProfile.vm.$emit('sectionComplete', true)

  //   expect(wrapper.emitted('sectionComplete')).toBeTruthy()
  //   expect(wrapper.emitted('sectionComplete')[0]).toEqual([
  //     { section: 'profile', status: true },
  //   ])
  // })

  it('updates passwordMethod when PasswordSection emits passwordMethodChange', async () => {
    const passwordSection = wrapper.findComponent(PasswordSection)
    await passwordSection.vm.$emit('passwordMethodChange', 'manual')

    expect(wrapper.vm.passwordMethod).toBe('manual')
    const userProfile = wrapper.findComponent(UserProfile)
    expect(userProfile.props('passwordMethod')).toBe('manual')
  })
})
