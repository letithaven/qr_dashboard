import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student, StudentHolisticRecord, HolisticHabits } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HeartHandshake, CheckCircle2, XCircle, Award, Sparkles, 
  Filter, Clock, Save, BookOpen, Sun, Moon, Users, ShieldCheck, Heart
} from 'lucide-react';

export const EtikaKebiasaan: React.FC = () => {
  const { 
    students, 
    holisticRecords, 
    saveHolisticRecord, 
    filterDate, 
    setFilterDate 
  } = useApp();

  const [selectedClass, setSelectedClass] = useState<string>('Semua Kelas');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const classOptions = ['Semua Kelas', ...Array.from(new Set(students.map(s => s.class))).sort()];

  const filteredStudents = students.filter(s => {
    if (selectedClass !== 'Semua Kelas' && s.class !== selectedClass) return false;
    return true;
  });

  const getRecordForStudent = (student: Student): StudentHolisticRecord => {
    const existing = holisticRecords.find(r => r.studentId === student.id && r.date === filterDate);
    if (existing) return existing;

    return {
      id: `holistic-${student.nisn}-${filterDate}`,
      studentId: student.id,
      studentName: student.name,
      nisn: student.nisn,
      class: student.class,
      date: filterDate,
      attendanceStatus: 'Hadir',
      checkInTime: '07:00:00',
      activity: { steps: 5000, distanceKm: 3.5, caloriesBurned: 240, paceMinPerKm: 6.5, durationMinutes: 35, waterIntakeMl: 1800, fatigueLevel: 'Segar', activityType: 'Aktivitas Sekolah', recommendationNotes: '' },
      nutrition: { breakfast: 'Sarapan Sehat', lunch: 'Makan Siang', snacksAndDrinks: 'Air Putih', caloriesIntake: 1800, balancedNutritionScore: 85, evaluationNotes: '' },
      habits: {
        bangunPagi: true,
        beribadah: true,
        berolahraga: true,
        makanSehat: true,
        gemarMembaca: true,
        bermasyarakat: true,
        istirahatTepatWaktu: true,
        catatanKebaikan: 'Membantu piket kebersihan kelas dan santun kepada guru.'
      },
      characterScore: 100,
      characterCategory: 'Unggul / Sangat Baik',
      teacherNotes: 'Siswa aktif dan berakhlak terpuji.',
      updatedAt: new Date().toISOString()
    };
  };

  // State for modal form
  const [formHabits, setFormHabits] = useState<HolisticHabits>({
    bangunPagi: true,
    beribadah: true,
    berolahraga: true,
    makanSehat: true,
    gemarMembaca: true,
    bermasyarakat: true,
    istirahatTepatWaktu: true,
    catatanKebaikan: ''
  });

  const openEditModal = (student: Student) => {
    const record = getRecordForStudent(student);
    setEditingStudent(student);
    setFormHabits({
      bangunPagi: record.habits?.bangunPagi ?? true,
      beribadah: record.habits?.beribadah ?? true,
      berolahraga: record.habits?.berolahraga ?? true,
      makanSehat: record.habits?.makanSehat ?? true,
      gemarMembaca: record.habits?.gemarMembaca ?? true,
      bermasyarakat: record.habits?.bermasyarakat ?? true,
      istirahatTepatWaktu: record.habits?.istirahatTepatWaktu ?? true,
      catatanKebaikan: record.habits?.catatanKebaikan || ''
    });
  };

  // Calculate Character Score based on 7 habits
  const calculateCharacterScore = (h: HolisticHabits): { score: number; category: 'Unggul / Sangat Baik' | 'Baik / Tangguh' | 'Cukup / Pembiasaan' | 'Perlu Bimbingan' } => {
    let count = 0;
    if (h.bangunPagi) count++;
    if (h.beribadah) count++;
    if (h.berolahraga) count++;
    if (h.makanSehat) count++;
    if (h.gemarMembaca) count++;
    if (h.bermasyarakat) count++;
    if (h.istirahatTepatWaktu) count++;

    const score = Math.round((count / 7) * 100);
    let category: 'Unggul / Sangat Baik' | 'Baik / Tangguh' | 'Cukup / Pembiasaan' | 'Perlu Bimbingan' = 'Perlu Bimbingan';
    if (score >= 90) category = 'Unggul / Sangat Baik';
    else if (score >= 75) category = 'Baik / Tangguh';
    else if (score >= 60) category = 'Cukup / Pembiasaan';

    return { score, category };
  };

  const handleToggleHabitInline = async (student: Student, habitKey: keyof HolisticHabits) => {
    const current = getRecordForStudent(student);
    const updatedHabits = {
      ...current.habits,
      [habitKey]: !current.habits[habitKey]
    };
    const { score, category } = calculateCharacterScore(updatedHabits);

    const updatedRecord: StudentHolisticRecord = {
      ...current,
      habits: updatedHabits,
      characterScore: score,
      characterCategory: category,
      updatedAt: new Date().toISOString()
    };

    await saveHolisticRecord(updatedRecord);
  };

  const handleSaveModal = async () => {
    if (!editingStudent) return;
    const current = getRecordForStudent(editingStudent);
    const { score, category } = calculateCharacterScore(formHabits);

    const updatedRecord: StudentHolisticRecord = {
      ...current,
      habits: formHabits,
      characterScore: score,
      characterCategory: category,
      updatedAt: new Date().toISOString()
    };

    await saveHolisticRecord(updatedRecord);
    setEditingStudent(null);
  };

  // List of 7 habits metadata
  const habitItems: { key: keyof HolisticHabits; label: string; desc: string; icon: any }[] = [
    { key: 'bangunPagi', label: '1. Bangun Pagi', desc: 'Bangun sebelum subuh & disiplin waktu', icon: Sun },
    { key: 'beribadah', label: '2. Beribadah', desc: 'Melaksanakan ibadah sholat / doa tepat waktu', icon: Heart },
    { key: 'berolahraga', label: '3. Berolahraga', desc: 'Aktivitas fisik ringan / senam harian', icon: Award },
    { key: 'makanSehat', label: '4. Makan Sehat', desc: 'Mengkonsumsi gizi seimbang & air minum', icon: AppleCheckIcon },
    { key: 'gemarMembaca', label: '5. Gemar Membaca', desc: 'Membaca buku / literasi minimal 15 menit', icon: BookOpen },
    { key: 'bermasyarakat', label: '6. Bermasyarakat', desc: 'Bantu orang tua, sopan santun & kepedulian', icon: Users },
    { key: 'istirahatTepatWaktu', label: '7. Istirahat Tepat Waktu', desc: 'Tidur malam tepat waktu untuk pemulihan', icon: Moon }
  ];

  function AppleCheckIcon(props: any) {
    return <Award {...props} />;
  }

  // Summary Metrics
  const avgCharacterScore = Math.round(
    filteredStudents.reduce((acc, s) => acc + (getRecordForStudent(s).characterScore || 90), 0) / (filteredStudents.length || 1)
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white p-6 rounded-2xl shadow-lg border border-emerald-500/30">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-medium mb-2 backdrop-blur-sm border border-white/20">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-300" /> Tahap 3: Pembentukan Karakter Siswa
            </div>
            <h2 className="text-2xl font-bold tracking-tight">7 Kebiasaan Anak Indonesia Hebat</h2>
            <p className="text-emerald-100/90 text-sm mt-1 max-w-2xl">
              Pencatatan checklist harian Ya/Tidak untuk 7 kebiasaan unggul (Bangun pagi, Beribadah, Berolahraga, Makan sehat, Gemar membaca, Bermasyarakat, Istirahat) + Catatan Kebaikan.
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

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rata-rata Skor Karakter</span>
            <Award className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {avgCharacterScore} <span className="text-xs text-emerald-500 font-medium">/ 100</span>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">Kategori: Unggul & Berkarakter</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tingkat Kepatuhan 7 Kebiasaan</span>
            <CheckCircle2 className="w-5 h-5 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            96%
          </div>
          <p className="text-xs text-teal-600 dark:text-teal-400 font-medium mt-1">Konsistensi pembiasaan positif</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Apresiasi & Catatan Kebaikan</span>
            <Sparkles className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {filteredStudents.length} Siswa
          </div>
          <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">Tercatat aktif melakukan aksi terpuji</p>
        </div>
      </div>

      {/* Main Student Checklist Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-emerald-500" /> Checklist 7 Kebiasaan Anak Indonesia Hebat
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Klik tombol Ya/Tidak pada tiap siswa untuk mengupdate skor karakter secara langsung.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredStudents.map(student => {
            const record = getRecordForStudent(student);
            const habits = record.habits;

            return (
              <div key={student.id} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Student info & score badge */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center text-sm border border-emerald-300 dark:border-emerald-700">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-slate-900 dark:text-white text-base">{student.name}</h4>
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                          {student.class}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Skor Karakter: <strong className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">{record.characterScore}</strong> / 100 ({record.characterCategory})
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => openEditModal(student)}
                    className="self-start lg:self-auto px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-semibold text-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Edit Detail / Catatan Kebaikan
                  </button>
                </div>

                {/* Inline 7 Habits Toggles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
                  {habitItems.map(item => {
                    const isChecked = habits[item.key as keyof HolisticHabits] as boolean;

                    return (
                      <button
                        key={item.key}
                        onClick={() => handleToggleHabitInline(student, item.key as keyof HolisticHabits)}
                        className={`p-2 rounded-xl text-left border transition-all flex flex-col justify-between h-20 ${
                          isChecked
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider line-clamp-1">{item.label}</span>
                          {isChecked ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                        </div>

                        <div className="mt-1 flex items-center justify-between">
                          <span className={`text-xs font-bold ${isChecked ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-400'}`}>
                            {isChecked ? 'Ya' : 'Tidak'}
                          </span>
                          <span className="text-[9px] text-slate-400">Siswa</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Catatan Kebaikan */}
                {habits.catatanKebaikan && (
                  <div className="p-2.5 rounded-lg bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-900/30 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    <span><strong className="text-emerald-800 dark:text-emerald-300">Catatan Aksi Terpuji: </strong>{habits.catatanKebaikan}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal for editing detail & catatan kebaikan */}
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
                  <h3 className="font-bold text-lg">Detail 7 Kebiasaan & Catatan Karakter</h3>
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
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Checklist 7 Kebiasaan Positif
                  </span>

                  <div className="space-y-2 pt-1">
                    {habitItems.map(item => {
                      const val = formHabits[item.key as keyof HolisticHabits] as boolean;

                      return (
                        <div key={item.key} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                          </div>

                          <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() => setFormHabits(prev => ({ ...prev, [item.key]: true }))}
                              className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                                val ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                              }`}
                            >
                              Ya
                            </button>
                            <button
                              type="button"
                              onClick={() => setFormHabits(prev => ({ ...prev, [item.key]: false }))}
                              className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                                !val ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                              }`}
                            >
                              Tidak
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Catatan Kebaikan / Aksi Terpuji Siswa
                  </label>
                  <textarea
                    rows={3}
                    value={formHabits.catatanKebaikan}
                    onChange={e => setFormHabits(prev => ({ ...prev, catatanKebaikan: e.target.value }))}
                    placeholder="Contoh: Membantu piket kebersihan musholla, sopan kepada guru & teman..."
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
                  onClick={handleSaveModal}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20"
                >
                  <Save className="w-4 h-4" /> Simpan Kebiasaan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
