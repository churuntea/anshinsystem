'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import '@/app/cases/new/page.css'; // Reusing form styles

export default function CreateCustomer() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        router.push('/customers');
      } else {
        alert('新增客戶失敗，請重試。');
      }
    } catch (error) {
      console.error('Failed to create customer:', error);
      alert('發生錯誤。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h1 className="page-title">新增客戶</h1>
        <button type="button" className="btn-secondary" onClick={() => router.back()}>返回</button>
      </div>

      <form onSubmit={handleSubmit} className="case-form card">
        <div className="form-group full-width">
          <label htmlFor="name">客戶姓名 <span className="required">*</span></label>
          <input type="text" id="name" name="name" required value={formData.name} onChange={handleChange} placeholder="請輸入姓名" />
        </div>

        <div className="form-group">
          <label htmlFor="phone">聯絡電話</label>
          <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} placeholder="09XX-XXX-XXX" />
        </div>

        <div className="form-group">
          <label htmlFor="email">電子郵件</label>
          <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="example@email.com" />
        </div>

        <div className="form-group full-width">
          <label htmlFor="address">聯絡地址</label>
          <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} placeholder="請輸入完整地址" />
        </div>

        <div className="form-group full-width">
          <label htmlFor="notes">備註事項</label>
          <textarea id="notes" name="notes" value={formData.notes} onChange={handleChange} rows="5" placeholder="其他關於此客戶的重要備註..."></textarea>
        </div>

        <div className="form-actions full-width">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? '儲存中...' : '確認新增'}
          </button>
        </div>
      </form>
    </div>
  );
}
