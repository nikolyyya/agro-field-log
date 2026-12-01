// frontend/src/pages/ReportPage.jsx
import React, { useState, useEffect } from 'react';
import { getCostReport, getFields, getSeasons } from '../api/journal';

const ReportPage = () => {
  const [reportData, setReportData] = useState([]);
  const [fields, setFields] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ field: '', season: '' });
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const [rows, fields, seasons] = await Promise.all([
          getCostReport(filters),
          getFields(),
          getSeasons()
        ]);
        if (!active) return;
        setReportData(rows);
        setFields(fields);
        setSeasons(seasons);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 403) {
          setError('У вас нет прав для просмотра отчета.');
        } else if (err.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.reload();
        } else {
          setError('Не удалось загрузить отчет. Проверьте соединение.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => { active = false; };
  }, [filters]);
  const handleReset = () => {
    setFilters({ field: '', season: '' });
  };
  const formatMoney = (value) => {
    return new Intl.NumberFormat('ru-RU', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    }).format(value);
  };
  return (
    <div style={{ padding: '20px' }}>
      <h2>Отчёт по затратам</h2>
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <select aria-label="Поле"
          value={filters.field} 
          onChange={(e) => setFilters(prev => ({ ...prev, field: e.target.value }))}
          style={{ padding: '8px' }}
        >
          <option value="">Все поля</option>
          {fields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <select aria-label="Сезон"
          value={filters.season} 
          onChange={(e) => setFilters(prev => ({ ...prev, season: e.target.value }))}
          style={{ padding: '8px' }}
        >
          <option value="">Все сезоны</option>
          {seasons.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <button onClick={handleReset} style={{ padding: '8px 16px' }}>Сбросить</button>
      </div>
      {loading && <p role="status">Загрузка отчёта…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && (reportData.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666' }}>📭 Нет данных для отображения</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f4f4f4' }}>
              <th style={{ padding: '10px', border: '1px solid #ddd' }}>Поле</th>
              <th style={{ padding: '10px', border: '1px solid #ddd' }}>Сезон</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right' }}>Площадь (га)</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right' }}>Общие затраты (руб.)</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right' }}>Затраты (руб./га)</th>
            </tr>
          </thead>
          <tbody>
            {reportData.map(row => (
              <tr key={`${row.field}-${row.season}`}>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{row.field_name}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{row.season_name}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right' }}>{row.area_ha}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right' }}>{formatMoney(row.total_cost)}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'right' }}>{formatMoney(row.cost_per_ha)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
};
export default ReportPage;
