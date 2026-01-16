import { describe, it, expect, beforeEach, vi } from 'vitest'
import { TransactionType, PaymentMethod } from '../types'

// Import CSV utilities from App.tsx
const CSV_HEADERS = 'Date,Type,Amount,Person,Method,Category,Notes'

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2)

const parseCsvToTransactions = (csv: string): any[] => {
  if (!csv) return []
  const lines = csv.split('\n')
  const transactions: any[] = []
  
  if (lines.length === 0 || !lines[0].includes('Date,Type,Amount')) {
    console.warn('Invalid CSV format: missing headers')
    return []
  }
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    
    const parts = line.split(',')
    
    if (parts.length < 7) {
      console.warn(`Skipping malformed line ${i + 1}: ${line}`)
      continue
    }
    
    const [date, type, amount, person, method, category, notes] = parts
    
    const amountNum = parseFloat(amount)
    if (isNaN(amountNum) || amountNum < 0) {
      console.warn(`Skipping invalid amount on line ${i + 1}: ${amount}`)
      continue
    }
    
    if (type && !Object.values(TransactionType).includes(type as TransactionType)) {
      console.warn(`Invalid transaction type on line ${i + 1}: ${type}`)
      continue
    }
    
    if (method && !Object.values(PaymentMethod).includes(method as PaymentMethod)) {
      console.warn(`Invalid payment method on line ${i + 1}: ${method}`)
    }
    
    transactions.push({
      id: generateId(), 
      date: date || '',
      type: (type as TransactionType) || TransactionType.DONATION,
      amount: amountNum,
      personName: person || undefined,
      method: (method as PaymentMethod) || undefined,
      category: category || '',
      notes: notes || undefined
    })
  }
  return transactions
}

const serializeTransactionsToCsv = (transactions: any[]): string => {
  const rows = transactions.map(t => [
    t.date || '',
    t.type || TransactionType.DONATION,
    (t.amount || 0).toFixed(2),
    t.personName || '',
    t.method || '',
    t.category || '',
    t.notes || ''
  ].join(','))
  return [CSV_HEADERS, ...rows].join('\n')
}

describe('CSV Utilities', () => {
  beforeEach(() => {
    // Clear console.warn before each test
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  describe('parseCsvToTransactions', () => {
    it('should parse valid CSV data correctly', () => {
      const csv = `${CSV_HEADERS}
2024-01-01,DONATION,50.00,John D.,Venmo,Weekly Donation,Regular contribution
2024-01-02,EXPENSE,25.00,,Check,Zoom License,Monthly subscription`

      const transactions = parseCsvToTransactions(csv)
      
      expect(transactions).toHaveLength(2)
      expect(transactions[0]).toMatchObject({
        date: '2024-01-01',
        type: TransactionType.DONATION,
        amount: 50.00,
        personName: 'John D.',
        method: PaymentMethod.VENMO,
        category: 'Weekly Donation',
        notes: 'Regular contribution'
      })
      expect(transactions[1]).toMatchObject({
        date: '2024-01-02',
        type: TransactionType.EXPENSE,
        amount: 25.00,
        personName: undefined,
        method: PaymentMethod.CHECK,
        category: 'Zoom License',
        notes: 'Monthly subscription'
      })
    })

    it('should handle empty CSV', () => {
      const transactions = parseCsvToTransactions('')
      expect(transactions).toHaveLength(0)
    })

    it('should skip malformed lines', () => {
      const csv = `${CSV_HEADERS}
2024-01-01,DONATION,50.00,John D.,Venmo,Weekly Donation,Regular contribution
invalid,line,missing,fields
2024-01-02,EXPENSE,25.00,,Check,Zoom License,Monthly subscription`

      const transactions = parseCsvToTransactions(csv)
      
      expect(transactions).toHaveLength(2)
      expect(transactions[0]).toMatchObject({
        date: '2024-01-01',
        type: TransactionType.DONATION,
        amount: 50.00,
        personName: 'John D.',
        method: PaymentMethod.VENMO,
        category: 'Weekly Donation',
        notes: 'Regular contribution'
      })
      expect(transactions[1]).toMatchObject({
        date: '2024-01-02',
        type: TransactionType.EXPENSE,
        amount: 25.00,
        personName: undefined,
        method: PaymentMethod.CHECK,
        category: 'Zoom License',
        notes: 'Monthly subscription'
      })
      expect(console.warn).toHaveBeenCalledWith('Skipping malformed line 3: invalid,line,missing,fields')
    })

    it('should skip invalid amounts', () => {
      const csv = `${CSV_HEADERS}
2024-01-01,DONATION,invalid,John D.,Venmo,Weekly Donation,Regular contribution
2024-01-02,DONATION,-50.00,Jane D.,PayPal,Weekly donation,Negative amount
2024-01-03,DONATION,50.00,Bob D.,Cash,Weekly donation,Valid amount`

      const transactions = parseCsvToTransactions(csv)
      
      expect(transactions).toHaveLength(1)
      expect(transactions[0].amount).toBe(50.00)
      expect(console.warn).toHaveBeenCalledWith('Skipping invalid amount on line 2: invalid')
      expect(console.warn).toHaveBeenCalledWith('Skipping invalid amount on line 3: -50.00')
    })

    it('should skip invalid transaction types', () => {
      const csv = `${CSV_HEADERS}
2024-01-01,INVALID,50.00,John D.,Venmo,Weekly Donation,Regular contribution
2024-01-02,DONATION,25.00,Jane D.,PayPal,Weekly donation,Valid type`

      const transactions = parseCsvToTransactions(csv)
      
      expect(transactions).toHaveLength(1)
      expect(transactions[0].type).toBe(TransactionType.DONATION)
      expect(console.warn).toHaveBeenCalledWith('Invalid transaction type on line 2: INVALID')
    })

    it('should handle CSV with invalid headers', () => {
      const csv = `Invalid,Header,Format
2024-01-01,DONATION,50.00,John D.,Venmo,Weekly Donation,Regular contribution`

      const transactions = parseCsvToTransactions(csv)
      
      expect(transactions).toHaveLength(0)
      expect(console.warn).toHaveBeenCalledWith('Invalid CSV format: missing headers')
    })
  })

  describe('serializeTransactionsToCsv', () => {
    it('should serialize transactions to CSV format', () => {
      const transactions = [
        {
          id: 'test1',
          date: '2024-01-01',
          type: TransactionType.DONATION,
          amount: 50.00,
          personName: 'John D.',
          method: PaymentMethod.VENMO,
          category: 'Weekly Donation',
          notes: 'Regular contribution'
        },
        {
          id: 'test2',
          date: '2024-01-02',
          type: TransactionType.EXPENSE,
          amount: 25.00,
          personName: undefined,
          method: undefined,
          category: 'Zoom License',
          notes: 'Monthly subscription'
        }
      ]

      const csv = serializeTransactionsToCsv(transactions)
      const lines = csv.split('\n')
      
      expect(lines[0]).toBe(CSV_HEADERS)
      expect(lines[1]).toBe('2024-01-01,DONATION,50.00,John D.,Venmo,Weekly Donation,Regular contribution')
      expect(lines[2]).toBe('2024-01-02,EXPENSE,25.00,,,Zoom License,Monthly subscription')
    })

    it('should handle empty transactions array', () => {
      const csv = serializeTransactionsToCsv([])
      expect(csv).toBe(CSV_HEADERS)
    })

    it('should handle transactions with missing optional fields', () => {
      const transactions = [
        {
          id: 'test1',
          date: '2024-01-01',
          type: TransactionType.DONATION,
          amount: 50.00,
          personName: undefined,
          method: undefined,
          category: 'Weekly Donation',
          notes: undefined
        }
      ]

      const csv = serializeTransactionsToCsv(transactions)
      const lines = csv.split('\n')
      
      expect(lines[1]).toBe('2024-01-01,DONATION,50.00,,,Weekly Donation,')
    })
  })

  describe('Round-trip conversion', () => {
    it('should maintain data integrity through parse and serialize', () => {
      const originalTransactions = [
        {
          id: 'test1',
          date: '2024-01-01',
          type: TransactionType.DONATION,
          amount: 50.00,
          personName: 'John D.',
          method: PaymentMethod.VENMO,
          category: 'Weekly Donation',
          notes: 'Regular contribution'
        },
        {
          id: 'test2',
          date: '2024-01-02',
          type: TransactionType.EXPENSE,
          amount: 25.00,
          personName: undefined,
          method: undefined,
          category: 'Zoom License',
          notes: 'Monthly subscription'
        }
      ]

      const csv = serializeTransactionsToCsv(originalTransactions)
      const parsedTransactions = parseCsvToTransactions(csv)
      
      expect(parsedTransactions).toHaveLength(2)
      
      // Compare data (ignoring generated IDs)
      expect(parsedTransactions[0]).toMatchObject({
        date: '2024-01-01',
        type: TransactionType.DONATION,
        amount: 50.00,
        personName: 'John D.',
        method: PaymentMethod.VENMO,
        category: 'Weekly Donation',
        notes: 'Regular contribution'
      })
      
      expect(parsedTransactions[1]).toMatchObject({
        date: '2024-01-02',
        type: TransactionType.EXPENSE,
        amount: 25.00,
        personName: undefined,
        method: undefined,
        category: 'Zoom License',
        notes: 'Monthly subscription'
      })
    })
  })
})
