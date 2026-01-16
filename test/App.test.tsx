import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}

  return {
    getItem(key: string) {
      return store[key] || null
    },
    setItem(key: string, value: string) {
      store[key] = value.toString()
    },
    removeItem(key: string) {
      delete store[key]
    },
    clear() {
      store = {}
    },
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

describe('App Component', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('should render the app with overview view', () => {
    render(<App />)
    
    expect(screen.getByText('Treasury Overview')).toBeInTheDocument()
    expect(screen.getByText('Total Donations')).toBeInTheDocument()
    expect(screen.getByText('Total Expenses')).toBeInTheDocument()
    expect(screen.getByText('Net Balance')).toBeInTheDocument()
  })

  it('should switch to transactions view', async () => {
    const user = userEvent.setup()
    render(<App />)
    
    const transactionsButton = screen.getByText('Transactions')
    await user.click(transactionsButton)
    
    expect(screen.getByText('Ledger Records')).toBeInTheDocument()
    expect(screen.getByText('New Transaction')).toBeInTheDocument()
  })

  it('should switch to manage view', async () => {
    const user = userEvent.setup()
    render(<App />)
    
    const manageButton = screen.getByText('System Data')
    await user.click(manageButton)
    
    expect(screen.getByText('System Data Lab')).toBeInTheDocument()
    expect(screen.getByText('Stored CSV Content')).toBeInTheDocument()
  })

  it('should switch to help view', async () => {
    const user = userEvent.setup()
    render(<App />)
    
    const helpButton = screen.getByText('Privacy & Help')
    await user.click(helpButton)
    
    expect(screen.getByText('Help & Documentation')).toBeInTheDocument()
  })

  describe('Transaction Form', () => {
    beforeEach(() => {
      localStorage.setItem('fellowship_ledger_csv', 'Date,Type,Amount,Person,Method,Category,Notes')
    })

    it('should show donation form fields', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      const transactionsButton = screen.getByText('Transactions')
      await user.click(transactionsButton)
      
      expect(screen.getByText('Donation')).toBeInTheDocument()
      expect(screen.getByText('Expense')).toBeInTheDocument()
    })

    it('should validate form submission', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      const transactionsButton = screen.getByText('Transactions')
      await user.click(transactionsButton)
      
      const submitButton = screen.getByText('Add Transaction')
      await user.click(submitButton)
      
      // Check that alert was called (validation error)
      expect(window.alert).toHaveBeenCalledWith(
        expect.stringContaining('Please fix the following errors')
      )
    })
  })

  describe('CSV Operations', () => {
    beforeEach(() => {
      localStorage.setItem('fellowship_ledger_csv', 'Date,Type,Amount,Person,Method,Category,Notes')
    })

    it('should show export and import buttons', async () => {
      const user = userEvent.setup()
      render(<App />)
      
      const transactionsButton = screen.getByText('Transactions')
      await user.click(transactionsButton)
      
      expect(screen.getByText('Export CSV')).toBeInTheDocument()
      expect(screen.getByText('Import CSV')).toBeInTheDocument()
    })
  })

  describe('Statistics', () => {
    it('should calculate correct statistics for sample data', () => {
      const csvData = `Date,Type,Amount,Person,Method,Category,Notes
2024-01-01,DONATION,100.00,John D.,Venmo,Weekly donation,Regular contribution
2024-01-02,DONATION,50.00,Jane D.,PayPal,Weekly donation,Regular contribution
2024-01-03,EXPENSE,25.00,,Check,Zoom License,Monthly subscription`
      
      localStorage.setItem('fellowship_ledger_csv', csvData)
      render(<App />)
      
      expect(screen.getByText('$150.00')).toBeInTheDocument() // Total donations
      expect(screen.getByText('$25.00')).toBeInTheDocument() // Total expenses
      expect(screen.getByText('$125.00')).toBeInTheDocument() // Net balance
    })

    it('should show zero statistics for empty data', () => {
      localStorage.setItem('fellowship_ledger_csv', 'Date,Type,Amount,Person,Method,Category,Notes')
      render(<App />)
      
      // Look for $0.00 in any of the stat cards
      const zeroAmounts = screen.getAllByText('$0.00')
      expect(zeroAmounts.length).toBeGreaterThan(0)
    })
  })
})
