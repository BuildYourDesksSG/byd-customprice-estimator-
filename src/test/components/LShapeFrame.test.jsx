import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import LShapeMaterialPanel from '../../components/calculators/LShapeMaterialPanel'
import { canUseLShapeTwoLegs, resolveLShapeFrameLegs } from '../../constants/lshapeDesk'

vi.mock('react-to-print', () => ({ useReactToPrint: () => vi.fn() }))

describe('L-shape frame limits', () => {
  it.each([
    [69, 109, 49, true],
    [70, 109, 49, true], [71, 109, 49, false],
    [69, 110, 49, true], [69, 111, 49, false],
    [69, 109, 50, true], [69, 109, 51, false],
    [70, 110, 50, true],
  ])('validates w1=%i, l2=%i, w2=%i', (w1, l2, w2, allowed) => {
    expect(canUseLShapeTwoLegs(w1, l2, w2)).toBe(allowed)
    expect(resolveLShapeFrameLegs(2, w1, l2, w2)).toBe(allowed ? 2 : 3)
    expect(resolveLShapeFrameLegs(3, w1, l2, w2)).toBe(3)
  })
})

describe.each(['mfc', 'solid'])('L-shape %s frame selection', (materialKey) => {
  it('updates estimate and print spec, and forces three legs when dimensions are invalid', () => {
    const { container } = render(<LShapeMaterialPanel materialKey={materialKey} />)
    const frameGroup = within(screen.getByRole('group', { name: 'Frame type' }))
    const change = (index, value) => fireEvent.change(screen.getAllByRole('slider')[index], { target: { value: String(value) } })
    expect(frameGroup.queryByRole('button', { name: /L-Shape 2 Legs/ })).not.toBeInTheDocument()
    expect(frameGroup.getByRole('button', { name: /L-Shape 3 Legs/ })).toHaveAttribute('aria-pressed', 'true')
    change(1, 70)
    change(2, 110)
    change(3, 50)
    const readTotal = () => Number(screen.getByText('Total', { exact: true }).nextElementSibling.textContent.replace(/[^\d.]/g, ''))
    const threeLegTotal = readTotal()
    fireEvent.click(frameGroup.getByRole('button', { name: /L-Shape 2 Legs/ }))
    expect(readTotal()).toBeCloseTo(threeLegTotal - 100, 2)
    const twoLegTotal = readTotal()
    const frameCard = screen.getByRole('group', { name: 'Frame type' }).parentElement
    fireEvent.click(within(frameCard).getByText('White', { exact: true }))
    expect(screen.getByText('Frame (2-Leg L-Shape · White)')).toBeInTheDocument()
    expect(readTotal()).toBe(twoLegTotal)
    for (const [index, invalid, valid] of [[1, 71, 70], [2, 111, 110], [3, 51, 50]]) {
      change(index, invalid)
      expect(frameGroup.queryByRole('button', { name: /L-Shape 2 Legs/ })).not.toBeInTheDocument()
      expect(screen.getByText('Frame (3-Leg L-Shape · White)')).toBeInTheDocument()
      change(index, valid)
      expect(frameGroup.getByRole('button', { name: /L-Shape 3 Legs/ })).toHaveAttribute('aria-pressed', 'true')
      fireEvent.click(frameGroup.getByRole('button', { name: /L-Shape 2 Legs/ }))
    }
    fireEvent.click(screen.getByRole('button', { name: /Print \/ Save as PDF/ }))
    const pdf = within(container.querySelector('.byd-print-spec'))
    expect(pdf.getByText('Frame (2-Leg L-Shape)')).toBeInTheDocument()
    expect(pdf.getByText('$599.00')).toBeInTheDocument()
    expect(pdf.getByText('Frame Colour').nextElementSibling).toHaveTextContent('White')
  })
})
