import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import LShapeMaterialPanel from '../../components/calculators/LShapeMaterialPanel'
import { isLShapeMfcColourAvailable, LSHAPE_MFC_COLOURS } from '../../constants/lshapeDesk'

vi.mock('react-to-print', () => ({ useReactToPrint: () => vi.fn() }))

const allCodes = [
  'WK-301', 'WK-303', 'WK-304', 'WK-305', 'WK-388',
  'WK-307', 'WK-311', 'WK-312', 'WK-313', 'WK-314',
  'WK-317', 'WK-318', 'WK-322', 'WK-323', 'WK-327',
]
const longCodes = ['WK-301', 'WK-307', 'WK-313']
const mediumCodes = [...longCodes, 'WK-311', 'WK-312']

const changeDimension = (index, value) => {
  fireEvent.change(screen.getAllByRole('slider')[index], {
    target: { value: String(value) },
  })
}

const renderMfc = () => {
  const { container } = render(<LShapeMaterialPanel materialKey='mfc' />)
  const palette = within(container.querySelector('.byd-mfc-colour-grid'))
  const swatch = code => palette.getByText(code, { exact: true }).closest('button')
  const print = () => screen.getByRole('button', { name: 'Print / Save as PDF' })
  return { container, palette, swatch, print }
}

describe('L-shape MFC colour catalogue', () => {
  it("uses the 15 supplied colour codes in Yang's requested order and has an image for every finish", () => {
    expect(LSHAPE_MFC_COLOURS.map(c => c.code)).toEqual(allCodes)
    expect(new Set(LSHAPE_MFC_COLOURS.map(c => c.id)).size).toBe(15)
    for (const colour of LSHAPE_MFC_COLOURS) {
      expect(existsSync(resolve('public', colour.image))).toBe(true)
    }
  })

  it.each([
    [90, allCodes],
    [120, allCodes],
    [121, mediumCodes],
    [150, mediumCodes],
    [151, longCodes],
    [180, longCodes],
    [181, []],
  ])('permits exactly the appropriate codes at L2 %i cm', (length, expected) => {
    const available = LSHAPE_MFC_COLOURS
      .filter(c => isLShapeMfcColourAvailable(c.id, length))
      .map(c => c.code)
    expect(available.sort()).toEqual([...expected].sort())
  })

  it('rejects missing/unknown selected colours', () => {
    expect(isLShapeMfcColourAvailable(null, 120)).toBe(false)
    expect(isLShapeMfcColourAvailable('wk302', 120)).toBe(false)
  })
})

describe('L-shape MFC selection and quote', () => {
  it('renders each MFC name on two separate lines with its code below', () => {
    const { swatch } = renderMfc()
    for (const colour of LSHAPE_MFC_COLOURS) {
      const button = swatch(colour.code)
      const lines = [...button.children[1].children].map(el => el.textContent)
      expect(lines).toEqual(colour.name.split(' '))
      expect(button.children[2]).toHaveTextContent(colour.code)
    }
  })

  it('greys out and disables exactly the unavailable options at each inclusive boundary', () => {
    const { swatch, print } = renderMfc()
    for (const [length, expected] of [
      [120, allCodes], [121, mediumCodes], [150, mediumCodes],
      [151, longCodes], [180, longCodes], [120, allCodes],
    ]) {
      changeDimension(2, length)
      for (const code of allCodes) {
        const option = swatch(code)
        if (expected.includes(code)) {
          expect(option).toBeEnabled()
        } else {
          expect(option).toBeDisabled()
          expect(option.firstElementChild).toHaveStyle({ filter: 'grayscale(1)', opacity: '0.38' })
        }
      }
      expect(swatch('WK-301')).toHaveAttribute('aria-pressed', 'true')
      expect(print()).toBeEnabled()
    }
  })

  it('clears an invalid 120 cm selection, prevents disabled clicks and blocks printing until reselection', () => {
    const { container, palette, swatch, print } = renderMfc()
    fireEvent.click(swatch('WK-304'))
    expect(swatch('WK-304')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Maximum L2 length').nextElementSibling).toHaveTextContent('120 cm')

    changeDimension(2, 121)
    expect(swatch('WK-304')).toBeDisabled()
    expect(palette.queryByRole('button', { pressed: true })).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Please select an available MFC colour')
    expect(print()).toBeDisabled()
    fireEvent.click(swatch('WK-304'))
    fireEvent.click(print())
    expect(container.querySelector('.byd-print-spec')).not.toBeInTheDocument()
    expect(palette.queryByRole('button', { pressed: true })).not.toBeInTheDocument()

    // Even after the old colour becomes available, no implicit reselection.
    changeDimension(2, 120)
    expect(swatch('WK-304')).toBeEnabled()
    expect(print()).toBeDisabled()
    fireEvent.click(swatch('WK-304'))
    expect(print()).toBeEnabled()
  })

  it('retains a 150 cm colour at the exact limit and requires reselection at 151 cm', () => {
    const { swatch, print } = renderMfc()
    changeDimension(2, 150)
    fireEvent.click(swatch('WK-312'))
    expect(swatch('WK-312')).toHaveAttribute('aria-pressed', 'true')
    expect(print()).toBeEnabled()
    changeDimension(2, 151)
    expect(swatch('WK-312')).toBeDisabled()
    expect(print()).toBeDisabled()
    fireEvent.click(swatch('WK-313'))
    expect(swatch('WK-313')).toHaveAttribute('aria-pressed', 'true')
    expect(print()).toBeEnabled()
  })

  it('ignores L1 length and both widths, and preserves the MFC price for a different colour', () => {
    const { swatch, print } = renderMfc()
    fireEvent.click(swatch('WK-317'))
    changeDimension(0, 180)
    changeDimension(1, 80)
    changeDimension(3, 80)
    expect(swatch('WK-317')).toHaveAttribute('aria-pressed', 'true')
    expect(swatch('WK-317')).toBeEnabled()
    expect(print()).toBeEnabled()
    const total = screen.getByText('Total', { exact: true }).nextElementSibling.textContent
    fireEvent.click(swatch('WK-301'))
    expect(screen.getByText('Total', { exact: true }).nextElementSibling.textContent).toBe(total)
  })

  it('passes the selected name, code and maximum L2 length to the printed quote', () => {
    const { container, swatch, print } = renderMfc()
    changeDimension(2, 150)
    fireEvent.click(swatch('WK-311'))
    expect(screen.getByText('Selected MFC colour').nextElementSibling).toHaveTextContent('Ivory Walnut (WK-311)')
    expect(screen.getByText('Maximum L2 length').nextElementSibling).toHaveTextContent('150 cm')
    fireEvent.click(print())
    const pdf = within(container.querySelector('.byd-print-spec'))
    expect(pdf.getByText('Colour', { exact: true }).nextElementSibling).toHaveTextContent('Ivory Walnut (WK-311)')
    expect(pdf.getByText('Maximum L2 length').nextElementSibling).toHaveTextContent('150 cm')
  })

  it('does not impose MFC restrictions or quote rows on Solid Wood at L2 180 cm', () => {
    const { container } = render(<LShapeMaterialPanel materialKey='solid' />)
    changeDimension(2, 180)
    expect(container.querySelector('.byd-mfc-colour-grid')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /American Red Oak/ })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: /American Red Oak/ }))
    expect(screen.getByRole('button', { name: /American Red Oak/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('Maximum L2 length')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Print / Save as PDF' }))
    const pdf = within(container.querySelector('.byd-print-spec'))
    expect(pdf.getByText('Wood Species').nextElementSibling).toHaveTextContent('American Red Oak')
    expect(pdf.queryByText('Maximum L2 length')).not.toBeInTheDocument()
  })
})
