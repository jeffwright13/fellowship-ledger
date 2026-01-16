import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { TransactionType, PaymentMethod } from '../types'

// Mock validation functions from App.tsx
const validateTransaction = (
  amount: string,
  category: string,
  date: string,
  type: TransactionType,
  personName: string
): string[] => {
  const errors: string[] = []
  const amountVal = parseFloat(amount)
  
  if (!amount || isNaN(amountVal)) {
    errors.push("Please provide a valid amount")
  }
  
  if (amountVal <= 0) {
    errors.push("Amount must be greater than 0")
  }
  
  if (!category.trim()) {
    errors.push("Category/Item name is required")
  }
  
  if (!date) {
    errors.push("Date is required")
  }
  
  const dateObj = new Date(date)
  if (isNaN(dateObj.getTime())) {
    errors.push("Please provide a valid date")
  } else if (type === TransactionType.EXPENSE && dateObj > new Date()) {
    errors.push("Expense date cannot be in the future")
  }
  
  if (type === TransactionType.DONATION && !personName.trim()) {
    errors.push("Person name is required for donations")
  }
  
  return errors
}

describe('Transaction Validation', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('validateTransaction', () => {
    it('should pass validation for valid donation', () => {
      const errors = validateTransaction(
        '50.00',
        'Weekly Donation',
        '2024-01-15',
        TransactionType.DONATION,
        'John D.'
      )
      
      expect(errors).toHaveLength(0)
    })

    it('should pass validation for valid expense', () => {
      const errors = validateTransaction(
        '25.00',
        'Zoom License',
        '2024-01-14',
        TransactionType.EXPENSE,
        ''
      )
      
      expect(errors).toHaveLength(0)
    })

    it('should reject invalid amount', () => {
      const errors = validateTransaction(
        'invalid',
        'Weekly Donation',
        '2024-01-15',
        TransactionType.DONATION,
        'John D.'
      )
      
      expect(errors).toContain("Please provide a valid amount")
    })

    it('should reject negative amount', () => {
      const errors = validateTransaction(
        '-50.00',
        'Weekly Donation',
        '2024-01-15',
        TransactionType.DONATION,
        'John D.'
      )
      
      expect(errors).toContain("Amount must be greater than 0")
    })

    it('should reject zero amount', () => {
      const errors = validateTransaction(
        '0',
        'Weekly Donation',
        '2024-01-15',
        TransactionType.DONATION,
        'John D.'
      )
      
      expect(errors).toContain("Amount must be greater than 0")
    })

    it('should reject empty category', () => {
      const errors = validateTransaction(
        '50.00',
        '   ',
        '2024-01-15',
        TransactionType.DONATION,
        'John D.'
      )
      
      expect(errors).toContain("Category/Item name is required")
    })

    it('should reject empty date', () => {
      const errors = validateTransaction(
        '50.00',
        'Weekly Donation',
        '',
        TransactionType.DONATION,
        'John D.'
      )
      
      expect(errors).toContain("Date is required")
    })

    it('should reject invalid date', () => {
      const errors = validateTransaction(
        '50.00',
        'Weekly Donation',
        '2024-13-45',
        TransactionType.DONATION,
        'John D.'
      )
      
      expect(errors).toContain("Please provide a valid date")
    })

    it('should reject future expense date', () => {
      const errors = validateTransaction(
        '25.00',
        'Future Expense',
        '2024-01-20',
        TransactionType.EXPENSE,
        ''
      )
      
      expect(errors).toContain("Expense date cannot be in the future")
    })

    it('should allow future donation date', () => {
      const errors = validateTransaction(
        '50.00',
        'Future Donation',
        '2024-01-20',
        TransactionType.DONATION,
        'John D.'
      )
      
      expect(errors).toHaveLength(0)
    })

    it('should reject empty person name for donation', () => {
      const errors = validateTransaction(
        '50.00',
        'Weekly Donation',
        '2024-01-15',
        TransactionType.DONATION,
        '   '
      )
      
      expect(errors).toContain("Person name is required for donations")
    })

    it('should not require person name for expense', () => {
      const errors = validateTransaction(
        '25.00',
        'Zoom License',
        '2024-01-14',
        TransactionType.EXPENSE,
        ''
      )
      
      expect(errors).toHaveLength(0)
    })

    it('should accumulate multiple errors', () => {
      const errors = validateTransaction(
        'invalid',
        '',
        '',
        TransactionType.DONATION,
        ''
      )
      
      expect(errors).toContain("Please provide a valid amount")
      expect(errors).toContain("Category/Item name is required")
      expect(errors).toContain("Date is required")
      expect(errors).toContain("Person name is required for donations")
      // Note: "Amount must be greater than 0" doesn't appear because parsing fails first
    })
  })
})
