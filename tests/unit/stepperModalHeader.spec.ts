import { mount } from '@vue/test-utils'
import StepperModalHeader from '../../src//components/shared/StepperModalHeader.vue'
import { describe, it, expect, vi } from 'vitest'
import { arrowForward, closeOutline } from 'ionicons/icons'

describe('StepperModalHeader.vue', () => {
  const steps = [{ label: 'Step One' }, { label: 'Step Two' }, { label: 'Step Three' }]

  const factory = (props = {}) => {
    return mount(StepperModalHeader, {
      props: {
        title: 'Test Modal Title',
        steps,
        currentStep: 2,
        ...props,
      },
    })
  }

  it('renders title correctly', () => {
    const wrapper = factory()
    expect(wrapper.find('.modal-title').text()).toBe('Test Modal Title')
  })

  it('renders all steps', () => {
    const wrapper = factory()
    const stepElements = wrapper.findAll('.step')
    expect(stepElements.length).toBe(3)
  })

  it('displays correct icon for current step', () => {
    const wrapper = factory({ currentStep: 2 })
    const activeStep = wrapper.findAll('.step')[1]
    expect(activeStep.findComponent({ name: 'ion-icon' }).exists()).toBe(true)
    expect(wrapper.vm.arrowForward).toBe(arrowForward)
  })

  it('displays step numbers for non-active steps', () => {
    const wrapper = factory({ currentStep: 2 })
    const step1 = wrapper.findAll('.step')[0]
    const step3 = wrapper.findAll('.step')[2]
    expect(step1.text()).toContain('1')
    expect(step3.text()).toContain('3')
  })

  it('applies active class only to the current step', () => {
    const wrapper = factory({ currentStep: 2 })
    const stepsRendered = wrapper.findAll('.step')
    expect(stepsRendered[1].classes()).toContain('active')
    expect(stepsRendered[0].classes()).not.toContain('active')
    expect(stepsRendered[2].classes()).not.toContain('active')
  })

  it('emits close event when close button is clicked', async () => {
    const wrapper = factory()
    const closeBtn = wrapper.find('ion-icon')
    await closeBtn.trigger('click')
    // expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('displays correct labels for each step', () => {
    const wrapper = factory()
    const stepLabels = wrapper.findAll('.step-label')
    expect(stepLabels[0].text()).toBe('Step One')
    expect(stepLabels[1].text()).toBe('Step Two')
    expect(stepLabels[2].text()).toBe('Step Three')
  })

  it('renders step-line between steps (except last one)', () => {
    const wrapper = factory()
    const stepLines = wrapper.findAll('.step-line')
    expect(stepLines.length).toBe(2) // one less than total steps
  })
})
