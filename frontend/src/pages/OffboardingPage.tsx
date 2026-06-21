import { useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { PermissionCode } from '../lib/permissions';

export function OffboardingPage() {
  const { hasPermission } = useAuth();
  const [fromUserId, setFromUserId] = useState('');
  const [toUserId, setToUserId] = useState('');
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const canBulkOffboard = hasPermission(PermissionCode.OFFBOARDING_BULK);

  if (!canBulkOffboard) {
    return (
      <div className="page">
        <p className="error-message">دسترسی فقط برای مدیر حقوقی (عملیات خروج گروهی)</p>
      </div>
    );
  }

  const handleOffboard = async () => {
    if (!fromUserId || !toUserId) return;
    setLoading(true);
    setResult('');
    try {
      const res = await api.post<{ message: string; transferred: Record<string, number> }>(
        '/offboarding/bulk',
        { fromUserId, toUserId },
      );
      setResult(`${res.message}: ${JSON.stringify(res.transferred)}`);
    } catch (err) {
      setResult(err instanceof Error ? err.message : 'خطا');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h2 className="page-title">خروج از سازمان (Offboarding)</h2>
      <div className="card" style={{ maxWidth: 480 }}>
        <p className="empty-text">انتقال تمام پرونده‌ها، قراردادها، وظایف و مهلت‌ها به کاربر دیگر</p>
        <div className="form-group">
          <label htmlFor="fromUser">شناسه کاربر خروج‌کننده</label>
          <input
            id="fromUser"
            value={fromUserId}
            onChange={(e) => setFromUserId(e.target.value)}
            placeholder="cuid..."
          />
        </div>
        <div className="form-group">
          <label htmlFor="toUser">شناسه کاربر جایگزین</label>
          <input
            id="toUser"
            value={toUserId}
            onChange={(e) => setToUserId(e.target.value)}
            placeholder="cuid..."
          />
        </div>
        <button type="button" className="btn-primary" disabled={loading} onClick={handleOffboard}>
          {loading ? 'در حال انتقال...' : 'انتقال و غیرفعال‌سازی'}
        </button>
        {result && <p className="empty-text" style={{ marginTop: '1rem' }}>{result}</p>}
      </div>
    </div>
  );
}
