'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import '@/app/cases/[id]/page.css'; // Reusing some case detail layout
import './customer.css';

export default function CustomerDetail() {
  const router = useRouter();
  const params = useParams();
  const [customerData, setCustomerData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomer = async () => {
      // params in Client Components with useParams is synchronous string mapping
      const { id } = params;
      try {
        const res = await fetch(`/api/agents/${id}`);
        if (res.ok) {
          const data = await res.json();
          setCustomerData(data);
        } else {
          alert('找不到該同仁');
          router.push('/agents');
        }
      } catch (error) {
        console.error('Failed to fetch customer:', error);
      } finally {
        setLoading(false);
      }
    };
    if (params?.id) fetchCustomer();
  }, [params, router]);

  const handleDelete = async () => {
    if (!confirm('確定要刪除這個同仁嗎？此操作無法還原。')) return;
    try {
      const res = await fetch(`/api/agents/${params.id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('同仁已刪除。');
        router.push('/agents');
      } else {
        alert('刪除失敗。');
      }
    } catch (error) {
      console.error('Failed to delete customer:', error);
    }
  };

  if (loading) return <div className="page-center">載入中...</div>;
  if (!customerData) return <div className="page-center">找不到同仁資料</div>;

  return (
    <div className="detail-container">
      <div className="detail-header">
        <button type="button" className="btn-secondary back-btn" onClick={() => router.push('/agents')}>← 返回同仁清單</button>
        <div className="action-buttons">
          <button type="button" className="btn-danger" onClick={handleDelete}>刪除同仁</button>
        </div>
      </div>

      <div className="detail-card card customer-profile">
        <div className="detail-content">
          <h1 className="detail-title">{customerData.name}</h1>
          <div className="detail-grid" style={{ marginTop: '2rem' }}>
            <div className="detail-item">
              <span className="label">聯絡電話</span>
              <span className="value">{customerData.phone || '未提供'}</span>
            </div>
            <div className="detail-item">
              <span className="label">電子郵件</span>
              <span className="value">{customerData.email || '未提供'}</span>
            </div>
            <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
              <span className="label">聯絡地址</span>
              <span className="value">{customerData.address || '未提供'}</span>
            </div>
          </div>

          {customerData.notes && (
            <div className="detail-description">
              <h3>備註事項</h3>
              <p>{customerData.notes}</p>
            </div>
          )}
        </div>
      </div>

      <div className="cases-section">
        <h2>目前委任的案件</h2>
        {customerData.currentCases && customerData.currentCases.length > 0 ? (
          <div className="cases-list">
            {customerData.currentCases.map(c => (
              <Link href={`/cases/${c.id}`} key={c.id} className="case-list-item card">
                <div className="case-item-info">
                  <h4>{c.title}</h4>
                  <p>{c.region} {c.address} | {c.price}萬</p>
                </div>
                <span className="status-badge active">目前委任</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="empty-text">尚無目前委任的案件。</p>
        )}
      </div>

      <div className="cases-section">
        <h2>過往委任的案件</h2>
        {customerData.pastCases && customerData.pastCases.length > 0 ? (
          <div className="cases-list">
            {customerData.pastCases.map(c => (
              <Link href={`/cases/${c.id}`} key={c.id} className="case-list-item card">
                <div className="case-item-info">
                  <h4>{c.title}</h4>
                  <p>{c.region} {c.address} | {c.price}萬</p>
                </div>
                <span className="status-badge inactive">{c.status}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="empty-text">尚無過往委任的案件。</p>
        )}
      </div>
    </div>
  );
}
