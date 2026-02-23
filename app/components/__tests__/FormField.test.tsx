import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormField } from '../FormField'

describe('FormField Component', () => {
  describe('Rendering', () => {
    it('should render label correctly', () => {
      render(<FormField id="test" label="Test Label" />)
      expect(screen.getByText('Test Label')).toBeInTheDocument()
    })

    it('should render input element with correct id', () => {
      render(<FormField id="test-input" label="Test" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('id', 'test-input')
    })

    it('should render input with default type="text"', () => {
      render(<FormField id="test" label="Test" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('type', 'text')
    })

    it('should render different input types correctly', () => {
      const { rerender } = render(<FormField id="email" label="Email" type="email" />)
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email')

      rerender(<FormField id="password" label="Password" type="password" />)
      expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')

      rerender(<FormField id="number" label="Number" type="number" />)
      expect(screen.getByRole('spinbutton')).toHaveAttribute('type', 'number')
    })

    it('should render helper text when provided', () => {
      render(
        <FormField id="test" label="Test" helperText="This is helper text" />
      )
      expect(screen.getByText('This is helper text')).toBeInTheDocument()
    })

    it('should not render helper text when not provided', () => {
      render(<FormField id="test" label="Test" />)
      const helperText = screen.queryByText(/helper/i)
      expect(helperText).not.toBeInTheDocument()
    })

    it('should render error message when provided', () => {
      render(<FormField id="test" label="Test" error="This field is required" />)
      expect(screen.getByText('This field is required')).toBeInTheDocument()
    })

    it('should display required asterisk when required prop is true', () => {
      render(<FormField id="test" label="Test" required />)
      const asterisk = screen.getByText('*')
      expect(asterisk).toBeInTheDocument()
      expect(asterisk).toHaveAttribute('aria-label', 'required')
    })
  })

  describe('Accessibility', () => {
    it('should associate label with input using htmlFor', () => {
      render(<FormField id="test-input" label="Test Label" />)
      const label = screen.getByText('Test Label')
      expect(label).toHaveAttribute('for', 'test-input')
    })

    it('should set aria-invalid to true when error is present', () => {
      render(<FormField id="test" label="Test" error="Error message" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('aria-invalid', 'true')
    })

    it('should not set aria-invalid when no error', () => {
      render(<FormField id="test" label="Test" />)
      const input = screen.getByRole('textbox')
      expect(input).not.toHaveAttribute('aria-invalid')
    })

    it('should set aria-describedby when helper text is present', () => {
      render(<FormField id="test" label="Test" helperText="Helper text" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('aria-describedby', 'test-helper')
    })

    it('should set aria-describedby when error is present', () => {
      render(<FormField id="test" label="Test" error="Error message" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('aria-describedby', 'test-error')
    })

    it('should set aria-required when required prop is true', () => {
      render(<FormField id="test" label="Test" required />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('aria-required', 'true')
    })

    it('should have error message with role="alert"', () => {
      render(<FormField id="test" label="Test" error="Error message" />)
      const errorMessage = screen.getByText('Error message')
      expect(errorMessage).toHaveAttribute('role', 'alert')
    })

    it('should have correct id on error message element', () => {
      render(<FormField id="my-field" label="Test" error="Error message" />)
      const errorMessage = screen.getByText('Error message')
      expect(errorMessage).toHaveAttribute('id', 'my-field-error')
    })

    it('should have correct id on helper text element', () => {
      render(<FormField id="my-field" label="Test" helperText="Helper text" />)
      const helperText = screen.getByText('Helper text')
      expect(helperText).toHaveAttribute('id', 'my-field-helper')
    })
  })

  describe('Validation States', () => {
    it('should apply error styles when error prop is provided', () => {
      render(<FormField id="test" label="Test" error="Error message" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveClass('border-red-500')
      expect(input).toHaveClass('bg-red-50')
    })

    it('should apply success styles when isValid is true', () => {
      render(<FormField id="test" label="Test" isValid />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveClass('border-green-500')
      expect(input).toHaveClass('bg-green-50')
    })

    it('should apply default styles when no error and not validated', () => {
      render(<FormField id="test" label="Test" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveClass('border-gray-300')
    })

    it('should prioritize error state over success state', () => {
      render(<FormField id="test" label="Test" error="Error" isValid />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveClass('border-red-500')
      expect(input).not.toHaveClass('border-green-500')
    })
  })

  describe('Size Variants', () => {
    it('should render small size by default when size="sm"', () => {
      render(<FormField id="test" label="Test" size="sm" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveClass('px-3', 'py-1.5', 'text-sm')
    })

    it('should render medium size by default when size="md"', () => {
      render(<FormField id="test" label="Test" size="md" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveClass('px-4', 'py-2', 'text-base')
    })

    it('should render large size when size="lg"', () => {
      render(<FormField id="test" label="Test" size="lg" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveClass('px-5', 'py-3', 'text-lg')
    })

    it('should use medium size when no size prop is provided', () => {
      render(<FormField id="test" label="Test" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveClass('px-4', 'py-2', 'text-base')
    })
  })

  describe('User Interactions', () => {
    it('should allow user to type in the input', async () => {
      const user = userEvent.setup()
      render(<FormField id="test" label="Test" />)
      const input = screen.getByRole('textbox')
      await user.type(input, 'Hello World')
      expect(input).toHaveValue('Hello World')
    })

    it('should call onChange handler when input changes', async () => {
      const user = userEvent.setup()
      const handleChange = vi.fn()
      render(<FormField id="test" label="Test" onChange={handleChange} />)
      const input = screen.getByRole('textbox')
      await user.type(input, 'a')
      expect(handleChange).toHaveBeenCalledTimes(1)
    })

    it('should call onFocus handler when input is focused', async () => {
      const user = userEvent.setup()
      const handleFocus = vi.fn()
      render(<FormField id="test" label="Test" onFocus={handleFocus} />)
      const input = screen.getByRole('textbox')
      await user.click(input)
      expect(handleFocus).toHaveBeenCalledTimes(1)
    })

    it('should call onBlur handler when input loses focus', async () => {
      const user = userEvent.setup()
      const handleBlur = vi.fn()
      render(<FormField id="test" label="Test" onBlur={handleBlur} />)
      const input = screen.getByRole('textbox')
      await user.click(input)
      await user.tab() // Move focus away
      expect(handleBlur).toHaveBeenCalledTimes(1)
    })

    it('should be disabled when disabled prop is true', () => {
      render(<FormField id="test" label="Test" disabled />)
      const input = screen.getByRole('textbox')
      expect(input).toBeDisabled()
    })

    it('should be readonly when readOnly prop is true', () => {
      render(<FormField id="test" label="Test" readOnly />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('readonly')
    })

    it('should not allow typing when disabled', async () => {
      const user = userEvent.setup()
      render(<FormField id="test" label="Test" disabled />)
      const input = screen.getByRole('textbox')
      await user.type(input, 'a')
      expect(input).toHaveValue('')
    })
  })

  describe('Focus States', () => {
    it('should apply focus ring styles when focused', async () => {
      const user = userEvent.setup()
      render(<FormField id="test" label="Test" />)
      const input = screen.getByRole('textbox')
      await user.click(input)
      expect(input).toHaveFocus()
      // The focus ring is applied via CSS :focus-within or :focus
    })
  })

  describe('Additional Props', () => {
    it('should pass placeholder prop to input', () => {
      render(<FormField id="test" label="Test" placeholder="Enter text" />)
      const input = screen.getByPlaceholderText('Enter text')
      expect(input).toBeInTheDocument()
    })

    it('should pass name prop to input', () => {
      render(<FormField id="test" label="Test" name="fieldName" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('name', 'fieldName')
    })

    it('should pass autoComplete prop to input', () => {
      render(<FormField id="test" label="Test" autoComplete="off" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('autoComplete', 'off')
    })

    it('should pass maxLength prop to input', () => {
      render(<FormField id="test" label="Test" maxLength={10} />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveAttribute('maxlength', '10')
    })

    it('should pass min and max props to number input', () => {
      render(<FormField id="test" label="Test" type="number" min={0} max={100} />)
      const input = screen.getByRole('spinbutton')
      expect(input).toHaveAttribute('min', '0')
      expect(input).toHaveAttribute('max', '100')
    })

    it('should apply custom className to input when provided', () => {
      render(<FormField id="test" label="Test" inputClassName="custom-class" />)
      const input = screen.getByRole('textbox')
      expect(input).toHaveClass('custom-class')
    })

    it('should apply custom containerClassName when provided', () => {
      const { container } = render(
        <FormField id="test" label="Test" containerClassName="container-class" />
      )
      const formField = container.querySelector('.container-class')
      expect(formField).toBeInTheDocument()
    })
  })

  describe('Ref Forwarding', () => {
    it('should forward ref to input element', () => {
      const ref = { current: null as HTMLInputElement | null }
      render(<FormField id="test" label="Test" ref={ref} />)
      expect(ref.current).toBeInstanceOf(HTMLInputElement)
      expect(ref.current?.id).toBe('test')
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty error string as no error', () => {
      render(<FormField id="test" label="Test" error="" />)
      const input = screen.getByRole('textbox')
      expect(input).not.toHaveAttribute('aria-invalid', 'true')
    })

    it('should handle empty helperText string', () => {
      render(<FormField id="test" label="Test" helperText="" />)
      const input = screen.getByRole('textbox')
      expect(input).not.toHaveAttribute('aria-describedby')
    })

    it('should not render both error and helper text simultaneously', () => {
      render(
        <FormField id="test" label="Test" error="Error" helperText="Helper" />
      )
      expect(screen.getByText('Error')).toBeInTheDocument()
      expect(screen.queryByText('Helper')).not.toBeInTheDocument()
    })
  })

  describe('Component Display Name', () => {
    it('should have correct displayName', () => {
      expect(FormField.displayName).toBe('FormField')
    })
  })
})
