import React, { InputHTMLAttributes, forwardRef } from 'react'

export interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /**
   * Label text for the form field
   */
  label: string

  /**
   * Error message to display
   */
  error?: string

  /**
   * Helper text to display below the input
   */
  helperText?: string

  /**
   * Indicates if the field has been validated successfully
   */
  isValid?: boolean

  /**
   * Unique identifier for the input element
   */
  id: string

  /**
   * Size variant of the input field
   */
  size?: 'sm' | 'md' | 'lg'

  /**
   * Additional CSS classes for the container
   */
  containerClassName?: string

  /**
   * Additional CSS classes for the input element
   */
  inputClassName?: string
}

/**
 * FormField - A reusable form input component with validation states
 *
 * @example
 * ```tsx
 * <FormField
 *   id="email"
 *   label="Email Address"
 *   type="email"
 *   error="Invalid email format"
 *   required
 * />
 * ```
 */
export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  (
    {
      label,
      error,
      helperText,
      isValid,
      id,
      size = 'md',
      containerClassName = '',
      inputClassName = '',
      className,
      type = 'text',
      ...props
    },
    ref
  ) => {
    const errorId = `${id}-error`
    const helperId = `${id}-helper`
    const hasError = !!error
    const hasDescription = hasError || !!helperText

    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-5 py-3 text-lg',
    }

    const baseInputClasses = [
      'w-full rounded-lg border transition-colors duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-0',
      'disabled:cursor-not-allowed disabled:opacity-50',
      sizeClasses[size],
    ]

    const stateClasses = hasError
      ? [
          'border-red-500 bg-red-50 text-red-900',
          'focus:ring-red-500 focus:border-red-500',
          'placeholder:text-red-400',
        ]
      : isValid
        ? [
            'border-green-500 bg-green-50 text-green-900',
            'focus:ring-green-500 focus:border-green-500',
            'placeholder:text-green-400',
          ]
        : [
            'border-gray-300 bg-white text-gray-900',
            'focus:ring-blue-500 focus:border-blue-500',
            'placeholder:text-gray-400',
            'hover:border-gray-400',
          ]

    const inputClasses = [
      ...baseInputClasses,
      ...stateClasses,
      inputClassName,
    ].filter(Boolean).join(' ')

    const labelClasses = [
      'block text-sm font-medium mb-1.5 transition-colors duration-200',
      hasError ? 'text-red-700' : isValid ? 'text-green-700' : 'text-gray-700',
    ].filter(Boolean).join(' ')

    const messageClasses = [
      'mt-1.5 text-sm transition-colors duration-200',
      hasError ? 'text-red-600' : 'text-gray-500',
    ].filter(Boolean).join(' ')

    return (
      <div className={`flex flex-col ${containerClassName}`.trim()}>
        <label
          htmlFor={id}
          className={labelClasses}
        >
          {label}
          {props.required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
        </label>

        <input
          ref={ref}
          id={id}
          type={type}
          aria-invalid={hasError ? 'true' : undefined}
          aria-describedby={hasDescription ? (hasError ? errorId : helperId) : undefined}
          aria-required={props.required ? 'true' : undefined}
          className={inputClasses}
          {...props}
        />

        {hasError && (
          <p id={errorId} className={messageClasses} role="alert">
            {error}
          </p>
        )}

        {!hasError && helperText && (
          <p id={helperId} className={messageClasses}>
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

FormField.displayName = 'FormField'
