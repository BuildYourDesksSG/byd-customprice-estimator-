import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import RectMaterialPanel from '../../components/calculators/RectMaterialPanel'
import LShapeMaterialPanel from '../../components/calculators/LShapeMaterialPanel'
import { parseManualFramePrice } from '../../utils/framePricing'
import { resolveLShapeFrameLegs } from '../../constants/lshapeDesk'

vi.mock('react-to-print', () => ({ useReactToPrint: () => vi.fn() }))

const print = () => screen.getByRole('button', { name: 'Print / Save as PDF' })
const field = () => screen.getByRole('textbox', { name: 'Frame price (SGD)' })
const enter = value => fireEvent.change(field(), { target: { value } })
const row = label => screen.getAllByText(label, { exact: true }).find(el => !el.closest('.byd-print-spec'))
const readTotal = label => Number(row(label).nextElementSibling.textContent.replace(/[^0-9.]/g, ''))
const frameChoice = text => screen.getByText(text, { exact: true })
const resize = (name, value) => {
  const input = screen.getByRole('spinbutton', { name: name + ' (cm)', exact: true })
  fireEvent.change(input, { target: { value: String(value) } })
  fireEvent.blur(input)
}

describe('Manual SGD frame price validation', () => {
  it.each([
    ['649',649], ['820.75',820.75], ['0.01',0.01], ['.50',0.5],
    ['900.',900], [' 600.20 ',600.2], ['',null], ['0',null], ['-100',null],
    ['1e3',null], ['1.234',null], ['abc',null], ['Infinity',null],
    ['9999999999999999999',null], ['1,000',null],
  ])('parses %j as %j', (input, expected) => {
    expect(parseManualFramePrice(input)).toBe(expected)
  })

  it('keeps Others L-Shape selected when changing dimensions', () => {
    expect(resolveLShapeFrameLegs('others', 70, 110, 50)).toBe('others')
    expect(resolveLShapeFrameLegs('others', 80, 180, 80)).toBe('others')
  })
})

describe.each(['mdf', 'solid'])('Rectangular (%s)', materialKey => {
  it('supports direct custom price input, dimension-driven custom selection and printing', () => {
    const { container } = render(<RectMaterialPanel materialKey={materialKey} />)
    expect(screen.queryByLabelText('Frame price (SGD)')).not.toBeInTheDocument()
    const standardTotal = readTotal('Estimated Total')
    fireEvent.click(frameChoice('Build Your Desks™ Custom Frame'))
    expect(field()).toHaveValue('649')
    const defaultCustomTotal = readTotal('Estimated Total')
    enter('825.75')
    expect(row('Frame (Build Your Desks™ Custom Frame)').nextElementSibling).toHaveTextContent('$825.75')
    expect(readTotal('Estimated Total') - defaultCustomTotal).toBeCloseTo(176.75, 2)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Wireless Charging Module (HG41)' }))
    expect(readTotal('Estimated Total') - defaultCustomTotal).toBeCloseTo(225.75, 2)
    for (const invalid of ['', '-1', '0', 'abc', '3.141']) {
      enter(invalid)
      expect(print()).toBeDisabled()
      expect(row('Estimated Total').nextElementSibling).toHaveTextContent('—')
      expect(field()).toHaveAttribute('aria-invalid', 'true')
      fireEvent.click(print())
      expect(container.querySelector('.byd-print-spec')).not.toBeInTheDocument()
    }
    enter('850.25')
    expect(print()).toBeEnabled()
    fireEvent.click(frameChoice('Build Your Desks™ Pro'))
    expect(screen.queryByLabelText('Frame price (SGD)')).not.toBeInTheDocument()
    expect(readTotal('Estimated Total')).toBeCloseTo(standardTotal + 49, 2)
    resize('Length',181)
    expect(field()).toHaveValue('850.25')
    expect(screen.queryByText('Build Your Desks™ Pro', { exact: true })).not.toBeInTheDocument()
    expect(screen.queryByText('Build Your Desks™ Lite', { exact: true })).not.toBeInTheDocument()
    expect(row('Frame (Build Your Desks™ Custom Frame)').nextElementSibling).toHaveTextContent('$850.25')
    fireEvent.click(print())
    const pdf = within(container.querySelector('.byd-print-spec'))
    expect(pdf.getByText('Frame (Build Your Desks™ Custom Frame)').nextElementSibling).toHaveTextContent('$850.25')
    expect(pdf.getByText('Estimated Total').nextElementSibling.textContent).toBe(row('Estimated Total').nextElementSibling.textContent)
  }, 15000)
})

describe.each(['mfc', 'solid'])('L-Shape (%s)', materialKey => {
  it('offers Others alongside eligible frame types, requires a price, and prints the correct estimate', () => {
    const { container } = render(<LShapeMaterialPanel materialKey={materialKey} />)
    const frameGroup = within(screen.getByRole('group', { name: 'Frame type' }))
    const others = () => frameGroup.getByRole('button', { name: /Others L-Shape/ })
    const three = () => frameGroup.getByRole('button', { name: /L-Shape 3 Legs/ })
    expect(three()).toHaveAttribute('aria-pressed','true')
    expect(frameGroup.queryByRole('button', { name: /L-Shape 2 Legs/ })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Frame price (SGD)')).not.toBeInTheDocument()
    const base = readTotal('Total')
    fireEvent.click(others())
    expect(field()).toHaveValue('')
    expect(print()).toBeDisabled()
    expect(row('Total').nextElementSibling).toHaveTextContent('—')
    if (materialKey === 'mfc') expect(screen.queryByText('Please select another available MFC colour to continue.')).not.toBeInTheDocument()
    enter('825.50')
    expect(print()).toBeEnabled()
    expect(readTotal('Total') - base).toBeCloseTo(126.5, 2)
    fireEvent.click(three())
    expect(readTotal('Total')).toBeCloseTo(base, 2)
    expect(screen.queryByLabelText('Frame price (SGD)')).not.toBeInTheDocument()
    fireEvent.click(others())
    expect(field()).toHaveValue('825.50')
    resize('L2 Length',110)
    resize('L2 Width',50)
    expect(frameGroup.getByRole('button', { name: /L-Shape 2 Legs/ })).toBeInTheDocument()
    expect(others()).toHaveAttribute('aria-pressed','true')
    resize('L2 Length',111)
    expect(frameGroup.queryByRole('button', { name: /L-Shape 2 Legs/ })).not.toBeInTheDocument()
    expect(others()).toHaveAttribute('aria-pressed','true')
    expect(field()).toHaveValue('825.50')
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sliding Socket v.3 (HG23)' }))
    fireEvent.click(print())
    const pdf = within(container.querySelector('.byd-print-spec'))
    expect(pdf.getByText('Frame (Others L-Shape)').nextElementSibling).toHaveTextContent('$825.50')
    expect(pdf.getByText('Estimated Total').nextElementSibling.textContent).toBe(row('Total').nextElementSibling.textContent)
  }, 15000)
})

it('does not bypass MFC colour validation when a custom frame price is supplied', () => {
  const { container } = render(<LShapeMaterialPanel materialKey='mfc' />)
  const palette = within(container.querySelector('.byd-mfc-colour-grid'))
  fireEvent.click(palette.getByText('WK-304', { exact: true }).closest('button'))
  fireEvent.click(screen.getByRole('button', { name: /Others L-Shape/ }))
  enter('900')
  expect(print()).toBeEnabled()
  resize('L2 Length',121)
  expect(print()).toBeDisabled()
  expect(screen.getByText('Please select another available MFC colour to continue.')).toBeInTheDocument()
  fireEvent.click(palette.getByText('WK-301', { exact: true }).closest('button'))
  expect(print()).toBeEnabled()
  expect(field()).toHaveValue('900')
})
