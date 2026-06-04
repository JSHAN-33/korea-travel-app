import { useState } from 'react'

export default function FlightHotel({ data, setData }) {
  const [showFlightModal, setShowFlightModal] = useState(false)
  const [showHotelModal, setShowHotelModal] = useState(false)
  const [editingFlight, setEditingFlight] = useState(null)
  const [editingHotel, setEditingHotel] = useState(null)

  const [flightForm, setFlightForm] = useState({
    airline: '', flightNumber: '',
    depCity: '', depCode: '', depTime: '',
    arrCity: '', arrCode: '', arrTime: '',
    date: '', seat: '', terminal: '',
  })

  const [hotelForm, setHotelForm] = useState({
    name: '', address: '', checkIn: '', checkOut: '', confirmNo: '', note: '',
  })

  const openFlightEdit = (flight) => {
    setEditingFlight(flight.id)
    setFlightForm({
      airline: flight.airline, flightNumber: flight.flightNumber,
      depCity: flight.depCity, depCode: flight.depCode, depTime: flight.depTime,
      arrCity: flight.arrCity, arrCode: flight.arrCode, arrTime: flight.arrTime,
      date: flight.date, seat: flight.seat || '', terminal: flight.terminal || '',
    })
    setShowFlightModal(true)
  }

  const openHotelEdit = (hotel) => {
    setEditingHotel(hotel.id)
    setHotelForm({
      name: hotel.name, address: hotel.address || '',
      checkIn: hotel.checkIn, checkOut: hotel.checkOut,
      confirmNo: hotel.confirmNo || '', note: hotel.note || '',
    })
    setShowHotelModal(true)
  }

  const saveFlight = () => {
    if (!flightForm.flightNumber) return
    if (editingFlight) {
      setData({
        ...data,
        flights: data.flights.map(f => f.id === editingFlight ? { ...flightForm, id: editingFlight } : f)
      })
    } else {
      setData({
        ...data,
        flights: [...data.flights, { ...flightForm, id: Date.now() }]
      })
    }
    setShowFlightModal(false)
    setEditingFlight(null)
    setFlightForm({ airline: '', flightNumber: '', depCity: '', depCode: '', depTime: '', arrCity: '', arrCode: '', arrTime: '', date: '', seat: '', terminal: '' })
  }

  const saveHotel = () => {
    if (!hotelForm.name) return
    if (editingHotel) {
      setData({
        ...data,
        hotels: data.hotels.map(h => h.id === editingHotel ? { ...hotelForm, id: editingHotel } : h)
      })
    } else {
      setData({
        ...data,
        hotels: [...data.hotels, { ...hotelForm, id: Date.now() }]
      })
    }
    setShowHotelModal(false)
    setEditingHotel(null)
    setHotelForm({ name: '', address: '', checkIn: '', checkOut: '', confirmNo: '', note: '' })
  }

  const deleteFlight = (id) => {
    setData({ ...data, flights: data.flights.filter(f => f.id !== id) })
  }

  const deleteHotel = (id) => {
    setData({ ...data, hotels: data.hotels.filter(h => h.id !== id) })
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>✈️ 航班 & 住宿</h1>
        <p>旅行資訊一覽</p>
      </div>

      {/* Flights */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-dark)' }}>航班</h2>
        <button className="btn-add" onClick={() => {
          setEditingFlight(null)
          setFlightForm({ airline: '', flightNumber: '', depCity: '', depCode: '', depTime: '', arrCity: '', arrCode: '', arrTime: '', date: '', seat: '', terminal: '' })
          setShowFlightModal(true)
        }}>＋ 新增</button>
      </div>

      {data.flights.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🛫</div>
          <p>尚未新增航班資訊</p>
        </div>
      ) : (
        data.flights.map(flight => (
          <div className="ticket-card" key={flight.id} onClick={() => openFlightEdit(flight)}>
            <div className="ticket-header">
              <span>{flight.airline} {flight.flightNumber}</span>
              <span>{flight.date}</span>
              <button className="swipe-delete" style={{ color: 'rgba(255,255,255,0.7)' }} onClick={e => {
                e.stopPropagation()
                if (confirm('刪除此航班？')) deleteFlight(flight.id)
              }}>✕</button>
            </div>
            <div className="ticket-body">
              <div className="ticket-notch left" />
              <div className="ticket-notch right" />
              <div className="ticket-route">
                <div className="ticket-city">
                  <div className="code">{flight.depCode || '---'}</div>
                  <div className="name">{flight.depCity}</div>
                  <div className="time">{flight.depTime}</div>
                </div>
                <div className="ticket-plane-line">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                  </svg>
                </div>
                <div className="ticket-city">
                  <div className="code">{flight.arrCode || '---'}</div>
                  <div className="name">{flight.arrCity}</div>
                  <div className="time">{flight.arrTime}</div>
                </div>
              </div>
              <div className="ticket-details">
                {flight.terminal && (
                  <div className="ticket-detail-item">
                    <div className="label">航廈</div>
                    <div className="value">{flight.terminal}</div>
                  </div>
                )}
                {flight.seat && (
                  <div className="ticket-detail-item">
                    <div className="label">座位</div>
                    <div className="value">{flight.seat}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))
      )}

      {/* Hotels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '24px 0 12px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-dark)' }}>住宿</h2>
        <button className="btn-add" onClick={() => {
          setEditingHotel(null)
          setHotelForm({ name: '', address: '', checkIn: '', checkOut: '', confirmNo: '', note: '' })
          setShowHotelModal(true)
        }}>＋ 新增</button>
      </div>

      {data.hotels.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🏨</div>
          <p>尚未新增住宿資訊</p>
        </div>
      ) : (
        data.hotels.map(hotel => (
          <div className="hotel-card" key={hotel.id} onClick={() => openHotelEdit(hotel)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <h4>{hotel.name}</h4>
              <button className="swipe-delete" onClick={e => {
                e.stopPropagation()
                if (confirm('刪除此住宿？')) deleteHotel(hotel.id)
              }}>✕</button>
            </div>
            {hotel.address && <p style={{ fontSize: '13px', color: 'var(--text-light)', marginBottom: '8px' }}>{hotel.address}</p>}
            <div className="hotel-info">
              <div className="hotel-info-item">📅 {hotel.checkIn} ~ {hotel.checkOut}</div>
            </div>
            {hotel.confirmNo && <p style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '6px' }}>確認碼：{hotel.confirmNo}</p>}
            {hotel.note && <p style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>{hotel.note}</p>}
          </div>
        ))
      )}

      {/* Flight Modal */}
      {showFlightModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowFlightModal(false)}>
          <div className="modal-content">
            <h3>{editingFlight ? '編輯航班' : '新增航班'}</h3>

            <div className="form-row">
              <div className="form-group">
                <label>航空公司</label>
                <input placeholder="如：長榮航空" value={flightForm.airline} onChange={e => setFlightForm({...flightForm, airline: e.target.value})} />
              </div>
              <div className="form-group">
                <label>航班號</label>
                <input placeholder="如：BR160" value={flightForm.flightNumber} onChange={e => setFlightForm({...flightForm, flightNumber: e.target.value})} />
              </div>
            </div>

            <div className="form-group">
              <label>日期</label>
              <input type="date" value={flightForm.date} onChange={e => setFlightForm({...flightForm, date: e.target.value})} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>出發城市</label>
                <input placeholder="台北" value={flightForm.depCity} onChange={e => setFlightForm({...flightForm, depCity: e.target.value})} />
              </div>
              <div className="form-group">
                <label>機場代碼</label>
                <input placeholder="TPE" value={flightForm.depCode} onChange={e => setFlightForm({...flightForm, depCode: e.target.value})} />
              </div>
              <div className="form-group">
                <label>時間</label>
                <input type="time" value={flightForm.depTime} onChange={e => setFlightForm({...flightForm, depTime: e.target.value})} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>抵達城市</label>
                <input placeholder="首爾" value={flightForm.arrCity} onChange={e => setFlightForm({...flightForm, arrCity: e.target.value})} />
              </div>
              <div className="form-group">
                <label>機場代碼</label>
                <input placeholder="ICN" value={flightForm.arrCode} onChange={e => setFlightForm({...flightForm, arrCode: e.target.value})} />
              </div>
              <div className="form-group">
                <label>時間</label>
                <input type="time" value={flightForm.arrTime} onChange={e => setFlightForm({...flightForm, arrTime: e.target.value})} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>航廈</label>
                <input placeholder="T1" value={flightForm.terminal} onChange={e => setFlightForm({...flightForm, terminal: e.target.value})} />
              </div>
              <div className="form-group">
                <label>座位</label>
                <input placeholder="12A" value={flightForm.seat} onChange={e => setFlightForm({...flightForm, seat: e.target.value})} />
              </div>
            </div>

            <button className="btn-primary" onClick={saveFlight}>
              {editingFlight ? '儲存修改' : '新增航班'}
            </button>
            <button className="btn-cancel" onClick={() => setShowFlightModal(false)}>取消</button>
          </div>
        </div>
      )}

      {/* Hotel Modal */}
      {showHotelModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowHotelModal(false)}>
          <div className="modal-content">
            <h3>{editingHotel ? '編輯住宿' : '新增住宿'}</h3>

            <div className="form-group">
              <label>飯店名稱</label>
              <input placeholder="如：明洞樂天酒店" value={hotelForm.name} onChange={e => setHotelForm({...hotelForm, name: e.target.value})} />
            </div>

            <div className="form-group">
              <label>地址</label>
              <input placeholder="飯店地址" value={hotelForm.address} onChange={e => setHotelForm({...hotelForm, address: e.target.value})} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>入住日期</label>
                <input type="date" value={hotelForm.checkIn} onChange={e => setHotelForm({...hotelForm, checkIn: e.target.value})} />
              </div>
              <div className="form-group">
                <label>退房日期</label>
                <input type="date" value={hotelForm.checkOut} onChange={e => setHotelForm({...hotelForm, checkOut: e.target.value})} />
              </div>
            </div>

            <div className="form-group">
              <label>訂房確認碼</label>
              <input placeholder="選填" value={hotelForm.confirmNo} onChange={e => setHotelForm({...hotelForm, confirmNo: e.target.value})} />
            </div>

            <div className="form-group">
              <label>備註</label>
              <input placeholder="選填" value={hotelForm.note} onChange={e => setHotelForm({...hotelForm, note: e.target.value})} />
            </div>

            <button className="btn-primary" onClick={saveHotel}>
              {editingHotel ? '儲存修改' : '新增住宿'}
            </button>
            <button className="btn-cancel" onClick={() => setShowHotelModal(false)}>取消</button>
          </div>
        </div>
      )}
    </div>
  )
}
