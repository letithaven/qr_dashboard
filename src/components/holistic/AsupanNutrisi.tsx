import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student, StudentHolisticRecord, HolisticNutrition } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Apple, Utensils, CupSoda, Flame, CheckCircle2, 
  Sparkles, Filter, Clock, Save, PieChart, ShieldAlert, Award
} from 'lucide-react';

export const AsupanNutrisi: React.FC = () => {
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
      activity: {
        steps: 5000,
        distanceKm: 3.5,
        caloriesBurned: 240,
        paceMinPerKm: 6.5,
        durationMinutes: 35,
        waterIntakeMl: 1800,
        fatigueLevel: 'Segar',
        activityType: 'Aktivitas Rutin Sekolah',
        recommendationNotes: 'Aktivitas cukup.'
      },
      nutrition: {
        breakfast: 'Nasi, telur dadar, tumis buncis, susu hangat',
        lunch: 'Nasi putih, ayam kecap, tempe, sop sayur',
        snacksAndDrinks: 'Buah pisang & air mineral 2L',
        caloriesIntake: 1800,
        balancedNutritionScore: 88,
        evaluationNotes: 'Kombinasi nutrisi mikro dan makro sangat baik. Energi terpenuhi untuk kegiatan belajar.'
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
      characterScore: 92,
      characterCategory: 'Unggul / Sangat Baik',
      teacherNotes: '',
      updatedAt: new Date().toISOString()
    };
  };

  const [formNutrition, setFormNutrition] = useState<HolisticNutrition>({
    breakfast: '',
    lunch: '',
    snacksAndDrinks: '',
    caloriesIntake: 0,
    balancedNutritionScore: 85,
    evaluationNotes: ''
  });

  const openEditModal = (student: Student) => {
    const record = getRecordForStudent(student);
    setEditingStudent(student);
    setFormNutrition({
      breakfast: record.nutrition.breakfast || '',
      lunch: record.nutrition.lunch || '',
      snacksAndDrinks: record.nutrition.snacksAndDrinks || '',
      caloriesIntake: record.nutrition.caloriesIntake || 1800,
      balancedNutritionScore: record.nutrition.balancedNutritionScore || 85,
      evaluationNotes: record.nutrition.evaluationNotes || ''
    });
  };

  const generateNutritionEvaluation = (nut: HolisticNutrition, caloriesBurned: number): { notes: string; score: number } => {
    let score = 80;
    const tips: string[] = [];

    if (nut.breakfast && nut.breakfast.length > 5) {
      score += 5;
      tips.push('Sarapan terisi baik.');
    } else {
      tips.push('Siswa disarankan tidak melewatkan sarapan pagi.');
    }

    if (nut.lunch && nut.lunch.length > 5) {
      score += 5;
      tips.push('Makan siang gizi seimbang.');
    }

    if (nut.snacksAndDrinks.toLowerCase().includes('buah') || nut.snacksAndDrinks.toLowerCase().includes('air')) {
      score += 5;
      tips.push('Asupan camilan/minuman sehat terpenuhi.');
    }

    const netCalories = nut.caloriesIntake - caloriesBurned;
    if (netCalories > 1200 && netCalories < 1800) {
      tips.push('Keseimbangan kalori harian dalam zona ideal.');
    }

    return {
      notes: tips.join(' '),
      score: Math.min(100, score)
    };
  };

  const handleSaveNutrition = async () => {
    if (!editingStudent) return;
    const currentRecord = getRecordForStudent(editingStudent);
    const evalRes = generateNutritionEvaluation(formNutrition, currentRecord.activity.caloriesBurned || 250);

    const updatedRecord: StudentHolisticRecord = {
      ...currentRecord,
      nutrition: {
        ...formNutrition,
        balancedNutritionScore: evalRes.score,
        evaluationNotes: evalRes.notes
      },
      updatedAt: new Date().toISOString()
    };

    await saveHolisticRecord(updatedRecord);
    setEditingStudent(null);
  };

  // Header metrics
  const avgNutritionScore = Math.round(
    filteredStudents.reduce((acc, s) => acc + (getRecordForStudent(s).nutrition.balancedNutritionScore || 80), 0) / (filteredStudents.length || 1)
  );

  const avgCaloriesIntake = Math.round(
    filteredStudents.reduce((acc, s) => acc + (getRecordForStudent(s).nutrition.caloriesIntake || 1800), 0) / (filteredStudents.length || 1)
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 text-white p-6 rounded-2xl shadow-lg border border-emerald-500/30">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-medium mb-2 backdrop-blur-sm border border-white/20">
              <Apple className="w-3.5 h-3.5 text-lime-300" /> Tahap 2: Catatan Makan & Minuman
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Pencatatan Nutrisi & Asupan Gizi Seimbang</h2>
            <p className="text-emerald-100/90 text-sm mt-1 max-w-2xl">
              Integrasi data aktivitas fisik + konsumsi makanan/minuman harian untuk memberikan analisis gizi seimbang, energi masuk vs keluar, dan saran kesehatan bagi siswa.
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

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Indeks Gizi Seimbang</span>
            <Award className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {avgNutritionScore} <span className="text-xs text-emerald-500 font-medium">/ 100</span>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">Kategori: Gizi Baik & Teratur</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rata-rata Kalori Masuk</span>
            <Flame className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {avgCaloriesIntake.toLocaleString('id-ID')} <span className="text-xs text-slate-500 font-normal">kcal/hari</span>
          </div>
          <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">Sesuai AKG (Angka Kecukupan Gizi)</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Evaluasi Asupan Sarapan</span>
            <Utensils className="w-5 h-5 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            94%
          </div>
          <p className="text-xs text-teal-600 dark:text-teal-400 font-medium mt-1">Siswa Sarapan Pagi Sebelum Sekolah</p>
        </div>
      </div>

      {/* List of Students Nutrition Logs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Apple className="w-5 h-5 text-emerald-500" /> Catatan Asupan Makanan & Minuman Siswa
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Menampilkan {filteredStudents.length} siswa untuk kelas {selectedClass} ({filterDate})
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredStudents.map(student => {
            const record = getRecordForStudent(student);
            const nut = record.nutrition;
            const act = record.activity;

            return (
              <div key={student.id} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Student Header */}
                  <div className="flex items-start gap-3 min-w-[240px]">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center text-sm border border-emerald-300 dark:border-emerald-700">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-white text-base">{student.name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Kelas: {student.class} • NISN: {student.nisn}</p>
                      <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
                        Skor Gizi: {nut.balancedNutritionScore} / 100
                      </div>
                    </div>
                  </div>

                  {/* Meals Breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800 flex-1">
                    <div>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Utensils className="w-3 h-3 text-emerald-500" /> Sarapan Pagi
                      </span>
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-200 mt-1 line-clamp-2">
                        {nut.breakfast || <span className="text-slate-400 italic">Belum dicatat</span>}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Apple className="w-3 h-3 text-lime-500" /> Makan Siang
                      </span>
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-200 mt-1 line-clamp-2">
                        {nut.lunch || <span className="text-slate-400 italic">Belum dicatat</span>}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <CupSoda className="w-3 h-3 text-cyan-500" /> Camilan & Minuman
                      </span>
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-200 mt-1 line-clamp-2">
                        {nut.snacksAndDrinks || <span className="text-slate-400 italic">Belum dicatat</span>}
                      </p>
                    </div>
                  </div>

                  {/* Edit Action */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => openEditModal(student)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-semibold text-xs transition-colors flex items-center gap-1.5 border border-emerald-200 dark:border-emerald-800"
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      Catat Nutrisi
                    </button>
                  </div>
                </div>

                {/* Energy balance & evaluation */}
                <div className="mt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-900/30 text-xs">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>
                      <strong className="text-slate-900 dark:text-white">Neraca Energi: </strong>
                      Asupan {nut.caloriesIntake} kcal vs Terbakar (Aktivitas) {act.caloriesBurned} kcal
                    </span>
                  </div>

                  {nut.evaluationNotes && (
                    <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 font-medium">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{nut.evaluationNotes}</span>
                    </div>
                  )}
                </div>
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
              <div className="p-5 bg-gradient-to-r from-emerald-600 to-green-700 text-white flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg">Input Catatan Makanan & Nutrisi Siswa</h3>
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
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Menu Sarapan Pagi
                  </label>
                  <textarea
                    rows={2}
                    value={formNutrition.breakfast}
                    onChange={e => setFormNutrition(prev => ({ ...prev, breakfast: e.target.value }))}
                    placeholder="Contoh: Nasi, telur ceplok, tumis sayur, teh manis"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Menu Makan Siang
                  </label>
                  <textarea
                    rows={2}
                    value={formNutrition.lunch}
                    onChange={e => setFormNutrition(prev => ({ ...prev, lunch: e.target.value }))}
                    placeholder="Contoh: Nasi, ayam goreng, tahu, sayur bening bayam"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Camilan, Buah & Minuman Harian
                  </label>
                  <textarea
                    rows={2}
                    value={formNutrition.snacksAndDrinks}
                    onChange={e => setFormNutrition(prev => ({ ...prev, snacksAndDrinks: e.target.value }))}
                    placeholder="Contoh: Buah pisang raja, air putih 2 Liter"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Estimasi Total Kalori Masuk (kcal)
                    </label>
                    <input
                      type="number"
                      value={formNutrition.caloriesIntake}
                      onChange={e => setFormNutrition(prev => ({ ...prev, caloriesIntake: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Skor Gizi Seimbang (0 - 100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={formNutrition.balancedNutritionScore}
                      onChange={e => setFormNutrition(prev => ({ ...prev, balancedNutritionScore: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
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
                  onClick={handleSaveNutrition}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20"
                >
                  <Save className="w-4 h-4" /> Simpan Catatan Nutrisi
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
