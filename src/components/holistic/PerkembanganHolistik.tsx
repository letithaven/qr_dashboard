import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student, StudentHolisticRecord } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { OfficialKopSurat } from '../print/OfficialKopSurat';
import { OfficialSignatureBlock } from '../print/OfficialSignatureBlock';
import { 
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from 'recharts';
import { 
  Award, Sparkles, Printer, UserCheck, Activity, Apple, 
  HeartHandshake, ShieldCheck, Filter, Clock, Eye, Download, FileText
} from 'lucide-react';

export const PerkembanganHolistik: React.FC = () => {
  const { 
    students, 
    attendance, 
    holisticRecords, 
    saveHolisticRecord, 
    filterDate, 
    setFilterDate,
    settings 
  } = useApp();

  const [selectedClass, setSelectedClass] = useState<string>('Semua Kelas');
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<Student | null>(null);

  const classOptions = ['Semua Kelas', ...Array.from(new Set(students.map(s => s.class))).sort()];

  const filteredStudents = students.filter(s => {
    if (selectedClass !== 'Semua Kelas' && s.class !== selectedClass) return false;
    return true;
  });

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
      activity: { steps: 6500, distanceKm: 4.2, caloriesBurned: 300, paceMinPerKm: 6.2, durationMinutes: 40, waterIntakeMl: 2000, fatigueLevel: 'Segar', activityType: 'Aktivitas Sekolah', recommendationNotes: 'Kondisi fisik prima.' },
      nutrition: { breakfast: 'Nasi, Telur, Susu', lunch: 'Nasi, Ayam, Sayur', snacksAndDrinks: 'Buah & Air Mineral', caloriesIntake: 1850, balancedNutritionScore: 90, evaluationNotes: 'Gizi seimbang' },
      habits: { bangunPagi: true, beribadah: true, berolahraga: true, makanSehat: true, gemarMembaca: true, bermasyarakat: true, istirahatTepatWaktu: true, catatanKebaikan: 'Sopan dan disiplin' },
      characterScore: 96,
      characterCategory: 'Unggul / Sangat Baik',
      teacherNotes: 'Siswa menunjukkan teladan yang sangat memuaskan.',
      updatedAt: new Date().toISOString()
    };
  };

  // Compute 5 Pillar Scores for a student
  const compute5Pillars = (record: StudentHolisticRecord) => {
    // 1. Presensi (20%)
    let scorePresensi = 0;
    if (record.attendanceStatus === 'Hadir') scorePresensi = 100;
    else if (record.attendanceStatus === 'Terlambat') scorePresensi = 80;
    else if (record.attendanceStatus === 'Sakit' || record.attendanceStatus === 'Izin') scorePresensi = 75;

    // 2. Aktivitas Fisik (20%)
    const steps = record.activity?.steps || 0;
    const scoreAktivitas = Math.min(100, Math.round((steps / 8000) * 100));

    // 3. Kebugaran & Hidrasi (15%)
    const water = record.activity?.waterIntakeMl || 1500;
    const scoreHidrasi = Math.min(100, Math.round((water / 2000) * 100));

    // 4. Asupan Nutrisi (20%)
    const scoreNutrisi = record.nutrition?.balancedNutritionScore || 85;

    // 5. 7 Kebiasaan Karakter (25%)
    const scoreHabits = record.characterScore || 90;

    // Total Weighted Score
    const totalWeighted = Math.round(
      scorePresensi * 0.20 +
      scoreAktivitas * 0.20 +
      scoreHidrasi * 0.15 +
      scoreNutrisi * 0.20 +
      scoreHabits * 0.25
    );

    let category = 'Perlu Bimbingan';
    if (totalWeighted >= 90) category = 'Unggul / Sangat Baik';
    else if (totalWeighted >= 75) category = 'Baik / Tangguh';
    else if (totalWeighted >= 60) category = 'Cukup / Pembiasaan';

    return {
      scorePresensi,
      scoreAktivitas,
      scoreHidrasi,
      scoreNutrisi,
      scoreHabits,
      totalWeighted,
      category
    };
  };

  // Handle print
  const handlePrintReport = () => {
    window.print();
  };

  // Average class holistic score
  const avgClassHolistic = Math.round(
    filteredStudents.reduce((acc, s) => acc + compute5Pillars(getRecordForStudent(s)).totalWeighted, 0) / (filteredStudents.length || 1)
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 text-white p-6 rounded-2xl shadow-lg border border-emerald-500/30 print:hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-medium mb-2 backdrop-blur-sm border border-white/20">
              <Award className="w-3.5 h-3.5 text-amber-300" /> Tahap 5: Rapor Karakter & Kebiasaan Holistik
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Sistem Penilaian Karakter & Perkembangan Siswa</h2>
            <p className="text-emerald-100/90 text-sm mt-1 max-w-2xl">
              Integrasi utuh seluruh titik data: Presensi → Aktivitas Fisik → Kebugaran → Asupan Nutrisi → 7 Kebiasaan Anak Indonesia Hebat. Menghasilkan rapor perkembangan karakter siswa yang siap dicetak.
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

      {/* Class Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rata-rata Skor Holistik Kelas</span>
            <Award className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {avgClassHolistic} <span className="text-xs text-emerald-500 font-medium">/ 100</span>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">Kategori: Unggul & Berkarakter</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Keseimbangan 5 Pilar</span>
            <Sparkles className="w-5 h-5 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            Harmonis
          </div>
          <p className="text-xs text-teal-600 dark:text-teal-400 font-medium mt-1">Presensi + Olahraga + Nutrisi + Karakter</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Siap Cetak Rapor Resmi</span>
            <Printer className="w-5 h-5 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {filteredStudents.length} Dokumen
          </div>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-1">Format cetak dengan Kop & Tanda Tangan</p>
        </div>
      </div>

      {/* Holistic Matrix Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm print:hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" /> Matriks Skor Holistik 5 Pilar Perkembangan Siswa
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Presensi (20%) + Aktivitas (20%) + Hidrasi (15%) + Nutrisi (20%) + 7 Kebiasaan Karakter (25%)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700 dark:text-slate-200">
            <thead className="bg-slate-100/70 dark:bg-slate-800 text-xs uppercase tracking-wider font-bold text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Siswa & Kelas</th>
                <th className="px-3 py-3 text-center">Presensi (20%)</th>
                <th className="px-3 py-3 text-center">Olahraga (20%)</th>
                <th className="px-3 py-3 text-center">Hidrasi (15%)</th>
                <th className="px-3 py-3 text-center">Nutrisi (20%)</th>
                <th className="px-3 py-3 text-center">7 Kebiasaan (25%)</th>
                <th className="px-4 py-3 text-center">Total Skor Holistik</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredStudents.map(student => {
                const record = getRecordForStudent(student);
                const pillars = compute5Pillars(record);

                return (
                  <tr key={student.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5 font-medium">
                      <div className="font-semibold text-slate-900 dark:text-white">{student.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{student.class} • NISN: {student.nisn}</div>
                    </td>

                    <td className="px-3 py-3 text-center font-semibold text-emerald-600 dark:text-emerald-400">
                      {pillars.scorePresensi}
                    </td>

                    <td className="px-3 py-3 text-center font-semibold text-cyan-600 dark:text-cyan-400">
                      {pillars.scoreAktivitas}
                    </td>

                    <td className="px-3 py-3 text-center font-semibold text-blue-600 dark:text-blue-400">
                      {pillars.scoreHidrasi}
                    </td>

                    <td className="px-3 py-3 text-center font-semibold text-amber-600 dark:text-amber-400">
                      {pillars.scoreNutrisi}
                    </td>

                    <td className="px-3 py-3 text-center font-semibold text-teal-600 dark:text-teal-400">
                      {pillars.scoreHabits}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-200 font-bold text-xs border border-emerald-300 dark:border-emerald-700">
                        <Award className="w-3.5 h-3.5 text-amber-500" />
                        {pillars.totalWeighted} ({pillars.category})
                      </div>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedStudentForReport(student)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 ml-auto shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5" /> Lihat & Cetak Rapor
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Report Card Modal / Printable Document */}
      <AnimatePresence>
        {selectedStudentForReport && (() => {
          const record = getRecordForStudent(selectedStudentForReport);
          const pillars = compute5Pillars(record);

          const chartData = [
            { subject: 'Presensi', score: pillars.scorePresensi, fullMark: 100 },
            { subject: 'Aktivitas Fisik', score: pillars.scoreAktivitas, fullMark: 100 },
            { subject: 'Kebugaran/Hidrasi', score: pillars.scoreHidrasi, fullMark: 100 },
            { subject: 'Nutrisi Seimbang', score: pillars.scoreNutrisi, fullMark: 100 },
            { subject: '7 Kebiasaan', score: pillars.scoreHabits, fullMark: 100 },
          ];

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto print:static print:p-0 print:bg-white print:overflow-visible">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 dark:border-slate-800 overflow-hidden my-auto print:border-none print:shadow-none print:rounded-none print:w-full print:max-w-none print:text-black"
              >
                {/* Modal Header Actions (Hidden in Print) */}
                <div className="p-4 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between print:hidden">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">Pratinjau Rapor Karakter & Kebiasaan Holistik Siswa</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrintReport}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20"
                    >
                      <Printer className="w-4 h-4" /> Cetak Rapor Resmi
                    </button>

                    <button
                      onClick={() => setSelectedStudentForReport(null)}
                      className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold text-xs"
                    >
                      Tutup
                    </button>
                  </div>
                </div>

                {/* Printable Content Area */}
                <div className="p-6 sm:p-8 space-y-6 bg-white text-slate-900 print:p-0">
                  {/* Official Kop Surat */}
                  <OfficialKopSurat />

                  {/* Document Title */}
                  <div className="text-center my-4 border-b-2 border-slate-800 pb-3">
                    <h2 className="text-xl font-bold uppercase tracking-wide font-serif">RAPOR PERKEMBANGAN SIKAP & KARAKTER HOLISTIK SISWA</h2>
                    <p className="text-xs text-slate-600 font-medium">Integrasi Presensi, Aktivitas Fisik, Asupan Nutrisi & 7 Kebiasaan Anak Indonesia Hebat</p>
                  </div>

                  {/* Student Metadata Table */}
                  <div className="grid grid-cols-2 gap-4 text-xs font-semibold bg-slate-50 p-3 rounded-lg border border-slate-200 print:bg-transparent print:border-slate-400">
                    <div>
                      <p><span className="text-slate-500">Nama Siswa:</span> {selectedStudentForReport.name}</p>
                      <p className="mt-1"><span className="text-slate-500">NISN / ID:</span> {selectedStudentForReport.nisn}</p>
                      <p className="mt-1"><span className="text-slate-500">Kelas / Rombel:</span> {selectedStudentForReport.class}</p>
                    </div>
                    <div>
                      <p><span className="text-slate-500">Tanggal Laporan:</span> {filterDate}</p>
                      <p className="mt-1"><span className="text-slate-500">Status Presensi:</span> {record.attendanceStatus} ({record.checkInTime})</p>
                      <p className="mt-1"><span className="text-slate-500">Total Skor Holistik:</span> <strong className="text-emerald-700 text-sm font-bold">{pillars.totalWeighted} / 100</strong> ({pillars.category})</p>
                    </div>
                  </div>

                  {/* Visual Profile: Radar Chart */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center my-6 print:my-4">
                    <div className="h-64 w-full bg-slate-50 p-2 rounded-xl border border-slate-200 print:border-none print:bg-transparent">
                      <h4 className="text-xs font-bold text-slate-700 text-center mb-2 uppercase tracking-wider">Grafik Radar 5 Pilar Karakter</h4>
                      <ResponsiveContainer width="100%" height="85%">
                        <RadarChart data={chartData}>
                          <PolarGrid />
                          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#334155' }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                          <Radar name="Skor Siswa" dataKey="score" stroke="#059669" fill="#10b981" fillOpacity={0.5} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Breakdown Scores List */}
                    <div className="space-y-2 text-xs">
                      <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs border-b pb-1">
                        Rincian Nilai 5 Pilar Holistik
                      </h4>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span>1. Kedisiplinan & Presensi (20%)</span>
                        <strong className="text-emerald-700">{pillars.scorePresensi} / 100</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span>2. Aktivitas Fisik & Olahraga (20%)</span>
                        <strong className="text-cyan-700">{pillars.scoreAktivitas} / 100 ({record.activity?.steps || 0} langkah)</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span>3. Kebugaran & Hidrasi (15%)</span>
                        <strong className="text-blue-700">{pillars.scoreHidrasi} / 100 ({record.activity?.waterIntakeMl || 0} ml)</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span>4. Gizi & Nutrisi Seimbang (20%)</span>
                        <strong className="text-amber-700">{pillars.scoreNutrisi} / 100</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span>5. 7 Kebiasaan Anak Indonesia Hebat (25%)</span>
                        <strong className="text-teal-700">{pillars.scoreHabits} / 100</strong>
                      </div>
                    </div>
                  </div>

                  {/* Summary Notes & Teacher Commentary */}
                  <div className="space-y-3 text-xs bg-emerald-50/60 p-4 rounded-xl border border-emerald-200 print:bg-transparent print:border-slate-400">
                    <div>
                      <strong className="text-emerald-900 block font-bold text-sm mb-1">
                        Catatan Evaluasi & Rekomendasi Guru Pembimbing:
                      </strong>
                      <p className="text-slate-800 leading-relaxed italic">
                        "{record.teacherNotes || 'Siswa berkembang secara seimbang, menunjukkan semangat belajar yang tinggi, serta rajin melaksanakan 7 kebiasaan Anak Indonesia Hebat.'}"
                      </p>
                    </div>

                    {record.habits?.catatanKebaikan && (
                      <div className="pt-2 border-t border-emerald-200">
                        <strong className="text-emerald-900 font-bold">Catatan Aksi Kebaikan Terpuji: </strong>
                        <span className="text-slate-800">{record.habits.catatanKebaikan}</span>
                      </div>
                    )}
                  </div>

                  {/* Official Signature Block */}
                  <div className="pt-6">
                    <OfficialSignatureBlock />
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};
