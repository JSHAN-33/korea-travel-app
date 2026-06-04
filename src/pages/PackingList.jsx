import { useState } from 'react'

export default function PackingList({ data, setData }) {
  const [newItems, setNewItems] = useState({})
  const [addingCategory, setAddingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')

  const totalItems = data.categories.reduce((sum, cat) => sum + cat.items.length, 0)
  const checkedItems = data.categories.reduce(
    (sum, cat) => sum + cat.items.filter(i => i.checked).length, 0
  )
  const progress = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0

  const toggleItem = (catIdx, itemId) => {
    const updated = { ...data, categories: data.categories.map((cat, ci) => {
      if (ci !== catIdx) return cat
      return { ...cat, items: cat.items.map(item =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      )}
    })}
    setData(updated)
  }

  const addItem = (catIdx) => {
    const name = (newItems[catIdx] || '').trim()
    if (!name) return
    const updated = { ...data, categories: data.categories.map((cat, ci) => {
      if (ci !== catIdx) return cat
      return { ...cat, items: [...cat.items, { id: `custom-${Date.now()}`, name, checked: false }]}
    })}
    setData(updated)
    setNewItems({ ...newItems, [catIdx]: '' })
  }

  const deleteItem = (catIdx, itemId) => {
    const updated = { ...data, categories: data.categories.map((cat, ci) => {
      if (ci !== catIdx) return cat
      return { ...cat, items: cat.items.filter(item => item.id !== itemId) }
    })}
    setData(updated)
  }

  const addCategory = () => {
    const name = newCategoryName.trim()
    if (!name) return
    setData({
      ...data,
      categories: [...data.categories, { name, items: [] }]
    })
    setNewCategoryName('')
    setAddingCategory(false)
  }

  const deleteCategory = (catIdx) => {
    if (!confirm(`確定要刪除「${data.categories[catIdx].name}」分類嗎？`)) return
    setData({
      ...data,
      categories: data.categories.filter((_, i) => i !== catIdx)
    })
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>🧳 行李清單</h1>
        <p>已打包 {checkedItems}/{totalItems} 項</p>
      </div>

      {/* Progress bar */}
      <div style={{
        background: 'var(--blue-grey)',
        borderRadius: '8px',
        height: '8px',
        marginBottom: '20px',
        overflow: 'hidden',
      }}>
        <div style={{
          background: progress === 100 ? 'var(--success)' : 'var(--brown-dark)',
          height: '100%',
          width: `${progress}%`,
          borderRadius: '8px',
          transition: 'width 0.3s ease',
        }} />
      </div>

      {data.categories.map((category, catIdx) => {
        const catChecked = category.items.filter(i => i.checked).length
        return (
          <div className="card" key={catIdx}>
            <div className="card-title">
              <span>{category.name}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-light)', fontWeight: 400 }}>
                {catChecked}/{category.items.length}
              </span>
              <button className="swipe-delete" style={{ marginLeft: 'auto' }} onClick={() => deleteCategory(catIdx)}>
                ✕
              </button>
            </div>

            {category.items.map(item => (
              <div className={`check-item ${item.checked ? 'checked' : ''}`} key={item.id}>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleItem(catIdx, item.id)}
                />
                <span>{item.name}</span>
                <button className="delete-btn" onClick={() => deleteItem(catIdx, item.id)}>×</button>
              </div>
            ))}

            <div className="add-item-row">
              <input
                placeholder="新增物品..."
                value={newItems[catIdx] || ''}
                onChange={e => setNewItems({ ...newItems, [catIdx]: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && addItem(catIdx)}
              />
              <button onClick={() => addItem(catIdx)}>＋</button>
            </div>
          </div>
        )
      })}

      {addingCategory ? (
        <div className="card">
          <div className="add-item-row">
            <input
              placeholder="分類名稱..."
              value={newCategoryName}
              onChange={e => setNewCategoryName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addCategory()}
              autoFocus
            />
            <button onClick={addCategory}>新增</button>
          </div>
          <button className="btn-cancel" onClick={() => setAddingCategory(false)}>取消</button>
        </div>
      ) : (
        <button className="btn-outline" onClick={() => setAddingCategory(true)}>
          ＋ 新增分類
        </button>
      )}
    </div>
  )
}
