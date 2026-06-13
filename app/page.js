'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import './page.css';

export default function Dashboard() {
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('');
  const [type, setType] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [rooms, setRooms] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (region) params.append('region', region);
      if (type) params.append('type', type);
      if (rooms) params.append('rooms', rooms);

      if (priceRange) {
        const [min, max] = priceRange.split('-');
        if (min) params.append('minPrice', min);
        if (max) params.append('maxPrice', max);
      }

      const res = await fetch(`/api/cases?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCases(data);
      }
    } catch (error) {
      console.error('Failed to fetch cases:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [search, region, type, priceRange, rooms]);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="page-title">案件總覽</h1>
        <p style={{color: '#64748b', marginTop: '0.5rem'}}>安信不動產的精選物件都在這裡</p>
      </div>

      <div className="filter-bar card" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        
        {/* 第一排：基本搜尋 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div className="filter-group">
            <label>關鍵字搜尋</label>
            <input 
              type="text" 
              placeholder="搜尋標題、地址..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
          </div>
          <div className="filter-group">
            <label>區域</label>
            <select value={region} onChange={(e) => setRegion(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <option value="">全部區域</option>
              <option value="台北市">台北市</option>
              <option value="新北市">新北市</option>
              <option value="桃園市">桃園市</option>
              <option value="台中市">台中市</option>
              <option value="台南市">台南市</option>
              <option value="高雄市">高雄市</option>
            </select>
          </div>
          <div className="filter-group">
            <label>案件類型</label>
            <select value={type} onChange={(e) => setType(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <option value="">全部類型</option>
              <option value="住宅大樓">住宅大樓</option>
              <option value="華廈">華廈</option>
              <option value="透天別墅">透天別墅</option>
              <option value="公寓">公寓</option>
              <option value="店面">店面</option>
              <option value="廠房">廠房</option>
              <option value="土地">土地</option>
            </select>
          </div>
        </div>

        {/* 第二排：進階搜尋 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
          <div className="filter-group">
            <label>總價區間</label>
            <select value={priceRange} onChange={(e) => setPriceRange(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <option value="">不限金額</option>
              <option value="0-1000">1,000萬 以下</option>
              <option value="1000-2000">1,000萬 - 2,000萬</option>
              <option value="2000-3000">2,000萬 - 3,000萬</option>
              <option value="3000-5000">3,000萬 - 5,000萬</option>
              <option value="5000-">5,000萬 以上</option>
            </select>
          </div>
          <div className="filter-group">
            <label>格局需求</label>
            <select value={rooms} onChange={(e) => setRooms(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <option value="">不限格局</option>
              <option value="1">1房以上</option>
              <option value="2">2房以上</option>
              <option value="3">3房以上</option>
              <option value="4">4房以上</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading" style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>載入中...</div>
      ) : cases.length === 0 ? (
        <div className="empty-state" style={{ textAlign: 'center', padding: '4rem 2rem', backgroundColor: '#f8fafc', borderRadius: '12px', border: '2px dashed #cbd5e1' }}>
          <p style={{ fontSize: '1.2rem', color: '#475569', marginBottom: '1rem' }}>目前沒有符合條件的案件。</p>
          <Link href="/cases/new" className="btn-primary mt-4 inline-block">新增第一個案件</Link>
        </div>
      ) : (
        <div className="cases-grid">
          {cases.map((c) => (
            <Link href={`/cases/${c.id}`} key={c.id} className="case-card card" style={{ transition: 'transform 0.2s, box-shadow 0.2s', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column' }}>
              <div className="case-image" style={{ position: 'relative', height: '200px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                {c.image ? (
                  <img src={c.image} alt={c.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div className="image-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>無圖片</div>
                )}
                <span className="case-type-badge" style={{ position: 'absolute', top: '10px', left: '10px', backgroundColor: 'rgba(0,0,0,0.7)', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '0.85rem' }}>
                  {c.type || '未分類'}
                </span>
                <span style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: c.status === '目前委任' ? '#166534' : '#475569', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '0.85rem' }}>
                  {c.status || '目前委任'}
                </span>
              </div>
              
              <div className="case-content" style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 className="case-title" style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#1e293b' }}>{c.title}</h3>
                <p className="case-address" style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>{c.region} {c.address}</p>
                
                <div className="case-details" style={{ display: 'flex', gap: '0.75rem', fontSize: '0.9rem', color: '#475569', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                  <span style={{ backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px' }}>{c.size ? `${c.size}坪` : '--坪'}</span>
                  <span style={{ backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px' }}>{`${c.rooms||0}房${c.livingRooms||0}廳${c.bathrooms||0}衛`}</span>
                  {c.floor ? <span style={{ backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px' }}>{c.floor}F</span> : null}
                  {c.parking && c.parking !== '無' ? <span style={{ backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px' }}>🚘 {c.parking}</span> : null}
                </div>
                
                <div className="case-footer" style={{ marginTop: 'auto', borderTop: '1px solid #f1f5f9', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div className="case-price" style={{ color: '#dc2626', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    {c.price ? `${c.price} 萬` : '價格未定'}
                  </div>
                  <span style={{ color: '#3b82f6', fontSize: '0.9rem', fontWeight: '500' }}>查看詳情 →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
