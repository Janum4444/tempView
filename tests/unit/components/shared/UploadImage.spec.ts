import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import UploadImage from './../../../../src/components/shared/UploadImage.vue';

describe('UploadImage Component', () => {
  let wrapper: any
  
  beforeEach(() => {
    wrapper = mount(UploadImage, {
      global: {
        mocks: {
          $t: (key: string) => key
        }
      }
    })
  })

  it('renders default avatar image when no imgUrl is provided', () => {
    const img = wrapper.find('img')
    expect(img.attributes('src')).toBe('https://ionicframework.com/docs/img/demos/avatar.svg')
  })

  it('renders custom image when imgUrl is provided', async () => {
    await wrapper.setData({ imgUrl: 'custom-image-url' })
    const img = wrapper.find('img')
    expect(img.attributes('src')).toBe('custom-image-url')
  })

  it('has a hidden file input', () => {
    const fileInput = wrapper.find('input[type="file"]')
    expect(fileInput.exists()).toBe(true)
    expect(fileInput.isVisible()).toBe(false)
  })

  it('triggers file input click when upload button is clicked', async () => {
    const mockClick = vi.fn()
    wrapper.vm.$refs.fileInput.click = mockClick
    
    const uploadButton = wrapper.find('[data-testid="uploadImage"]')
    await uploadButton.trigger('click')
    
    expect(mockClick).toHaveBeenCalled()
  })

  it('handles file upload correctly', async () => {
    const mockFile = new File(['test'], 'test.png', { type: 'image/png' })
    const mockEvent = { target: { files: [mockFile] } }

    const mockFileReader = {
      readAsDataURL: vi.fn(),
      onload: vi.fn(),
      result: 'data:image/png;base64,test'
    };
    
    vi.spyOn(window, 'FileReader').mockImplementation(function () { return mockFileReader });
    
    await wrapper.vm.handleFileUpload(mockEvent)
    
    expect(FileReader).toHaveBeenCalled()
    expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile)
    
    mockFileReader.onload({ target: { result: 'data:image/png;base64,test' } })
    expect(wrapper.vm.imgUrl).toBe('data:image/png;base64,test')
  })

  it('only accepts image files', () => {
    const fileInput = wrapper.find('input[type="file"]')
    expect(fileInput.attributes('accept')).toBe('image/*')
  })

  it('displays correct translation for upload button', () => {
    const uploadButton = wrapper.find('[data-testid="uploadImage"]')
    expect(uploadButton.text()).toBe('uploadImage')
  })

  it('has proper styling classes', () => {
    const uploadButton = wrapper.find('[data-testid="uploadImage"]')
    expect(uploadButton.classes()).toContain('btn')
    expect(uploadButton.classes()).toContain('btn-primary')
    expect(uploadButton.classes()).toContain('cloud')
  })
})
