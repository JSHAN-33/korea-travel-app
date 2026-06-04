import { useState } from 'react'

export default function Itinerary({ data, setData }) {
  const [showDayModal, setShowDayModal] = useState(false)
  const [showPlaceModal, setShowPlaceModal] = useState(false)
  const [editingDayIdx, setEditingDayIdx] = useState(null)
  const [editingPlaceIdx, setEditingPlaceIdx] = useState(null)
  const [dayForm, setDayForm] = useState({ date: '', title: '' })
  const [placeForm, setPlaceForm] = useState({ time: '', name: '', address: '', note: '' })
  const [activeDayIdx, setActiveDayIdx] = useState(null)

  const addDay = () => {
    if (!dayForm.date) return
    if (editingDayIdx !== null) {
      const updated = [...data.days]
      updated[editingDayIdx] = { ...updated[editingDayIdx], date: dayForm.date, title: dayForm.title }
      setData({ ...data, days: updated })
    } else {
      setData({
        ...data,
        days: [...data.days, { date: dayForm.date, title: dayForm.title, places: [] }]
          .sort((a, b) => a.date.localeCompare(b.date))
      })
    }
    setShowDayModal(false)
    setEditingDayIdx(null)
    setDayForm({ date: '', title: '' })
  }

  const deleteDay = (idx) => {
    if (!confirm('刪除此天行程？')) return
    setData({ ...data, days: data.days.filter((_, i) => i !== idx) })
  }

  const addPlace = () => {
    if (!placeForm.name || activeDayIdx === null) return
    const updated = [...data.days]
    if (editingPlaceIdx !== null) {
      updated[activeDayIdx].places[editingPlaceIdx] = { ...placeForm }
    } else {
      updated[activeDayIdx].places.push({ ...placeForm })
    }
    // Sort places by time
    updated[activeDayIdx].places.sort((a, b) => (a.time || '').localeCompare(b.time || ''))
    setData({ ...data, days: updated })
    setShowPlaceModal(false)
    setEditingPlaceIdx(null)
    setPlaceForm({ time: '', name: '', address: '', note: '' })
  }

  const deletePlace = (dayIdx, placeIdx) => {
    const updated = [...data.days]
    updated[dayIdx].places.splice(placeIdx, 1)
    setData({ ...data, days: updated })
  }

  const getGoogleMapsUrl = (name, address) => {
    const q = encodeURIComponent(address || name)
    return `https://www.google.com/maps/search/?api=1&query=${q}`
  }

  const getNaverMapUrl = (name, address) => {
    const q = encodeURIComponent(address || name)
    return `https://map.naver.com/v5/search/${q}`
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    const weekdays = ['日', '一', '二', '三', '四', '五', '六']
    return `${d.getMonth() + 1}/${d.getDate()} (${weekdays[d.getDay()]})`
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>🗺️ 每日行程</h1>
        <p>共 {data.days.length} 天行程</p>
      </div>

      {data.days.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📍</div>
          <p>尚未新增行程，點下方開始規劃！</p>
        </div>
      ) : (
        data.days.map((day, dayIdx) => (
          <div className="day-card" key={dayIdx}>
            <div className="day-header">
              <h3 onClick={() => {
                setEditingDayIdx(dayIdx)
                setDayForm({ date: day.date, title: day.title })
                setShowDayModal(true)
              }} style={{ cursor: 'pointer' }}>
                {day.title || `Day ${dayIdx + 1}`}
              </h3>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span className="date">{formatDate(day.date)}</span>
                <button className="swipe-delete" onClick={() => deleteDay(dayIdx)}>✕</button>
              </div>
            </div>

            {day.places.map((place, placeIdx) => (
              <div className="place-item" key={placeIdx}>
                <div className="place-timeline">
                  <span className="place-time">{place.time || '--:--'}</span>
                  <div className="place-dot" />
                  {placeIdx < day.places.length - 1 && <div className="place-line" />}
                </div>
                <div className="place-content" onClick={() => {
                  setActiveDayIdx(dayIdx)
                  setEditingPlaceIdx(placeIdx)
                  setPlaceForm({ ...place })
                  setShowPlaceModal(true)
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4>{place.name}</h4>
                    <button className="swipe-delete" onClick={e => {
                      e.stopPropagation()
                      deletePlace(dayIdx, placeIdx)
                    }}>✕</button>
                  </div>
                  {place.note && <p className="note">{place.note}</p>}
                  <div className="map-links">
                    <a
                      className="map-link google"
                      href={getGoogleMapsUrl(place.name, place.address)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                    >
                      📍 Google Map
                    </a>
                    <a
                      className="map-link naver"
                      href={getNaverMapUrl(place.name, place.address)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                    >
                      🗺️ Naver
                    </a>
                  </div>
                </div>
              </div>
            ))}

            <button className="btn-outline" style={{ marginLeft: '60px' }} onClick={() => {
              setActiveDayIdx(dayIdx)
              setEditingPlaceIdx(null)
              setPlaceForm({ time: '', name: '', address: '', note: '' })
              setShowPlaceModal(true)
            }}>
              ＋ 新增地點
            </button>
          </div>
        ))
      )}

      <button className="btn-outline" onClick={() => {
        setEditingDayIdx(null)
        setDayForm({ date: '', title: '' })
        setShowDayModal(true)
      }}>
        ＋ 新增一天
      </button>

      {/* Day Modal */}
      {showDayModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowDayModal(false)}>
          <div className="modal-content">
            <h3>{editingDayIdx !== null ? '編輯日期' : '新增一天'}</h3>
            <div className="form-group">
              <label>日期</label>
              <input type="date" value={dayForm.date} onChange={e => setDayForm({...dayForm, date: e.target.value})} />
            </div>
            <div className="form-group">
              <label>標題（選填）</label>
              <input placeholder="如：抵達首爾、弘大逛街日" value={dayForm.title} onChange={e => setDayForm({...dayForm, title: e.target.value})} />
            </div>
            <button className="btn-primary" onClick={addDay}>
              {editingDayIdx !== null ? '儲存' : '新增'}
            </button>
            <button className="btn-cancel" onClick={() => setShowDayModal(false)}>取消</button>
          </div>
        </div>
      )}

      {/* Place Modal */}
      {showPlaceModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowPlaceModal(false)}>
          <div className="modal-content">
            <h3>{editingPlaceIdx !== null ? '編輯地點' : '新增地點'}</h3>
            <div className="form-group">
              <label>時間</label>
              <input type="time" value={placeForm.time} onChange={e => setPlaceForm({...placeForm, time: e.target.value})} />
            </div>
            <div className="form-group">
              <label>地點名稱</label>
              <input placeholder="如：景福宮、弘大商圈" value={placeForm.name} onChange={e => setPlaceForm({...placeForm, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label>地址（選填，用於地圖搜尋）</label>
              <input placeholder="如：161 Sajik-ro, Jongno-gu, Seoul" value={placeForm.address} onChange={e => setPlaceForm({...placeForm, address: e.target.value})} />
            </div>
            <div className="form-group">
              <label>備註</label>
              <input placeholder="如：穿韓服免費入場" value={placeForm.note} onChange={e => setPlaceForm({...placeForm, note: e.target.value})} />
            </div>
            <button className="btn-primary" onClick={addPlace}>
              {editingPlaceIdx !== null ? '儲存' : '新增'}
            </button>
            <button className="btn-cancel" onClick={() => setShowPlaceModal(false)}>取消</button>
          </div>
        </div>
      )}
    </div>
  )
}
