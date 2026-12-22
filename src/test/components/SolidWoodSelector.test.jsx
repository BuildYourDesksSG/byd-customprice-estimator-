import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import RectMaterialPanel from '../../components/calculators/RectMaterialPanel'
import LShapeMaterialPanel from '../../components/calculators/LShapeMaterialPanel'
import { ALL_SOLID_WOOD_SPECIES, SOLID_WOOD_SPECIES, SINGLE_SLAB_SPECIES, SINGLE_SLAB_EDGE_STYLES } from '../../constants/solidWood'

vi.mock('react-to-print', () => ({ useReactToPrint: () => vi.fn() }))

describe('BYD Wood Matte catalogue', () => {
  it('retains all eight side-jointed choices in ascending price order', () => {
    expect(SOLID_WOOD_SPECIES.map(wood => wood.rate)).toEqual([275, 310, 375, 400, 430, 450, 470, 650])
    expect(SOLID_WOOD_SPECIES.every(wood => wood.unit === 'm²')).toBe(true)
  })

  it('contains the two single slabs with per-linear-metre pricing and all supplied photos', () => {
    expect(SINGLE_SLAB_SPECIES.map(({ name, rate, unit }) => ({ name, rate, unit }))).toEqual([
      { name: 'Suar Single Slab', rate: 720, unit: 'm' },
      { name: 'Walnut Single Slab', rate: 2100, unit: 'm' },
    ])
    expect(new Set(ALL_SOLID_WOOD_SPECIES.map(wood => wood.id)).size).toBe(10)
    for (const wood of ALL_SOLID_WOOD_SPECIES) {
      expect(existsSync(resolve('public', wood.image))).toBe(true)
      expect(existsSync(resolve('public', wood.original))).toBe(true)
    }
  })
})

describe('Rectangular Solid Wood estimate', () => {
  it('shows two distinct groups and updates details as the user selects a species', () => {
    render(<RectMaterialPanel materialKey='solid' />)
    const side = screen.getByRole('region', { name: 'Side-Jointed Solid Wood' })
    const slabs = screen.getByRole('region', { name: 'Single-Slab Solid Wood' })
    expect(within(side).getAllByRole('button', { name: /\/m²/ })).toHaveLength(8)
    expect(within(slabs).getAllByRole('button', { name: /\/m$/ })).toHaveLength(2)
    fireEvent.click(within(side).getByRole('button', { name: /Canadian Hard Maple/ }))
    const desc = screen.getByText(/Pale cream tones and subtle grain/)
    expect(desc).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View original photo' })).not.toBeInTheDocument()
    expect(screen.getByText(/All solid wood can dent/)).toBeInTheDocument()
    fireEvent.click(within(slabs).getByRole('button', { name: /Suar Single Slab/ }))
    expect(within(slabs).getByText(/Sweeping curves and contrasting/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View original photo' })).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument()
    expect(within(side).queryByText(/Pale cream tones and subtle grain/)).not.toBeInTheDocument()
  })

  it.each([
    ['Suar Single Slab', '720', '$1,008.00', '$1,387.00', '$1,440.00'],
    ['Walnut Single Slab', '2,100', '$2,940.00', '$3,319.00', '$4,200.00'],
  ])('prices %s by length, not depth, and uses the correct unit in its print spec', (name, rate, top, total, longTop) => {
    const { container } = render(<RectMaterialPanel materialKey='solid' />)
    fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }))
    const row = () => screen.getByText(/Table top — length/)
    expect(row()).toHaveTextContent(`1.40 m × $${rate}/m`)
    expect(row().nextElementSibling).toHaveTextContent(top)
    expect(screen.getByText('Estimated Total', { exact: true }).nextElementSibling).toHaveTextContent(total)
    fireEvent.change(screen.getAllByRole('slider')[1], { target: { value: '80' } })
    expect(row().nextElementSibling).toHaveTextContent(top)
    fireEvent.change(screen.getAllByRole('slider')[0], { target: { value: '200' } })
    expect(row()).toHaveTextContent(`2.00 m × $${rate}/m`)
    expect(row().nextElementSibling).toHaveTextContent(longTop)
    fireEvent.click(screen.getByRole('button', { name: 'Print / Save as PDF' }))
    const pdf = within(container.querySelector('.byd-print-spec'))
    expect(pdf.getByText('Colour').nextElementSibling).toHaveTextContent(name)
    expect(pdf.getByText(`Table top (2.00 m × $${rate}/m)`).nextElementSibling).toHaveTextContent(longTop)
  })

  it('returns to area-based pricing when switching from a single slab to a side-jointed species', () => {
    render(<RectMaterialPanel materialKey='solid' />)
    fireEvent.click(screen.getByRole('button',{ name: /Walnut Single Slab/ }))
    fireEvent.click(screen.getByRole('button',{ name: /European Beech/ }))
    expect(screen.getByText(/Table top — net area/)).toHaveTextContent('0.98 m² × $275/m²')
    expect(screen.getByText('Estimated Total', { exact: true }).nextElementSibling).toHaveTextContent('$648.50')
  })
})

describe('Single-slab edge styles', () => {
  it('uses the two supplied edge assets', () => {
    expect(SINGLE_SLAB_EDGE_STYLES.map(edge => edge.label)).toEqual(['Natural Live Edge', 'Straight Edge'])
    for (const edge of SINGLE_SLAB_EDGE_STYLES) {
      expect(existsSync(resolve('public', edge.image))).toBe(true)
    }
  })

  it.each([
    ['Suar Single Slab', '$1,387.00'],
    ['Walnut Single Slab', '$3,319.00'],
  ])('offers exactly two included edge options for %s and prints the chosen style', (name, total) => {
    const { container } = render(<RectMaterialPanel materialKey='solid' />)
    fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }))
    const natural = screen.getByRole('button', { name: 'Natural Live Edge' })
    const straight = screen.getByRole('button', { name: 'Straight Edge' })
    const grid = within(container.querySelector('.byd-slab-edge-grid'))
    expect(grid.getAllByRole('button')).toHaveLength(2)
    expect(natural).toHaveAttribute('aria-pressed', 'true')
    expect(straight).toHaveAttribute('aria-pressed', 'false')
    expect(screen.queryByText('Style 01')).not.toBeInTheDocument()
    expect(screen.getByText('Both edge styles are included in the price.')).toBeInTheDocument()
    expect(screen.getByText('Estimated Total', { exact: true }).nextElementSibling).toHaveTextContent(total)

    fireEvent.click(straight)
    expect(straight).toHaveAttribute('aria-pressed', 'true')
    expect(natural).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('Estimated Total', { exact: true }).nextElementSibling).toHaveTextContent(total)
    fireEvent.click(screen.getByRole('button', { name: 'Print / Save as PDF' }))
    const pdf = within(container.querySelector('.byd-print-spec'))
    expect(pdf.getByText('Edge Style').nextElementSibling).toHaveTextContent('Straight Edge')
    fireEvent.click(natural)
    expect(pdf.getByText('Edge Style').nextElementSibling).toHaveTextContent('Natural Live Edge')
    const totals = screen.getAllByText('Estimated Total', { exact: true })
    expect(totals).toHaveLength(2)
    for (const label of totals) expect(label.nextElementSibling).toHaveTextContent(total)
  })

  it('retains valid independent choices when switching between categories and species', () => {
    const { container } = render(<RectMaterialPanel materialKey='solid' />)
    fireEvent.click(screen.getByText('Style 03'))
    fireEvent.click(screen.getByRole('button', { name: /Suar Single Slab/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Straight Edge' }))
    fireEvent.click(screen.getByRole('button', { name: /Walnut Single Slab/ }))
    expect(screen.getByRole('button', { name: 'Straight Edge' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: /European Beech/ }))
    expect(container.querySelector('.byd-edge-grid').children).toHaveLength(6)
    expect(screen.queryByRole('button', { name: 'Straight Edge' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Print / Save as PDF' }))
    const pdf = within(container.querySelector('.byd-print-spec'))
    expect(pdf.getByText('Edge Style').nextElementSibling).toHaveTextContent('Style 03')
    fireEvent.click(screen.getByRole('button', { name: /Suar Single Slab/ }))
    expect(screen.getByRole('button', { name: 'Straight Edge' })).toHaveAttribute('aria-pressed', 'true')
    expect(pdf.getByText('Edge Style').nextElementSibling).toHaveTextContent('Straight Edge')
  })

  it('leaves MDF and L-shaped solid wood on their existing edge catalogues', () => {
    const rect = render(<RectMaterialPanel materialKey='mdf' />)
    expect(rect.container.querySelector('.byd-edge-grid').children).toHaveLength(3)
    expect(screen.getByText('Standard Edge')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Natural Live Edge' })).not.toBeInTheDocument()
    rect.unmount()
    render(<LShapeMaterialPanel materialKey='solid' />)
    for (let n = 1; n <= 6; n++) expect(screen.getByText(`Style 0${n}`)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Natural Live Edge' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Straight Edge' })).not.toBeInTheDocument()
  })
})

describe('L-Shape Solid Wood', () => {
  it('preserves the joined-area price and eight side-jointed options', () => {
    render(<LShapeMaterialPanel materialKey='solid' />)
    expect(screen.getByRole('region', { name: 'Side-Jointed Solid Wood' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Single-Slab Solid Wood' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View original photo' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /American Red Oak/ }))
    expect(screen.getByText(/Table top — full area, joined/)).toHaveTextContent('1.24 m² × $310/m²')
    expect(screen.getByText('Total', { exact: true }).nextElementSibling).toHaveTextContent('$1,083.40')
  })
})
