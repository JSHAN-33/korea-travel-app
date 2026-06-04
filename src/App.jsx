import { useState, useEffect } from 'react'
import PackingList from './pages/PackingList'
import FlightHotel from './pages/FlightHotel'
import Itinerary from './pages/Itinerary'
import ExpenseTracker from './pages/ExpenseTracker'
import FloatingCalculator from './components/FloatingCalculator'

const TABS = [
  { id: 'packing', label: '行李', icon: 'luggage' },
  { id: 'flight', label: '資訊', icon: 'flight' },
  { id: 'itinerary', label: '行程', icon: 'map' },
  { id: 'expense', label: '記帳', icon: 'wallet' },
]

function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : defaultValue
    } catch { return defaultValue }
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}

const Icons = {
  luggage: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 20V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12"/><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M8 20v1m8-1v1"/>
    </svg>
  ),
  flight: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>
    </svg>
  ),
  map: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>
    </svg>
  ),
  wallet: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h.01"/><path d="M2 10h20"/>
    </svg>
  ),
  calc: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="12" y1="10" x2="12" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/><line x1="8" y1="14" x2="8" y2="14.01"/><line x1="12" y1="14" x2="12" y2="14.01"/><line x1="16" y1="14" x2="16" y2="14.01"/><line x1="8" y1="18" x2="8" y2="18.01"/><line x1="12" y1="18" x2="16" y2="18"/>
    </svg>
  ),
}

export default function App() {
  const [activeTab, setActiveTab] = useState('packing')
  const [showCalc, setShowCalc] = useState(false)
  const [exchangeRate, setExchangeRate] = useLocalStorage('exchangeRate', 0.0245)

  // Shared state
  const [packingData, setPackingData] = useLocalStorage('packingData', getDefaultPacking())
  const [flightData, setFlightData] = useLocalStorage('flightData', { flights: [], hotels: [] })
  const [itineraryData, setItineraryData] = useLocalStorage('itineraryData', { days: [] })
  const [expenseData, setExpenseData] = useLocalStorage('expenseData', {
    members: ['我'],
    expenses: [],
  })

  const renderPage = () => {
    switch (activeTab) {
      case 'packing': return <PackingList data={packingData} setData={setPackingData} />
      case 'flight': return <FlightHotel data={flightData} setData={setFlightData} />
      case 'itinerary': return <Itinerary data={itineraryData} setData={setItineraryData} />
      case 'expense': return <ExpenseTracker data={expenseData} setData={setExpenseData} rate={exchangeRate} />
      default: return null
    }
  }

  return (
    <>
      {renderPage()}

      <button className="fab-calc" onClick={() => setShowCalc(true)} aria-label="匯率計算機">
        {Icons.calc}
      </button>

      <nav className="bottom-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {Icons[tab.icon]}
            {tab.label}
          </button>
        ))}
      </nav>

      {showCalc && (
        <FloatingCalculator
          rate={exchangeRate}
          setRate={setExchangeRate}
          onClose={() => setShowCalc(false)}
        />
      )}
    </>
  )
}

function getDefaultPacking() {
  return {
    categories: [
      {
        name: '證件文件',
        items: [
          { id: 'p1', name: '護照', checked: false },
          { id: 'p2', name: '身分證', checked: false },
          { id: 'p3', name: '機票（電子）', checked: false },
          { id: 'p4', name: '住宿確認信', checked: false },
          { id: 'p5', name: '旅遊保險', checked: false },
          { id: 'p6', name: '韓幣現金', checked: false },
        ]
      },
      {
        name: '衣物',
        items: [
          { id: 'c1', name: '上衣 x4', checked: false },
          { id: 'c2', name: '褲子/裙子 x3', checked: false },
          { id: 'c3', name: '內衣褲', checked: false },
          { id: 'c4', name: '襪子', checked: false },
          { id: 'c5', name: '外套', checked: false },
          { id: 'c6', name: '睡衣', checked: false },
        ]
      },
      {
        name: '盥洗用品',
        items: [
          { id: 't1', name: '牙刷牙膏', checked: false },
          { id: 't2', name: '洗面乳', checked: false },
          { id: 't3', name: '保養品', checked: false },
          { id: 't4', name: '防曬乳', checked: false },
          { id: 't5', name: '化妝品', checked: false },
        ]
      },
      {
        name: '電子產品',
        items: [
          { id: 'e1', name: '手機充電器', checked: false },
          { id: 'e2', name: '行動電源', checked: false },
          { id: 'e3', name: '轉接頭（韓國圓頭）', checked: false },
          { id: 'e4', name: '耳機', checked: false },
          { id: 'e5', name: '相機', checked: false },
        ]
      },
      {
        name: '其他',
        items: [
          { id: 'o1', name: '雨傘/雨衣', checked: false },
          { id: 'o2', name: '常備藥品', checked: false },
          { id: 'o3', name: '零食', checked: false },
          { id: 'o4', name: '頸枕', checked: false },
        ]
      },
    ]
  }
}
