'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { uploadImage } from '@/lib/storage';
import './page.css';

export default function CaseDetail() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [caseData, setCaseData] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const fetchSelectData = async () => {
      try {
        const [resCustomers, resAgents] = await Promise.all([
          fetch('/api/customers'),
          fetch('/api/agents')
        ]);
        if (resCustomers.ok) setCustomers(await resCustomers.json());
        if (resAgents.ok) setAgents(await resAgents.json());
      } catch (error) {
        console.error('Failed to fetch select data:', error);
      }
    };
    fetchSelectData();
  }, []);

  useEffect(() => {
    const fetchCase = async () => {
      try {
        const res = await fetch(`/api/cases/${id}`);
        if (res.ok) {
          const data = await res.json();
          setCaseData(data);
          setFormData({
            ...data,
            livingRooms: data.livingRooms ?? '',
            floor: data.floor ?? '',
            totalFloors: data.totalFloors ?? '',
            age: data.age ?? '',
            landSize: data.landSize ?? '',
            parking: data.parking ?? '無',
            managementFee: data.managementFee ?? '',
            usage: data.usage ?? '住宅',
            orientation: data.orientation ?? '坐北朝南',
          });
        } else {
          alert('找不到該案件');
          router.push('/');
        }
      } catch (error) {
        console.error('Failed to fetch case:', error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchCase();
  }, [id, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      let finalImageUrl = formData.image;
      
      if (imageFile) {
        setUploadingImage(true);
        finalImageUrl = await uploadImage(imageFile);
        setUploadingImage(false);
      }

      const payload = {
        ...formData,
        image: finalImageUrl,
        size: parseFloat(formData.size) || 0,
        rooms: parseInt(formData.rooms) || 0,
        livingRooms: parseInt(formData.livingRooms) || 0,
        bathrooms: parseInt(formData.bathrooms) || 0,
        floor: parseInt(formData.floor) || 0,
        totalFloors: parseInt(formData.totalFloors) || 0,
        age: parseFloat(formData.age) || 0,
        landSize: parseFloat(formData.landSize) || 0,
        managementFee: parseInt(formData.managementFee) || 0,
        price: parseFloat(formData.price) || 0,
      };

      const res = await fetch(`/api/cases/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setCaseData(payload);
        setIsEditing(false);
        alert('案件更新成功！');
      } else {
        alert('更新失敗，請重試。');
      }
    } catch (error) {
      console.error('Failed to update case:', error);
      alert('發生錯誤。');
    }
  };

  const handleDelete = async () => {
    if (!confirm('確定要刪除這個案件嗎？此操作無法還原。')) return;
    try {
      const res = await fetch(`/api/cases/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('案件已刪除。');
        router.push('/');
      } else {
        alert('刪除失敗。');
      }
    } catch (error) {
      console.error('Failed to delete case:', error);
    }
  };

  if (loading) return <div className="page-center">載入中...</div>;
  if (!caseData) return <div className="page-center">找不到案件資料</div>;

  if (isEditing) {
    return (
      <div className="form-container">
        <div className="form-header">
          <h1 className="page-title">編輯案件</h1>
          <button type="button" className="btn-secondary" onClick={() => setIsEditing(false)}>取消編輯</button>
        </div>
        <form onSubmit={handleUpdate} className="case-form card">
          {/* 基本資訊 */}
          <div className="form-section-title full-width"><h3>基本資訊</h3></div>
          <div className="form-group full-width">
            <label htmlFor="title">案件標題 <span className="required">*</span></label>
            <input type="text" id="title" name="title" required value={formData.title || ''} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label htmlFor="region">區域 <span className="required">*</span></label>
            <select id="region" name="region" value={formData.region || ''} onChange={handleChange}>
              <option value="台北市">台北市</option>
              <option value="新北市">新北市</option>
              <option value="桃園市">桃園市</option>
              <option value="台中市">台中市</option>
              <option value="台南市">台南市</option>
              <option value="高雄市">高雄市</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="address">詳細地址</label>
            <input type="text" id="address" name="address" value={formData.address || ''} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label htmlFor="price">售價 (萬) <span className="required">*</span></label>
            <input type="number" id="price" name="price" required value={formData.price || ''} onChange={handleChange} min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="managementFee">管理費 (元/月)</label>
            <input type="number" id="managementFee" name="managementFee" value={formData.managementFee || ''} onChange={handleChange} min="0" />
          </div>

          {/* 房屋與土地資料 */}
          <div className="form-section-title full-width"><h3>房屋與土地資料</h3></div>
          <div className="form-group">
            <label htmlFor="type">物件類型</label>
            <select id="type" name="type" value={formData.type || ''} onChange={handleChange}>
              <option value="住宅大樓">住宅大樓</option>
              <option value="華廈">華廈</option>
              <option value="公寓">公寓</option>
              <option value="透天別墅">透天別墅</option>
              <option value="店面">店面</option>
              <option value="商辦">商辦</option>
              <option value="廠房">廠房</option>
              <option value="土地">土地</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="usage">法定用途</label>
            <select id="usage" name="usage" value={formData.usage || ''} onChange={handleChange}>
              <option value="住家用">住家用</option>
              <option value="商業用">商業用</option>
              <option value="工業用">工業用</option>
              <option value="其他">其他</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="size">建坪 (坪)</label>
            <input type="number" id="size" name="size" value={formData.size || ''} onChange={handleChange} step="0.01" min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="landSize">地坪 (坪)</label>
            <input type="number" id="landSize" name="landSize" value={formData.landSize || ''} onChange={handleChange} step="0.01" min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="age">屋齡 (年)</label>
            <input type="number" id="age" name="age" value={formData.age || ''} onChange={handleChange} step="0.1" min="0" />
          </div>
          <div className="form-group">
            <label htmlFor="orientation">座向</label>
            <select id="orientation" name="orientation" value={formData.orientation || ''} onChange={handleChange}>
              <option value="坐北朝南">坐北朝南</option>
              <option value="坐南朝北">坐南朝北</option>
              <option value="坐東朝西">坐東朝西</option>
              <option value="坐西朝東">坐西朝東</option>
              <option value="其他">其他</option>
            </select>
          </div>

          {/* 格局與樓層車位 */}
          <div className="form-section-title full-width"><h3>格局、樓層與車位</h3></div>
          <div className="form-group full-width">
            <label>格局 (房/廳/衛)</label>
            <div className="layout-inputs" style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
              <input type="number" name="rooms" value={formData.rooms || ''} onChange={handleChange} placeholder="房" min="0" style={{width: '80px'}} />
              <span>房</span>
              <input type="number" name="livingRooms" value={formData.livingRooms || ''} onChange={handleChange} placeholder="廳" min="0" style={{width: '80px'}} />
              <span>廳</span>
              <input type="number" name="bathrooms" value={formData.bathrooms || ''} onChange={handleChange} placeholder="衛" min="0" style={{width: '80px'}} />
              <span>衛</span>
            </div>
          </div>
          <div className="form-group">
            <label>樓層 (所在/總樓層)</label>
            <div className="layout-inputs" style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
              <input type="number" name="floor" value={formData.floor || ''} onChange={handleChange} placeholder="所在" style={{width: '100px'}} />
              <span>/</span>
              <input type="number" name="totalFloors" value={formData.totalFloors || ''} onChange={handleChange} placeholder="總共" min="0" style={{width: '100px'}} />
              <span>樓</span>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="parking">車位</label>
            <select id="parking" name="parking" value={formData.parking || ''} onChange={handleChange}>
              <option value="無">無</option>
              <option value="坡道平面">坡道平面</option>
              <option value="坡道機械">坡道機械</option>
              <option value="升降平面">升降平面</option>
              <option value="升降機械">升降機械</option>
              <option value="一樓平面">一樓平面</option>
              <option value="其他">其他</option>
            </select>
          </div>

          {/* 委任資訊 */}
          <div className="form-section-title full-width"><h3>委任資訊</h3></div>
          <div className="form-group">
            <label htmlFor="customerId">委任客戶</label>
            <select id="customerId" name="customerId" value={formData.customerId || ''} onChange={handleChange}>
              <option value="">-- 無 --</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone || '無電話'})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="agentId">負責同仁</label>
            <select id="agentId" name="agentId" value={formData.agentId || ''} onChange={handleChange}>
              <option value="">-- 無 --</option>
              {agents.map(a => <option key={a.id} value={a.id}>{a.name} ({a.phone || '無電話'})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="status">案件狀態</label>
            <select id="status" name="status" value={formData.status || '目前委任'} onChange={handleChange}>
              <option value="目前委任">目前委任</option>
              <option value="過往委任">過往委任</option>
              <option value="已結案">已結案</option>
            </select>
          </div>

          {/* 其他資訊 */}
          <div className="form-section-title full-width"><h3>詳細描述與照片</h3></div>
          <div className="form-group full-width">
            <label htmlFor="imageFile">上傳新照片 (會覆蓋原本照片)</label>
            <input 
              type="file" 
              id="imageFile" 
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              style={{ padding: '0.5rem', border: '1px dashed #cbd5e1', width: '100%' }}
            />
            {uploadingImage && <span style={{color: '#3b82f6', fontSize: '0.9rem'}}>照片上傳中...</span>}
          </div>
          <div className="form-group full-width">
            <label htmlFor="image">圖片網址 (URL)</label>
            <input type="url" id="image" name="image" value={formData.image || ''} onChange={handleChange} />
          </div>
          <div className="form-group full-width">
            <label htmlFor="description">案件描述</label>
            <textarea id="description" name="description" value={formData.description || ''} onChange={handleChange} rows="5"></textarea>
          </div>
          <div className="form-actions full-width">
            <button type="submit" className="btn-primary">儲存變更</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="detail-container">
      <div className="detail-header">
        <button type="button" className="btn-secondary back-btn" onClick={() => router.push('/')}>← 返回總覽</button>
        <div className="action-buttons">
          <button type="button" className="btn-primary" onClick={() => setIsEditing(true)}>編輯案件</button>
          <button type="button" className="btn-danger" onClick={handleDelete}>刪除案件</button>
        </div>
      </div>

      <div className="detail-card card">
        {caseData.image && (
          <div className="detail-image-container">
            <img src={caseData.image} alt={caseData.title} className="detail-image" />
          </div>
        )}
        
        <div className="detail-content">
          <div className="detail-title-row">
            <h1 className="detail-title">{caseData.title}</h1>
            <div className="detail-price">{caseData.price} 萬</div>
          </div>
          
          <div className="detail-tags">
            <span className="badge">{caseData.type}</span>
            <span className="badge-outline">{caseData.region}</span>
            <span className={`badge ${caseData.status === '目前委任' ? '' : 'badge-outline'}`} style={{ backgroundColor: caseData.status === '目前委任' ? '#166534' : 'transparent', color: caseData.status === '目前委任' ? 'white' : '#475569', borderColor: '#475569' }}>
              {caseData.status || '目前委任'}
            </span>
            {caseData.customerId && (
               <Link href={`/customers/${caseData.customerId}`} className="badge" style={{ backgroundColor: '#2563eb', textDecoration: 'none' }}>
                 委任：{customers.find(c => c.id === caseData.customerId)?.name || '客戶'}
               </Link>
            )}
            {caseData.agentId && (
               <Link href={`/agents/${caseData.agentId}`} className="badge" style={{ backgroundColor: '#4f46e5', textDecoration: 'none' }}>
                 負責：{agents.find(a => a.id === caseData.agentId)?.name || '同仁'}
               </Link>
            )}
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">地址</span>
              <span className="value">{caseData.region} {caseData.address}</span>
            </div>
            <div className="detail-item">
              <span className="label">坪數 (建坪/地坪)</span>
              <span className="value">{caseData.size || 0} 坪 / {caseData.landSize || 0} 坪</span>
            </div>
            <div className="detail-item">
              <span className="label">格局</span>
              <span className="value">{caseData.rooms || 0}房 {caseData.livingRooms || 0}廳 {caseData.bathrooms || 0}衛</span>
            </div>
            <div className="detail-item">
              <span className="label">樓層</span>
              <span className="value">{caseData.floor || '--'}F / 共 {caseData.totalFloors || '--'}F</span>
            </div>
            <div className="detail-item">
              <span className="label">屋齡</span>
              <span className="value">{caseData.age ? `${caseData.age} 年` : '--'}</span>
            </div>
            <div className="detail-item">
              <span className="label">車位</span>
              <span className="value">{caseData.parking || '無'}</span>
            </div>
            <div className="detail-item">
              <span className="label">管理費</span>
              <span className="value">{caseData.managementFee ? `${caseData.managementFee} 元/月` : '--'}</span>
            </div>
            <div className="detail-item">
              <span className="label">法定用途</span>
              <span className="value">{caseData.usage || '--'}</span>
            </div>
            <div className="detail-item">
              <span className="label">座向</span>
              <span className="value">{caseData.orientation || '--'}</span>
            </div>
            <div className="detail-item">
              <span className="label">建立時間</span>
              <span className="value">{new Date(caseData.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          {caseData.description && (
            <div className="detail-description">
              <h3>案件描述</h3>
              <p>{caseData.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
