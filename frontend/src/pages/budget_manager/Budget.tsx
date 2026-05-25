import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Plus,
  Wallet,
  RefreshCw,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Sprout,
  Building2,
  Globe,
  Leaf
} from 'lucide-react'
import { API_BASE_URL } from '../../config/api'


interface FundIncome {
  id: string
  fundSourceName: string
  amount: number
  currencyCode: string
  remark: string
  recievedDate: string
}

interface FundIncomesResponse {
  fundIncomes: FundIncome[]
  totalElements: number
  totalPages: number
}

export default function BudgetIncomeEntries() {
  const navigate = useNavigate()
  const location = useLocation()
  const rolePath = location.pathname.split('/')[1]

  // Component States
  const [totalIncome, setTotalIncome] = useState<number>(0)
  const [fundData, setFundData] = useState<FundIncomesResponse>({ fundIncomes: [], totalElements: 0, totalPages: 0 })
  const [currentPage, setCurrentPage] = useState<number>(0)
  const [pageSize] = useState<number>(25)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)

  useEffect(() => {
    const handleOutsideClick = () => setActiveMenuId(null)
    window.addEventListener('click', handleOutsideClick)
    return () => window.removeEventListener('click', handleOutsideClick)
  }, [])

  // Navigate to creation page
  const handleAddIncomeClick = () => {
    navigate(`/${rolePath}/budget/create`)
  }

  // Fetch Total Income
  const fetchTotalIncome = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/FundIncome/total`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setTotalIncome(data)
      }
    } catch (error) {
      console.error('Error fetching total income:', error)
    }
  }

  const handleRefund = async (id: string) => {
    setActiveMenuId(null)
    try {
      const response = await fetch(`${API_BASE_URL}/FundIncome/refund/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      if (response.ok) {
        fetchTotalIncome()
        fetchFundIncomes(currentPage)
      }
    } catch (error) {
      console.error('Failed to dispatch refund transaction:', error)
    }
  }

  const handleDelete = async (id: string) => {
    setActiveMenuId(null)
    try {
      const response = await fetch(`${API_BASE_URL}/FundIncome/delete/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      if (response.ok) {
        fetchTotalIncome()
        fetchFundIncomes(currentPage)
      }
    } catch (error) {
      console.error('Failed to execute row disposal query:', error)
    }
  }

  // Fetch Paginated Fund Incomes List
  const fetchFundIncomes = async (page: number) => {
    setIsLoading(true)
    try {
      // Mapping to Spring Boot Pageable defaults (page, size, sort)
      const response = await fetch(`${API_BASE_URL}/FundIncome/list?page=${page}&size=${pageSize}&sort=createdDate,desc`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      if (response.ok) {
        const data: FundIncomesResponse = await response.json()
        setFundData(data)
      }
    } catch (error) {
      console.error('Error fetching fund incomes registry:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Initial and page-change data fetching
  useEffect(() => {
    fetchTotalIncome()
    fetchFundIncomes(currentPage)
  }, [currentPage])

  // Helper to match icons dynamically based on name clues (Fallback to dynamic color tiles)
  const getSourceIcon = (name: string) => {
    const lowerName = name.toLowerCase()
    if (lowerName.includes('endowment') || lowerName.includes('botanical')) {
      return <div className="p-2 bg-emerald-100 text-emerald-700 rounded"><Sprout className="w-5 h-5" /></div>
    }
    if (lowerName.includes('corporate') || lowerName.includes('sponsorship')) {
      return <div className="p-2 bg-blue-100 text-blue-700 rounded"><Building2 className="w-5 h-5" /></div>
    }
    if (lowerName.includes('global') || lowerName.includes('grant')) {
      return <div className="p-2 bg-teal-100 text-teal-700 rounded"><Globe className="w-5 h-5" /></div>
    }
    return <div className="p-2 bg-stone-100 text-stone-700 rounded"><Leaf className="w-5 h-5" /></div>
  }

  // Format utility for currencies
  const formatCurrency = (amount: number, code: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code || 'USD'
    }).format(amount)
  }

  // Format ISO timestamp to readable date
  const formatDate = (dateString: string) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="min-h-screen bg-neutral-50 p-8 font-sans text-neutral-800">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900 tracking-tight">Budget Income Analysis</h1>
          <p className="text-neutral-500 mt-1 max-w-xl">
            Detailed oversight of the Emerald Bureau's revenue streams. Monitor fiscal health and reconcile botanical initiative funding in real-time.
          </p>
        </div>

        {rolePath === "finance-manager" ?
          <button
            onClick={handleAddIncomeClick}
            className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-medium px-5 py-2.5 rounded-lg shadow-sm transition-colors self-start md:self-center"
          >
            <Plus className="w-5 h-5" />
            Add Income Entry
          </button>
          : ""
        }
      </div>

      {/* Analytics Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Total Income Card */}
        <div className="bg-white border border-neutral-200/80 p-6 rounded-xl shadow-sm flex justify-between items-start">
          <div>
            <span className="text-xs font-semibold text-neutral-400 tracking-wider uppercase block mb-3">Total Income</span>
            <h2 className="text-3xl font-bold text-neutral-900 tracking-tight">
              {formatCurrency(totalIncome, 'ETB')}
            </h2>
          </div>
          <div className="p-2.5 bg-neutral-50 border border-neutral-100 rounded-lg text-emerald-700">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        {/* Last Updated Card */}
        <div className="bg-white border border-neutral-200/80 p-6 rounded-xl shadow-sm flex justify-between items-start">
          <div>
            <span className="text-xs font-semibold text-neutral-400 tracking-wider uppercase block mb-3">Last Updated</span>
            <h2 className="text-3xl font-bold text-neutral-900 tracking-tight">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </h2>
            <p className="text-neutral-400 text-sm mt-2">Synchronized just moments ago</p>
          </div>
          <div className="p-2.5 bg-neutral-50 border border-neutral-100 rounded-lg text-neutral-500 hover:text-neutral-800 cursor-pointer transition-colors" onClick={() => { fetchTotalIncome(); fetchFundIncomes(currentPage) }}>
            <RefreshCw className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Budget Income Registry Data Table Section */}
      <div className="bg-white border border-neutral-200/80 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-neutral-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-emerald-900">Budget Income Registry</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50/70 border-b border-neutral-200/60 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                <th className="py-3 px-6 w-24">Index</th>
                <th className="py-3 px-6">Fund Source</th>
                <th className="py-3 px-6">Amount</th>
                <th className="py-3 px-6">Currency</th>
                <th className="py-3 px-6">Received Date</th>
                <th className="py-3 px-6 text-right w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-sm text-neutral-600">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    Loading registry streams...
                  </td>
                </tr>
              ) : fundData.fundIncomes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400">
                    No registry entries found.
                  </td>
                </tr>
              ) : (
                fundData.fundIncomes.map((fund, index) => (
                  <tr key={fund.id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="py-4 px-6 font-medium text-neutral-400">
                      #{String((currentPage * pageSize) + index + 1).padStart(4, '0')}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {getSourceIcon(fund.fundSourceName)}
                        <div>
                          <span className="font-semibold text-neutral-900 block">{fund.fundSourceName}</span>
                          {fund.remark && <span className="text-xs text-neutral-400 block truncate max-w-xs">{fund.remark}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-semibold text-neutral-900">
                      {formatCurrency(fund.amount, fund.currencyCode)}
                    </td>
                    <td className="py-4 px-6 font-medium text-neutral-500">{fund.currencyCode}</td>
                    <td className="py-4 px-6 text-neutral-500">{formatDate(fund.recievedDate)}</td>


                    <td className="py-4 px-6 text-right relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation() // Prevents immediate close from global listener
                          setActiveMenuId(activeMenuId === fund.id ? null : fund.id)
                        }}
                        className="text-neutral-400 hover:text-neutral-700 transition-colors p-1 rounded hover:bg-neutral-100"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {/* Dropdown Menu */}
                      {activeMenuId === fund.id && (
                        <div className="absolute right-6 mt-1 w-28 bg-white border border-neutral-200 rounded-lg shadow-lg py-1 z-10 text-left">
                          <button
                            onClick={() => handleRefund(fund.id)}
                            className="w-full px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors text-left"
                          >
                            Refund
                          </button>
                          <button
                            onClick={() => handleDelete(fund.id)}
                            className="w-full px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>





                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer Context */}
        {fundData.totalPages > 1 && (
          <div className="bg-neutral-50/50 border-t border-neutral-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-neutral-500 font-medium">
              Showing {(currentPage * pageSize) + 1}–{Math.min((currentPage + 1) * pageSize, fundData.totalElements)} of {fundData.totalElements} entries
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                disabled={currentPage === 0 || isLoading}
                className="p-1.5 border border-neutral-200 bg-white rounded-md text-neutral-500 hover:bg-neutral-50 disabled:opacity-50 disabled:hover:bg-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: fundData.totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${currentPage === i
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(prev => Math.min(fundData.totalPages - 1, prev + 1))}
                disabled={currentPage === fundData.totalPages - 1 || isLoading}
                className="p-1.5 border border-neutral-200 bg-white rounded-md text-neutral-500 hover:bg-neutral-50 disabled:opacity-50 disabled:hover:bg-white transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
