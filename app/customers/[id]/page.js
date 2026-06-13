'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import '@/app/cases/[id]/page.css';
import './customer.css';

export default function CustomerDetail() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [customerData, setCustomerData] = useState(null);
  const [viewingLogs, setViewingLogs] = useState([]);
  const [allCases, setAllCases] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  // New log form state
  const [showLogForm, setShowLogForm] = useState(false);
  const [newLog, setNewLog] = useState({
    caseId: '',
    agentId: '',
    viewingDate: new Date().toISOString().slice(0, 16),
    intentionLevel: '普通',
    feedback: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resCust, resLogs, resCases, resAgents] = await Promise.all([
          fetch(`/api/customers/${id}`),
          fetch(`/api/viewing_logs?customer_id=${id}`),
          fetch('/api/cases'),
          fetch('/api/agents')
        ]);
        
        if (resCust.ok) setCustomerData(await resCust.json());
        if (resLogs.ok) setViewingLogs(await resLogs.json());
        if (resCases.ok) setAllCases(await resCases.json());
        if (resAgents.ok) setAgents(await resAgents.json());

      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('確定要刪除這個客戶嗎？此操作無法還原。')) return;
    try {
      const res = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('客戶已刪除。');
        router.push('/customers');
      } else {
        alert('刪除失敗。');
      }
    } catch (error) {
      console.error('Failed to delete customer:', error);
    }
  };

  const submitLog = async (e) => {
    e.preventDefault();
    if (!newLog.caseId) return alert('請選擇帶看物件');
    
    try {
      const res = await fetch('/api/viewing_logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: id,
          caseId: newLog.caseId,
          agentId: newLog.agentId,
          viewingDate: new Date(newLog.viewingDate).toISOString(),
          feedback: newLog.feedback,
          intentionLevel: newLog.intentionLevel
        })
      });

      if (res.ok) {
        const created = await res.json();
        // Refresh logs list manually or via fetch
        const logsRes = await fetch(`/api/viewing_logs?customer_id=${id}`);
        if (logsRes.ok) setViewingLogs(await logsRes.json());
        
        setShowLogForm(false);
        setNewLog({
          caseId: '',
          agentId: '',
          viewingDate: new Date().toISOString().slice(0, 16),
          intentionLevel: '普通',
          feedback: ''
        });
        alert('帶看紀錄新增成功！');
      } else {
        alert('新增失敗');
      }
    } catch (error) {
      console.error(error);
      alert('發生錯誤');
    }
  };

  if (loading) return <div className="page-center">載入中...</div>;
  if (!customerData) return <div className="page-center">找不到客戶資料</div>;

  return (
    <div className="detail-container">
      <div className="detail-header">
        <button type="button" className="btn-secondary back-btn" onClick={() => router.push('/customers')}>← 返回客戶清單</button>
        <div className="action-buttons">
          <button type="button" className="btn-danger" onClick={handleDelete}>刪除客戶</button>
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

      {/* 帶看紀錄區塊 */}
      <div className="cases-section" style={{ marginTop: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>帶看與追蹤紀錄 (CRM)</h2>
          <button className="btn-primary" onClick={() => setShowLogForm(!showLogForm)}>
            {showLogForm ? '取消新增' : '+ 新增帶看紀錄'}
          </button>
        </div>

        {showLogForm && (
          <form onSubmit={submitLog} className="card" style={{ padding: '1.5rem', marginBottom: '2rem', backgroundColor: '#f8fafc' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label>帶看物件 <span className="required">*</span></label>
                <select required value={newLog.caseId} onChange={(e) => setNewLog({...newLog, caseId: e.target.value})}>
                  <option value="">請選擇...</option>
                  {allCases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>負責同仁</label>
                <select value={newLog.agentId} onChange={(e) => setNewLog({...newLog, agentId: e.target.value})}>
                  <option value="">請選擇...</option>
                  {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>帶看時間</label>
                <input type="datetime-local" required value={newLog.viewingDate} onChange={(e) => setNewLog({...newLog, viewingDate: e.target.value})} />
              </div>
              <div className="form-group">
                <label>客戶意願等級</label>
                <select value={newLog.intentionLevel} onChange={(e) => setNewLog({...newLog, intentionLevel: e.target.value})}>
                  <option value="極高">🔥 極高 (準備斡旋)</option>
                  <option value="高">⭐ 高 (有興趣)</option>
                  <option value="普通">👍 普通 (再看看)</option>
                  <option value="低">👎 低 (不符合需求)</option>
                </select>
              </div>
            </div>
            <div className="form-group full-width">
              <label>客戶回饋與備註</label>
              <textarea rows="3" placeholder="例如：客戶覺得採光不錯，但嫌廁所太小..." value={newLog.feedback} onChange={(e) => setNewLog({...newLog, feedback: e.target.value})}></textarea>
            </div>
            <div style={{ textAlign: 'right', marginTop: '1rem' }}>
              <button type="submit" className="btn-primary">儲存紀錄</button>
            </div>
          </form>
        )}

        {viewingLogs.length > 0 ? (
          <div className="cases-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {viewingLogs.map(log => (
              <div key={log.id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 'bold', color: '#1e293b' }}>
                    📅 {new Date(log.viewing_date).toLocaleString('zh-TW')} 
                    <span style={{ marginLeft: '1rem', color: '#3b82f6' }}>看屋：{log.cases?.title || '未知物件'}</span>
                  </div>
                  <span className="badge" style={{ backgroundColor: log.intention_level === '極高' ? '#ef4444' : log.intention_level === '高' ? '#f59e0b' : '#64748b' }}>
                    意願：{log.intention_level}
                  </span>
                </div>
                <div style={{ color: '#475569', marginTop: '0.5rem', whiteSpace: 'pre-line' }}>
                  {log.feedback || '無詳細回饋'}
                </div>
                {log.agents?.name && (
                  <div style={{ fontSize: '0.85rem', color: '#94a3b8', textAlign: 'right' }}>
                    帶看同仁：{log.agents.name}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-text">尚無帶看紀錄。</p>
        )}
      </div>

      <div className="cases-section" style={{ marginTop: '3rem' }}>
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
    </div>
  );
}
