import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import RectMaterialPanel from '../../components/calculators/RectMaterialPanel'
import LShapeMaterialPanel from '../../components/calculators/LShapeMaterialPanel'
import { ADDONS_CATALOG, ACCESSORY_SLIDING_SOCKET } from '../../constants/accessories'

vi.mock('react-to-print', () => ({ useReactToPrint: () => vi.fn() }))

// Explicit customer-approved values, independent of the catalogue.
const products = [
  { id: 'wirelessChargingHG41', label: 'Wireless Charging Module (HG41)', description: '15W with 1.5m wire extension', price: 49, image: 'images/accessories/wireless-charging-hg41.webp' },
  { id: 'embeddedRoundSocket', label: 'Embedded Round Socket Black/White', description: '1 Sockets + USB A+C + Ext. C', price: 69, image: 'images/accessories/embedded-round-socket.webp' },
  { id: 'slidingSocketV2HG13', label: 'Sliding Socket v.2 (HG-008) White/Grey/Black', description: 'Wireless Charging + 3 sockets + USB A+C', price: 129, image: 'images/accessories/sliding-socket-v2-hg13.webp' },
  { id: 'slidingSocketV3HG23', label: 'Sliding Socket v.3 (HG23) Silver/Grey/Black', description: '3 sockets + USB A+C', price: 99, image: 'images/accessories/sliding-socket-v3-hg23.webp' },
]

const qtyField = label => screen.getByRole('spinbutton', { name: label + ' quantity', exact: true })
const option = label => screen.getByRole('checkbox', { name: label, exact: true })
const estimate = label => screen.queryAllByText(label, { exact: true }).find(el => !el.closest('.byd-print-spec'))
const total = label => Number(estimate(label).nextElementSibling.textContent.replace(/[^0-9.]/g, ''))
const priceText = amount => '$' + amount.toFixed(2)

describe('December 24 power accessories', () => {
  it('registers each requested SKU once without replacing the legacy sliding socket', () => {
    for (const product of products) {
      const entries = ADDONS_CATALOG.filter(a => a.id === product.id)
      expect(entries).toHaveLength(1)
      expect(entries[0]).toMatchObject(product)
    }
    expect(new Set(ADDONS_CATALOG.map(a => a.id)).size).toBe(ADDONS_CATALOG.length)
    expect(ACCESSORY_SLIDING_SOCKET).toBe(149)
  })

  it.each([
    ['Rectangular MDF', RectMaterialPanel, 'mdf', 'Estimated Total'],
    ['Rectangular Solid Wood', RectMaterialPanel, 'solid', 'Estimated Total'],
    ['L-Shape MFC', LShapeMaterialPanel, 'mfc', 'Total'],
    ['L-Shape Solid Wood', LShapeMaterialPanel, 'solid', 'Total'],
  ])('%s shows each image and description, calculates quantities and prints accurate lines', (_name, Panel, materialKey, totalLabel) => {
    const { container } = render(<Panel materialKey={materialKey} />)
    const base = total(totalLabel)
    expect(option('Sliding Socket Black/Silver')).toBeInTheDocument()
    // The power accessories must appear immediately before Castor Wheels,
    // with no unrelated rows between the original socket and new options.
    const accessoryList = option('Sliding Socket Black/Silver').closest('.byd-option').parentElement
    const labels = within(accessoryList).getAllByRole('checkbox').map(el => el.getAttribute('aria-label'))
    const start = labels.indexOf('Sliding Socket Black/Silver')
    const castorCount = _name.startsWith('Rectangular') ? '4' : '6'
    expect(labels.slice(start, start + 6)).toEqual([
      'Sliding Socket Black/Silver',
      ...products.map(product => product.label),
      `Castor Wheels Black/White (${castorCount}pcs)`,
    ])

    for (const { label, description, price, image } of products) {
      const row = option(label).closest('.byd-option')
      expect(within(row).getByText(description)).toBeInTheDocument()
      expect(option(label)).toHaveAccessibleDescription(description)
      expect(within(row).getByText('+' + priceText(price))).toBeInTheDocument()
      expect(row.querySelector('img')).toHaveAttribute('src', image)
      expect(qtyField(label)).toHaveValue(0)
      expect(estimate(label + ' × 1')).toBeUndefined()
      fireEvent.click(option(label))
      expect(qtyField(label)).toHaveValue(1)
      expect(option(label)).toHaveAttribute('aria-checked', 'true')
    }
    expect(total(totalLabel) - base).toBeCloseTo(346)

    fireEvent.click(screen.getByRole('button', { name: 'Increase ' + products[0].label + ' quantity', exact: true }))
    expect(total(totalLabel) - base).toBeCloseTo(395)
    fireEvent.change(qtyField(products[1].label), { target: { value: '3' } })
    expect(total(totalLabel) - base).toBeCloseTo(533)
    fireEvent.click(option(products[2].label))
    expect(total(totalLabel) - base).toBeCloseTo(404)
    expect(qtyField(products[2].label)).toHaveValue(0)
    expect(estimate(products[2].label + ' × 1')).toBeUndefined()
    fireEvent.click(option(products[2].label))
    expect(total(totalLabel) - base).toBeCloseTo(533)

    // Quantity and accessory price must also be carried through to the PDF.
    fireEvent.click(screen.getByRole('button', { name: 'Print / Save as PDF' }))
    const pdf = within(container.querySelector('.byd-print-spec'))
    const counts = [2, 3, 1, 1]
    products.forEach(({label, price}, i) => {
      const line = pdf.getByText(label + ' × ' + counts[i])
      expect(line.nextElementSibling).toHaveTextContent(priceText(price * counts[i]))
    })
  }, 15000)
})
