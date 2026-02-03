'use client';

import { useState, useEffect } from 'react';
import { Settings, Power, PowerOff, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function SettingsPage() {
  const { isDarkMode } = useTheme();
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const response = await fetch('/api/registration');
      const data = await response.json();
      setIsOpen(data.isOpen);
      if (data.updatedAt) {
        setLastUpdated(new Date(data.updatedAt));
      }
    } catch (error) {
      console.error('Error fetching status:', error);
      showMessage('ไม่สามารถโหลดสถานะได้', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const showMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 3000);
  };

  const handleToggle = async () => {
    const newStatus = !isOpen;
    setIsSaving(true);

    try {
      const response = await fetch('/api/registration', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOpen: newStatus }),
      });

      const data = await response.json();

      if (data.success) {
        setIsOpen(data.isOpen);
        setLastUpdated(new Date(data.updatedAt));
        showMessage(data.message, 'success');
      } else {
        showMessage(data.message || 'เกิดข้อผิดพลาด', 'error');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      showMessage('ไม่สามารถบันทึกได้ กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={48} className="text-red-500 animate-spin" />
          <p className="text-slate-600 dark:text-slate-400">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl text-white shadow-lg shadow-red-500/30">
          <Settings size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">ควบคุมการรับสมัคร</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">จัดการเปิด-ปิดการรับสมัครนักศึกษาใหม่</p>
        </div>
      </div>

      {/* Message Alert */}
      {message && (
        <div className={`flex items-center gap-3 p-4 rounded-2xl transition-all duration-300 ${
          messageType === 'success' 
            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
        }`}>
          {messageType === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-medium">{message}</span>
        </div>
      )}

      {/* Main Control Card */}
      <div className="glass-card dark:glass-card backdrop-blur-[50px] backdrop-saturate-150 rounded-3xl p-8 max-w-2xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Status Display */}
          <div className="flex items-center gap-4 flex-1">
            <div className={`p-4 rounded-2xl transition-all duration-500 ${
              isOpen 
                ? 'bg-gradient-to-br from-green-400 to-green-600 shadow-lg shadow-green-500/30' 
                : 'bg-gradient-to-br from-red-400 to-red-600 shadow-lg shadow-red-500/30'
            }`}>
              {isOpen ? <Power size={32} className="text-white" /> : <PowerOff size={32} className="text-white" />}
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">สถานะปัจจุบัน</p>
              <h2 className={`text-2xl font-bold ${
                isOpen 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}>
                {isOpen ? 'เปิดรับสมัคร' : 'ปิดรับสมัคร'}
              </h2>
              {lastUpdated && (
                <p className="text-xs text-slate-400 mt-1">
                  อัพเดทล่าสุด: {lastUpdated.toLocaleString('th-TH')}
                </p>
              )}
            </div>
          </div>

          {/* Toggle Button */}
          <button
            onClick={handleToggle}
            disabled={isSaving}
            className={`px-6 py-4 rounded-2xl font-semibold text-white transition-all duration-300 flex items-center gap-3 shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
              isOpen 
                ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-red-500/30' 
                : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-green-500/30'
            }`}
          >
            {isSaving ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                <span>กำลังบันทึก...</span>
              </>
            ) : (
              <>
                {isOpen ? <PowerOff size={20} /> : <Power size={20} />}
                <span>{isOpen ? 'ปิดรับสมัคร' : 'เปิดรับสมัคร'}</span>
              </>
            )}
          </button>
        </div>

        {/* Description */}
        <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-slate-700/50">
          <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-3">คำอธิบาย</h3>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 shrink-0"></span>
              <span><strong className="text-green-600 dark:text-green-400">เปิดรับสมัคร:</strong> หน้าแรกจะแสดงแบบฟอร์มให้นักศึกษากรอกข้อมูลสมัครได้</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5 shrink-0"></span>
              <span><strong className="text-red-600 dark:text-red-400">ปิดรับสมัคร:</strong> หน้าแรกจะแสดงข้อความ "ปิดรับสมัคร" และไม่สามารถกรอกแบบฟอร์มได้</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Preview Card */}
      <div className="glass-card dark:glass-card backdrop-blur-[50px] backdrop-saturate-150 rounded-3xl p-6 max-w-2xl">
        <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
          <span className="text-lg">👁</span> ตัวอย่างหน้าแรก
        </h3>
        <div className={`rounded-2xl p-6 text-center transition-all duration-500 ${
          isOpen 
            ? 'bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-2 border-green-200 dark:border-green-800' 
            : 'bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-2 border-red-200 dark:border-red-800'
        }`}>
          {isOpen ? (
            <div className="flex items-center justify-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <span className="text-green-700 dark:text-green-400 font-medium">แบบฟอร์มสมัครกำลังแสดงให้ผู้ใช้งาน</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-3">
              <PowerOff size={20} className="text-red-500" />
              <span className="text-red-700 dark:text-red-400 font-medium">หน้าแรกแสดงข้อความ "ปิดรับสมัคร"</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
