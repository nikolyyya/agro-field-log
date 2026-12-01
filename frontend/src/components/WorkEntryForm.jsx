// frontend/src/components/WorkEntryForm.jsx
import React, { useState, useEffect } from 'react';
import { getPlantings, createWorkEntry, updateWorkEntry } from '../api/journal';
const WorkEntryForm = ({ entry, fieldNames, seasonNames, onSuccess, onCancel }) => {
  const [plantings, setPlantings] = useState([]);
  const [formData, setFormData] = useState({
    planting: entry?.planting ?? '',
    work_date: entry?.work_date ?? '',
    title: entry?.title ?? '',
    cost: entry?.cost ?? '',
    notes: entry?.notes ?? ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingPlantings, setLoadingPlantings] = useState(true);
  const [plantingsError, setPlantingsError] = useState('');
  const isEdit = Boolean(entry);

  useEffect(() => {
    let active = true;
    getPlantings().then((result) => {
      if (active) setPlantings(result);
    }).catch((error) => {
      if (active) setPlantingsError(error.detail || 'Не удалось загрузить посевы');
    }).finally(() => {
      if (active) setLoadingPlantings(false);
    });
    return () => { active = false; };
  }, []);
  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: null }));
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const payload = {
        ...formData,
        planting: Number(formData.planting)
      };
      if (isEdit) {
        await updateWorkEntry(entry.id, payload);
      } else {
        await createWorkEntry(payload);
      }
      onSuccess();
    } catch (err) {
      setErrors(err && typeof err === 'object'
        ? err
        : { detail: 'Произошла ошибка при сохранении' });
    } finally {
      setLoading(false);
    }
  };
  return (
    <div style={{ 
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
      background: 'rgba(0,0,0,0.5)', display: 'flex', 
      alignItems: 'center', justifyContent: 'center', zIndex: 1000 
    }}>
      <div style={{ 
        background: 'white', padding: '30px', borderRadius: '8px', 
        width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' 
      }}>
        <h2>{isEdit ? 'Редактирование записи' : 'Новая запись'}</h2>
        
        {loadingPlantings && <p role="status">Загрузка посевов…</p>}
        {plantingsError && <p role="alert">{plantingsError}</p>}
        {(errors.detail || errors.non_field_errors) && (
          <p role="alert">{errors.detail || errors.non_field_errors.join(' ')}</p>
        )}
        <form onSubmit={handleSubmit}>
          {/* Посев */}
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="work-planting" style={{ display: 'block', marginBottom: '5px' }}>Посев *</label>
            <select 
              id="work-planting"
              name="planting"
              value={formData.planting}
              onChange={handleChange}
              required
              disabled={loading || loadingPlantings || Boolean(plantingsError)}
              style={{ width: '100%', padding: '8px' }}
            >
              <option value="">Выберите посев...</option>
              {plantings.map(p => (
                <option key={p.id} value={p.id}>
                  {fieldNames.get(p.field) ?? p.field} — {p.crop_name} ({seasonNames.get(p.season) ?? p.season}), {p.planted_on}
                </option>
              ))}
            </select>
            {errors.planting && <span style={{ color: 'red', fontSize: '12px' }}>{errors.planting[0]}</span>}
          </div>

          {/* Дата */}
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="work-work_date" style={{ display: 'block', marginBottom: '5px' }}>Дата работы *</label>
            <input 
              type="date" 
              id="work-work_date"
              name="work_date" 
              value={formData.work_date} 
              onChange={handleChange}
              required
              disabled={loading}
              style={{ width: '100%', padding: '8px' }}
            />
            {errors.work_date && <span style={{ color: 'red', fontSize: '12px' }}>{errors.work_date[0]}</span>}
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="work-title" style={{ display: 'block', marginBottom: '5px' }}>Название работы *</label>
            <input 
              type="text" 
              id="work-title"
              name="title" 
              value={formData.title} 
              onChange={handleChange}
              required
              disabled={loading}
              style={{ width: '100%', padding: '8px' }}
            />
            {errors.title && <span style={{ color: 'red', fontSize: '12px' }}>{errors.title[0]}</span>}
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="work-cost" style={{ display: 'block', marginBottom: '5px' }}>Затраты (руб.) *</label>
            <input 
              type="number" 
              step="0.01" 
              min="0"
              id="work-cost"
              name="cost" 
              value={formData.cost} 
              onChange={handleChange}
              required
              disabled={loading}
              style={{ width: '100%', padding: '8px' }}
            />
            {errors.cost && <span style={{ color: 'red', fontSize: '12px' }}>{errors.cost[0]}</span>}
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="work-notes" style={{ display: 'block', marginBottom: '5px' }}>Примечание</label>
            <textarea 
              id="work-notes"
              name="notes" 
              value={formData.notes} 
              onChange={handleChange}
              disabled={loading}
              rows="3"
              style={{ width: '100%', padding: '8px' }}
            />
            {errors.notes && <span style={{ color: 'red', fontSize: '12px' }}>{errors.notes[0]}</span>}
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button 
              type="button" 
              onClick={onCancel}
              disabled={loading}
              style={{ padding: '10px 20px', border: '1px solid #ccc', background: 'white', borderRadius: '4px', cursor: 'pointer' }}
            >
              Отмена
            </button>
            <button 
              type="submit"
              disabled={loading || loadingPlantings || Boolean(plantingsError) || plantings.length === 0}
              style={{ 
                padding: '10px 20px', background: '#007bff', color: 'white', 
                border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer' 
              }}
            >
              {loading ? 'Сохранение...' : (isEdit ? 'Сохранить изменения' : 'Создать')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorkEntryForm;
