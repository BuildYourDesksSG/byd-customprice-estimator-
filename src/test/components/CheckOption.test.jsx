import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CheckOption from '../../components/ui/CheckOption'

describe('CheckOption', () => {
  it('renders label and formatted price', () => {
    render(<CheckOption label='Slim Drawer' price={39} checked={false} onChange={() => {}} />)
    expect(screen.getByText('Slim Drawer')).toBeInTheDocument()
    expect(screen.getByText('+$39.00')).toBeInTheDocument()
  })

  it('shows checkmark when checked', () => {
    const { container } = render(
      <CheckOption label='Drawer' price={39} checked={true} onChange={() => {}} />
    )
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('hides checkmark when unchecked', () => {
    const { container } = render(
      <CheckOption label='Drawer' price={39} checked={false} onChange={() => {}} />
    )
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })

  it('calls onChange with toggled value on click', () => {
    const onChange = vi.fn()
    render(<CheckOption label='Drawer' price={39} checked={false} onChange={onChange} />)
    fireEvent.click(screen.getByText('Drawer').closest('div[style]'))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('calls onChange with false when unchecking', () => {
    const onChange = vi.fn()
    render(<CheckOption label='Drawer' price={39} checked={true} onChange={onChange} />)
    fireEvent.click(screen.getByText('Drawer').closest('div[style]'))
    expect(onChange).toHaveBeenCalledWith(false)
  })

  it('blocks all selection and quantity interactions for a disabled option', () => {
    const onChange = vi.fn()
    const onQuantityChange = vi.fn()
    render(<CheckOption label='Drawer' price={39} checked qty={4} onChange={onChange}
      onQuantityChange={onQuantityChange} disabled disabledReason='Requires 60 cm depth.' />)
    const checkbox = screen.getByRole('checkbox', { name: 'Drawer' })
    const input = screen.getByRole('spinbutton', { name: 'Drawer quantity' })
    const increase = screen.getByRole('button', { name: 'Increase Drawer quantity' })
    const decrease = screen.getByRole('button', { name: 'Decrease Drawer quantity' })
    expect(checkbox).toHaveAttribute('aria-disabled', 'true')
    expect(checkbox).toHaveAttribute('aria-checked', 'false')
    expect(checkbox).toHaveAccessibleDescription('Requires 60 cm depth.')
    expect(input).toHaveValue(0)
    expect(input).toBeDisabled()
    expect(increase).toBeDisabled()
    expect(decrease).toBeDisabled()
    fireEvent.click(checkbox)
    fireEvent.keyDown(checkbox, { key: ' ' })
    fireEvent.click(increase)
    fireEvent.click(decrease)
    fireEvent.change(input, { target: { value: '2' } })
    expect(onChange).not.toHaveBeenCalled()
    expect(onQuantityChange).not.toHaveBeenCalled()
  })

  it('formats decimal accessory prices correctly', () => {
    render(<CheckOption label='Castors' price={39.9} checked={false} onChange={() => {}} />)
    expect(screen.getByText('+$39.90')).toBeInTheDocument()
  })
})
