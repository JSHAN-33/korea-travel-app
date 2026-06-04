import { useState } from 'react'

const CATEGORIES = [
  { id: 'food', label: '餐飲', icon: '🍽️' },
  { id: 'transport', label: '交通', icon: '🚇' },
  { id: 'shopping', label: '購物', icon: '🛍️' },
  { id: 'hotel', label: '住宿', icon: '🏨' },
  { id: 'ticket', label: '門票', icon: '🎫' },
  { id: 'other', label: '其他', icon: '📌' },
]

export default function ExpenseTracker({ data, setData, rate }) {
  const [tab, setTab] = useState('personal') // personal | split
  const [showModal, setShowModal] = useState(false)
  const [showMemberModal, setShowMemberModal] = useState(false)
  const [newMember, setNewMember] = useState('')
  const [form, setForm] = useState({
    description: '', amountKRW: '', category: 'food',
    date: new Date().toISOString().slice(0, 10),
    paidBy: data.members[0] || '我',
    splitType: 'equal',
    splitAmong: [...data.members],
    isSplit: false,
  })

  const totalKRW = data.expenses
    .filter(e => tab === 'personal' ? !e.isSplit : e.isSplit)
    .reduce((sum, e) => sum + (e.amountKRW || 0), 0)
  const totalTWD = Math.round(totalKRW * rate)

  const filteredExpenses = data.expenses
    .filter(e => tab === 'personal' ? !e.isSplit : e.isSplit)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

  const addExpense = () => {
    if (!form.description || !form.amountKRW) return
    const expense = {
      ...form,
      id: Date.now(),
      amountKRW: parseFloat(form.amountKRW),
      amountTWD: Math.round(parseFloat(form.amountKRW) * rate),
      isSplit: tab === 'split',
    }
    setData({ ...data, expenses: [...data.expenses, expense] })
    setShowModal(false)
    setForm({
      description: '', amountKRW: '', category: 'food',
      date: new Date().toISOString().slice(0, 10),
      paidBy: data.members[0] || '我',
      splitType: 'equal',
      splitAmong: [...data.members],
      isSplit: false,
    })
  }

  const deleteExpense = (id) => {
    setData({ ...data, expenses: data.expenses.filter(e => e.id !== id) })
  }

  const addMember = () => {
    const name = newMember.trim()
    if (!name || data.members.includes(name)) return
    setData({ ...data, members: [...data.members, name] })
    setNewMember('')
  }

  const removeMember = (name) => {
    if (data.members.length <= 1) return
    setData({ ...data, members: data.members.filter(m => m !== name) })
  }

  const toggleSplitMember = (name) => {
    setForm(prev => ({
      ...prev,
      splitAmong: prev.splitAmong.includes(name)
        ? prev.splitAmong.filter(m => m !== name)
        : [...prev.splitAmong, name]
    }))
  }

  // Calculate split results
  const splitExpenses = data.expenses.filter(e => e.isSplit)
  const memberPaid = {}
  const memberOwes = {}
  data.members.forEach(m => { memberPaid[m] = 0; memberOwes[m] = 0 })

  splitExpenses.forEach(e => {
    if (memberPaid[e.paidBy] !== undefined) {
      memberPaid[e.paidBy] += e.amountKRW
    }
    const splitCount = (e.splitAmong || data.members).length
    const share = e.amountKRW / splitCount
    ;(e.splitAmong || data.members).forEach(m => {
      if (memberOwes[m] !== undefined) {
        memberOwes[m] += share
      }
    })
  })

  const memberBalance = {}
  data.members.forEach(m => {
    memberBalance[m] = Math.round(memberPaid[m] - memberOwes[m])
  })

  const getCategoryInfo = (catId) => CATEGORIES.find(c => c.id === catId) || CATEGORIES[5]

  return (
    <div className="page">
      <div className="page-header">
        <h1>💰 記帳本</h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p>輕鬆記錄旅行花費</p>
          <button
            style={{
              fontSize: '13px', color: 'var(--brown-dark)', background: 'none',
              border: '1px solid var(--brown-medium)', borderRadius: '8px',
              padding: '4px 10px', cursor: 'pointer', fontWeight: 500,
            }}
            onClick={() => setShowMemberModal(true)}
          >
            👥 成員 ({data.members.length})
          </button>
        </div>
      </div>

      {/* Summary Card */}
      <div className="expense-summary">
        <div className="total-label">{tab === 'personal' ? '個人花費' : '分帳總計'}</div>
        <div className="total-amount">₩{totalKRW.toLocaleString()}</div>
        <div className="total-sub">≈ NT${totalTWD.toLocaleString()}</div>
      </div>

      {/* Tabs */}
      <div className="expense-tabs">
        <button className={`expense-tab ${tab === 'personal' ? 'active' : ''}`} onClick={() => setTab('personal')}>
          個人記帳
        </button>
        <button className={`expense-tab ${tab === 'split' ? 'active' : ''}`} onClick={() => setTab('split')}>
          分帳
        </button>
      </div>

      {/* Split Balance */}
      {tab === 'split' && splitExpenses.length > 0 && (
        <div className="split-result">
          <h4>💸 分帳結算</h4>
          {data.members.map(m => (
            <div className="split-row" key={m}>
              <span>{m}</span>
              <span>
                已付 ₩{(memberPaid[m] || 0).toLocaleString()}
                {' / '}
                應付 ₩{Math.round(memberOwes[m] || 0).toLocaleString()}
              </span>
              <span className={memberBalance[m] >= 0 ? 'gets' : 'owes'}>
                {memberBalance[m] >= 0
                  ? `+₩${memberBalance[m].toLocaleString()}`
                  : `-₩${Math.abs(memberBalance[m]).toLocaleString()}`
                }
              </span>
            </div>
          ))}
          <div style={{ marginTop: '10px', fontSize: '12px', color: 'var(--text-light)', textAlign: 'center' }}>
            正數 = 多付（可收回），負數 = 欠款（需補付）
          </div>
        </div>
      )}

      {/* Expenses List */}
      <div style={{ marginTop: '16px' }}>
        {filteredExpenses.length === 0 ? (
          <div className="empty-state">
            <div className="icon">{tab === 'personal' ? '📝' : '👥'}</div>
            <p>尚未有{tab === 'personal' ? '個人' : '分帳'}記錄</p>
          </div>
        ) : (
          filteredExpenses.map(expense => {
            const cat = getCategoryInfo(expense.category)
            return (
              <div className="expense-item" key={expense.id}>
                <div className="expense-icon">{cat.icon}</div>
                <div className="expense-info">
                  <div className="desc">{expense.description}</div>
                  <div className="meta">
                    {expense.date}
                    {expense.isSplit && ` · ${expense.paidBy} 付`}
                  </div>
                </div>
                <div className="expense-amounts">
                  <div className="krw">₩{expense.amountKRW.toLocaleString()}</div>
                  <div className="twd">≈ NT${expense.amountTWD.toLocaleString()}</div>
                </div>
                <button className="swipe-delete" onClick={() => deleteExpense(expense.id)}>✕</button>
              </div>
            )
          })
        )}
      </div>

      {/* Add Button */}
      <button className="btn-outline" onClick={() => {
        setForm({
          description: '', amountKRW: '', category: 'food',
          date: new Date().toISOString().slice(0, 10),
          paidBy: data.members[0] || '我',
          splitType: 'equal',
          splitAmong: [...data.members],
          isSplit: tab === 'split',
        })
        setShowModal(true)
      }}>
        ＋ 新增{tab === 'personal' ? '花費' : '分帳'}
      </button>

      {/* Add Expense Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-content">
            <h3>新增{tab === 'personal' ? '花費' : '分帳'}</h3>

            <div className="form-group">
              <label>消費說明</label>
              <input placeholder="如：弘大午餐" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>金額（韓元）</label>
                <input type="number" inputMode="numeric" placeholder="45000" value={form.amountKRW} onChange={e => setForm({...form, amountKRW: e.target.value})} />
              </div>
              <div className="form-group">
                <label>≈ 台幣</label>
                <div style={{
                  padding: '11px 14px', border: '2px solid var(--blue-grey)',
                  borderRadius: '12px', background: 'var(--cream)', fontSize: '15px',
                  color: 'var(--text-medium)',
                }}>
                  {form.amountKRW ? `NT$${Math.round(parseFloat(form.amountKRW) * rate).toLocaleString()}` : '--'}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>類別</label>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    className={`member-tag ${form.category === cat.id ? 'selected' : ''}`}
                    onClick={() => setForm({...form, category: cat.id})}
                  >
                    {cat.icon} {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>日期</label>
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
            </div>

            {tab === 'split' && (
              <>
                <div className="form-group">
                  <label>誰付的？</label>
                  <div className="member-tags">
                    {data.members.map(m => (
                      <button
                        key={m}
                        className={`member-tag ${form.paidBy === m ? 'selected' : ''}`}
                        onClick={() => setForm({...form, paidBy: m})}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>分給誰？</label>
                  <div className="member-tags">
                    {data.members.map(m => (
                      <button
                        key={m}
                        className={`member-tag ${form.splitAmong.includes(m) ? 'selected' : ''}`}
                        onClick={() => toggleSplitMember(m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button className="btn-primary" onClick={addExpense}>新增</button>
            <button className="btn-cancel" onClick={() => setShowModal(false)}>取消</button>
          </div>
        </div>
      )}

      {/* Member Modal */}
      {showMemberModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowMemberModal(false)}>
          <div className="modal-content">
            <h3>👥 管理成員</h3>

            {data.members.map(m => (
              <div key={m} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 0', borderBottom: '1px solid rgba(157,124,92,0.1)',
              }}>
                <span style={{ fontSize: '15px' }}>{m}</span>
                {data.members.length > 1 && (
                  <button className="swipe-delete" onClick={() => removeMember(m)}>移除</button>
                )}
              </div>
            ))}

            <div className="add-item-row" style={{ marginTop: '16px' }}>
              <input
                placeholder="新增成員名稱"
                value={newMember}
                onChange={e => setNewMember(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addMember()}
              />
              <button onClick={addMember}>新增</button>
            </div>

            <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => setShowMemberModal(false)}>完成</button>
          </div>
        </div>
      )}
    </div>
  )
}
