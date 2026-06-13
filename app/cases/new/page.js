'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { uploadImage } from '@/lib/storage';
import './page.css';

export default function CreateCase() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    address: '',
    region: '台北市',
    type: '住宅大樓',
    size: '',
    rooms: '',
    livingRooms: '',
    bathrooms: '',
    floor: '',
    totalFloors: '',
    age: '',
    landSize: '',
    parking: '無',
    managementFee: '',
    usage: '住宅',
    orientation: '坐北朝南',
    price: '',
    description: '',
    image: '',
    customerId: '',
    agentId: '',
    status: '目前委任'
  });
  const [imageFile, setImageFile] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const fetchSelectData = async () => {
      try {
        const [resCustomers, resAgents] = await Promise.all([
          fetch('/api/customers'),
          fetch('/api/agents')
        ]);
        if (resCustomers.ok) {
          const data = await resCustomers.json();
          setCustomers(data);
        }
        if (resAgents.ok) {
          const data = await resAgents.json();
          setAgents(data);
        }
      } catch (error) {
        console.error('Failed to fetch select data:', error);
      }
    };
    fetchSelectData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      let finalImageUrl = formData.image;
      
      if (imageFile) {
        setUploadingImage(true);
        finalImageUrl = await uploadImage(imageFile);
        setUploadingImage(false);
      }

      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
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
        }),
      });

      if (res.ok) {
        router.push('/');
      } else {
        alert('建立案件失敗，請重試。');
      }
    } catch (error) {
      console.error('Failed to create case:', error);
      alert('發生錯誤。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h1 className="page-title">新增案件</h1>
        <button type="button" className="btn-secondary" onClick={() => router.back()}>返回</button>
      </div>

      <form onSubmit={handleSubmit} className="case-form card">
        {/* 基本資訊 */}
        <div className="form-section-title full-width"><h3>基本資訊</h3></div>
        
        <div className="form-group full-width">
          <label htmlFor="title">案件標題 <span className="required">*</span></label>
          <input type="text" id="title" name="title" required value={formData.title} onChange={handleChange} placeholder="例如：全新士林一品大廈" />
        </div>

        <div className="form-group">
          <label htmlFor="region">區域 <span className="required">*</span></label>
          <select id="region" name="region" value={formData.region} onChange={handleChange}>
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
          <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} placeholder="例如：士林區大南路" />
        </div>

        <div className="form-group">
          <label htmlFor="price">售價 (萬) <span className="required">*</span></label>
          <input type="number" id="price" name="price" required value={formData.price} onChange={handleChange} placeholder="例如：4746" min="0" />
        </div>

        <div className="form-group">
          <label htmlFor="managementFee">管理費 (元/月)</label>
          <input type="number" id="managementFee" name="managementFee" value={formData.managementFee} onChange={handleChange} placeholder="例如：2500" min="0" />
        </div>

        {/* 房屋與土地資料 */}
        <div className="form-section-title full-width"><h3>房屋與土地資料</h3></div>

        <div className="form-group">
          <label htmlFor="type">物件類型</label>
          <select id="type" name="type" value={formData.type} onChange={handleChange}>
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
          <select id="usage" name="usage" value={formData.usage} onChange={handleChange}>
            <option value="住家用">住家用</option>
            <option value="商業用">商業用</option>
            <option value="工業用">工業用</option>
            <option value="其他">其他</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="size">建坪 (坪)</label>
          <input type="number" id="size" name="size" value={formData.size} onChange={handleChange} placeholder="例如：56.97" step="0.01" min="0" />
        </div>

        <div className="form-group">
          <label htmlFor="landSize">地坪 (坪)</label>
          <input type="number" id="landSize" name="landSize" value={formData.landSize} onChange={handleChange} placeholder="例如：15.5" step="0.01" min="0" />
        </div>

        <div className="form-group">
          <label htmlFor="age">屋齡 (年)</label>
          <input type="number" id="age" name="age" value={formData.age} onChange={handleChange} placeholder="例如：5.5" step="0.1" min="0" />
        </div>

        <div className="form-group">
          <label htmlFor="orientation">座向</label>
          <select id="orientation" name="orientation" value={formData.orientation} onChange={handleChange}>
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
            <input type="number" name="rooms" value={formData.rooms} onChange={handleChange} placeholder="房" min="0" style={{width: '80px'}} />
            <span>房</span>
            <input type="number" name="livingRooms" value={formData.livingRooms} onChange={handleChange} placeholder="廳" min="0" style={{width: '80px'}} />
            <span>廳</span>
            <input type="number" name="bathrooms" value={formData.bathrooms} onChange={handleChange} placeholder="衛" min="0" style={{width: '80px'}} />
            <span>衛</span>
          </div>
        </div>

        <div className="form-group">
          <label>樓層 (所在/總樓層)</label>
          <div className="layout-inputs" style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
            <input type="number" name="floor" value={formData.floor} onChange={handleChange} placeholder="所在" style={{width: '100px'}} />
            <span>/</span>
            <input type="number" name="totalFloors" value={formData.totalFloors} onChange={handleChange} placeholder="總共" min="0" style={{width: '100px'}} />
            <span>樓</span>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="parking">車位</label>
          <select id="parking" name="parking" value={formData.parking} onChange={handleChange}>
            <option value="無">無</option>
            <option value="坡道平面">坡道平面</option>
            <option value="坡道機械">坡道機械</option>
            <option value="升降平面">升降平面</option>
            <option value="升降機械">升降機械</option>
            <option value="一樓平面">一樓平面</option>
            <option value="其他">其他</option>
          </select>
        </div>

        {/* 委任與系統資訊 */}
        <div className="form-section-title full-width"><h3>委任資訊</h3></div>

        <div className="form-group">
          <label htmlFor="customerId">委任客戶</label>
          <select id="customerId" name="customerId" value={formData.customerId} onChange={handleChange}>
            <option value="">-- 無 --</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.phone || '無電話'})</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="agentId">負責同仁</label>
          <select id="agentId" name="agentId" value={formData.agentId} onChange={handleChange}>
            <option value="">-- 無 --</option>
            {agents.map(a => (
              <option key={a.id} value={a.id}>{a.name} ({a.phone || '無電話'})</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="status">案件狀態</label>
          <select id="status" name="status" value={formData.status} onChange={handleChange}>
            <option value="目前委任">目前委任</option>
            <option value="過往委任">過往委任</option>
            <option value="已結案">已結案</option>
          </select>
        </div>

        {/* 其他 */}
        <div className="form-section-title full-width"><h3>詳細描述與照片</h3></div>

        <div className="form-group full-width">
          <label htmlFor="imageFile">上傳案件照片 (建議)</label>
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
          <label htmlFor="image">或輸入圖片網址 (URL)</label>
          <input type="url" id="image" name="image" value={formData.image} onChange={handleChange} placeholder="https://example.com/image.jpg" />
        </div>

        <div className="form-group full-width">
          <label htmlFor="description">案件描述</label>
          <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows="5" placeholder="請輸入案件詳細描述..."></textarea>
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
