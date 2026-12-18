import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import RectMaterialPanel from '../../components/calculators/RectMaterialPanel'
import LShapeMaterialPanel from '../../components/calculators/LShapeMaterialPanel'
import { isDrawerDepthAvailable } from '../../constants/accessories'

vi.mock('react-to-print', () => ({ useReactToPrint: () => vi.fn() }))

const label = 'Slim Drawer Black/White'
const checkbox = () => screen.getByRole('checkbox', { name: label })
const quantity = () => screen.getByRole('spinbutton', { name: label + ' quantity' })
const plus = () => screen.getByRole('button', { name: 'Increase ' + label + ' quantity' })
const minus = () => screen.getByRole('button', { name: 'Decrease ' + label + ' quantity' })
const resize = (index, value) => fireEvent.change(screen.getAllByRole('slider')[index], { target: { value: String(value) } })
const estimateText = (text) => {
  const matches = screen.getAllByText(text, { exact: true }).filter(el => !el.closest('.byd-print-spec'))
  expect(matches).toHaveLength(1)
  return matches[0]
}
const total = (name) => Number(estimateText(name).nextElementSibling.textContent.replace(/[^0-9.]/g, ''))
const selectTwo = () => {
  fireEvent.click(plus())
  fireEvent.click(plus())
  expect(quantity()).toHaveValue(2)
  expect(checkbox()).toHaveAttribute('aria-checked', 'true')
  const line = estimateText('Slim Drawer × 2')
  expect(line.nextElementSibling).toHaveTextContent('$78.00')
}

function expectDisabled() {
  expect(checkbox()).toHaveAttribute('aria-disabled', 'true')
  expect(checkbox()).toHaveAttribute('aria-checked', 'false')
  expect(quantity()).toBeDisabled()
  expect(quantity()).toHaveValue(0)
  expect(plus()).toBeDisabled()
  expect(minus()).toBeDisabled()
  expect(screen.queryByText(/^Slim Drawer ×/)).not.toBeInTheDocument()
  fireEvent.click(checkbox())
  fireEvent.keyDown(checkbox(), { key: 'Enter' })
  fireEvent.click(plus())
  fireEvent.change(quantity(), { target: { value: '3' } })
  expect(quantity()).toHaveValue(0)
  expect(screen.queryByText(/^Slim Drawer ×/)).not.toBeInTheDocument()
}

function expectNoDrawerInPrint(container) {
  fireEvent.click(screen.getByRole('button', { name: 'Print / Save as PDF' }))
  const print = within(container.querySelector('.byd-print-spec'))
  expect(print.queryByText(/^Slim Drawer ×/)).not.toBeInTheDocument()
  expect(print.getByText('Cable Tray × 1')).toBeInTheDocument()
}

describe('Minimum drawer depth (60 cm inclusive)', () => {
  it.each([
    [[59], false], [[60], true], [[61], true],
    [[59, 59], false], [[60, 59], true], [[59, 60], true],
    [[70, 50], true], [[50, 70], true], [[60, 60], true],
  ])('checks tabletop depths %j', (depths, allowed) => {
    expect(isDrawerDepthAvailable(...depths)).toBe(allowed)
  })

  it.each(['mdf', 'solid'])('Rectangular %s disables drawer, clears its price and print row, and allows reselection at 60 cm', materialKey => {
    const { container } = render(<RectMaterialPanel materialKey={materialKey} />)
    resize(1, 60)
    expect(plus()).toBeEnabled()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Cable Tray Black/White' }))
    const before = total('Estimated Total')
    selectTwo()
    expect(total('Estimated Total') - before).toBeCloseTo(78)
    resize(1, 59)
    expectDisabled()
    expect(screen.getByText('Requires a minimum depth of 60 cm.')).toBeInTheDocument()
    expect(screen.getByText('Cable Tray × 1')).toBeInTheDocument()
    expectNoDrawerInPrint(container)
    resize(1, 60)
    expect(plus()).toBeEnabled()
    expect(quantity()).toHaveValue(0)
    expect(screen.queryByText(/^Slim Drawer ×/)).not.toBeInTheDocument()
    const newBase = total('Estimated Total')
    selectTwo()
    expect(total('Estimated Total') - newBase).toBeCloseTo(78)
  }, 15000)

  it.each(['mfc', 'solid'])('L-shape %s disables drawer only when BOTH sides are below 60 cm', materialKey => {
    const { container } = render(<LShapeMaterialPanel materialKey={materialKey} />)
    resize(1, 70)
    resize(3, 50)
    expect(plus()).toBeEnabled()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Cable Tray Black/White' }))
    const before = total('Total')
    selectTwo()
    expect(total('Total') - before).toBeCloseTo(78)
    resize(1, 60)
    expect(quantity()).toHaveValue(2)
    resize(1, 59)
    expectDisabled()
    expect(screen.getByText('At least one side must be 60 cm deep.')).toBeInTheDocument()
    expect(screen.getByText('Cable Tray × 1')).toBeInTheDocument()
    expectNoDrawerInPrint(container)
    resize(3, 60)
    expect(plus()).toBeEnabled()
    expect(quantity()).toHaveValue(0)
    const newBase = total('Total')
    selectTwo()
    expect(total('Total') - newBase).toBeCloseTo(78)
    resize(3, 59)
    expectDisabled()
    resize(1, 60)
    expect(plus()).toBeEnabled()
    expect(quantity()).toHaveValue(0)
  }, 15000)
})
