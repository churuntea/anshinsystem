'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import '@/app/page.css'; // Reusing dashboard styles for consistency

export default function CustomersList() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);

      const res = await fetch(`/api/customers?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (error) {
      console.error('Failed to fetch customers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="page-title">客戶總覽</h1>
        <Link href="/customers/new" className="btn-primary">+ 新增客戶</Link>
      </div>

      <div className="filter-bar card">
        <div className="filter-group">
          <label>關鍵字搜尋</label>
          <input 
            type="text" 
            placeholder="搜尋客戶姓名、電話..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">載入中...</div>
      ) : customers.length === 0 ? (
        <div className="empty-state">
          <p>目前沒有符合條件的客戶。</p>
          <Link href="/customers/new" className="btn-primary mt-4 inline-block">新增第一位客戶</Link>
        </div>
      ) : (
        <div className="cases-grid">
          {customers.map((c) => (
            <Link href={`/customers/${c.id}`} key={c.id} className="case-card card">
              <div className="case-content">
                <h3 className="case-title">{c.name}</h3>
                <p className="case-address" style={{ marginBottom: '0.5rem' }}>電話：{c.phone || '未提供'}</p>
                <div className="case-details">
                  <span>信箱：{c.email || '未提供'}</span>
                </div>
                <div className="case-footer">
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    建立於 {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
