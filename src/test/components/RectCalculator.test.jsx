import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import RectCalculator from '../../components/calculators/RectCalculator'

// Default state: material=mdf, length=140, depth=70, motor=dual, assembly=off
// frame.price=379, area=0.98m², top=215.60, assembly=0, total=594.60

describe('RectCalculator — default render', () => {
  it('renders size fields', () => {
    render(<RectCalculator />)
    expect(screen.getByRole('spinbutton', { name: 'Length (cm)' })).toHaveValue(140)
    expect(screen.getByRole('slider', { name: 'Length' })).toHaveValue('140')
    expect(screen.getByRole('spinbutton', { name: 'Depth (cm)' })).toHaveValue(70)
    expect(screen.getByRole('slider', { name: 'Depth' })).toHaveValue('70')
  })

  it('shows dual frame selected by default at 140cm', () => {
    render(<RectCalculator />)
    expect(screen.getByText('Build Your Desks\u2122 Pro')).toBeInTheDocument()
  })

  it('shows price estimate at default dimensions (no assembly)', () => {
    render(<RectCalculator />)
    expect(screen.getByText('$594.60')).toBeInTheDocument()
  })

  it('shows MDF colour swatches by default', () => {
    render(<RectCalculator />)
    expect(screen.getByText('MDF Colour')).toBeInTheDocument()
  })

  it('shows edge style section by default', () => {
    render(<RectCalculator />)
    expect(screen.getByText('Edge Style')).toBeInTheDocument()
    expect(screen.getByText('Waterfall\u2122 Edge')).toBeInTheDocument()
    expect(screen.getByText('Waterfall\u2122 Curve')).toBeInTheDocument()
  })

  it('shows grommet add-ons section', () => {
    render(<RectCalculator />)
    expect(screen.getByText('Grommet Add-ons')).toBeInTheDocument()
  })

  it('shows assembly option', () => {
    render(<RectCalculator />)
    expect(screen.getAllByText('Assembly').length).toBeGreaterThanOrEqual(1)
  })

  it('shows accessory options', () => {
    render(<RectCalculator />)
    expect(screen.getByText('Slim Drawer Black/White')).toBeInTheDocument()
    expect(screen.getByText('Retractable Socket Black/White')).toBeInTheDocument()
    expect(screen.getByText('Sliding Socket Black/Silver')).toBeInTheDocument()
    expect(screen.getByText('Cable Tray Black/White')).toBeInTheDocument()
  })
})

describe('RectCalculator — edge style section order', () => {
  it.each([
    ['MDF', 'MDF Colour', 'Waterfall™ Curve', '$594.60'],
    ['Solid Wood', 'Wood Species', 'Style 02', '$648.50'],
  ])('places the edge style after tabletop selection for %s without changing the estimate', (material, tabletopLabel, edgeOption, total) => {
    render(<RectCalculator />)
    if (material === 'Solid Wood') fireEvent.click(screen.getByText('Solid Wood'))

    const tabletop = screen.getByText(tabletopLabel)
    const edgeStyle = screen.getByText('Edge Style')
    const grommet = screen.getByText('Grommet Add-ons')
    expect(tabletop.compareDocumentPosition(edgeStyle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(edgeStyle.compareDocumentPosition(grommet) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    const option = screen.getByText(edgeOption)
    const originalBorder = option.parentElement.style.borderColor
    fireEvent.click(option)
    expect(option.parentElement.style.borderColor).not.toBe(originalBorder)
    expect(screen.getByText(total)).toBeInTheDocument()
  })
})

describe('RectCalculator — accessories add to total', () => {
  it('adding drawer increases total by $39.00', async () => {
    render(<RectCalculator />)
    // Default total: $594.60
    const drawer = screen.getByText('Slim Drawer Black/White')
    fireEvent.click(drawer.closest('div[style]'))
    await waitFor(() => {
      expect(screen.getByText('$633.60')).toBeInTheDocument()
    })
  })

  it('adding assembly increases total by $60.00', async () => {
    render(<RectCalculator />)
    fireEvent.click(
      screen.getByText('Assembly Service (Free Cable Tray Worth $49)').closest('div[style]'),
    )
    await waitFor(() => {
      expect(screen.getByText('$654.60')).toBeInTheDocument()
    })
  })

  it('drawer line item appears in estimate when selected', async () => {
    render(<RectCalculator />)
    fireEvent.click(screen.getByText('Slim Drawer Black/White').closest('div[style]'))
    await waitFor(() => {
      const label = screen.getByText('Slim Drawer × 1')
      expect(within(label.parentElement).getByText('$39.00')).toBeInTheDocument()
    })
  })
})

describe('RectCalculator — frame selection', () => {
  it('shows only T-03 Single when length is 90–99cm', async () => {
    render(<RectCalculator />)
    fireEvent.change(screen.getByRole('slider', { name: 'Length' }), { target: { value: '95' } })
    await waitFor(() => {
      expect(screen.getByText('Build Your Desks\u2122 Lite')).toBeInTheDocument()
      expect(screen.queryByText('Build Your Desks\u2122 Pro')).not.toBeInTheDocument()
    })
  })

  it('shows both frames when length is 100–160cm', async () => {
    render(<RectCalculator />)
    fireEvent.change(screen.getByRole('slider', { name: 'Length' }), { target: { value: '120' } })
    await waitFor(() => {
      expect(screen.getByText('Build Your Desks\u2122 Lite')).toBeInTheDocument()
      expect(screen.getByText('Build Your Desks\u2122 Pro')).toBeInTheDocument()
    })
  })

  it('shows Pro only when length is 161–180cm', async () => {
    render(<RectCalculator />)
    fireEvent.change(screen.getByRole('slider', { name: 'Length' }), { target: { value: '165' } })
    await waitFor(() => {
      expect(screen.queryByText('Build Your Desks\u2122 Lite')).not.toBeInTheDocument()
      expect(screen.getByText('Build Your Desks\u2122 Pro')).toBeInTheDocument()
    })
  })
  it('hides Lite/Pro and automatically uses Custom Frame above 180cm', async () => {
    render(<RectCalculator />)
    fireEvent.change(screen.getByRole('slider', { name: 'Length' }), { target: { value: '181' } })
    await waitFor(() => {
      expect(screen.queryByText('Build Your Desks\u2122 Lite')).not.toBeInTheDocument()
      expect(screen.queryByText('Build Your Desks\u2122 Pro')).not.toBeInTheDocument()
      expect(screen.getByText('Build Your Desks™ Custom Frame')).toBeInTheDocument()
    })
  })
})

// Solid Wood category (change request): table top is priced per species,
// e.g. European Beech at $275/m². 0.98 m² × $275 = $269.50 + $379 frame = $648.50
describe('RectCalculator — Solid Wood category', () => {
  it('offers MDF and Solid Wood category tabs', () => {
    render(<RectCalculator />)
    expect(screen.getByText('MDF')).toBeInTheDocument()
    expect(screen.getByText('Solid Wood')).toBeInTheDocument()
  })

  it('shows wood species after switching to Solid Wood', () => {
    render(<RectCalculator />)
    fireEvent.click(screen.getByText('Solid Wood'))
    expect(screen.getByText('Wood Species')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /European Beech/ })).toBeInTheDocument()
  })

  it('prices the table top using the species rate, not the flat MDF rate', () => {
    render(<RectCalculator />)
    fireEvent.click(screen.getByText('Solid Wood'))
    expect(screen.getByText(/× \$275\/m²/)).toBeInTheDocument()
    expect(screen.getByText('$648.50')).toBeInTheDocument()
  })
})


describe('December 4 — rectangular size limits', () => {
  it.each(['MDF', 'Solid Wood'])('enforces Custom Frame at the new limits for %s', (material) => {
    const { container } = render(<RectCalculator />)
    if (material === 'Solid Wood') fireEvent.click(screen.getByText('Solid Wood'))
    const [length, depth] = container.querySelectorAll('input[type="range"]')
    expect(length.min).toBe('65')
    expect(depth.min).toBe('30')
    const customOnly = () => {
      expect(screen.queryByText('Build Your Desks™ Lite')).not.toBeInTheDocument()
      expect(screen.queryByText('Build Your Desks™ Pro')).not.toBeInTheDocument()
      expect(screen.getByText('This size builds on Build Your Desks™ Custom Frame.')).toBeInTheDocument()
    }
    for (const value of ['65', '89']) {
      fireEvent.change(length, { target: { value } })
      customOnly()
    }
    fireEvent.change(length, { target: { value: '90' } })
    expect(screen.getByText('Build Your Desks™ Lite')).toBeInTheDocument()
    for (const value of ['30', '59']) {
      fireEvent.change(depth, { target: { value } })
      customOnly()
    }
    fireEvent.change(depth, { target: { value: '60' } })
    expect(screen.getByText('Build Your Desks™ Lite')).toBeInTheDocument()
  })
})
