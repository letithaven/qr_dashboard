import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student, StudentHolisticRecord, HolisticActivity } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, Footprints, Flame, Timer, Heart, Droplets, 
  CheckCircle2, Clock, AlertTriangle, Sparkles, Filter, 
  ChevronRight, Save, UserCheck, ShieldCheck, RefreshCw, Zap
} from 'lucide-react';

export const PresensiAktivitas: React.FC = () => {
  const { 
    students, 
    attendance, 
    holisticRecords, 
    saveHolisticRecord, 
    filterDate, 
    setFilterDate,
    today 
  } = useApp();

  const [selectedClass, setSelectedClass] = useState<string>('Semua Kelas');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Class options
  const classOptions = ['Semua Kelas', ...Array.from(new Set(students.map(s => s.class))).sort()];

  // Filter students
  const filteredStudents = students.filter(s => {
    if (selectedClass !== 'Semua Kelas' && s.class !== selectedClass) return false;
    return true;
  });

  // Helper to calculate default activity stats from attendance time or existing record
  const getRecordForStudent = (student: Student): StudentHolisticRecord => {
    const existing = holisticRecords.find(r => r.studentId === student.id && r.date === filterDate);
    const att = attendance.find(a => (a.studentId === student.id || a.nisn === student.nisn) && a.date === filterDate);

    if (existing) return existing;

    const attStatus = att ? att.status : 'Belum Presensi';
    const checkIn = att ? att.time : '-';

    return {
      id: `holistic-${student.nisn}-${filterDate}`,
      studentId: student.id,
      studentName: student.name,
      nisn: student.nisn,
      class: student.class,
      date: filterDate,
      attendanceStatus: attStatus,
      checkInTime: checkIn,
      activity: {
        steps: att ? 4500 : 0,
        distanceKm: att ? 3.0 : 0,
        caloriesBurned: att ? 210 : 0,
        paceMinPerKm: att ? 6.5 : 0,
        durationMinutes: att ? 35 : 0,
        heartRateBpm: att ? 75 : 0,
        waterIntakeMl: att ? 1500 : 0,
        fatigueLevel: 'Segar',
        activityType: 'Jalan Kaki Ke Sekolah & Aktivitas Pembelajaran',
        recommendationNotes: att ? 'Presensi tercatat. Siswa siap melakukan aktivitas fisik harian.' : 'Siswa belum melakukan presensi harian.'
      },
      nutrition: {
        breakfast: '',
        lunch: '',
        snacksAndDrinks: '',
        caloriesIntake: 0,
        balancedNutritionScore: 80,
        evaluationNotes: ''
      },
      habits: {
        bangunPagi: true,
        beribadah: true,
        berolahraga: true,
        makanSehat: true,
        gemarMembaca: true,
        bermasyarakat: true,
        istirahatTepatWaktu: true,
        catatanKebaikan: ''
      },
      characterScore: 90,
      characterCategory: 'Unggul / Sangat Baik',
      teacherNotes: '',
      updatedAt: new Date().toISOString()
    };
  };

  // State for form modal
  const [formActivity, setFormActivity] = useState<HolisticActivity>({
    steps: 0,
    distanceKm: 0,
    caloriesBurned: 0,
    paceMinPerKm: 0,
    durationMinutes: 0,
    heartRateBpm: 0,
    waterIntakeMl: 0,
    fatigueLevel: 'Segar',
    activityType: '',
    recommendationNotes: ''
  });

  const openEditModal = (student: Student) => {
    const record = getRecordForStudent(student);
    setEditingStudent(student);
    setFormActivity({
      steps: record.activity.steps || 0,
      distanceKm: record.activity.distanceKm || 0,
      caloriesBurned: record.activity.caloriesBurned || 0,
      paceMinPerKm: record.activity.paceMinPerKm || 0,
      durationMinutes: record.activity.durationMinutes || 0,
      heartRateBpm: record.activity.heartRateBpm || 0,
      waterIntakeMl: record.activity.waterIntakeMl || 0,
      fatigueLevel: record.activity.fatigueLevel || 'Segar',
      activityType: record.activity.activityType || 'Aktivitas Olahraga Sekolah',
      recommendationNotes: record.activity.recommendationNotes || ''
    });
  };

  // Auto calculate recommendations
  const generateSmartRecommendation = (act: HolisticActivity): string => {
    const notes: string[] = [];
    if (act.steps > 8000) {
      notes.push('Aktivitas fisik tinggi (di atas 8.000 langkah). Sangat baik untuk stamina dan kardiovaskular.');
    } else if (act.steps < 4000 && act.steps > 0) {
      notes.push('Aktivitas fisik masih tergolong ringan. Disarankan jalan santai atau senam singkat.');
    }

    if (act.waterIntakeMl < 1800) {
      notes.push('Kebutuhan hidrasi belum terpenuhi (min. 2.000 ml/hari). Disarankan minum air putih.');
    } else {
      notes.push('Tingkat hidrasi cukup baik.');
    }

    if (act.fatigueLevel === 'Lelah' || act.fatigueLevel === 'Sangat Lelah') {
      notes.push('Tingkat kelelahan tinggi. Disarankan peregangan ringan & istirahat teratur.');
    }

    return notes.join(' ');
  };

  const handleSaveActivity = async () => {
    if (!editingStudent) return;
    const currentRecord = getRecordForStudent(editingStudent);
    const recNotes = generateSmartRecommendation(formActivity);

    const updatedRecord: StudentHolisticRecord = {
      ...currentRecord,
      activity: {
        ...formActivity,
        recommendationNotes: recNotes
      },
      updatedAt: new Date().toISOString()
    };

    await saveHolisticRecord(updatedRecord);
    setEditingStudent(null);
  };

  // Stats summary for header
  const totalPresentToday = filteredStudents.filter(s => {
    const rec = getRecordForStudent(s);
    return rec.attendanceStatus === 'Hadir' || rec.attendanceStatus === 'Terlambat';
  }).length;

  const totalStepsAvg = Math.round(
    filteredStudents.reduce((acc, s) => acc + (getRecordForStudent(s).activity.steps || 0), 0) / (filteredStudents.length || 1)
  );

  const totalCaloriesSum = filteredStudents.reduce((acc, s) => acc + (getRecordForStudent(s).activity.caloriesBurned || 0), 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white p-6 rounded-2xl shadow-lg border border-emerald-500/30">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-medium mb-2 backdrop-blur-sm border border-white/20">
              <Zap className="w-3.5 h-3.5 text-amber-300" /> Tahap 1: Titik Awal Presensi & Olahraga
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Presensi & Monitoring Aktivitas Fisik</h2>
            <p className="text-emerald-100/90 text-sm mt-1 max-w-2xl">
              Presensi otomatis menjadi jangkar pencatatan aktivitas siswa. Sistem menghitung langkah, jarak, kalori, pace & memberikan rekomendasi pemulihan secara real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 border border-white/20 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-200" />
              <input 
                type="date" 
                value={filterDate} 
                onChange={e => setFilterDate(e.target.value)}
                className="bg-transparent text-white text-sm font-semibold border-none focus:outline-none cursor-pointer"
              />
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 border border-white/20 flex items-center gap-2">
              <Filter className="w-4 h-4 text-emerald-200" />
              <select
                value={selectedClass}
                onChange={e => setSelectedClass(e.target.value)}
                className="bg-transparent text-white text-sm font-semibold border-none focus:outline-none cursor-pointer [&>option]:text-slate-900"
              >
                {classOptions.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Presensi Terdaftar</span>
            <UserCheck className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {totalPresentToday} <span className="text-xs text-slate-500 font-normal">/ {filteredStudents.length} Siswa</span>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">Presensi otomatis tersinkron</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rata-rata Langkah</span>
            <Footprints className="w-5 h-5 text-cyan-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {totalStepsAvg.toLocaleString('id-ID')} <span className="text-xs text-slate-500 font-normal">langkah</span>
          </div>
          <p className="text-xs text-cyan-600 dark:text-cyan-400 font-medium mt-1">Target harian: 7.500 langkah</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Kalori Terbakar</span>
            <Flame className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {totalCaloriesSum.toLocaleString('id-ID')} <span className="text-xs text-slate-500 font-normal">kcal</span>
          </div>
          <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">Pengeluaran energi aktif</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status Fit/Pemulihan</span>
            <Sparkles className="w-5 h-5 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            Optimal
          </div>
          <p className="text-xs text-teal-600 dark:text-teal-400 font-medium mt-1">Siap Aktivitas Belajar</p>
        </div>
      </div>

      {/* Main Table / Card List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-500" /> Log Presensi & Aktivitas Siswa Hari Ini
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Menampilkan {filteredStudents.length} siswa untuk kelas {selectedClass} pada tanggal {filterDate}
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredStudents.map(student => {
            const record = getRecordForStudent(student);
            const act = record.activity;

            return (
              <div key={student.id} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Student Info & Presensi Anchor */}
                  <div className="flex items-start gap-3 min-w-[260px]">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center text-sm border border-emerald-300 dark:border-emerald-700">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-slate-900 dark:text-white text-base">{student.name}</h4>
                        <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-medium text-slate-600 dark:text-slate-300">
                          {student.class}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span>NISN: {student.nisn}</span>
                        <span>•</span>
                        <span className={`font-semibold inline-flex items-center gap-1 ${
                          record.attendanceStatus === 'Hadir' ? 'text-emerald-600 dark:text-emerald-400' :
                          record.attendanceStatus === 'Terlambat' ? 'text-amber-600 dark:text-amber-400' :
                          record.attendanceStatus === 'Sakit' || record.attendanceStatus === 'Izin' ? 'text-blue-600 dark:text-blue-400' :
                          'text-slate-400'
                        }`}>
                          <Clock className="w-3 h-3" />
                          Presensi: {record.attendanceStatus} ({record.checkInTime})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Physical Activity Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800 flex-1">
                    <div>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Footprints className="w-3 h-3 text-cyan-500" /> Langkah
                      </span>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {act.steps.toLocaleString('id-ID')} <span className="text-[10px] text-slate-400 font-normal">step</span>
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Flame className="w-3 h-3 text-amber-500" /> Kalori & Jarak
                      </span>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {act.caloriesBurned} kcal <span className="text-xs text-slate-400 font-normal">({act.distanceKm} km)</span>
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Timer className="w-3 h-3 text-emerald-500" /> Pace & Durasi
                      </span>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {act.paceMinPerKm} min/km <span className="text-xs text-slate-400 font-normal">({act.durationMinutes}m)</span>
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Droplets className="w-3 h-3 text-blue-500" /> Hidrasi & Kondisi
                      </span>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {act.waterIntakeMl} ml <span className="text-xs text-teal-600 dark:text-teal-400 font-semibold">[{act.fatigueLevel}]</span>
                      </p>
                    </div>
                  </div>

                  {/* Actions & Recommendation */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(student)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-semibold text-xs transition-colors flex items-center gap-1.5 border border-emerald-200 dark:border-emerald-800"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      Input / Edit
                    </button>
                  </div>
                </div>

                {/* Recommendation Note box */}
                {act.recommendationNotes && (
                  <div className="mt-3 p-2.5 rounded-lg bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200/60 dark:border-teal-900/40 text-xs text-teal-800 dark:text-teal-300 flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-teal-900 dark:text-teal-200">Rekomendasi Sistem & Pemulihan: </span>
                      {act.recommendationNotes}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-xl w-full border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg">Input Data Aktivitas Fisik Siswa</h3>
                  <p className="text-xs text-emerald-100 mt-0.5">
                    {editingStudent.name} ({editingStudent.class}) • Tanggal: {filterDate}
                  </p>
                </div>
                <button 
                  onClick={() => setEditingStudent(null)}
                  className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Jumlah Langkah (Steps)
                    </label>
                    <input
                      type="number"
                      value={formActivity.steps}
                      onChange={e => {
                        const s = Number(e.target.value);
                        const dist = parseFloat((s * 0.0007).toFixed(2));
                        const cal = Math.round(s * 0.045);
                        setFormActivity(prev => ({ ...prev, steps: s, distanceKm: dist, caloriesBurned: cal }));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Estimasi Jarak (Km)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formActivity.distanceKm}
                      onChange={e => setFormActivity(prev => ({ ...prev, distanceKm: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Kalori Terbakar (kcal)
                    </label>
                    <input
                      type="number"
                      value={formActivity.caloriesBurned}
                      onChange={e => setFormActivity(prev => ({ ...prev, caloriesBurned: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Pace Rata-rata (min/km)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formActivity.paceMinPerKm}
                      onChange={e => setFormActivity(prev => ({ ...prev, paceMinPerKm: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Durasi Aktivitas (Menit)
                    </label>
                    <input
                      type="number"
                      value={formActivity.durationMinutes}
                      onChange={e => setFormActivity(prev => ({ ...prev, durationMinutes: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Asupan Air Minum (ml)
                    </label>
                    <input
                      type="number"
                      value={formActivity.waterIntakeMl}
                      onChange={e => setFormActivity(prev => ({ ...prev, waterIntakeMl: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tingkat Kelelahan Kondisi Siswa
                  </label>
                  <select
                    value={formActivity.fatigueLevel}
                    onChange={e => setFormActivity(prev => ({ ...prev, fatigueLevel: e.target.value as any }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="Sangat Segar">Sangat Segar</option>
                    <option value="Segar">Segar</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Lelah">Lelah</option>
                    <option value="Sangat Lelah">Sangat Lelah</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jenis Utama Aktivitas Hari Ini
                  </label>
                  <input
                    type="text"
                    value={formActivity.activityType}
                    onChange={e => setFormActivity(prev => ({ ...prev, activityType: e.target.value }))}
                    placeholder="Contoh: Jalan Kaki Pagi, Senam Pramuka, Basket"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold text-xs"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveActivity}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20"
                >
                  <Save className="w-4 h-4" /> Simpan Data Aktivitas
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
