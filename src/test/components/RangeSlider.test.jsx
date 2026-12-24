import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import RangeSlider from '../../components/ui/RangeSlider'
import RectCalculator from '../../components/calculators/RectCalculator'
import LShapeCalculator from '../../components/calculators/LShapeCalculator'

function Harness({ onSet = () => {} }) {
  const [value, setValue] = useState(140)
  return <RangeSlider label="Length" value={value} set={(next) => { setValue(next); onSet(next) }} min={80} max={260} />
}

describe('Direct size entry', () => {
  it('accepts a whole typed value on Enter and synchronizes both controls', async () => {
    const user = userEvent.setup()
    const onSet = vi.fn()
    render(<Harness onSet={onSet} />)
    const input = screen.getByRole('spinbutton', { name: 'Length (cm)' })
    const slider = screen.getByRole('slider', { name: 'Length' })
    await user.clear(input)
    await user.type(input, '237')
    expect(slider).toHaveValue('140')
    expect(onSet).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(slider).toHaveValue('237')
    expect(input).toHaveValue(237)
    expect(input.nextElementSibling).toHaveTextContent('237cm')
    expect(onSet).toHaveBeenCalledExactlyOnceWith(237)
    fireEvent.change(slider, { target: { value: '180' } })
    expect(input).toHaveValue(180)
    expect(input.nextElementSibling).toHaveTextContent('180cm')
  })

  it.each([['1',80], ['999',260], ['167.7',168], ['',140]])('normalizes %s on blur to %i', (typed, expected) => {
    render(<Harness />)
    const input = screen.getByRole('spinbutton')
    fireEvent.change(input, { target: { value: typed } })
    fireEvent.blur(input)
    expect(input).toHaveValue(expected)
    expect(screen.getByRole('slider')).toHaveValue(String(expected))
  })

  it('cancels editing with Escape', async () => {
    const user = userEvent.setup()
    const onSet = vi.fn()
    render(<Harness onSet={onSet}/>)
    const input = screen.getByRole('spinbutton')
    await user.clear(input)
    await user.type(input, '220')
    await user.keyboard('{Escape}')
    await user.tab()
    expect(input).toHaveValue(140)
    expect(onSet).not.toHaveBeenCalled()
  })

  it('uses the existing rectangular calculation and frame restrictions', () => {
    render(<RectCalculator />)
    const input = screen.getByRole('spinbutton', { name: 'Length (cm)' })
    fireEvent.change(input, { target: { value: '181' } })
    fireEvent.blur(input)
    expect(screen.getByRole('slider', { name: 'Length' })).toHaveValue('181')
    expect(screen.queryByText('Build Your Desks™ Pro')).not.toBeInTheDocument()
    expect(screen.queryByText('Build Your Desks™ Lite')).not.toBeInTheDocument()
    const depth = screen.getByRole('spinbutton', { name: 'Depth (cm)' })
    fireEvent.change(depth, { target: { value: '65' } })
    fireEvent.blur(depth)
    expect(screen.getByRole('slider', { name: 'Depth' })).toHaveValue('65')
  })

  it('provides independent direct entry for all four L-shaped dimensions', () => {
    render(<LShapeCalculator />)
    for (const [name, value] of [['L1 Length',160],['L1 Width',65],['L2 Length',100],['L2 Width',50]]) {
      const input = screen.getByRole('spinbutton', { name: name + ' (cm)' })
      fireEvent.change(input, { target: { value: String(value) } })
      fireEvent.blur(input)
      expect(screen.getByRole('slider', { name })).toHaveValue(String(value))
      expect(input).toHaveValue(value)
    }
  })
})
